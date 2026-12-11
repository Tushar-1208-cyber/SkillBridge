'use client';

import React from 'react';
import Link from 'next/navigation';
import { HelpCircle } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 gap-4 select-none">
      <div className="w-16 h-16 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-primary shadow-sm animate-bounce">
        <HelpCircle className="w-8 h-8" />
      </div>
      <div className="flex flex-col gap-2 text-center max-w-sm">
        <h2 className="text-2xl font-extrabold text-slate-900">Page Not Found</h2>
        <p className="text-sm text-text-secondary leading-relaxed">
          The page you are looking for does not exist or has been relocated to another workspace.
        </p>
      </div>
      <a
        href="/dashboard"
        className="btn-primary mt-2 text-xs font-semibold px-6 py-2.5 shadow-md shadow-primary/20"
      >
        Go to Dashboard
      </a>
    </div>
  );
}
