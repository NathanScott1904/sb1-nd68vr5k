'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Scale } from 'lucide-react';

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white shadow-sm">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center space-x-2">
          <Scale className="h-6 w-6 text-[#0A192F]" />
          <span className="text-xl font-bold text-[#0A192F]">ContratZen</span>
        </Link>

        <nav className="hidden md:flex items-center space-x-8">
          <Link href="/#comment-ca-marche" className="text-sm font-medium text-gray-700 hover:text-[#0A192F] transition-colors">
            Comment ça marche ?
          </Link>
          <Link href="/tarifs" className="text-sm font-medium text-gray-700 hover:text-[#0A192F] transition-colors">
            Tarifs
          </Link>
        </nav>

        <div className="flex items-center space-x-4">
          <Link href="/login">
            <Button variant="outline" className="border-gray-300 text-gray-700 hover:bg-gray-50">
              Se Connecter
            </Button>
          </Link>
          <Link href="/signup">
            <Button className="bg-[#10B981] hover:bg-[#059669] text-white">
              Essai Gratuit
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
