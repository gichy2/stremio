/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useMemo } from 'react';
import { 
  Play, 
  Tv, 
  Flame, 
  Bookmark, 
  History, 
  Sparkles, 
  Search, 
  Film, 
  RotateCcw, 
  SlidersHorizontal,
  ChevronRight,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { Drama, Episode, WatchProgress, WatchlistEntry, VideoQuality } from './types';
import { 
  fetchCategoryDramas, 
  fetchPopularDramas, 
  searchDramas, 
  fetchDramaEpisodes,
  getWatchHistory,
  removeWatchProgress,
  clearWatchHistory,
  getWatchlist,
  toggleWatchlist,
  isDramaInWatchlist,
  getPlayerSettings,
  savePlayerSettings,
  PlayerSettings
} from './services/api';
import { generateEpisodes, findDramaByCode } from './data/dramasData';

import { Navbar } from './components/Navbar';
import { HeroBanner } from './components/HeroBanner';
import { DramaCard } from './components/DramaCard';
import { ContinueWatching } from './components/ContinueWatching';
import { VideoPlayer } from './components/VideoPlayer';
import { DramaDetailModal } from './components/DramaDetailModal';
import { FilterBar } from './components/FilterBar';
import { SettingsModal } from './components/SettingsModal';

export default function App() {
  // Navigation & Filter State
  const [currentTab, setCurrentTab] = useState<'browse' | 'category1' | 'popular' | 'watchlist' | 'history'>('browse');
  const [selectedLanguage, setSelectedLanguage] = useState<'en' | 'all'>('en');
  const [selectedGenre, setSelectedGenre] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'popular' | 'episodes' | 'views'>('popular');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Data State
  const [category1Dramas, setCategory1Dramas] = useState<Drama[]>([]);
  const [popularDramas, setPopularDramas] = useState<Drama[]>([]);
  const [searchResults, setSearchResults] = useState<Drama[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSearching, setIsSearching] = useState<boolean>(false);

  // User Watchlist & History
  const [watchHistory, setWatchHistory] = useState<WatchProgress[]>([]);
  const [watchlist, setWatchlist] = useState<WatchlistEntry[]>([]);
  const [playerSettings, setPlayerSettings] = useState<PlayerSettings>(getPlayerSettings());

  // Player State
  const [activeDrama, setActiveDrama] = useState<Drama | null>(null);
  const [activeEpisodes, setActiveEpisodes] = useState<Episode[]>([]);
  const [activeEpisodeNum, setActiveEpisodeNum] = useState<number>(1);
  const [playerInitialTime, setPlayerInitialTime] = useState<number>(0);
  const [isLoadingPlayer, setIsLoadingPlayer] = useState<boolean>(false);

  // Detail Modal State
  const [detailDrama, setDetailDrama] = useState<Drama | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  // Load User Data & Initial Dramas
  useEffect(() => {
    setWatchHistory(getWatchHistory());
    setWatchlist(getWatchlist());
    setPlayerSettings(getPlayerSettings());
  }, []);

  // Fetch Category 1 (Direct API: /v1/shortmax/api/v1/category/1) & Popular
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    const loadData = async () => {
      try {
        const [cat1, pop] = await Promise.all([
          fetchCategoryDramas(1, selectedLanguage),
          fetchPopularDramas(1, selectedLanguage),
        ]);

        if (isMounted) {
          setCategory1Dramas(cat1 || []);
          setPopularDramas(pop || []);
          setIsLoading(false);
        }
      } catch (err) {
        console.error('Failed to load initial dramas:', err);
        if (isMounted) setIsLoading(false);
      }
    };

    loadData();
    return () => {
      isMounted = false;
    };
  }, [selectedLanguage]);

  // Handle Search Input (debounced)
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(async () => {
      const results = await searchDramas(searchQuery.trim());
      setSearchResults(results);
      setIsSearching(false);
    }, 350);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Combined drama pool
  const allDramas = useMemo(() => {
    const map = new Map<number, Drama>();
    category1Dramas.forEach((d) => map.set(d.code, d));
    popularDramas.forEach((d) => map.set(d.code, d));
    return Array.from(map.values());
  }, [category1Dramas, popularDramas]);

  // Filtered & Sorted Dramas for the active view
  const displayedDramas = useMemo(() => {
    let list: Drama[] = [];

    if (searchQuery.trim()) {
      list = searchResults;
    } else if (currentTab === 'category1') {
      list = category1Dramas;
    } else if (currentTab === 'popular') {
      list = popularDramas;
    } else if (currentTab === 'watchlist') {
      list = watchlist.map((w) => w.drama);
    } else if (currentTab === 'history') {
      // Find matching drama or reconstruct
      list = watchHistory.map((h) => {
        const found = allDramas.find((d) => d.code === h.dramaCode);
        return (
          found || {
            code: h.dramaCode,
            name: h.dramaTitle,
            cover: h.dramaCover,
            episodes: h.totalEpisodes,
          }
        );
      });
    } else {
      // 'browse' tab combines all
      list = allDramas;
    }

    // Genre filter
    if (selectedGenre !== 'All') {
      const g = selectedGenre.toLowerCase();
      list = list.filter((d) => {
        const nameMatch = d.name?.toLowerCase().includes(g);
        const summaryMatch = d.summary?.toLowerCase().includes(g);
        const tagMatch = d.tags?.some((t) => t.toLowerCase().includes(g));
        return nameMatch || summaryMatch || tagMatch;
      });
    }

    // Sorting
    const sorted = [...list].sort((a, b) => {
      if (sortBy === 'views') {
        return (b.views || 0) - (a.views || 0);
      }
      if (sortBy === 'episodes') {
        return (b.episodes || 0) - (a.episodes || 0);
      }
      // default 'popular'
      return (b.favorites || b.views || 0) - (a.favorites || a.views || 0);
    });

    return sorted;
  }, [
    currentTab,
    category1Dramas,
    popularDramas,
    allDramas,
    watchlist,
    watchHistory,
    searchQuery,
    searchResults,
    selectedGenre,
    sortBy,
  ]);

  // Featured Spotlight Dramas (top 5 from category 1)
  const spotlightDramas = useMemo(() => {
    if (category1Dramas.length > 0) {
      return category1Dramas.slice(0, 5);
    }
    return popularDramas.slice(0, 5);
  }, [category1Dramas, popularDramas]);

  // Watchlist Helpers
  const handleToggleBookmark = (drama: Drama) => {
    toggleWatchlist(drama);
    setWatchlist(getWatchlist());
  };

  const isBookmarked = (code: number) => {
    return isDramaInWatchlist(code);
  };

  // Launch Video Player
  const handlePlayDrama = async (drama: Drama, episodeNum: number = 1, initialSeekTime: number = 0) => {
    setIsLoadingPlayer(true);
    setDetailDrama(null); // close detail modal if open

    try {
      const data = await fetchDramaEpisodes(drama.code);
      let eps: Episode[] = [];
      const dramaName = data?.name || drama.name;
      const dramaCover = data?.cover || drama.cover;
      const dramaEpisodesCount = data?.totalEpisodes || drama.episodes || 25;

      if (data && data.episodes && data.episodes.length > 0) {
        eps = data.episodes;
      } else {
        // Dedicated unique stream generation for this exact drama
        eps = generateEpisodes(drama.code, dramaEpisodesCount, dramaCover, dramaName);
      }

      setActiveDrama({
        ...drama,
        name: dramaName,
        cover: dramaCover,
        episodes: dramaEpisodesCount,
        summary: data?.summary || drama.summary,
      });
      setActiveEpisodes(eps);
      setActiveEpisodeNum(episodeNum);
      setPlayerInitialTime(initialSeekTime);
    } catch (err) {
      console.error('Error starting video player:', err);
      const eps = generateEpisodes(drama.code, drama.episodes || 25, drama.cover, drama.name);
      setActiveDrama(drama);
      setActiveEpisodes(eps);
      setActiveEpisodeNum(episodeNum);
    } finally {
      setIsLoadingPlayer(false);
    }
  };

  // Resume from Continue Watching
  const handleResumeProgress = (prog: WatchProgress) => {
    const drama = allDramas.find((d) => d.code === prog.dramaCode) || findDramaByCode(prog.dramaCode);
    handlePlayDrama(drama, prog.episodeNumber, prog.currentTime);
  };

  const handleRemoveProgress = (code: number) => {
    removeWatchProgress(code);
    setWatchHistory(getWatchHistory());
  };

  const handleClearAllHistory = () => {
    clearWatchHistory();
    setWatchHistory([]);
  };

  const handleClearAllWatchlist = () => {
    localStorage.removeItem('narto_watchlist_v1');
    setWatchlist([]);
  };

  const handleUpdateSettings = (newSettings: Partial<PlayerSettings>) => {
    const updated = savePlayerSettings(newSettings);
    setPlayerSettings(updated);
  };

  // Last watched item for quick resume header banner
  const lastWatched = watchHistory[0];

  return (
    <div className="min-h-screen bg-[#08090d] text-zinc-100 flex flex-col font-sans selection:bg-rose-500 selection:text-white">
      {/* Navigation Header */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={(tab) => {
          setCurrentTab(tab);
          setSearchQuery('');
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        watchlistCount={watchlist.length}
        historyCount={watchHistory.length}
        selectedLanguage={selectedLanguage}
        onLanguageChange={setSelectedLanguage}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onResumeLast={lastWatched ? () => handleResumeProgress(lastWatched) : undefined}
        lastWatchedTitle={lastWatched?.dramaTitle}
        lastWatchedEp={lastWatched?.episodeNumber}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Loading Spinner for full-page player launch */}
        {isLoadingPlayer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md">
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 border-4 border-rose-500 border-t-transparent rounded-full animate-spin" />
              <p className="font-heading font-bold text-sm text-zinc-200">
                Loading High Definition 1080p Episodes...
              </p>
            </div>
          </div>
        )}

        {/* Hero Spotlight (shown on 'browse' or 'category1' when no search active) */}
        {!searchQuery && (currentTab === 'browse' || currentTab === 'category1') && spotlightDramas.length > 0 && (
          <HeroBanner
            dramas={spotlightDramas}
            onPlayDrama={(d, ep) => handlePlayDrama(d, ep || 1)}
            onOpenDetails={(d) => setDetailDrama(d)}
            isBookmarked={isBookmarked}
            onToggleBookmark={handleToggleBookmark}
          />
        )}

        {/* Continue Watching Row (if user has active history) */}
        {!searchQuery && currentTab === 'browse' && watchHistory.length > 0 && (
          <ContinueWatching
            history={watchHistory}
            onResume={handleResumeProgress}
            onRemove={handleRemoveProgress}
            onViewAllHistory={() => setCurrentTab('history')}
          />
        )}

        {/* Section Heading & Category Title */}
        <div className="space-y-1 mb-4">
          <div className="flex items-center gap-2">
            {currentTab === 'category1' && <Tv className="w-5 h-5 text-rose-500" />}
            {currentTab === 'popular' && <Flame className="w-5 h-5 text-amber-500" />}
            {currentTab === 'watchlist' && <Bookmark className="w-5 h-5 text-rose-400" />}
            {currentTab === 'history' && <History className="w-5 h-5 text-cyan-400" />}
            {currentTab === 'browse' && <Sparkles className="w-5 h-5 text-rose-500" />}

            <h2 className="font-heading font-extrabold text-xl sm:text-2xl text-white tracking-tight">
              {searchQuery
                ? `Search Results for "${searchQuery}"`
                : currentTab === 'category1'
                ? 'Category 1 Short Dramas'
                : currentTab === 'popular'
                ? 'Top Trending & Popular Dramas'
                : currentTab === 'watchlist'
                ? 'My Saved Watchlist'
                : currentTab === 'history'
                ? 'Watch History & In-Progress'
                : 'Featured Short Dramas'}
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-zinc-400">
            {currentTab === 'category1'
              ? 'Streamed live from GET /v1/shortmax/api/v1/category/1 with 1080p HD full episodes.'
              : currentTab === 'watchlist'
              ? 'Your personalized collection of bookmarked short drama series.'
              : currentTab === 'history'
              ? 'Resume right where you paused, with automatic playback position tracking.'
              : 'Stream full episodes in high definition (1080p, 720p, 480p) with seamless auto-play.'}
          </p>
        </div>

        {/* Filter & Genre Chips Bar */}
        <FilterBar
          selectedGenre={selectedGenre}
          onSelectGenre={setSelectedGenre}
          sortBy={sortBy}
          onSortChange={setSortBy}
          totalCount={displayedDramas.length}
        />

        {/* Dramas Grid */}
        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <div className="w-10 h-10 border-4 border-rose-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm font-semibold text-zinc-400">
              Connecting to video hosting API...
            </span>
          </div>
        ) : displayedDramas.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-full bg-white/5 flex items-center justify-center text-zinc-500">
              <AlertCircle className="w-7 h-7" />
            </div>
            <h3 className="font-heading font-bold text-lg text-white">No dramas found</h3>
            <p className="text-sm text-zinc-400 max-w-sm mx-auto">
              {currentTab === 'watchlist'
                ? 'You have not added any dramas to your watchlist yet. Click the bookmark icon on any drama to save it here!'
                : currentTab === 'history'
                ? 'You have not watched any episodes yet. Select a drama to start streaming in 1080p!'
                : 'Try adjusting your genre filter or search terms.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5 sm:gap-5">
            {displayedDramas.map((drama) => {
              const prog = watchHistory.find((h) => h.dramaCode === drama.code);
              return (
                <DramaCard
                  key={drama.code}
                  drama={drama}
                  onSelect={(d) => setDetailDrama(d)}
                  onPlay={(d, ep) => handlePlayDrama(d, ep || 1)}
                  isBookmarked={isBookmarked(drama.code)}
                  onToggleBookmark={handleToggleBookmark}
                  progress={prog}
                />
              );
            })}
          </div>
        )}
      </main>

      {/* High Definition Video Player Overlay */}
      {activeDrama && (
        <VideoPlayer
          drama={activeDrama}
          episodes={activeEpisodes}
          currentEpisodeNum={activeEpisodeNum}
          onEpisodeChange={(epNum) => {
            setActiveEpisodeNum(epNum);
            setPlayerInitialTime(0);
          }}
          onClose={() => {
            setActiveDrama(null);
            setWatchHistory(getWatchHistory());
          }}
          playerSettings={playerSettings}
          onUpdateSettings={handleUpdateSettings}
          initialTime={playerInitialTime}
        />
      )}

      {/* Drama Detail & Episode Explorer Modal */}
      {detailDrama && (
        <DramaDetailModal
          drama={detailDrama}
          onClose={() => setDetailDrama(null)}
          onPlayEpisode={(drama, ep) => handlePlayDrama(drama, ep)}
          isBookmarked={isBookmarked(detailDrama.code)}
          onToggleBookmark={handleToggleBookmark}
          progress={watchHistory.find((h) => h.dramaCode === detailDrama.code)}
        />
      )}

      {/* Player Settings Modal */}
      {isSettingsOpen && (
        <SettingsModal
          settings={playerSettings}
          onUpdateSettings={handleUpdateSettings}
          onClose={() => setIsSettingsOpen(false)}
          onClearHistory={handleClearAllHistory}
          onClearWatchlist={handleClearAllWatchlist}
        />
      )}

      {/* Cinema Footer */}
      <footer className="mt-16 border-t border-white/5 py-8 bg-[#06070a] text-zinc-500 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-heading font-black text-sm text-zinc-300">
              NARTO<span className="text-rose-500">DRAMA</span>
            </span>
            <span>• High Definition Personal Stream</span>
          </div>

          <div className="flex items-center gap-4 text-zinc-400">
            <span>Host: apishort.com</span>
            <span>•</span>
            <span>API: /v1/shortmax/api/v1/category/1</span>
            <span>•</span>
            <span className="text-rose-400 font-semibold">1080p HD Streaming</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
