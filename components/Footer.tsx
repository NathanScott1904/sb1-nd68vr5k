import Link from 'next/link';

export function Footer() {
  return (
    <footer className="w-full bg-[#0A192F] text-white py-12">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <div className="text-sm text-gray-400">
            © 2025 ContratZen. Tous droits réservés.
          </div>

          <nav className="flex space-x-6">
            <Link href="/mentions-legales" className="text-sm text-gray-400 hover:text-white transition-colors">
              Mentions Légales
            </Link>
            <Link href="/cgu" className="text-sm text-gray-400 hover:text-white transition-colors">
              CGU
            </Link>
            <Link href="/contact" className="text-sm text-gray-400 hover:text-white transition-colors">
              Contact
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
