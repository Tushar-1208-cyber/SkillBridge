'use client';

import React, { useState, useEffect } from 'react';
import { Loader2, Wallet, ArrowUpRight, ArrowDownLeft, Calendar, ShieldCheck, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useStore } from '../../../store/useStore';
import api from '../../../lib/api';
import { formatTimeAgo } from '../../../lib/utils';

export default function WalletPage() {
  const { user } = useStore();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'ALL' | 'EARNED' | 'SPENT'>('ALL');
  
  // Ledger states
  const [transactions, setTransactions] = useState<any[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [summary, setSummary] = useState({ totalEarned: 0, totalSpent: 0 });

  useEffect(() => {
    const fetchWalletDetails = async () => {
      try {
        setLoading(true);

        // Fetch paginated transactions
        const txnTypeFilter = activeTab === 'ALL' ? '' : `?type=${activeTab.toLowerCase()}`;
        const txResponse = await api.get(`/credits/transactions${txnTypeFilter}`);
        setTransactions(txResponse.data.data || []);

        // Fetch wallet stats charts and summaries
        const statsResponse = await api.get('/credits/stats');
        setChartData(statsResponse.data.data.stats || []);
        setSummary(statsResponse.data.data.summary || { totalEarned: 0, totalSpent: 0 });

      } catch (err) {
        toast.error('Failed to load credit wallet details.');
      } finally {
        setLoading(false);
      }
    };

    fetchWalletDetails();
  }, [activeTab]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 w-full">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <span className="text-sm font-semibold text-text-secondary animate-pulse">Checking wallet balance...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 md:gap-8 w-full max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-0.5 border-b border-slate-100 pb-4 select-none">
        <h1 className="text-2xl font-extrabold text-slate-800 flex items-center gap-2">
          <Wallet className="w-6 h-6 text-primary" />
          <span>My Credit Wallet</span>
        </h1>
        <p className="text-xs text-text-secondary mt-0.5">
          Review your running balance ledger, cumulative stats, and exchange barters history.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 items-start w-full">
        {/* Left Column - Hero Balance Card & Summaries */}
        <div className="flex flex-col gap-6">
          {/* Animated Gold Coin Balance Card */}
          <div className="p-8 bg-gradient-to-br from-slate-900 to-slate-950 text-white rounded-3xl shadow-xl relative overflow-hidden select-none flex flex-col items-center justify-center text-center gap-4 border border-slate-800">
            {/* Spinning Amber Gold Coin SVG */}
            <div className="w-20 h-20 rounded-full bg-warning/10 flex items-center justify-center border border-warning/30 shadow-inner animate-spin-slow">
              <svg className="w-12 h-12 text-warning" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v8M9 12h6" />
              </svg>
            </div>
            
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">SkillBridge Balance</span>
              <span className="text-4xl font-extrabold font-mono text-warning tracking-tight mt-1">
                {user?.creditBalance} cr
              </span>
              <span className="text-[10px] text-slate-500 font-bold tracking-wide mt-2">
                1 Credit = 1 Minute of Swap learning
              </span>
            </div>
          </div>

          {/* Quick Ledger Summaries Grid */}
          <div className="grid grid-cols-2 gap-4 select-none">
            <div className="glass-card p-4 border border-slate-100 flex flex-col gap-1">
              <span className="text-[9px] font-bold text-text-secondary uppercase tracking-wider">Total Earned</span>
              <span className="text-lg font-extrabold text-success font-mono">+{summary.totalEarned} cr</span>
            </div>
            <div className="glass-card p-4 border border-slate-100 flex flex-col gap-1">
              <span className="text-[9px] font-bold text-text-secondary uppercase tracking-wider">Total Spent</span>
              <span className="text-lg font-extrabold text-danger font-mono">-{summary.totalSpent} cr</span>
            </div>
          </div>

          {/* How to earn details card */}
          <div className="glass-card p-5 border border-slate-100 flex flex-col gap-3.5 select-none">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">How to Earn credits?</h4>
            <div className="flex flex-col gap-3 text-xs text-text-secondary font-medium">
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-primary font-bold shrink-0">1</span>
                <span className="leading-relaxed">**Teach a session**: Earn **+50 credits** for every 1-hour session conducted.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-lg bg-violet-50 border border-violet-100 flex items-center justify-center text-secondary font-bold shrink-0">2</span>
                <span className="leading-relaxed">**Receive 5-Star Reviews**: Claim a **+10 credit** bonus for top feedback.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-lg bg-amber-50 border border-amber-100 flex items-center justify-center text-warning font-bold shrink-0">3</span>
                <span className="leading-relaxed">**Initial signups**: Gifted **+100 credits** as a welcome multiplier.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Bar Charts & Ledger Log Lists */}
        <div className="md:col-span-2 flex flex-col gap-6 md:gap-8">
          {/* Recharts Bar Chart of Activity */}
          <div className="glass-card p-6 border border-slate-100 flex flex-col gap-4 select-none">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
              Weekly Activity (Last 4 Weeks)
            </h3>
            
            <div className="w-full h-64 mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} fontWeight={600} />
                  <YAxis stroke="#94A3B8" fontSize={10} fontWeight={600} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 600 }} />
                  <Bar dataKey="earned" name="Credits Earned" fill="#10B981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="spent" name="Credits Spent" fill="#EF4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Transaction Ledger list */}
          <div className="glass-card p-6 border border-slate-100 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-3">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide select-none">
                Transaction History Ledger
              </h3>
              
              {/* Tab Filters */}
              <div className="flex border border-slate-100 rounded-xl p-0.5 bg-slate-50/50 select-none">
                {[
                  { label: 'All', value: 'ALL' },
                  { label: 'Earned', value: 'EARNED' },
                  { label: 'Spent', value: 'SPENT' },
                ].map((t) => (
                  <button
                    key={t.value}
                    onClick={() => setActiveTab(t.value as any)}
                    className={`px-3 py-1 text-[10px] font-bold rounded-lg transition-all leading-none ${
                      activeTab === t.value
                        ? 'bg-white text-primary shadow-sm border border-slate-200/40'
                        : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* List */}
            <div className="flex flex-col gap-3">
              {transactions.map((tx) => {
                const isEarning = tx.amount > 0;
                const timeAgo = formatTimeAgo(tx.createdAt);

                return (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between p-3.5 bg-slate-50/30 border border-slate-100 rounded-2xl hover:scale-[1.002] transition-all gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 shadow-sm ${
                        isEarning
                          ? 'bg-emerald-50 border-emerald-100 text-emerald-600'
                          : 'bg-rose-50 border-rose-100 text-rose-600'
                      }`}>
                        {isEarning ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownLeft className="w-5 h-5" />}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs font-extrabold text-slate-800 leading-snug truncate">
                          {tx.reason}
                        </span>
                        <span className="text-[9px] text-text-muted font-bold tracking-tight mt-1 select-none">
                          {timeAgo} • Balance After: {tx.balanceAfter} cr
                        </span>
                      </div>
                    </div>

                    <span className={`font-mono text-sm font-bold shrink-0 ${isEarning ? 'text-success' : 'text-danger'}`}>
                      {isEarning ? `+${tx.amount}` : `${tx.amount}`} cr
                    </span>
                  </div>
                );
              })}

              {transactions.length === 0 && (
                <div className="text-center py-10 text-xs text-text-muted italic select-none">
                  No transaction log records in this tab category.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
