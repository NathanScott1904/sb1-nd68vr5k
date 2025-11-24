'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { Crown, TrendingUp, Zap, CheckCircle } from 'lucide-react';

type UserData = {
  email: string;
  plan_type: string;
  contracts_used: number;
  contracts_limit: number;
  current_period_end: string;
  stripe_customer_id: string | null;
};

export default function AccountPage() {
  const searchParams = useSearchParams();
  const upgraded = searchParams.get('upgraded') === 'true';
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSuccess, setShowSuccess] = useState(upgraded);

  useEffect(() => {
    const fetchUserData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: userProfile } = await supabase
          .from('users')
          .select('stripe_customer_id')
          .eq('id', user.id)
          .maybeSingle();

        const { data: subscription } = await supabase
          .from('subscriptions')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        setUserData({
          email: user.email || '',
          plan_type: subscription?.plan_type || 'free',
          contracts_used: subscription?.contracts_used || 0,
          contracts_limit: subscription?.contracts_limit || 3,
          current_period_end: subscription?.current_period_end || '',
          stripe_customer_id: userProfile?.stripe_customer_id || null
        });
      }
      setLoading(false);
    };

    fetchUserData();

    if (showSuccess) {
      setTimeout(() => setShowSuccess(false), 5000);
    }
  }, [showSuccess]);

  const planNames: Record<string, string> = {
    'free': 'Gratuit',
    'solo': 'Solo',
    'pme': 'PME'
  };

  const planColors: Record<string, string> = {
    'free': 'bg-gray-100 text-gray-800',
    'solo': 'bg-blue-100 text-blue-800',
    'pme': 'bg-[#10B981] text-white'
  };

  const planIcons: Record<string, any> = {
    'free': Zap,
    'solo': TrendingUp,
    'pme': Crown
  };

  const handleManageBilling = async () => {
    if (!userData?.stripe_customer_id) return;

    try {
      const response = await fetch('/api/stripe/portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: (await supabase.auth.getUser()).data.user?.id }),
      });

      const data = await response.json();

      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error('Portal error:', error);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="animate-pulse space-y-4">
          <div className="h-10 bg-gray-200 rounded w-1/3"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {showSuccess && (
        <div className="mb-6 bg-[#10B981]/10 border border-[#10B981] rounded-lg p-4">
          <div className="flex items-center gap-3">
            <CheckCircle className="h-6 w-6 text-[#10B981]" />
            <div>
              <h3 className="font-semibold text-[#0A192F]">Abonnement activé avec succès !</h3>
              <p className="text-gray-700 text-sm">Vous pouvez maintenant profiter de toutes les fonctionnalités de votre nouveau plan.</p>
            </div>
          </div>
        </div>
      )}

      <div className="mb-8">
        <h1 className="text-4xl font-bold text-[#0A192F] mb-2">
          Mon Compte
        </h1>
        <p className="text-gray-600 text-lg">
          Gérez vos informations personnelles
        </p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Informations du compte</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                Email
              </label>
              <div className="text-gray-900 bg-gray-50 px-4 py-2 rounded-md border border-gray-200">
                {userData?.email}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Abonnement</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {userData && planIcons[userData.plan_type] && (
                  <div className={`p-2 rounded-lg ${planColors[userData.plan_type]}`}>
                    {(() => {
                      const Icon = planIcons[userData.plan_type];
                      return <Icon className="h-5 w-5" />;
                    })()}
                  </div>
                )}
                <div>
                  <h3 className="text-lg font-semibold text-[#0A192F]">
                    Plan {userData && planNames[userData.plan_type]}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {userData && userData.plan_type === 'free' && 'Version d\'essai limitée'}
                    {userData && userData.plan_type === 'solo' && 'Pour les indépendants'}
                    {userData && userData.plan_type === 'pme' && 'Pour les PME en croissance'}
                  </p>
                </div>
              </div>
              {userData && (
                <Badge className={planColors[userData.plan_type]}>
                  {planNames[userData.plan_type]}
                </Badge>
              )}
            </div>

            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">Analyses ce mois-ci</span>
                <span className="text-lg font-bold text-[#0A192F]">
                  {userData?.contracts_used} / {userData && userData.contracts_limit === -1 ? '∞' : userData?.contracts_limit}
                </span>
              </div>
              {userData && userData.contracts_limit !== -1 && (
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div
                    className="bg-[#10B981] h-2.5 rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min((userData.contracts_used / userData.contracts_limit) * 100, 100)}%`
                    }}
                  ></div>
                </div>
              )}
              {userData && new Date(userData.current_period_end) > new Date() && (
                <p className="text-xs text-gray-600">
                  Réinitialisation le {new Date(userData.current_period_end).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              )}
            </div>

            {userData && userData.plan_type === 'free' && (
              <div className="pt-4 border-t border-gray-200">
                <div className="bg-[#10B981]/10 border border-[#10B981]/20 rounded-lg p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <Crown className="h-5 w-5 text-[#10B981] mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-[#0A192F] mb-1">
                        Passez à un plan supérieur
                      </h4>
                      <p className="text-sm text-gray-700 mb-3">
                        Débloquez plus d\'analyses et accédez à des fonctionnalités avancées pour booster votre activité.
                      </p>
                      <Link href="/dashboard/upgrade">
                        <Button className="bg-[#10B981] hover:bg-[#059669] text-white">
                          <Crown className="h-4 w-4 mr-2" />
                          Voir les offres
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {userData && userData.plan_type !== 'free' && (
              <div className="pt-4 border-t border-gray-200">
                <div className="space-y-2">
                  <Button onClick={handleManageBilling} variant="outline" className="w-full">
                    Gérer mon abonnement
                  </Button>
                  <Link href="/dashboard/upgrade" className="block">
                    <Button variant="outline" className="w-full">
                      Changer de plan
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
