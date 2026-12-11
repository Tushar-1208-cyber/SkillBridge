import React from 'react';
import { SlidersHorizontal, RotateCcw } from 'lucide-react';
import { SKILL_CATEGORIES } from '../../lib/constants';

interface FilterSidebarProps {
  selectedCategories: string[];
  setSelectedCategories: (cats: string[]) => void;
  minScore: number;
  setMinScore: (score: number) => void;
  minRating: number;
  setMinRating: (rating: number) => void;
  sortBy: string;
  setSortBy: (sort: string) => void;
  onReset: () => void;
}

export const FilterSidebar: React.FC<FilterSidebarProps> = ({
  selectedCategories,
  setSelectedCategories,
  minScore,
  setMinScore,
  minRating,
  setMinRating,
  sortBy,
  setSortBy,
  onReset,
}) => {
  const categoriesList = Object.entries(SKILL_CATEGORIES);

  const handleCategoryToggle = (catKey: string) => {
    if (selectedCategories.includes(catKey)) {
      setSelectedCategories(selectedCategories.filter((c) => c !== catKey));
    } else {
      setSelectedCategories([...selectedCategories, catKey]);
    }
  };

  return (
    <aside className="w-full lg:w-72 bg-white border border-slate-100 p-6 rounded-2xl shadow-premium shrink-0 flex flex-col gap-6 select-none">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-1.5 text-slate-800">
          <SlidersHorizontal className="w-4 h-4 text-primary" />
          <span className="text-sm font-extrabold uppercase tracking-wide">Filters</span>
        </div>
        <button
          onClick={onReset}
          className="text-xs font-bold text-text-muted hover:text-primary transition-colors flex items-center gap-1"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Sort By Dropdown */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-bold text-text-secondary uppercase tracking-wide">Sort Results By</label>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="input-field py-2 text-xs font-semibold cursor-pointer"
        >
          <option value="score">Best Match Compatibility</option>
          <option value="rating">Highest Rated Experts</option>
          <option value="sessions">Most Experienced Exchange</option>
        </select>
      </div>

      {/* Minimum Match Score Slider */}
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center text-xs font-bold text-text-secondary uppercase tracking-wide">
          <span>Minimum Match Score</span>
          <span className="font-mono text-primary font-bold">{minScore}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={minScore}
          onChange={(e) => setMinScore(Number(e.target.value))}
          className="w-full h-1.5 bg-slate-100 rounded-full appearance-none cursor-pointer accent-primary"
        />
      </div>

      {/* Minimum Star Rating Selector */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-bold text-text-secondary uppercase tracking-wide">Minimum Rating</label>
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setMinRating(star)}
              className={`p-1.5 rounded-lg border text-xs font-bold transition-all ${
                minRating === star
                  ? 'bg-amber-500 border-amber-500 text-white shadow-sm shadow-amber-500/20'
                  : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
              }`}
            >
              {star} ★
            </button>
          ))}
        </div>
      </div>

      {/* Skill Categories Checkboxes */}
      <div className="flex flex-col gap-3 border-t border-slate-100 pt-4">
        <label className="text-xs font-bold text-text-secondary uppercase tracking-wide">Skill Categories</label>
        <div className="flex flex-col gap-2.5 max-h-52 overflow-y-auto pr-1">
          {categoriesList.map(([key, name]) => (
            <label
              key={key}
              className="flex items-center gap-2 text-xs font-semibold text-text-secondary hover:text-text-primary cursor-pointer select-none"
            >
              <input
                type="checkbox"
                className="w-4 h-4 border border-slate-200 rounded text-primary focus:ring-primary/20 accent-primary"
                checked={selectedCategories.includes(key)}
                onChange={() => handleCategoryToggle(key)}
              />
              <span>{name}</span>
            </label>
          ))}
        </div>
      </div>
    </aside>
  );
};

export default FilterSidebar;
