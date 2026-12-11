'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Loader2, Plus, Sparkles, MessageSquare, Search, Award } from 'lucide-react';
import toast from 'react-hot-toast';
import { useStore } from '../../../store/useStore';
import api from '../../../lib/api';
import { StatsCards } from '../../../components/dashboard/StatsCards';
import { TopMatches } from '../../../components/dashboard/TopMatches';
import { UpcomingSessions } from '../../../components/dashboard/UpcomingSessions';
import { RecentMessages } from '../../../components/dashboard/RecentMessages';

export default function DashboardPage() {
  const { user } = useStore();
  const [loading, setLoading] = useState(true);

  // Stateful aggregations
  const [matches, setMatches] = useState<any[]>([]);
  const [upcomingSessions, setUpcomingSessions] = useState<any[]>([]);
  const [conversations, setConversations] = useState<any[]>([]);
  const [creditsEarned, setCreditsEarned] = useState(0);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        // Fetch matches
        const matchesRes = await api.get('/matches');
        setMatches(matchesRes.data.data || []);

        // Fetch upcoming sessions
        const sessionsRes = await api.get('/sessions?status=upcoming');
        setUpcomingSessions(sessionsRes.data.data || []);

        // Fetch conversations
        const convsRes = await api.get('/messages/conversations');
        setConversations(convsRes.data.data || []);

        // Fetch wallet stats for cumulative earnings
        const walletRes = await api.get('/credits/stats');
        setCreditsEarned(walletRes.data.data?.summary?.totalEarned || 0);

      } catch (err) {
        console.error('Failed to load dashboard parameters');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 w-full">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <span className="text-sm font-semibold text-text-secondary animate-pulse">
          Building your dashboard...
        </span>
      </div>
    );
  }

  // Greeting helper based on local time
  const getGreeting = () => {
    const hrs = new Date().getHours();
    if (hrs < 12) return 'Good morning';
    if (hrs < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const skillsCount = user?.skillsOffered?.length || 0;

  return (
    <div className="flex flex-col gap-6 md:gap-8 w-full">
      {/* Welcome header + credits badge */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4 select-none">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800">
            {getGreeting()}, {user?.fullName.split(' ')[0]}! 👋
          </h1>
          <p className="text-xs text-text-secondary font-medium mt-0.5">
            Here's a summary of your SkillBridge learning progress and matches today.
          </p>
        </div>

        <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary/10 to-secondary/10 border border-indigo-100 rounded-2xl shadow-sm self-start">
          <Award className="w-5 h-5 text-primary animate-pulse" />
          <span className="text-xs font-bold text-indigo-700 leading-none">
            {user?.creditBalance} cr available
          </span>
        </div>
      </div>

      {/* Stats Cards Row */}
      <StatsCards
        totalSessions={user?.totalSessions || 0}
        skillsCount={skillsCount}
        rating={user?.avgRating || 0}
        creditsEarned={creditsEarned}
      />

      {/* Quick Action buttons */}
      <div className="glass-card p-6 flex flex-col gap-4 border border-slate-100 select-none">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
          Quick Actions Workspace
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Link
            href="/matches"
            className="flex items-center justify-center gap-2 p-3 bg-slate-50 border border-slate-200/60 hover:bg-primary hover:text-white rounded-xl text-xs font-bold text-slate-700 hover:border-primary active:scale-[0.98] transition-all duration-200 group"
          >
            <Search className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" />
            <span>Discover Matches</span>
          </Link>
          <Link
            href="/sessions"
            className="flex items-center justify-center gap-2 p-3 bg-slate-50 border border-slate-200/60 hover:bg-secondary hover:text-white rounded-xl text-xs font-bold text-slate-700 hover:border-secondary active:scale-[0.98] transition-all duration-200 group"
          >
            <Plus className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" />
            <span>Book Swap Session</span>
          </Link>
          <Link
            href="/messages"
            className="flex items-center justify-center gap-2 p-3 bg-slate-50 border border-slate-200/60 hover:bg-accent hover:text-white rounded-xl text-xs font-bold text-slate-700 hover:border-accent active:scale-[0.98] transition-all duration-200 group"
          >
            <MessageSquare className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" />
            <span>Send Message</span>
          </Link>
          <Link
            href={`/profile/${user?.username}`}
            className="flex items-center justify-center gap-2 p-3 bg-slate-50 border border-slate-200/60 hover:bg-slate-900 hover:text-white rounded-xl text-xs font-bold text-slate-700 hover:border-slate-900 active:scale-[0.98] transition-all duration-200 group"
          >
            <Award className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" />
            <span>My Swap Skills</span>
          </Link>
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="grid md:grid-cols-3 gap-6 md:gap-8 w-full">
        {/* Left column (2/3 width) matches and upcoming sessions */}
        <div className="md:col-span-2 flex flex-col gap-6 md:gap-8">
          {/* Top Matches Carousel */}
          <TopMatches matches={matches} />

          {/* Upcoming Sessions List */}
          <UpcomingSessions sessions={upcomingSessions} />
        </div>

        {/* Right column (1/3 width) recent conversations list */}
        <div className="flex flex-col gap-6">
          {/* Recent Messages list */}
          <RecentMessages conversations={conversations} />
        </div>
      </div>
    </div>
  );
}
