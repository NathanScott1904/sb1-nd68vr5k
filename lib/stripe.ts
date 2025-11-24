import Stripe from 'stripe';
import { loadStripe } from '@stripe/stripe-js';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-11-17.clover',
});

export const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

export const STRIPE_PLANS = {
  solo: {
    name: 'Solo',
    price: 4900,
    priceId: process.env.NEXT_PUBLIC_STRIPE_SOLO_PRICE_ID,
    contractsLimit: 10,
    features: [
      '10 analyses par mois',
      'Analyse IA complète',
      'Export PDF',
      'Support email',
    ],
  },
  pme: {
    name: 'PME',
    price: 14900,
    priceId: process.env.NEXT_PUBLIC_STRIPE_PME_PRICE_ID,
    contractsLimit: -1,
    features: [
      'Analyses illimitées',
      'Analyse IA avancée',
      'Export PDF et Word',
      'Support prioritaire',
      'Multi-utilisateurs',
      'Historique illimité',
    ],
  },
};

export async function createCheckoutSession(
  userId: string,
  userEmail: string,
  plan: 'solo' | 'pme'
) {
  const planConfig = STRIPE_PLANS[plan];

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [
      {
        price: planConfig.priceId,
        quantity: 1,
      },
    ],
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?success=true`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/checkout?canceled=true`,
    client_reference_id: userId,
    customer_email: userEmail,
    subscription_data: {
      metadata: {
        userId,
      },
    },
  });

  return session;
}

export async function createCustomerPortalSession(customerId: string) {
  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/account`,
  });

  return session;
}
