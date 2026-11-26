import React, { useEffect, useState } from 'react';
import { 
  X, 
  Play, 
  Bookmark, 
  BookmarkCheck, 
  Eye, 
  Film, 
  Heart, 
  Sparkles, 
  Clock, 
  CheckCircle2, 
  Share2,
  Tv
} from 'lucide-react';
import { Drama, Episode, WatchProgress } from '../types';
import { fetchDramaEpisodes } from '../services/api';
import { generateEpisodes } from '../data/dramasData';

interface DramaDetailModalProps {
  drama: Drama;
  onClose: () => void;
  onPlayEpisode: (drama: Drama, episodeNum: number) => void;
  isBookmarked: boolean;
  onToggleBookmark: (drama: Drama) => void;
  progress?: WatchProgress;
}

export const DramaDetailModal: React.FC<DramaDetailModalProps> = ({
  drama,
  onClose,
  onPlayEpisode,
  isBookmarked,
  onToggleBookmark,
  progress,
}) => {
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeBatchIndex, setActiveBatchIndex] = useState(0);
  const [searchEp, setSearchEp] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  const BATCH_SIZE = 30;

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    fetchDramaEpisodes(drama.code).then((data) => {
      if (isMounted) {
        if (data && data.episodes && data.episodes.length > 0) {
          setEpisodes(data.episodes);
        } else {
          setEpisodes(generateEpisodes(drama.code, drama.episodes || 25, drama.cover));
        }
        setIsLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [drama.code, drama.episodes]);

  const totalBatches = Math.ceil(episodes.length / BATCH_SIZE) || 1;
  const currentBatchEpisodes = episodes.slice(
    activeBatchIndex * BATCH_SIZE,
    (activeBatchIndex + 1) * BATCH_SIZE
  );

  const filteredEpisodes = searchEp.trim()
    ? episodes.filter((ep) => ep.episode.toString().includes(searchEp.trim()))
    : currentBatchEpisodes;

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md overflow-y-auto"
      onClick={onClose}
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl bg-[#0f111a] border border-white/10 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
      >
        {/* Backdrop Header with Close Button */}
        <div className="relative h-48 sm:h-64 shrink-0 overflow-hidden bg-zinc-900">
          <img
            src={drama.cover}
            alt={drama.name}
            className="w-full h-full object-cover blur-sm opacity-40 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f111a] via-[#0f111a]/60 to-transparent" />

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2.5 rounded-full bg-black/60 hover:bg-black/90 text-zinc-300 hover:text-white transition-colors border border-white/10"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Floating Poster inside Header */}
          <div className="absolute -bottom-6 left-6 sm:left-8 flex items-end gap-5 z-10">
            <div className="w-28 sm:w-36 aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl border-2 border-white/20 bg-zinc-900 shrink-0">
              <img
                src={drama.cover}
                alt={drama.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="pb-8 space-y-1 text-left hidden sm:block">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-rose-600 text-white">
                  1080p HD
                </span>
                <span className="text-xs text-zinc-300 font-semibold">
                  {drama.episodes || episodes.length} Total Episodes
                </span>
              </div>
              <h2 className="font-heading font-extrabold text-2xl text-white tracking-tight leading-tight line-clamp-1">
                {drama.name}
              </h2>
            </div>
          </div>
        </div>

        {/* Modal Body Content */}
        <div className="flex-1 overflow-y-auto px-6 sm:px-8 pt-8 pb-6 space-y-6">
          {/* Mobile Title View */}
          <div className="sm:hidden space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-rose-600 text-white">
                1080p HD
              </span>
              <span className="text-xs text-zinc-300 font-semibold">
                {drama.episodes || episodes.length} Episodes
              </span>
            </div>
            <h2 className="font-heading font-extrabold text-xl text-white leading-tight">
              {drama.name}
            </h2>
          </div>

          {/* Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 pb-1 border-b border-white/5">
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => onPlayEpisode(drama, progress ? progress.episodeNumber : 1)}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-rose-600/30 hover:scale-102 transition-all"
              >
                <Play className="w-4 h-4 fill-current ml-0.5" />
                <span>{progress ? `Resume Ep ${progress.episodeNumber}` : 'Watch Ep 1 (1080p)'}</span>
              </button>

              <button
                onClick={() => onToggleBookmark(drama)}
                className={`px-4 py-2.5 rounded-xl border text-sm font-semibold flex items-center gap-2 transition-all ${
                  isBookmarked
                    ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                    : 'bg-white/5 hover:bg-white/10 border-white/10 text-zinc-300 hover:text-white'
                }`}
              >
                {isBookmarked ? (
                  <>
                    <BookmarkCheck className="w-4 h-4 text-rose-400" />
                    <span>In Watchlist</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4" />
                    <span>+ Watchlist</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center gap-2 text-zinc-400 text-xs">
              <button
                onClick={handleShare}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white transition-colors"
                title="Share Drama Link"
              >
                <Share2 className="w-4 h-4" />
              </button>
              {copiedLink && <span className="text-rose-400 font-semibold">Link copied!</span>}
            </div>
          </div>

          {/* Metadata Chips */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {drama.tags && drama.tags.map((t, i) => (
              <span
                key={i}
                className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-zinc-300 font-medium"
              >
                {t}
              </span>
            ))}

            {drama.views ? (
              <span className="flex items-center gap-1 text-zinc-400 font-medium px-2 py-1">
                <Eye className="w-3.5 h-3.5 text-zinc-500" />
                {drama.views.toLocaleString()} views
              </span>
            ) : null}

            {drama.favorites ? (
              <span className="flex items-center gap-1 text-zinc-400 font-medium px-2 py-1">
                <Heart className="w-3.5 h-3.5 text-rose-500" />
                {drama.favorites.toLocaleString()} favorites
              </span>
            ) : null}
          </div>

          {/* Synopsis */}
          <div className="space-y-1.5">
            <h3 className="font-heading font-bold text-sm text-zinc-300 uppercase tracking-wider">
              Synopsis
            </h3>
            <p className="text-sm text-zinc-300 leading-relaxed font-normal">
              {drama.summary || 'Enjoy this exclusive full drama series with high definition streaming, instant episode navigation, and personalized resume playback.'}
            </p>
          </div>

          {/* Episodes Browser Section */}
          <div className="space-y-3 pt-2">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Tv className="w-4 h-4 text-rose-500" />
                <h3 className="font-heading font-bold text-base text-white">
                  All Episodes ({episodes.length})
                </h3>
              </div>

              {/* Episode Jump Input */}
              <input
                type="text"
                value={searchEp}
                onChange={(e) => setSearchEp(e.target.value)}
                placeholder="Jump to Ep #..."
                className="w-32 bg-[#181a28] text-xs text-zinc-200 px-3 py-1.5 rounded-lg border border-white/10 focus:border-rose-500 focus:outline-none"
              />
            </div>

            {/* Batch selector tabs */}
            {!searchEp && totalBatches > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {Array.from({ length: totalBatches }).map((_, idx) => {
                  const start = idx * BATCH_SIZE + 1;
                  const end = Math.min((idx + 1) * BATCH_SIZE, episodes.length);
                  const isCurrent = activeBatchIndex === idx;

                  return (
                    <button
                      key={idx}
                      onClick={() => setActiveBatchIndex(idx)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                        isCurrent
                          ? 'bg-rose-600 text-white shadow'
                          : 'bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      Episodes {start}-{end}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Episode Grid */}
            {isLoading ? (
              <div className="py-12 flex flex-col items-center justify-center gap-2 text-zinc-400">
                <div className="w-8 h-8 border-3 border-rose-500 border-t-transparent rounded-full animate-spin" />
                <span className="text-xs">Loading episode stream links...</span>
              </div>
            ) : (
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2.5 max-h-72 overflow-y-auto pr-1">
                {filteredEpisodes.map((ep) => {
                  const isWatched = progress && progress.episodeNumber > ep.episode;
                  const isCurrent = progress && progress.episodeNumber === ep.episode;

                  return (
                    <button
                      key={ep.episode}
                      onClick={() => onPlayEpisode(drama, ep.episode)}
                      className={`relative py-3 rounded-xl font-heading font-bold text-sm transition-all flex flex-col items-center justify-center gap-1 group ${
                        isCurrent
                          ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/40 ring-2 ring-rose-400'
                          : isWatched
                          ? 'bg-white/5 text-zinc-400 hover:bg-rose-600/20 hover:text-white border border-white/5'
                          : 'bg-[#181a28] hover:bg-rose-600 hover:text-white text-zinc-200 border border-white/5'
                      }`}
                      title={`Play Episode ${ep.episode}`}
                    >
                      <span>{ep.episode}</span>
                      {isCurrent && (
                        <span className="text-[10px] text-rose-200 font-semibold">Playing</span>
                      )}
                      {isWatched && !isCurrent && (
                        <CheckCircle2 className="w-3 h-3 text-zinc-500 group-hover:text-white" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
