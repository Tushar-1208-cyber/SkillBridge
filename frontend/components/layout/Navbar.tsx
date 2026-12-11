'use client';

import React from 'react';
import { Layers } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NotificationBell } from './NotificationBell';
import { UserAvatar } from '../shared/UserAvatar';
import { useStore } from '../../store/useStore';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const { user } = useStore();

  const getPageTitle = () => {
    if (pathname.includes('/dashboard')) return 'Dashboard';
    if (pathname.includes('/matches')) return 'AI Matches Finder';
    if (pathname.includes('/sessions')) return 'Booked Sessions';
    if (pathname.includes('/messages')) return 'Exchange Messages';
    if (pathname.includes('/wallet')) return 'Credit Wallet';
    if (pathname.includes('/profile')) return 'User Profile';
    return 'SkillBridge';
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6 shadow-sm">
      {/* Route title page description */}
      <div className="flex items-center gap-3">
        <div className="md:hidden w-8 h-8 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white shadow shadow-primary/20">
          <Layers className="w-4 h-4" />
        </div>
        <h2 className="text-lg font-bold tracking-tight text-slate-800 hidden md:block">
          {getPageTitle()}
        </h2>
      </div>

      <div className="flex items-center gap-4">
        {/* Amber gold coin credit balance box */}
        {user && (
          <Link
            href="/wallet"
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100/70 border border-amber-100 transition-colors shadow-sm select-none"
          >
            <svg
              className="w-4 h-4 text-warning animate-spin-slow"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 8v8M9 12h6" />
            </svg>
            <span className="font-mono text-xs font-bold text-amber-700">
              {user.creditBalance} cr
            </span>
          </Link>
        )}

        {/* Notifications portal bell */}
        <NotificationBell />

        {/* Profile initials shortcut avatar */}
        {user && (
          <Link href={`/profile/${user.username}`} className="hover:opacity-95 transition-opacity">
            <UserAvatar fullName={user.fullName} avatarUrl={user.avatarUrl} size="sm" />
          </Link>
        )}
      </div>
    </header>
  );
};

export default Navbar;
