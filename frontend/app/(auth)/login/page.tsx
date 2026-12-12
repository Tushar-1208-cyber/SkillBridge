'use client';

import React, { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { LoginForm } from '../../../components/auth/LoginForm';
import { GoogleOAuthButton } from '../../../components/auth/GoogleOAuthButton';
import { useStore } from '../../../store/useStore';
import { initSocket } from '../../../lib/socket';

export default function LoginPage() {
  return (
    <React.Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <LoginContent />
    </React.Suspense>
  );
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, setAuth } = useStore();

  useEffect(() => {
    // 1. If user is already authenticated, auto-redirect to dashboard
    if (isAuthenticated) {
      router.push('/dashboard');
      return;
    }

    // 2. Check for hash parameters (handles Google OAuth redirection)
    const hash = window.location.hash;
    if (hash && hash.startsWith('#token=')) {
      const token = hash.split('#token=')[1];
      if (token) {
        // Fetch user info with the accessToken
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
        fetch(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        })
          .then((res) => res.json())
          .then((data) => {
            if (data.success) {
              setAuth(data.data, token);
              initSocket(token);
              toast.success('Signed in with Google successfully!');
              router.push('/dashboard');
            } else {
              toast.error('Google session retrieval failed.');
            }
          })
          .catch(() => {
            toast.error('An error occurred during Google authentication.');
          });
      }
    }

    // 3. Handle query param toast notices
    if (searchParams.get('registered') === 'true') {
      toast.success('Registration successful! Please check your email to verify your account before logging in.', { duration: 6000 });
    }
    if (searchParams.get('session') === 'expired') {
      toast.error('Your session has expired. Please log in again.');
    }
    if (searchParams.get('resetSuccess') === 'true') {
      toast.success('Your password has been successfully reset! You can now log in.');
    }
  }, [isAuthenticated, router, searchParams]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-md bg-white border border-slate-100 shadow-premium rounded-3xl p-8 flex flex-col gap-6 animate-float-slow">
        {/* Branding header */}
        <div className="flex flex-col gap-1.5 text-center">
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            SkillBridge
          </h2>
          <p className="text-sm font-semibold text-text-secondary mt-1">
            Sign in to start trading skills
          </p>
        </div>

        {/* Credentials Form */}
        <LoginForm />

        {/* Visual Divider */}
        <div className="relative flex items-center my-1 select-none">
          <div className="flex-grow border-t border-slate-100"></div>
          <span className="flex-shrink mx-4 text-xs font-bold text-text-muted uppercase tracking-wider">or</span>
          <div className="flex-grow border-t border-slate-100"></div>
        </div>

        {/* Google SSO button */}
        <GoogleOAuthButton />

        {/* Actions bar */}
        <div className="text-center text-xs font-semibold text-text-secondary mt-2">
          <span>Don't have an account? </span>
          <Link href="/register" className="text-primary hover:text-primary-dark transition-colors">
            Sign up for free
          </Link>
        </div>
      </div>
    </div>
  );
}
