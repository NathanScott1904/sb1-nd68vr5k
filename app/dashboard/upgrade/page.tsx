'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Crown, TrendingUp, Zap, ArrowLeft } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';

type UserData = {
  plan_type: string;
  contracts_used: number;
};

export default function UpgradePage() {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: subscription } = await supabase
          .from('subscriptions')
          .select('plan_type, contracts_used')
          .eq('user_id', user.id)
          .maybeSingle();

        setUserData({
          plan_type: subscription?.plan_type || 'free',
          contracts_used: subscription?.contracts_used || 0,
        });
      }
      setLoading(false);
    };

    fetchUserData();
  }, []);

  const plans = [
    {
      name: 'Solo',
      price: '49',
      planId: 'solo',
      description: 'Pour les indépendants et micro-entreprises',
      features: [
        '10 analyses par mois',
        'Analyse IA complète',
        'Export PDF',
        'Support email',
      ],
      icon: TrendingUp,
      color: 'bg-blue-500',
      highlight: false,
    },
    {
      name: 'PME',
      price: '149',
      planId: 'pme',
      description: 'Pour les PME en croissance',
      features: [
        'Analyses illimitées',
        'Analyse IA avancée',
        'Export PDF et Word',
        'Support prioritaire',
        'Multi-utilisateurs',
        'Historique illimité',
      ],
      icon: Crown,
      color: 'bg-[#10B981]',
      highlight: true,
    },
    {
      name: 'Entreprise',
      price: 'Sur mesure',
      planId: 'entreprise',
      description: 'Pour les grandes organisations',
      features: [
        'Tout du plan PME',
        'API dédiée',
        'Formation équipe',
        'Account manager dédié',
        'SLA personnalisé',
        'Intégration sur mesure',
      ],
      icon: Crown,
      color: 'bg-[#0A192F]',
      highlight: false,
    },
  ];

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="animate-pulse space-y-4">
          <div className="h-10 bg-gray-200 rounded w-1/3"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-8">
        <Link href="/dashboard/account" className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour à mon compte
        </Link>
        <h1 className="text-4xl font-bold text-[#0A192F] mb-2">
          Passez à un plan supérieur
        </h1>
        <p className="text-gray-600 text-lg">
          Débloquez plus d'analyses et accédez à des fonctionnalités avancées
        </p>
      </div>

      {userData && userData.plan_type === 'free' && userData.contracts_used >= 3 && (
        <div className="mb-8 bg-red-50 border border-red-200 rounded-lg p-6">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 bg-red-100 rounded-full p-3">
              <Zap className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-red-900 mb-1">
                Limite d'analyses atteinte
              </h3>
              <p className="text-red-700">
                Vous avez utilisé <strong>{userData.contracts_used} analyses sur 3</strong> ce mois-ci.
                Choisissez un plan ci-dessous pour continuer à analyser vos contrats.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-8">
        {plans.map((plan) => {
          const Icon = plan.icon;
          const isCurrentPlan = userData?.plan_type === plan.planId;

          return (
            <Card
              key={plan.name}
              className={`relative ${
                plan.highlight
                  ? 'border-[#10B981] border-2 shadow-xl scale-105'
                  : 'border-gray-200'
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-[#10B981] text-white px-4 py-1 rounded-full text-sm font-medium">
                    Le plus populaire
                  </span>
                </div>
              )}

              <CardHeader className="text-center pb-8 pt-8">
                <div className={`${plan.color} w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4`}>
                  <Icon className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-2xl font-bold text-[#0A192F] mb-2">
                  {plan.name}
                </CardTitle>
                {isCurrentPlan && (
                  <Badge className="mb-2 bg-gray-100 text-gray-800">
                    Plan actuel
                  </Badge>
                )}
                <p className="text-gray-600 text-sm mb-6">{plan.description}</p>
                <div className="mb-4">
                  {plan.price === 'Sur mesure' ? (
                    <div className="text-3xl font-bold text-[#0A192F]">
                      Sur mesure
                    </div>
                  ) : (
                    <>
                      <span className="text-5xl font-bold text-[#0A192F]">
                        {plan.price}€
                      </span>
                      <span className="text-gray-600 ml-2">/mois</span>
                    </>
                  )}
                </div>
              </CardHeader>

              <CardContent className="pb-8">
                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start">
                      <Check className="h-5 w-5 text-[#10B981] mr-3 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>

                {isCurrentPlan ? (
                  <Button
                    disabled
                    className="w-full bg-gray-300 text-gray-600 cursor-not-allowed"
                    size="lg"
                  >
                    Plan actuel
                  </Button>
                ) : plan.planId === 'entreprise' ? (
                  <Button
                    className="w-full bg-white hover:bg-gray-50 text-[#0A192F] border border-gray-300"
                    size="lg"
                  >
                    Nous contacter
                  </Button>
                ) : (
                  <Link href={`/dashboard/checkout?plan=${plan.planId}`} className="block">
                    <Button
                      className={`w-full ${
                        plan.highlight
                          ? 'bg-[#10B981] hover:bg-[#059669] text-white'
                          : 'bg-white hover:bg-gray-50 text-[#0A192F] border border-gray-300'
                      }`}
                      size="lg"
                    >
                      Choisir ce plan
                    </Button>
                  </Link>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="mt-12 text-center bg-gray-100 rounded-lg p-8">
        <h2 className="text-2xl font-bold text-[#0A192F] mb-4">
          Besoin d'aide pour choisir ?
        </h2>
        <p className="text-gray-600 mb-6">
          Notre équipe est là pour vous aider à trouver le plan qui correspond le mieux à vos besoins.
        </p>
        <Button
          variant="outline"
          size="lg"
          className="text-[#0A192F] border-[#0A192F]"
        >
          Contactez-nous
        </Button>
      </div>
    </div>
  );
}
