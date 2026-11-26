import React, { useState } from 'react';
import { 
  Play, 
  Search, 
  X, 
  Bookmark, 
  History, 
  Compass, 
  Flame, 
  Settings as SettingsIcon,
  Globe,
  SlidersHorizontal,
  Tv
} from 'lucide-react';
import { PlayerSettings } from '../services/api';

interface NavbarProps {
  currentTab: 'browse' | 'category1' | 'popular' | 'watchlist' | 'history';
  onSelectTab: (tab: 'browse' | 'category1' | 'popular' | 'watchlist' | 'history') => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  watchlistCount: number;
  historyCount: number;
  selectedLanguage: 'en' | 'all';
  onLanguageChange: (lang: 'en' | 'all') => void;
  onOpenSettings: () => void;
  onResumeLast?: () => void;
  lastWatchedTitle?: string;
  lastWatchedEp?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  searchQuery,
  onSearchChange,
  watchlistCount,
  historyCount,
  selectedLanguage,
  onLanguageChange,
  onOpenSettings,
  onResumeLast,
  lastWatchedTitle,
  lastWatchedEp,
}) => {
  const [isSearchOpenMobile, setIsSearchOpenMobile] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-xl bg-[#08090d]/90 border-b border-white/5 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <div className="flex items-center gap-6">
          <button
            onClick={() => onSelectTab('browse')}
            className="flex items-center gap-2.5 group text-left focus:outline-none"
          >
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-600 to-amber-500 shadow-lg shadow-rose-600/30 group-hover:scale-105 transition-transform">
              <Play className="w-5 h-5 text-white fill-current ml-0.5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-heading font-black tracking-tight text-xl text-white">
                  NARTO<span className="text-rose-500">DRAMA</span>
                </span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-rose-500/20 text-rose-400 border border-rose-500/30">
                  1080p HD
                </span>
              </div>
              <p className="text-[10px] text-zinc-400 font-medium tracking-wide">
                Personal Short Drama Stream
              </p>
            </div>
          </button>

          {/* Desktop Nav Items */}
          <nav className="hidden md:flex items-center gap-1">
            <button
              onClick={() => onSelectTab('browse')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-all ${
                currentTab === 'browse'
                  ? 'bg-white/10 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/5'
              }`}
            >
              <Compass className="w-4 h-4 text-rose-500" />
              <span>Explore</span>
            </button>

            <button
              onClick={() => onSelectTab('category1')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-all ${
                currentTab === 'category1'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/5'
              }`}
            >
              <Tv className="w-4 h-4 text-rose-400" />
              <span>Category 1</span>
            </button>

            <button
              onClick={() => onSelectTab('popular')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-all ${
                currentTab === 'popular'
                  ? 'bg-white/10 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/5'
              }`}
            >
              <Flame className="w-4 h-4 text-amber-500" />
              <span>Popular</span>
            </button>

            <button
              onClick={() => onSelectTab('watchlist')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-all ${
                currentTab === 'watchlist'
                  ? 'bg-white/10 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/5'
              }`}
            >
              <Bookmark className="w-4 h-4 text-rose-400" />
              <span>Watchlist</span>
              {watchlistCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[11px] font-bold bg-rose-500/30 text-rose-300">
                  {watchlistCount}
                </span>
              )}
            </button>

            <button
              onClick={() => onSelectTab('history')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-all ${
                currentTab === 'history'
                  ? 'bg-white/10 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/5'
              }`}
            >
              <History className="w-4 h-4 text-cyan-400" />
              <span>History</span>
              {historyCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[11px] font-bold bg-zinc-700 text-zinc-300">
                  {historyCount}
                </span>
              )}
            </button>
          </nav>
        </div>

        {/* Right side: Search, Language toggle, Quick Resume, Settings */}
        <div className="flex items-center gap-3">
          {/* Quick Resume Button if active session */}
          {onResumeLast && lastWatchedTitle && (
            <button
              onClick={onResumeLast}
              className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/30 text-xs font-semibold text-rose-300 transition-all max-w-[210px] truncate"
              title={`Continue ${lastWatchedTitle} Ep ${lastWatchedEp}`}
            >
              <Play className="w-3.5 h-3.5 text-rose-400 fill-current shrink-0" />
              <span className="truncate">Resume: Ep {lastWatchedEp}</span>
            </button>
          )}

          {/* Search Box */}
          <div className="relative hidden sm:block w-48 md:w-64">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search dramas, CEO, revenge..."
              className="w-full bg-[#14151f] text-sm text-zinc-100 pl-9 pr-8 py-2 rounded-xl border border-white/10 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500 placeholder-zinc-500 transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Mobile Search Toggle */}
          <button
            onClick={() => setIsSearchOpenMobile(!isSearchOpenMobile)}
            className="sm:hidden p-2 rounded-xl bg-[#14151f] text-zinc-300 hover:text-white border border-white/5"
            aria-label="Search"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* English / All Language Toggle */}
          <div className="flex items-center bg-[#14151f] p-0.5 rounded-lg border border-white/10 text-xs font-semibold">
            <button
              onClick={() => onLanguageChange('en')}
              className={`px-2.5 py-1 rounded-md transition-all ${
                selectedLanguage === 'en'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
              title="Show English dramas only"
            >
              EN
            </button>
            <button
              onClick={() => onLanguageChange('all')}
              className={`px-2.5 py-1 rounded-md transition-all ${
                selectedLanguage === 'all'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
              title="Show All Languages"
            >
              ALL
            </button>
          </div>

          {/* Settings Trigger */}
          <button
            onClick={onOpenSettings}
            className="p-2 rounded-xl bg-[#14151f] hover:bg-white/10 text-zinc-300 hover:text-white border border-white/10 transition-colors"
            title="Player Settings"
          >
            <SettingsIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mobile Search Bar Dropdown */}
      {isSearchOpenMobile && (
        <div className="sm:hidden px-4 pb-3 pt-1 border-t border-white/5 bg-[#0e0f17]">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search dramas, revenge, CEO..."
              autoFocus
              className="w-full bg-[#181926] text-sm text-zinc-100 pl-9 pr-9 py-2.5 rounded-xl border border-white/10 focus:border-rose-500 focus:outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-3 text-zinc-400"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <div className="md:hidden flex items-center justify-around py-2 border-t border-white/5 bg-[#0a0b12] text-xs font-medium">
        <button
          onClick={() => onSelectTab('browse')}
          className={`flex flex-col items-center gap-1 ${
            currentTab === 'browse' ? 'text-rose-500' : 'text-zinc-400'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>Explore</span>
        </button>

        <button
          onClick={() => onSelectTab('category1')}
          className={`flex flex-col items-center gap-1 ${
            currentTab === 'category1' ? 'text-rose-500' : 'text-zinc-400'
          }`}
        >
          <Tv className="w-4 h-4" />
          <span>Category 1</span>
        </button>

        <button
          onClick={() => onSelectTab('popular')}
          className={`flex flex-col items-center gap-1 ${
            currentTab === 'popular' ? 'text-rose-500' : 'text-zinc-400'
          }`}
        >
          <Flame className="w-4 h-4" />
          <span>Popular</span>
        </button>

        <button
          onClick={() => onSelectTab('watchlist')}
          className={`flex flex-col items-center gap-1 relative ${
            currentTab === 'watchlist' ? 'text-rose-500' : 'text-zinc-400'
          }`}
        >
          <Bookmark className="w-4 h-4" />
          <span>Watchlist</span>
          {watchlistCount > 0 && (
            <span className="absolute -top-1 right-2 w-2 h-2 rounded-full bg-rose-500" />
          )}
        </button>

        <button
          onClick={() => onSelectTab('history')}
          className={`flex flex-col items-center gap-1 ${
            currentTab === 'history' ? 'text-rose-500' : 'text-zinc-400'
          }`}
        >
          <History className="w-4 h-4" />
          <span>History</span>
        </button>
      </div>
    </header>
  );
};
