import React from 'react';
import Link from 'next/link';
import { Sparkles, ArrowRight } from 'lucide-react';
import { UserAvatar } from '../shared/UserAvatar';
import { SkillBadge } from '../shared/SkillBadge';

interface TopMatchesProps {
  matches: any[];
}

export const TopMatches: React.FC<TopMatchesProps> = ({ matches }) => {
  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="flex justify-between items-center select-none">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-primary animate-pulse" />
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
            Top Matches For You
          </h3>
        </div>
        <Link
          href="/matches"
          className="text-xs font-bold text-primary hover:text-primary-dark transition-colors flex items-center gap-0.5"
        >
          <span>View All Matches</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Horizontal Carousel scroll list */}
      <div className="flex gap-4 overflow-x-auto pb-2 p-1 max-w-full">
        {matches.slice(0, 3).map((match: any) => (
          <div
            key={match.user.id}
            className="w-80 shrink-0 bg-white border border-slate-100 p-5 rounded-2xl shadow-premium flex flex-col gap-4 hover:scale-[1.01] transition-transform"
          >
            <div className="flex items-center gap-3">
              <UserAvatar fullName={match.user.fullName} avatarUrl={match.user.avatarUrl} size="md" />
              <div className="flex-1 flex flex-col min-w-0">
                <span className="text-sm font-extrabold text-slate-800 truncate">{match.user.fullName}</span>
                <span className="text-[10px] text-text-muted font-bold tracking-tight">@{match.user.username}</span>
              </div>
              
              {/* Score Indicator Ring */}
              <div className="relative shrink-0 flex items-center justify-center">
                <svg className="w-9 h-9" viewBox="0 0 36 36">
                  <path
                    className="text-slate-100"
                    strokeWidth="3"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-primary"
                    strokeDasharray={`${match.score}, 100`}
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <span className="absolute text-[8px] font-extrabold text-primary font-mono leading-none">
                  {match.score}%
                </span>
              </div>
            </div>

            {/* Skill badges previews */}
            <div className="flex flex-col gap-2.5">
              <div className="flex flex-col gap-1">
                <span className="text-[9px] font-bold text-text-secondary uppercase tracking-wide">
                  Teaches:
                </span>
                <div className="flex flex-wrap gap-1">
                  {match.mutualSkills.theyTeach.slice(0, 2).map((skill: string) => (
                    <span key={skill} className="px-2 py-1 rounded-md bg-indigo-50 border border-indigo-100 text-[10px] font-bold text-indigo-600">
                      {skill}
                    </span>
                  ))}
                  {match.mutualSkills.theyTeach.length === 0 && (
                    <span className="text-[10px] text-text-muted italic">See full profile</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-1">
              <Link
                href={`/profile/${match.user.username}`}
                className="btn-outline flex-1 py-2 text-xs font-bold leading-none h-9 flex items-center justify-center"
              >
                Profile
              </Link>
              <Link
                href="/matches"
                className="btn-primary flex-1 py-2 text-xs font-bold leading-none h-9 flex items-center justify-center bg-primary"
              >
                Exchange
              </Link>
            </div>
          </div>
        ))}

        {matches.length === 0 && (
          <div className="w-full py-8 text-center text-xs text-text-muted italic glass-card border border-dashed flex items-center justify-center p-6">
            Add more offered or wanted skills to discover compatible exchange partners!
          </div>
        )}
      </div>
    </div>
  );
};

export default TopMatches;
