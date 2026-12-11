'use client';

import React from 'react';
import { Home, Users, Calendar, MessageSquare, Wallet } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export const MobileBottomNav: React.FC = () => {
  const pathname = usePathname();

  const navItems = [
    { name: 'Dashboard', icon: Home, link: '/dashboard' },
    { name: 'Matches', icon: Users, link: '/matches' },
    { name: 'Sessions', icon: Calendar, link: '/sessions' },
    { name: 'Messages', icon: MessageSquare, link: '/messages' },
    { name: 'Wallet', icon: Wallet, link: '/wallet' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-100 flex items-center justify-around h-16 md:hidden shadow-lg shadow-slate-900/10 px-4">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = pathname.startsWith(item.link);

        return (
          <Link
            key={item.name}
            href={item.link}
            className={`flex flex-col items-center justify-center gap-1 flex-1 py-1 transition-all ${
              isActive ? 'text-primary scale-105' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Icon className="w-5 h-5 shrink-0" />
            <span className="text-[10px] font-bold tracking-tight">{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );
};

export default MobileBottomNav;
