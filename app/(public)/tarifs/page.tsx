import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Check } from 'lucide-react';

export default function TarifsPage() {
  const plans = [
    {
      name: 'Solo',
      price: '49',
      description: 'Pour les indépendants et micro-entreprises',
      features: [
        '10 analyses par mois',
        'Analyse IA complète',
        'Export PDF des résultats',
        'Support email',
      ],
      cta: 'Choisir Solo',
      highlight: false,
    },
    {
      name: 'PME',
      price: '149',
      description: 'Pour les PME en croissance',
      features: [
        'Analyses illimitées',
        'Analyse IA avancée',
        'Export PDF et Word',
        'Support prioritaire',
        'Gestion multi-utilisateurs',
        'Historique illimité',
      ],
      cta: 'Choisir PME',
      highlight: true,
    },
    {
      name: 'Entreprise',
      price: 'Sur mesure',
      description: 'Pour les grandes organisations',
      features: [
        'Tout du plan PME',
        'API dédiée',
        'Formation équipe',
        'Account manager dédié',
        'SLA personnalisé',
        'Intégration sur mesure',
      ],
      cta: 'Nous contacter',
      highlight: false,
    },
  ];

  return (
    <div className="w-full">
      <section className="container mx-auto px-4 py-24">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-[#0A192F] mb-6">
            Des tarifs simples et transparents
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Choisissez le plan qui correspond à vos besoins. Changez ou annulez à tout moment.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {plans.map((plan) => (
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
                <CardTitle className="text-2xl font-bold text-[#0A192F] mb-2">
                  {plan.name}
                </CardTitle>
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

                <Link
                  href={
                    plan.name === 'Entreprise'
                      ? '/contact'
                      : `/dashboard/checkout?plan=${plan.name.toLowerCase()}`
                  }
                  className="block"
                >
                  <Button
                    className={`w-full ${
                      plan.highlight
                        ? 'bg-[#10B981] hover:bg-[#059669] text-white'
                        : 'bg-white hover:bg-gray-50 text-[#0A192F] border border-gray-300'
                    }`}
                    size="lg"
                  >
                    {plan.cta}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-16 text-center">
          <p className="text-gray-600 mb-4">
            Toutes les offres incluent 14 jours d'essai gratuit. Aucune carte bancaire requise.
          </p>
          <p className="text-gray-600">
            Des questions ?{' '}
            <Link href="/contact" className="text-[#10B981] hover:text-[#059669] font-medium underline">
              Contactez-nous
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
