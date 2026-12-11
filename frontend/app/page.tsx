'use client';

import React from 'react';
import Link from 'next/link';
import * as Icons from 'lucide-react';
import { motion } from 'framer-motion';

export default function LandingPage() {
  const floatingTags = [
    { name: 'Python', color: 'from-blue-500 to-cyan-400', delay: '0s' },
    { name: 'UI/UX Design', color: 'from-violet-500 to-purple-400', delay: '1s' },
    { name: 'Guitar', color: 'from-rose-500 to-pink-400', delay: '2s' },
    { name: 'Spanish', color: 'from-emerald-500 to-teal-400', delay: '3s' },
    { name: 'Yoga', color: 'from-amber-500 to-orange-400', delay: '4s' },
    { name: 'French Cooking', color: 'from-indigo-500 to-blue-400', delay: '5s' },
  ];

  const steps = [
    {
      title: 'Create Profile',
      desc: 'List the skills you are passionate to teach and the topics you are eager to learn.',
      icon: Icons.UserCheck,
      color: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    },
    {
      title: 'AI Compatible Matches',
      desc: 'Our scoring engine connects you with partners who want what you offer, and teach what you need.',
      icon: Icons.Sliders,
      color: 'bg-cyan-50 text-cyan-600 border-cyan-100',
    },
    {
      title: 'Book Sessions & Swap',
      desc: 'Connect in our integrated video workspace. Earn credits by teaching; spend them to learn.',
      icon: Icons.CalendarRange,
      color: 'bg-purple-50 text-purple-600 border-purple-100',
    },
  ];

  const categories = [
    { name: 'Technology & Code', count: '45 skills', icon: Icons.Terminal, color: 'border-indigo-100 bg-indigo-50/20 text-indigo-600' },
    { name: 'Design & Creative', count: '28 skills', icon: Icons.Palette, color: 'border-violet-100 bg-violet-50/20 text-violet-600' },
    { name: 'Music & Instruments', count: '18 skills', icon: Icons.Music, color: 'border-pink-100 bg-pink-50/20 text-pink-600' },
    { name: 'Languages & Speech', count: '14 skills', icon: Icons.Globe, color: 'border-emerald-100 bg-emerald-50/20 text-emerald-600' },
    { name: 'Health & Fitness', count: '22 skills', icon: Icons.Dumbbell, color: 'border-rose-100 bg-rose-50/20 text-rose-600' },
    { name: 'Cooking & Baking', count: '12 skills', icon: Icons.ChefHat, color: 'border-amber-100 bg-amber-50/20 text-amber-600' },
    { name: 'Business & Finance', count: '20 skills', icon: Icons.Briefcase, color: 'border-cyan-100 bg-cyan-50/20 text-cyan-600' },
    { name: 'Fine Arts & Craft', count: '16 skills', icon: Icons.Brush, color: 'border-fuchsia-100 bg-fuchsia-50/20 text-fuchsia-600' },
    { name: 'DSLR Photography', count: '10 skills', icon: Icons.Camera, color: 'border-sky-100 bg-sky-50/20 text-sky-600' },
    { name: 'Writing & Blogging', count: '15 skills', icon: Icons.PenTool, color: 'border-orange-100 bg-orange-50/20 text-orange-600' },
  ];

  const testimonials = [
    {
      name: 'Aditya Sen',
      role: 'Software Engineer',
      quote: "I taught Python coding to Maya, and in exchange, she gave me 3 guitar lessons. We didn't spend a single cent, and the experience was simply outstanding!",
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    },
    {
      name: 'Maya Lin',
      role: 'Music Tutor',
      quote: 'The AI matching on SkillBridge is incredible. It paired me with Aditya instantly. I was able to build my portfolio site while helping him strum his first chords.',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    },
    {
      name: 'Sarah Dupoint',
      role: 'Culinary Blogger',
      quote: 'Being able to barter french cooking lessons for marketing guidance saved me thousands. The video workspace and shared notes sync made the sessions highly interactive!',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white shadow shadow-primary/20">
            <Icons.Layers className="w-4 h-4" />
          </div>
          <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            SkillBridge
          </span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-text-secondary">
          <a href="#how" className="hover:text-primary transition-colors">How It Works</a>
          <a href="#categories" className="hover:text-primary transition-colors">Skills Catalog</a>
          <a href="#testimonials" className="hover:text-primary transition-colors">Community</a>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login" className="btn-ghost px-4 py-2 text-xs font-bold">
            Log In
          </Link>
          <Link href="/register" className="btn-primary text-xs px-5 py-2.5 shadow-md shadow-primary/10">
            Get Started
          </Link>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="relative px-6 py-20 md:py-28 max-w-7xl mx-auto flex flex-col items-center text-center gap-8 overflow-visible">
        {/* Animated Floating skill badges */}
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
          {floatingTags.map((tag, idx) => (
            <div
              key={idx}
              className={`absolute hidden md:inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-white shadow-premium border border-slate-100/50 animate-float-slow`}
              style={{
                top: `${20 + idx * 12}%`,
                left: idx % 2 === 0 ? `${10 + idx * 3}%` : 'auto',
                right: idx % 2 !== 0 ? `${10 + idx * 3}%` : 'auto',
                animationDelay: tag.delay,
              }}
            >
              <span className={`w-2.5 h-2.5 rounded-full bg-gradient-to-r ${tag.color}`} />
              <span className="text-slate-700">{tag.name}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-4 max-w-3xl z-10">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight text-slate-900">
            Trade Skills.{' '}
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Learn for Free.
            </span>
          </h1>
          <p className="text-base md:text-xl text-text-secondary leading-relaxed max-w-2xl mx-auto">
            Trade your knowledge directly with others instead of cash. Master programming, UX design, languages, instruments, and cooking—all through a mutual barter economy.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 z-10">
          <Link href="/register" className="btn-primary px-8 py-4 shadow-lg shadow-primary/20 text-sm">
            Start Exchanging
          </Link>
          <a href="#how" className="btn-outline px-8 py-4 text-sm">
            See How It Works
          </a>
        </div>
      </section>

      {/* STATS BAR */}
      <section className="bg-white border-y border-slate-100 py-10 w-full">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 px-6 text-center">
          <div className="flex flex-col gap-1">
            <span className="text-3xl font-extrabold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">5,000+</span>
            <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">Active Users</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-3xl font-extrabold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">12,000+</span>
            <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">Completed Sessions</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-3xl font-extrabold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">200+</span>
            <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">Skill Categories</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-3xl font-extrabold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">4.9★</span>
            <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">User Satisfaction</span>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="py-20 md:py-28 max-w-7xl mx-auto px-6 flex flex-col gap-12 w-full">
        <div className="text-center flex flex-col gap-2 max-w-xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900">How It Works</h2>
          <p className="text-sm text-text-secondary leading-relaxed">
            Four simple phases to barter knowledge, secure credit multipliers and start learning.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div key={idx} className="glass-card p-8 flex flex-col gap-4 text-center items-center hover:scale-[1.02] transition-transform duration-300">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border shadow-sm ${step.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mt-2">{step.title}</h3>
                <p className="text-sm text-text-secondary leading-relaxed">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CATEGORIES GRID */}
      <section id="categories" className="py-20 bg-white border-y border-slate-100 w-full">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-12">
          <div className="text-center flex flex-col gap-2 max-w-xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900">Explore Categories</h2>
            <p className="text-sm text-text-secondary leading-relaxed">
              Find partners offering skills in technologies, designs, music, photography and writing.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {categories.map((cat, idx) => {
              const Icon = cat.icon;
              return (
                <div
                  key={idx}
                  className="p-5 border border-slate-100 rounded-2xl hover:border-primary/30 hover:shadow-premium transition-all duration-300 flex flex-col gap-3 group cursor-pointer bg-slate-50/50"
                >
                  <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shadow-sm ${cat.color} group-hover:scale-105 transition-transform`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-slate-900">{cat.name}</span>
                    <span className="text-[10px] text-text-muted font-semibold mt-0.5">{cat.count}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="testimonials" className="py-20 md:py-28 max-w-7xl mx-auto px-6 flex flex-col gap-12 w-full">
        <div className="text-center flex flex-col gap-2 max-w-xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900">Success Stories</h2>
          <p className="text-sm text-text-secondary leading-relaxed">
            Read what developers, musicians, and marketers say about our barter community.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((t, idx) => (
            <div key={idx} className="glass-card p-8 flex flex-col justify-between gap-6 hover:scale-[1.01] transition-transform">
              <p className="text-sm text-text-secondary italic leading-relaxed">
                "{t.quote}"
              </p>
              <div className="flex items-center gap-3">
                <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full object-cover shadow border border-white" />
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-slate-900">{t.name}</span>
                  <span className="text-[10px] text-text-muted font-bold">{t.role}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="py-16 md:py-24 bg-gradient-to-br from-primary to-secondary w-full text-white text-center flex flex-col items-center justify-center px-6 gap-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-slate-950/10 pointer-events-none" />
        <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight z-10 leading-tight">
          Ready to Start Learning?
        </h2>
        <p className="text-sm md:text-lg text-white/80 max-w-xl leading-relaxed z-10">
          Create your account today, claim your 100 free welcome credits, list your expertise, and swap skills completely for free.
        </p>
        <Link
          href="/register"
          className="btn-primary bg-white text-primary hover:bg-slate-50 border border-white shadow-xl shadow-slate-900/10 z-10 px-8 py-3.5 text-sm font-bold mt-2"
        >
          Sign Up for Free
        </Link>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-900 text-white py-12 px-6 border-t border-slate-800">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center">
              <Icons.Layers className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight">SkillBridge</span>
          </div>
          <div className="flex gap-8 text-xs font-semibold text-slate-400">
            <a href="#how" className="hover:text-white transition-colors">How It Works</a>
            <a href="#categories" className="hover:text-white transition-colors">Skills Catalog</a>
            <a href="/login" className="hover:text-white transition-colors">Barter Wallet</a>
          </div>
          <p className="text-[10px] text-slate-500 font-medium">
            © {new Date().getFullYear()} SkillBridge Inc. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
