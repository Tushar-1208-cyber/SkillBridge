export const SKILL_CATEGORIES = {
  TECH: 'Technology',
  DESIGN: 'Design',
  MUSIC: 'Music',
  LANGUAGE: 'Languages',
  FITNESS: 'Health & Fitness',
  COOKING: 'Cooking & Culinary',
  BUSINESS: 'Business & Finance',
  ART: 'Fine Arts',
  PHOTOGRAPHY: 'Photography',
  WRITING: 'Writing & Content',
  OTHER: 'Other Skills',
};

export const SKILL_LEVELS = ['BEGINNER', 'INTERMEDIATE', 'EXPERT'];

export const CATEGORY_STYLES: {
  [key: string]: { color: string; bg: string; icon: string };
} = {
  TECH: { color: 'text-indigo-600', bg: 'bg-indigo-50 border-indigo-100', icon: 'Terminal' },
  DESIGN: { color: 'text-violet-600', bg: 'bg-violet-50 border-violet-100', icon: 'Palette' },
  MUSIC: { color: 'text-pink-600', bg: 'bg-pink-50 border-pink-100', icon: 'Music' },
  LANGUAGE: { color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-100', icon: 'Globe' },
  FITNESS: { color: 'text-rose-600', bg: 'bg-rose-50 border-rose-100', icon: 'Dumbbell' },
  COOKING: { color: 'text-amber-600', bg: 'bg-amber-50 border-amber-100', icon: 'ChefHat' },
  BUSINESS: { color: 'text-cyan-600', bg: 'bg-cyan-50 border-cyan-100', icon: 'Briefcase' },
  ART: { color: 'text-fuchsia-600', bg: 'bg-fuchsia-50 border-fuchsia-100', icon: 'Brush' },
  PHOTOGRAPHY: { color: 'text-sky-600', bg: 'bg-sky-50 border-sky-100', icon: 'Camera' },
  WRITING: { color: 'text-orange-600', bg: 'bg-orange-50 border-orange-100', icon: 'PenTool' },
  OTHER: { color: 'text-slate-600', bg: 'bg-slate-50 border-slate-100', icon: 'HelpCircle' },
};
