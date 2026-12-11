'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ForgotPasswordForm } from '../../../components/auth/ForgotPasswordForm';
import { useStore } from '../../../store/useStore';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const isAuthenticated = useStore((state) => state.isAuthenticated);

  useEffect(() => {
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-md bg-white border border-slate-100 shadow-premium rounded-3xl p-8 flex flex-col gap-6 animate-float-slow">
        {/* Form */}
        <ForgotPasswordForm />
      </div>
    </div>
  );
}
