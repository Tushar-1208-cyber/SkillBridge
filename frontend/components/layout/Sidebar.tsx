'use client';

import React from 'react';
import { Home, Users, Calendar, MessageSquare, Wallet, User, LogOut, Layers } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useStore } from '../../store/useStore';
import { disconnectSocket } from '../../lib/socket';

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, clearAuth } = useStore();

  const handleLogout = () => {
    disconnectSocket();
    clearAuth();
    router.push('/login');
  };

  const navItems = [
    { name: 'Dashboard', icon: Home, link: '/dashboard' },
    { name: 'AI Matches', icon: Users, link: '/matches' },
    { name: 'Sessions', icon: Calendar, link: '/sessions' },
    { name: 'Messages', icon: MessageSquare, link: '/messages' },
    { name: 'Wallet Ledger', icon: Wallet, link: '/wallet' },
    { name: 'My Profile', icon: User, link: `/profile/${user?.username || 'me'}` },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 text-slate-300 flex flex-col justify-between shrink-0 h-screen sticky top-0 hidden md:flex z-20">
      <div className="flex flex-col gap-8 p-6">
        {/* Branding header logo */}
        <div className="flex items-center gap-2 border-b border-slate-800 pb-4">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white shadow shadow-primary/20">
            <Layers className="w-4 h-4" />
          </div>
          <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            SkillBridge
          </span>
        </div>

        {/* Sidebar Nav list links */}
        <nav className="flex flex-col gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname.startsWith(item.link);
            
            return (
              <Link
                key={item.name}
                href={item.link}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-primary text-white shadow-md shadow-primary/20 scale-[1.02]'
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Logout button at bottom */}
      <div className="p-6 border-t border-slate-800">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-slate-400 hover:bg-danger/10 hover:text-danger active:scale-98 transition-all duration-200"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          <span>Log Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
