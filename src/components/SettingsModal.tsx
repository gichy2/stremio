import React from 'react';
import { 
  X, 
  Settings as SettingsIcon, 
  Sliders, 
  Tv, 
  Smartphone, 
  PlayCircle, 
  Trash2, 
  Check, 
  ShieldCheck,
  Film
} from 'lucide-react';
import { PlayerSettings } from '../services/api';
import { VideoQuality, PlayerLayout } from '../types';

interface SettingsModalProps {
  settings: PlayerSettings;
  onUpdateSettings: (newSettings: Partial<PlayerSettings>) => void;
  onClose: () => void;
  onClearHistory: () => void;
  onClearWatchlist: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  onClose,
  onClearHistory,
  onClearWatchlist,
}) => {
  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl bg-[#11131c] border border-white/10 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SettingsIcon className="w-5 h-5 text-rose-500" />
            <h3 className="font-heading font-extrabold text-lg text-white">
              Playback Settings
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 text-sm">
          {/* Default Stream Quality */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5 text-rose-400" />
              Default Video Quality
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['1080p', '720p', '480p'] as VideoQuality[]).map((q) => (
                <button
                  key={q}
                  onClick={() => onUpdateSettings({ preferredQuality: q })}
                  className={`py-2 px-3 rounded-xl font-heading font-bold text-xs flex flex-col items-center gap-0.5 border transition-all ${
                    settings.preferredQuality === q
                      ? 'bg-rose-600 text-white border-rose-500 shadow-md shadow-rose-600/30'
                      : 'bg-[#181a26] text-zinc-300 border-white/5 hover:bg-white/5'
                  }`}
                >
                  <span>{q}</span>
                  <span className="text-[10px] opacity-75 font-normal">
                    {q === '1080p' ? 'Full HD' : q === '720p' ? 'HD' : 'Data Saver'}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Default Player View Mode */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Tv className="w-3.5 h-3.5 text-amber-400" />
              Default Player Layout
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onUpdateSettings({ preferredLayout: 'vertical' })}
                className={`py-2.5 px-3 rounded-xl font-heading font-bold text-xs flex items-center justify-center gap-2 border transition-all ${
                  settings.preferredLayout === 'vertical'
                    ? 'bg-rose-600 text-white border-rose-500 shadow'
                    : 'bg-[#181a26] text-zinc-300 border-white/5 hover:bg-white/5'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                <span>Vertical Reel Mode</span>
              </button>

              <button
                onClick={() => onUpdateSettings({ preferredLayout: 'cinema' })}
                className={`py-2.5 px-3 rounded-xl font-heading font-bold text-xs flex items-center justify-center gap-2 border transition-all ${
                  settings.preferredLayout === 'cinema'
                    ? 'bg-rose-600 text-white border-rose-500 shadow'
                    : 'bg-[#181a26] text-zinc-300 border-white/5 hover:bg-white/5'
                }`}
              >
                <Tv className="w-4 h-4" />
                <span>Cinema Theater</span>
              </button>
            </div>
          </div>

          {/* Auto-Play Next Toggle */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-[#181a26] border border-white/5">
            <div>
              <h4 className="font-heading font-bold text-sm text-zinc-200">
                Auto-Play Next Episode
              </h4>
              <p className="text-xs text-zinc-400 mt-0.5">
                Automatically loads the next episode when current finishes
              </p>
            </div>
            <button
              onClick={() => onUpdateSettings({ autoPlayNext: !settings.autoPlayNext })}
              className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                settings.autoPlayNext ? 'bg-rose-600' : 'bg-zinc-700'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  settings.autoPlayNext ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Personal Data & Storage */}
          <div className="space-y-2 pt-2 border-t border-white/5">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              Personal Watch Data
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  if (confirm('Clear your entire watch history?')) {
                    onClearHistory();
                  }
                }}
                className="flex-1 py-2 px-3 rounded-xl bg-white/5 hover:bg-red-500/20 text-xs font-semibold text-zinc-300 hover:text-red-400 border border-white/5 transition-colors flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear History</span>
              </button>

              <button
                onClick={() => {
                  if (confirm('Clear all bookmarked dramas from watchlist?')) {
                    onClearWatchlist();
                  }
                }}
                className="flex-1 py-2 px-3 rounded-xl bg-white/5 hover:bg-red-500/20 text-xs font-semibold text-zinc-300 hover:text-red-400 border border-white/5 transition-colors flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Watchlist</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-[#0d0f17] border-t border-white/5 flex items-center justify-between text-[11px] text-zinc-500">
          <div className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>ShortMax High Definition API Engine</span>
          </div>
          <span>v1.0.0</span>
        </div>
      </div>
    </div>
  );
};
