import React from 'react';
import { Toaster } from 'react-hot-toast';
import './globals.css';

export const metadata = {
  title: 'SkillBridge — Peer-to-Peer Skill Exchange platform',
  description: 'Trade skills instead of money. Learn coding, graphics, languages, instruments and more for free through modern barter knowledge exchanges.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-background min-h-screen text-text-primary">
        {/* Global Toaster for premium micro-animations */}
        <Toaster position="top-right" reverseOrder={false} />
        {children}
      </body>
    </html>
  );
}
