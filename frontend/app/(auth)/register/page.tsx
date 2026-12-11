'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { RegisterWizard } from '../../../components/auth/RegisterWizard';
import { useStore } from '../../../store/useStore';

export default function RegisterPage() {
  const router = useRouter();
  const isAuthenticated = useStore((state) => state.isAuthenticated);

  useEffect(() => {
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-lg bg-white border border-slate-100 shadow-premium rounded-3xl p-8 flex flex-col gap-5 animate-float-slow">
        {/* Header */}
        <div className="flex flex-col gap-1 text-center">
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Join SkillBridge
          </h2>
          <p className="text-sm font-semibold text-text-secondary mt-1">
            Exchange knowledge. Grow without currency.
          </p>
        </div>

        {/* Wizard */}
        <RegisterWizard />

        {/* Divider */}
        <div className="border-t border-slate-100 my-1"></div>

        {/* Actions */}
        <div className="text-center text-xs font-semibold text-text-secondary">
          <span>Already have an account? </span>
          <Link href="/login" className="text-primary hover:text-primary-dark transition-colors">
            Log in here
          </Link>
        </div>
      </div>
    </div>
  );
}
