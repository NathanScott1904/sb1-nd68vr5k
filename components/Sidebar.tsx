'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Scale, FileText, FolderOpen, User, LogOut } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export function Sidebar() {
  const pathname = usePathname();
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  const navItems = [
    {
      href: '/dashboard',
      label: 'Nouvelle Analyse',
      icon: FileText,
    },
    {
      href: '/dashboard/contracts',
      label: 'Mes Contrats',
      icon: FolderOpen,
    },
    {
      href: '/dashboard/account',
      label: 'Mon Compte',
      icon: User,
    },
  ];

  return (
    <aside className="w-64 bg-[#0A192F] text-white min-h-screen flex flex-col">
      <div className="p-6 border-b border-white/10">
        <Link href="/dashboard" className="flex items-center space-x-2">
          <Scale className="h-6 w-6" />
          <span className="text-xl font-bold">ContratZen</span>
        </Link>
      </div>

      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-[#10B981] text-white'
                      : 'text-gray-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-4 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-white/10 hover:text-white transition-colors w-full"
        >
          <LogOut className="h-5 w-5" />
          <span className="font-medium">Déconnexion</span>
        </button>
      </div>
    </aside>
  );
}
