'use client';

import React from 'react';
import { ProtectedRoute } from '../../components/shared/ProtectedRoute';
import { Sidebar } from '../../components/layout/Sidebar';
import { Navbar } from '../../components/layout/Navbar';
import { MobileBottomNav } from '../../components/layout/MobileBottomNav';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <div className="flex min-h-screen bg-slate-50 overflow-hidden">
        {/* Left Desktop Navigation Sidebar */}
        <Sidebar />

        {/* Right Main workspace */}
        <div className="flex-1 flex flex-col min-h-screen pb-16 md:pb-0 overflow-y-auto">
          {/* Top Header navbar */}
          <Navbar />

          {/* Primary page contents */}
          <main className="flex-grow p-6 md:p-8 animate-fadeIn max-w-7xl w-full mx-auto">
            {children}
          </main>
        </div>

        {/* Bottom Navigation for Mobile Devices */}
        <MobileBottomNav />
      </div>
    </ProtectedRoute>
  );
}
