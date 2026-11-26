import React from 'react';
import { Play, Bookmark, BookmarkCheck, Film, Eye } from 'lucide-react';
import { Drama, WatchProgress } from '../types';

interface DramaCardProps {
  drama: Drama;
  onSelect: (drama: Drama) => void;
  onPlay: (drama: Drama, episodeNum?: number) => void;
  isBookmarked: boolean;
  onToggleBookmark: (drama: Drama) => void;
  progress?: WatchProgress;
}

export const DramaCard: React.FC<DramaCardProps> = ({
  drama,
  onSelect,
  onPlay,
  isBookmarked,
  onToggleBookmark,
  progress,
}) => {
  const percentWatched = progress && progress.duration > 0
    ? Math.min(100, Math.round((progress.currentTime / progress.duration) * 100))
    : 0;

  return (
    <div className="group relative flex flex-col rounded-2xl bg-[#11121b] border border-white/5 hover:border-rose-500/40 overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-rose-950/20 hover:-translate-y-1">
      {/* Poster Image Container */}
      <div 
        onClick={() => onSelect(drama)}
        className="relative aspect-[3/4] w-full overflow-hidden bg-zinc-900 cursor-pointer"
      >
        <img
          src={drama.cover}
          alt={drama.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Ambient Dark Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#11121b] via-transparent to-black/30 opacity-70 group-hover:opacity-40 transition-opacity" />

        {/* Badges on Top */}
        <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between pointer-events-none">
          <span className="px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-md text-[10px] font-black text-rose-400 border border-white/10 uppercase tracking-wider flex items-center gap-1">
            <Film className="w-2.5 h-2.5" />
            HD 1080p
          </span>

          <span className="px-2 py-0.5 rounded-md bg-zinc-900/80 backdrop-blur-md text-[10px] font-bold text-zinc-300 border border-white/10">
            {drama.episodes || 0} Eps
          </span>
        </div>

        {/* Hover Action Overlay */}
        <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPlay(drama, progress ? progress.episodeNumber : 1);
            }}
            className="w-12 h-12 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center shadow-lg shadow-rose-600/50 hover:scale-110 active:scale-95 transition-all"
            title={progress ? `Resume Ep ${progress.episodeNumber}` : 'Play Episode 1'}
          >
            <Play className="w-5 h-5 fill-current ml-0.5" />
          </button>
        </div>

        {/* Bookmark Button in Top Corner (interactive) */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleBookmark(drama);
          }}
          className={`absolute bottom-2.5 right-2.5 p-2 rounded-xl backdrop-blur-md border transition-all ${
            isBookmarked
              ? 'bg-rose-600 text-white border-rose-500'
              : 'bg-black/60 text-zinc-300 hover:text-white border-white/10 hover:bg-black/90'
          }`}
          title={isBookmarked ? 'Remove from Watchlist' : 'Add to Watchlist'}
        >
          {isBookmarked ? (
            <BookmarkCheck className="w-3.5 h-3.5" />
          ) : (
            <Bookmark className="w-3.5 h-3.5" />
          )}
        </button>

        {/* Watch Progress Bar if in history */}
        {progress && (
          <div className="absolute bottom-0 inset-x-0 h-1.5 bg-zinc-800">
            <div 
              className="h-full bg-rose-500" 
              style={{ width: `${percentWatched}%` }}
            />
          </div>
        )}
      </div>

      {/* Drama Metadata */}
      <div 
        onClick={() => onSelect(drama)}
        className="p-3.5 flex flex-col flex-1 justify-between gap-2 cursor-pointer"
      >
        <div>
          <h3 className="font-heading font-bold text-sm text-zinc-100 line-clamp-2 leading-snug group-hover:text-rose-400 transition-colors">
            {drama.name}
          </h3>

          {progress && (
            <p className="text-[11px] font-semibold text-rose-400 mt-1">
              Resume Ep {progress.episodeNumber} of {drama.episodes}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between text-[11px] text-zinc-400 font-medium pt-1 border-t border-white/5">
          <span className="truncate max-w-[120px] text-zinc-400">
            {drama.tags && drama.tags.length > 0 ? drama.tags[0] : 'Short Drama'}
          </span>

          {drama.views ? (
            <span className="flex items-center gap-1 shrink-0">
              <Eye className="w-3 h-3 text-zinc-500" />
              {(drama.views > 1000000
                ? (drama.views / 1000000).toFixed(1) + 'M'
                : drama.views > 1000
                ? (drama.views / 1000).toFixed(0) + 'k'
                : drama.views)}
            </span>
          ) : (
            <span className="text-zinc-500">Popular</span>
          )}
        </div>
      </div>
    </div>
  );
};
