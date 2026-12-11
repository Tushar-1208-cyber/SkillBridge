import React from 'react';
import * as Icons from 'lucide-react';
import { CATEGORY_STYLES } from '../../lib/constants';
import { cn } from '../../lib/utils';

interface SkillBadgeProps {
  name: string;
  category: string;
  level?: 'BEGINNER' | 'INTERMEDIATE' | 'EXPERT' | string;
  className?: string;
}

export const SkillBadge: React.FC<SkillBadgeProps> = ({ name, category, level, className }) => {
  const style = CATEGORY_STYLES[category] || CATEGORY_STYLES.OTHER;
  
  // Dynamic lucide icon mapper
  const IconComponent = (Icons as any)[style.icon] || Icons.HelpCircle;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all duration-300 hover:scale-[1.02] cursor-default',
        style.bg,
        style.color,
        className
      )}
    >
      <IconComponent className="w-3.5 h-3.5" />
      <span className="truncate max-w-[120px]">{name}</span>
      {level && (
        <span className="opacity-60 text-[10px] font-bold uppercase tracking-wider pl-1 border-l border-current/20 ml-1">
          {level.substring(0, 3)}
        </span>
      )}
    </span>
  );
};

export default SkillBadge;
