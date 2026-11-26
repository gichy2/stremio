import React from 'react';
import { SlidersHorizontal, Sparkles } from 'lucide-react';

interface FilterBarProps {
  selectedGenre: string;
  onSelectGenre: (genre: string) => void;
  sortBy: 'popular' | 'episodes' | 'views';
  onSortChange: (sort: 'popular' | 'episodes' | 'views') => void;
  totalCount: number;
}

const GENRES = [
  'All',
  'Fantasy',
  'Revenge',
  'Billionaire',
  'CEO',
  'Romance',
  'Rebirth',
  'Modern',
  'Family',
  'Action',
];

export const FilterBar: React.FC<FilterBarProps> = ({
  selectedGenre,
  onSelectGenre,
  sortBy,
  onSortChange,
  totalCount,
}) => {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 py-3 border-b border-white/5 mb-6">
      {/* Genre Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1 sm:pb-0 no-scrollbar">
        {GENRES.map((genre) => {
          const isActive = selectedGenre.toLowerCase() === genre.toLowerCase();
          return (
            <button
              key={genre}
              onClick={() => onSelectGenre(genre)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                  : 'bg-[#141521] text-zinc-400 hover:text-zinc-200 hover:bg-[#1c1e2e] border border-white/5'
              }`}
            >
              {genre}
            </button>
          );
        })}
      </div>

      {/* Right: Sort & Count */}
      <div className="flex items-center justify-between w-full sm:w-auto gap-3 shrink-0">
        <span className="text-xs text-zinc-400 font-medium">
          <strong className="text-zinc-200">{totalCount}</strong> Dramas
        </span>

        <div className="flex items-center gap-1.5 bg-[#141521] px-2.5 py-1 rounded-xl border border-white/5 text-xs">
          <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-400" />
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as any)}
            className="bg-transparent text-zinc-300 font-semibold focus:outline-none cursor-pointer"
          >
            <option value="popular" className="bg-[#141521] text-zinc-200">
              Most Popular
            </option>
            <option value="views" className="bg-[#141521] text-zinc-200">
              Highest Views
            </option>
            <option value="episodes" className="bg-[#141521] text-zinc-200">
              Most Episodes
            </option>
          </select>
        </div>
      </div>
    </div>
  );
};
