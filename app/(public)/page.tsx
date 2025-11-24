import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Upload, Bot, Shield, ArrowRight } from 'lucide-react';
import Image from 'next/image';

export default function HomePage() {
  return (
    <div className="w-full">
      <section className="container mx-auto px-4 py-24 text-center">
        <h1 className="text-5xl md:text-6xl font-bold text-[#0A192F] mb-6 leading-tight">
          Analysez vos contrats en 30 secondes, sans juriste.
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
          Notre IA spécialisée en droit français lit vos PDF et vous alerte sur les clauses dangereuses avant que vous ne signiez.
        </p>
        <Link href="/signup">
          <Button size="lg" className="bg-[#10B981] hover:bg-[#059669] text-white text-lg px-8 py-6 h-auto">
            Commencer l'essai gratuit
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </Link>
      </section>

      <section className="bg-gray-50 py-12">
        <div className="container mx-auto px-4">
          <p className="text-center text-sm text-gray-500 mb-8 uppercase tracking-wider">
            Ils nous font confiance
          </p>
          <div className="flex flex-wrap justify-center items-center gap-12 opacity-40">
            <div className="text-2xl font-bold text-gray-400">Forbes</div>
            <div className="text-2xl font-bold text-gray-400">Les Echos</div>
            <div className="text-2xl font-bold text-gray-400">BFM Business</div>
            <div className="text-2xl font-bold text-gray-400">Le Figaro</div>
          </div>
        </div>
      </section>

      <section id="comment-ca-marche" className="container mx-auto px-4 py-24">
        <h2 className="text-4xl font-bold text-center text-[#0A192F] mb-16">
          Comment ça marche ?
        </h2>
        <div className="grid md:grid-cols-3 gap-12">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#10B981]/10 mb-6">
              <Upload className="h-8 w-8 text-[#10B981]" />
            </div>
            <h3 className="text-2xl font-bold text-[#0A192F] mb-4">
              1. Uploadez votre PDF
            </h3>
            <p className="text-gray-600 leading-relaxed">
              Glissez-déposez votre contrat. Formats acceptés : PDF jusqu'à 10 Mo.
            </p>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#10B981]/10 mb-6">
              <Bot className="h-8 w-8 text-[#10B981]" />
            </div>
            <h3 className="text-2xl font-bold text-[#0A192F] mb-4">
              2. Recevez l'analyse IA
            </h3>
            <p className="text-gray-600 leading-relaxed">
              Notre IA lit chaque clause et détecte les risques en 30 secondes chrono.
            </p>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#10B981]/10 mb-6">
              <Shield className="h-8 w-8 text-[#10B981]" />
            </div>
            <h3 className="text-2xl font-bold text-[#0A192F] mb-4">
              3. Signez en toute sérénité
            </h3>
            <p className="text-gray-600 leading-relaxed">
              Vous savez exactement ce que vous signez, sans surprise désagréable.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-[#0A192F] py-24">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center text-white mb-16">
            Ce qu'en disent nos clients
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="bg-white/10 border-white/20">
              <CardContent className="pt-6">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 rounded-full bg-[#10B981] flex items-center justify-center text-white font-bold text-lg">
                    C
                  </div>
                  <div className="ml-4">
                    <p className="font-bold text-white">Clara Dubois</p>
                    <p className="text-sm text-gray-400">CEO, PME Tech</p>
                  </div>
                </div>
                <p className="text-gray-300 leading-relaxed">
                  "J'ai évité de signer un contrat abusif grâce à ContratZen. L'IA a repéré une clause de cession de PI que je n'avais pas vue. Ça m'a sauvé mon business."
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white/10 border-white/20">
              <CardContent className="pt-6">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 rounded-full bg-[#10B981] flex items-center justify-center text-white font-bold text-lg">
                    J
                  </div>
                  <div className="ml-4">
                    <p className="font-bold text-white">Julien Martin</p>
                    <p className="text-sm text-gray-400">DAF, Startup SaaS</p>
                  </div>
                </div>
                <p className="text-gray-300 leading-relaxed">
                  "Avant je payais un avocat 500€ par contrat. Maintenant j'analyse tout en interne en quelques clics. ROI immédiat."
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white/10 border-white/20">
              <CardContent className="pt-6">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 rounded-full bg-[#10B981] flex items-center justify-center text-white font-bold text-lg">
                    S
                  </div>
                  <div className="ml-4">
                    <p className="font-bold text-white">Sophie Leroy</p>
                    <p className="text-sm text-gray-400">Fondatrice, E-commerce</p>
                  </div>
                </div>
                <p className="text-gray-300 leading-relaxed">
                  "Interface ultra simple. En 2 minutes j'ai compris que mon contrat fournisseur était déséquilibré. J'ai pu renégocier sereinement."
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-24 text-center">
        <h2 className="text-4xl font-bold text-[#0A192F] mb-6">
          Prêt à protéger votre entreprise ?
        </h2>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Rejoignez les centaines de PME qui utilisent ContratZen pour signer en toute confiance.
        </p>
        <Link href="/signup">
          <Button size="lg" className="bg-[#10B981] hover:bg-[#059669] text-white text-lg px-8 py-6 h-auto">
            Commencer gratuitement
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </Link>
      </section>
    </div>
  );
}
