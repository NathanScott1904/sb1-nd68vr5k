import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-11-17.clover',
});

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const signature = req.headers.get('stripe-signature')!;

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err: any) {
      console.error('Webhook signature verification failed:', err.message);
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutCompleted(session);
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionUpdated(subscription);
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionDeleted(subscription);
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice;
        await handlePaymentSucceeded(invoice);
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        await handlePaymentFailed(invoice);
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const { customer, subscription, client_reference_id } = session;

  if (!client_reference_id) return;

  const { data: userData } = await supabase
    .from('users')
    .update({
      stripe_customer_id: customer as string,
    })
    .eq('id', client_reference_id)
    .select()
    .single();

  if (subscription && userData) {
    const stripeSubscription = await stripe.subscriptions.retrieve(subscription as string);
    await updateSubscription(stripeSubscription);
  }
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  await updateSubscription(subscription);
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const { data: user } = await supabase
    .from('users')
    .select('id')
    .eq('stripe_customer_id', subscription.customer as string)
    .single();

  if (user) {
    await supabase
      .from('subscriptions')
      .update({
        status: 'canceled',
        plan_type: 'free',
        contracts_limit: 3,
        stripe_subscription_id: null,
      })
      .eq('user_id', user.id);
  }
}

async function handlePaymentSucceeded(invoice: Stripe.Invoice) {
  const subscriptionId = (invoice as any).subscription as string | null;
  if (subscriptionId) {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    await updateSubscription(subscription);
  }
}

async function handlePaymentFailed(invoice: Stripe.Invoice) {
  const customerId = invoice.customer as string | null;
  if (!customerId) return;

  const { data: user } = await supabase
    .from('users')
    .select('id')
    .eq('stripe_customer_id', customerId)
    .single();

  if (user) {
    await supabase
      .from('subscriptions')
      .update({ status: 'past_due' })
      .eq('user_id', user.id);
  }
}

async function updateSubscription(subscription: Stripe.Subscription) {
  const { data: user } = await supabase
    .from('users')
    .select('id')
    .eq('stripe_customer_id', subscription.customer as string)
    .single();

  if (!user) return;

  const priceId = subscription.items.data[0]?.price.id;
  let planType = 'free';
  let contractsLimit = 3;

  if (priceId === process.env.NEXT_PUBLIC_STRIPE_SOLO_PRICE_ID) {
    planType = 'solo';
    contractsLimit = 10;
  } else if (priceId === process.env.NEXT_PUBLIC_STRIPE_PME_PRICE_ID) {
    planType = 'pme';
    contractsLimit = -1;
  }

  const currentPeriodStart = (subscription as any).current_period_start;
  const currentPeriodEnd = (subscription as any).current_period_end;

  await supabase
    .from('subscriptions')
    .update({
      stripe_subscription_id: subscription.id,
      plan_type: planType,
      status: subscription.status,
      contracts_limit: contractsLimit,
      current_period_start: currentPeriodStart ? new Date(currentPeriodStart * 1000).toISOString() : undefined,
      current_period_end: currentPeriodEnd ? new Date(currentPeriodEnd * 1000).toISOString() : undefined,
    })
    .eq('user_id', user.id);
}
