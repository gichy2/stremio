import React, { useState } from 'react';
import { Play, Bookmark, BookmarkCheck, Info, ChevronRight, ChevronLeft, Sparkles, Eye, Film } from 'lucide-react';
import { Drama } from '../types';

interface HeroBannerProps {
  dramas: Drama[];
  onPlayDrama: (drama: Drama, episodeNum?: number) => void;
  onOpenDetails: (drama: Drama) => void;
  isBookmarked: (code: number) => boolean;
  onToggleBookmark: (drama: Drama) => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  dramas,
  onPlayDrama,
  onOpenDetails,
  isBookmarked,
  onToggleBookmark,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!dramas || dramas.length === 0) {
    return null;
  }

  const drama = dramas[currentIndex] || dramas[0];
  const inWatchlist = isBookmarked(drama.code);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % dramas.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + dramas.length) % dramas.length);
  };

  return (
    <div className="relative w-full rounded-3xl overflow-hidden bg-[#10121a] border border-white/10 shadow-2xl mb-8 group">
      {/* Background Cover Image with Heavy Cinematic Gradients */}
      <div className="absolute inset-0 z-0">
        <img
          src={drama.cover}
          alt={drama.name}
          className="w-full h-full object-cover object-center scale-105 group-hover:scale-100 transition-transform duration-700 blur-[1px] opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08090d] via-[#08090d]/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#08090d] via-[#08090d]/70 to-transparent" />
      </div>

      {/* Content Container */}
      <div className="relative z-10 p-6 sm:p-8 md:p-12 lg:p-14 flex flex-col md:flex-row items-center gap-8 md:gap-12 min-h-[380px] lg:min-h-[440px]">
        {/* Poster Showcase on Left */}
        <div className="relative shrink-0 w-44 sm:w-52 md:w-56 aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl border-2 border-white/15 group-hover:border-rose-500/50 transition-all">
          <img
            src={drama.cover}
            alt={drama.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-[11px] font-bold text-rose-400 border border-white/10 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-rose-400" />
            Spotlight
          </div>
          <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-rose-600/90 backdrop-blur-md text-[11px] font-bold text-white shadow">
            {drama.episodes || 0} Episodes
          </div>
        </div>

        {/* Drama Info on Right */}
        <div className="flex-1 text-center md:text-left space-y-4 max-w-2xl">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
            <span className="px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center gap-1">
              <Film className="w-3 h-3" />
              1080p Full HD
            </span>

            {drama.tags && drama.tags.slice(0, 3).map((tag, i) => (
              <span
                key={i}
                className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/10 text-zinc-300 border border-white/10"
              >
                {tag}
              </span>
            ))}

            {drama.views ? (
              <span className="text-xs font-medium text-zinc-400 flex items-center gap-1">
                <Eye className="w-3.5 h-3.5 text-zinc-500" />
                {drama.views.toLocaleString()} views
              </span>
            ) : null}
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-heading font-extrabold text-white tracking-tight leading-tight">
            {drama.name}
          </h1>

          {drama.tagline && (
            <p className="text-rose-400 text-sm font-semibold italic">
              {drama.tagline.replace(/&gt;/g, '>')}
            </p>
          )}

          <p className="text-zinc-300 text-sm sm:text-base line-clamp-3 leading-relaxed font-normal">
            {drama.summary || 'Experience this thrilling short drama series with complete high-definition episodes, instant streaming, and auto-play.'}
          </p>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-3">
            <button
              onClick={() => onPlayDrama(drama, 1)}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-bold text-sm sm:text-base flex items-center gap-2.5 shadow-lg shadow-rose-600/30 hover:shadow-rose-600/50 hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Watch Ep 1 (1080p)</span>
            </button>

            <button
              onClick={() => onToggleBookmark(drama)}
              className={`px-4 py-3 rounded-xl border text-sm font-semibold flex items-center gap-2 transition-all ${
                inWatchlist
                  ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                  : 'bg-white/10 hover:bg-white/15 border-white/15 text-zinc-200 hover:text-white'
              }`}
            >
              {inWatchlist ? (
                <>
                  <BookmarkCheck className="w-4 h-4 text-rose-400" />
                  <span>Saved</span>
                </>
              ) : (
                <>
                  <Bookmark className="w-4 h-4 text-zinc-300" />
                  <span>+ Watchlist</span>
                </>
              )}
            </button>

            <button
              onClick={() => onOpenDetails(drama)}
              className="px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white text-sm font-semibold flex items-center gap-2 transition-all"
            >
              <Info className="w-4 h-4" />
              <span>All Episodes</span>
            </button>
          </div>
        </div>
      </div>

      {/* Carousel Controls (if more than 1 featured drama) */}
      {dramas.length > 1 && (
        <div className="absolute bottom-4 right-4 z-20 flex items-center gap-2">
          <button
            onClick={handlePrev}
            className="p-2 rounded-full bg-black/60 hover:bg-black/90 text-zinc-300 hover:text-white border border-white/10 transition-colors"
            title="Previous Featured"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-semibold text-zinc-400 px-1">
            {currentIndex + 1} / {dramas.length}
          </span>
          <button
            onClick={handleNext}
            className="p-2 rounded-full bg-black/60 hover:bg-black/90 text-zinc-300 hover:text-white border border-white/10 transition-colors"
            title="Next Featured"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
