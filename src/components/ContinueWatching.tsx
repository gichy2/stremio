import React from 'react';
import { Play, Clock, X, ChevronRight } from 'lucide-react';
import { WatchProgress } from '../types';

interface ContinueWatchingProps {
  history: WatchProgress[];
  onResume: (progress: WatchProgress) => void;
  onRemove: (dramaCode: number) => void;
  onViewAllHistory: () => void;
}

export const ContinueWatching: React.FC<ContinueWatchingProps> = ({
  history,
  onResume,
  onRemove,
  onViewAllHistory,
}) => {
  if (!history || history.length === 0) return null;

  return (
    <section className="mb-10">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-rose-500" />
          <h2 className="font-heading font-extrabold text-lg sm:text-xl text-white tracking-tight">
            Continue Watching
          </h2>
          <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-rose-500/20 text-rose-400">
            {history.length}
          </span>
        </div>

        <button
          onClick={onViewAllHistory}
          className="text-xs font-semibold text-zinc-400 hover:text-rose-400 flex items-center gap-1 transition-colors"
        >
          <span>Watch History</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
        {history.slice(0, 8).map((item) => {
          const percent = item.duration > 0
            ? Math.min(100, Math.round((item.currentTime / item.duration) * 100))
            : 0;

          return (
            <div
              key={item.dramaCode}
              className="relative shrink-0 w-64 sm:w-72 rounded-2xl bg-[#12131d] border border-white/10 hover:border-rose-500/40 overflow-hidden group shadow-lg transition-all"
            >
              {/* Top Media Bar */}
              <div 
                onClick={() => onResume(item)}
                className="relative aspect-video w-full overflow-hidden bg-zinc-900 cursor-pointer"
              >
                <img
                  src={item.dramaCover}
                  alt={item.dramaTitle}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors" />

                {/* Central Play Icon */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-10 h-10 rounded-full bg-rose-600/90 group-hover:bg-rose-500 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </div>
                </div>

                {/* Dismiss button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemove(item.dramaCode);
                  }}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 hover:bg-rose-600 text-zinc-300 hover:text-white transition-colors"
                  title="Remove from continue watching"
                >
                  <X className="w-3.5 h-3.5" />
                </button>

                {/* Episode Badge */}
                <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/80 backdrop-blur-md text-[11px] font-bold text-rose-400 border border-white/10">
                  Episode {item.episodeNumber} of {item.totalEpisodes}
                </div>

                {/* Progress line */}
                <div className="absolute bottom-0 inset-x-0 h-1.5 bg-zinc-800">
                  <div
                    className="h-full bg-rose-500"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>

              {/* Title & Resume Info */}
              <div 
                onClick={() => onResume(item)}
                className="p-3 cursor-pointer"
              >
                <h4 className="font-heading font-bold text-sm text-zinc-100 truncate group-hover:text-rose-400 transition-colors">
                  {item.dramaTitle}
                </h4>
                <div className="flex items-center justify-between text-xs text-zinc-400 mt-1">
                  <span>Resume Episode {item.episodeNumber}</span>
                  <span className="font-semibold text-zinc-400">{percent}%</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
