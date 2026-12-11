import React from 'react';
import Link from 'next/link';
import { Star, Calendar, MessageSquare, Award } from 'lucide-react';
import { UserAvatar } from '../shared/UserAvatar';

interface MatchCardProps {
  match: {
    user: any;
    score: number;
    breakdown: { reason: string; points: number }[];
    mutualSkills: { iTeach: string[]; theyTeach: string[] };
  };
  onRequestExchange: (candidateUser: any, theyTeach: string[]) => void;
}

export const MatchCard: React.FC<MatchCardProps> = ({ match, onRequestExchange }) => {
  const { user, score, breakdown, mutualSkills } = match;

  // Determine Ring colors based on match compatibility score
  const getRingColor = (scoreValue: number) => {
    if (scoreValue >= 80) return 'text-success';
    if (scoreValue >= 60) return 'text-warning';
    return 'text-danger';
  };

  return (
    <div className="glass-card p-6 border border-slate-100 flex flex-col justify-between gap-5 hover:scale-[1.01] hover:shadow-premium transition-all duration-300">
      <div className="flex items-start justify-between gap-4">
        {/* User identity & ratings details */}
        <div className="flex items-center gap-3">
          <UserAvatar fullName={user.fullName} avatarUrl={user.avatarUrl} size="lg" />
          <div className="flex flex-col min-w-0">
            <span className="text-base font-extrabold text-slate-800 leading-snug truncate">
              {user.fullName}
            </span>
            <span className="text-xs text-text-muted font-bold tracking-tight">
              @{user.username}
            </span>
            
            <div className="flex items-center gap-2 mt-1.5 text-xs font-semibold text-text-secondary select-none">
              <div className="flex items-center gap-0.5 text-amber-500">
                <Star className="w-3.5 h-3.5 fill-current" />
                <span>{user.avgRating > 0 ? user.avgRating : '0.0'}</span>
              </div>
              <span className="text-slate-200">•</span>
              <span>{user.totalReviews} reviews</span>
            </div>
          </div>
        </div>

        {/* Circular Match Score Ring */}
        <div className="relative shrink-0 flex items-center justify-center select-none">
          <svg className="w-14 h-14" viewBox="0 0 36 36">
            <path
              className="text-slate-100"
              strokeWidth="2.8"
              stroke="currentColor"
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
            <path
              className={getRingColor(score)}
              strokeDasharray={`${score}, 100`}
              strokeWidth="3"
              strokeLinecap="round"
              stroke="currentColor"
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
          </svg>
          <div className="absolute flex flex-col items-center justify-center leading-none">
            <span className={`text-xs font-extrabold font-mono ${getRingColor(score)}`}>
              {score}%
            </span>
            <span className="text-[6px] font-bold text-text-muted uppercase tracking-wider mt-0.5">
              Match
            </span>
          </div>
        </div>
      </div>

      {/* Skills list block */}
      <div className="flex flex-col gap-3.5 border-t border-slate-100 pt-3">
        {/* Teaches You */}
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wide">
            Teaches You:
          </span>
          <div className="flex flex-wrap gap-1">
            {mutualSkills.theyTeach.map((skill) => (
              <span key={skill} className="badge-teal text-[10px] font-bold">
                {skill}
              </span>
            ))}
            {mutualSkills.theyTeach.length === 0 && (
              <span className="text-[10px] text-text-muted italic">No matching skills offered</span>
            )}
          </div>
        </div>

        {/* Wants to Learn */}
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wide">
            Wants to Learn:
          </span>
          <div className="flex flex-wrap gap-1">
            {mutualSkills.iTeach.map((skill) => (
              <span key={skill} className="badge-purple text-[10px] font-bold">
                {skill}
              </span>
            ))}
            {mutualSkills.iTeach.length === 0 && (
              <span className="text-[10px] text-text-muted italic">No matching skills wanted</span>
            )}
          </div>
        </div>
      </div>

      {/* Experience Stats info */}
      <div className="flex items-center justify-between text-xs text-text-secondary font-semibold bg-slate-50 border border-slate-100 rounded-xl p-2.5 px-3 mt-1 select-none">
        <span className="flex items-center gap-1">
          <Award className="w-4 h-4 text-primary" />
          <span>Completed:</span>
        </span>
        <span className="font-extrabold text-slate-800">{user.totalSessions} sessions</span>
      </div>

      {/* Booking and Profile Actions */}
      <div className="flex items-center gap-2.5 mt-2">
        <Link
          href={`/profile/${user.username}`}
          className="btn-outline flex-1 py-2.5 text-xs font-bold leading-none h-10 flex items-center justify-center"
        >
          View Profile
        </Link>
        <button
          onClick={() => onRequestExchange(user, mutualSkills.theyTeach)}
          className="btn-primary flex-grow-[2] py-2.5 text-xs font-bold leading-none h-10 flex items-center justify-center bg-primary"
        >
          Request Exchange
        </button>
      </div>
    </div>
  );
};

export default MatchCard;
