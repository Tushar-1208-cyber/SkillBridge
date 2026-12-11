import React from 'react';
import { CalendarCheck, ListPlus, Star, Award } from 'lucide-react';

interface StatsCardsProps {
  totalSessions: number;
  skillsCount: number;
  rating: number;
  creditsEarned: number;
}

export const StatsCards: React.FC<StatsCardsProps> = ({
  totalSessions,
  skillsCount,
  rating,
  creditsEarned,
}) => {
  const cards = [
    {
      title: 'Sessions Completed',
      value: totalSessions,
      icon: CalendarCheck,
      color: 'bg-indigo-50 text-primary border-indigo-100',
    },
    {
      title: 'Skills Offered',
      value: skillsCount,
      icon: ListPlus,
      color: 'bg-violet-50 text-secondary border-violet-100',
    },
    {
      title: 'Average Rating',
      value: rating > 0 ? `${rating} ★` : '0.0 ★',
      icon: Star,
      color: 'bg-amber-50 text-warning border-amber-100',
    },
    {
      title: 'Credits Earning ledger',
      value: `${creditsEarned} cr`,
      icon: Award,
      color: 'bg-cyan-50 text-accent border-cyan-100',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className="glass-card p-5 border border-slate-100 flex items-center justify-between gap-4 select-none hover:scale-[1.01] transition-transform"
          >
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">
                {card.title}
              </span>
              <span className="text-xl md:text-2xl font-extrabold text-slate-800">
                {card.value}
              </span>
            </div>
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 shadow-sm ${card.color}`}>
              <Icon className="w-5 h-5" />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StatsCards;
