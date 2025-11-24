'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, Lock, ArrowLeft, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

export default function CheckoutPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const planId = searchParams.get('plan');
  const { user } = useAuth();

  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const plans: Record<string, { name: string; price: number; features: string[] }> = {
    solo: {
      name: 'Solo',
      price: 49,
      features: ['10 analyses par mois', 'Analyse IA complète', 'Export PDF', 'Support email'],
    },
    pme: {
      name: 'PME',
      price: 149,
      features: ['Analyses illimitées', 'Analyse IA avancée', 'Export PDF et Word', 'Support prioritaire', 'Multi-utilisateurs', 'Historique illimité'],
    },
  };

  const selectedPlan = planId && plans[planId] ? plans[planId] : null;

  useEffect(() => {
    if (!planId || !selectedPlan) {
      router.push('/dashboard/upgrade');
    }
    if (!user) {
      router.push('/login');
    }
  }, [planId, selectedPlan, router, user]);

  const handleCheckout = async () => {
    if (!planId || !user) return;

    setProcessing(true);
    setError(null);

    try {
      const priceId = planId === 'solo'
        ? process.env.NEXT_PUBLIC_STRIPE_SOLO_PRICE_ID
        : process.env.NEXT_PUBLIC_STRIPE_PME_PRICE_ID;

      if (!priceId) {
        throw new Error('Configuration Stripe manquante');
      }

      const { data: sessionData, error } = await supabase.auth.getSession();
      if (error || !sessionData.session) {
        throw new Error('Session invalide');
      }

      const successUrl = `${window.location.origin}/dashboard?session_id={CHECKOUT_SESSION_ID}`;
      const cancelUrl = `${window.location.origin}/dashboard/checkout?plan=${planId}`;

      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          plan: planId,
          userId: user.id,
          userEmail: user.email,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de la création de la session');
      }

      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error: any) {
      console.error('Checkout error:', error);
      setError(error.message || 'Erreur lors du paiement. Veuillez réessayer.');
    } finally {
      setProcessing(false);
    }
  };

  if (!selectedPlan) {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <Link href="/dashboard/upgrade" className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Retour aux plans
      </Link>

      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <h1 className="text-3xl font-bold text-[#0A192F] mb-6">
            Finaliser votre abonnement
          </h1>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Récapitulatif</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-4 border-b">
                  <div>
                    <h3 className="font-semibold text-lg text-[#0A192F]">Plan {selectedPlan.name}</h3>
                    <p className="text-sm text-gray-600">Facturation mensuelle</p>
                  </div>
                  <div className="text-2xl font-bold text-[#0A192F]">
                    {selectedPlan.price.toFixed(2)}€<span className="text-sm text-gray-600">/mois</span>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-[#0A192F] mb-3">Inclus dans votre plan :</h4>
                  <ul className="space-y-2">
                    {selectedPlan.features.map((feature, index) => (
                      <li key={index} className="flex items-start">
                        <Check className="h-5 w-5 text-[#10B981] mr-2 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600">Sous-total</span>
                    <span className="font-medium">{selectedPlan.price.toFixed(2)}€</span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600">TVA (20%)</span>
                    <span className="font-medium">{(selectedPlan.price * 0.2).toFixed(2)}€</span>
                  </div>
                  <div className="flex justify-between items-center text-lg font-bold pt-2 border-t">
                    <span>Total</span>
                    <span className="text-[#10B981]">{(selectedPlan.price * 1.2).toFixed(2)}€</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="bg-[#10B981]/10 border border-[#10B981]/20 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Lock className="h-5 w-5 text-[#10B981] mt-0.5 flex-shrink-0" />
              <div className="text-sm text-gray-700">
                <p className="font-medium mb-1">Paiement 100% sécurisé</p>
                <p className="text-gray-600">Vos informations sont protégées par un cryptage SSL de niveau bancaire.</p>
              </div>
            </div>
          </div>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Paiement sécurisé</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-900 font-medium mb-2">Paiement géré par Stripe</p>
                <p className="text-xs text-blue-700">
                  Vous allez être redirigé vers notre plateforme de paiement sécurisée Stripe pour finaliser votre abonnement.
                </p>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-sm text-red-900">{error}</p>
                </div>
              )}

              <Button
                onClick={handleCheckout}
                disabled={processing}
                className="w-full bg-[#10B981] hover:bg-[#059669] text-white"
                size="lg"
              >
                {processing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Redirection en cours...
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4 mr-2" />
                    Procéder au paiement de {(selectedPlan.price * 1.2).toFixed(2)}€
                  </>
                )}
              </Button>

              <p className="text-xs text-gray-600 text-center">
                En continuant, vous acceptez nos conditions d'utilisation et notre politique de confidentialité.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
