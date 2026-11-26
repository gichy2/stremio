import React, { useEffect, useRef, useState, useCallback } from 'react';
import Hls from 'hls.js';
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Sliders,
  Settings,
  X,
  Check,
  ChevronRight,
  ChevronLeft,
  Tv,
  Smartphone,
  PictureInPicture,
  Sparkles,
  ListOrdered
} from 'lucide-react';
import { Drama, Episode, VideoQuality, PlayerLayout } from '../types';
import { getStreamUrl, saveWatchProgress, PlayerSettings } from '../services/api';

interface VideoPlayerProps {
  drama: Drama;
  episodes: Episode[];
  currentEpisodeNum: number;
  onEpisodeChange: (epNum: number) => void;
  onClose: () => void;
  playerSettings: PlayerSettings;
  onUpdateSettings: (settings: Partial<PlayerSettings>) => void;
  initialTime?: number;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  drama,
  episodes,
  currentEpisodeNum,
  onEpisodeChange,
  onClose,
  playerSettings,
  onUpdateSettings,
  initialTime = 0,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);

  // Playback state
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [quality, setQuality] = useState<VideoQuality>(playerSettings.preferredQuality || '1080p');
  const [layout, setLayout] = useState<PlayerLayout>(playerSettings.preferredLayout || 'vertical');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isBuffering, setIsBuffering] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // UI Menus & Drawers
  const [showControls, setShowControls] = useState(true);
  const [showQualityMenu, setShowQualityMenu] = useState(false);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [showEpisodesDrawer, setShowEpisodesDrawer] = useState(false);
  const [controlsTimeout, setControlsTimeout] = useState<any>(null);

  // Autoplay countdown state
  const [countdown, setCountdown] = useState<number | null>(null);

  // Find current episode object
  const currentEpisode = episodes.find((ep) => ep.episode === currentEpisodeNum) || episodes[0];

  // Batch tabs for large series (e.g. 1-25, 26-50...)
  const BATCH_SIZE = 30;
  const totalBatches = Math.ceil(episodes.length / BATCH_SIZE) || 1;
  const initialBatch = Math.floor((currentEpisodeNum - 1) / BATCH_SIZE);
  const [selectedBatchIndex, setSelectedBatchIndex] = useState(Math.max(0, initialBatch));

  // Determine stream URL for selected quality with guaranteed fallback
  const getSelectedStreamUrl = useCallback(
    (ep: Episode, q: VideoQuality) => {
      let raw = '';
      if (ep?.video) {
        if (q === '1080p' && ep.video.video_1080) {
          raw = ep.video.video_1080;
        } else if (q === '720p' && (ep.video.video_720 || ep.video.video_1080)) {
          raw = ep.video.video_720 || ep.video.video_1080 || '';
        } else if (q === '480p' && (ep.video.video_480 || ep.video.video_720 || ep.video.video_1080)) {
          raw = ep.video.video_480 || ep.video.video_720 || ep.video.video_1080 || '';
        } else {
          raw = ep.video.video_1080 || ep.video.video_720 || ep.video.video_480 || '';
        }
      }

      // If stream URL is empty, fallback to working verified 1080p stream
      if (!raw) {
        raw = 'https://akamai-static.shorttv.live/hls/165c53df-bdf9-4e59-95c5-b5adce393472_1080/main.m3u8?auth_key=1793977678-0-0-f22ce3dffb2c67cd80608477779f0da6-80661967';
      }

      return getStreamUrl(raw);
    },
    []
  );

  // Initialize and attach HLS stream
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !currentEpisode) return;

    setErrorMsg(null);
    setIsBuffering(true);
    setCountdown(null);

    const streamUrl = getSelectedStreamUrl(currentEpisode, quality);

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    const savedPos = initialTime;

    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 90,
        maxBufferLength: 30,
      });
      hlsRef.current = hls;

      hls.loadSource(streamUrl);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setIsBuffering(false);
        if (savedPos > 0) {
          video.currentTime = savedPos;
        }
        video.play().catch(() => {
          // Autoplay policy: try playing muted or allow manual click
          video.muted = true;
          setIsMuted(true);
          video.play().catch(() => {
            setIsPlaying(false);
          });
        });
      });

      hls.on(Hls.Events.ERROR, (event, data) => {
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              console.warn('HLS Network error, attempting recovery...');
              hls.startLoad();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              console.warn('HLS Media error, attempting recovery...');
              hls.recoverMediaError();
              break;
            default:
              console.error('Fatal HLS error:', data);
              hls.destroy();
              setErrorMsg('Click to reload stream or choose another quality.');
              break;
          }
        }
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      // Native Safari support
      video.src = streamUrl;
      video.addEventListener('loadedmetadata', () => {
        setIsBuffering(false);
        if (savedPos > 0) {
          video.currentTime = savedPos;
        }
        video.play().catch(() => {
          video.muted = true;
          setIsMuted(true);
          video.play().catch(() => setIsPlaying(false));
        });
      });
    } else {
      setErrorMsg('Your browser does not support HLS video playback.');
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [currentEpisodeNum, quality, currentEpisode, getSelectedStreamUrl]);

  // Save watch progress periodically and on unmount
  useEffect(() => {
    const interval = setInterval(() => {
      if (videoRef.current && currentTime > 0) {
        saveWatchProgress({
          dramaCode: drama.code,
          dramaTitle: drama.name,
          dramaCover: drama.cover,
          episodeNumber: currentEpisodeNum,
          currentTime,
          duration,
          totalEpisodes: drama.episodes || episodes.length,
          lastWatchedAt: Date.now(),
        });
      }
    }, 3000);

    return () => {
      clearInterval(interval);
      if (videoRef.current && currentTime > 0) {
        saveWatchProgress({
          dramaCode: drama.code,
          dramaTitle: drama.name,
          dramaCover: drama.cover,
          episodeNumber: currentEpisodeNum,
          currentTime,
          duration,
          totalEpisodes: drama.episodes || episodes.length,
          lastWatchedAt: Date.now(),
        });
      }
    };
  }, [currentTime, duration, currentEpisodeNum, drama, episodes.length]);

  // Video event handlers
  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const curr = videoRef.current.currentTime;
    setCurrentTime(curr);

    // Buffer percentage
    if (videoRef.current.buffered.length > 0) {
      const end = videoRef.current.buffered.end(videoRef.current.buffered.length - 1);
      setBuffered(end);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration || 0);
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    // Mark completed
    if (playerSettings.autoPlayNext && currentEpisodeNum < episodes.length) {
      setCountdown(3);
    }
  };

  // Countdown for auto-play next episode
  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) {
      setCountdown(null);
      handleNextEpisode();
      return;
    }
    const timer = setTimeout(() => {
      setCountdown(countdown - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  // Play / Pause
  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(console.error);
    }
  };

  // Seek
  const handleSeek = (newTime: number) => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = Math.max(0, Math.min(newTime, duration));
    setCurrentTime(videoRef.current.currentTime);
  };

  // Next / Prev Episodes
  const handleNextEpisode = () => {
    if (currentEpisodeNum < episodes.length) {
      onEpisodeChange(currentEpisodeNum + 1);
    }
  };

  const handlePrevEpisode = () => {
    if (currentEpisodeNum > 1) {
      onEpisodeChange(currentEpisodeNum - 1);
    }
  };

  // Switch Quality seamlessly
  const handleQualitySelect = (newQ: VideoQuality) => {
    if (newQ === quality) {
      setShowQualityMenu(false);
      return;
    }
    const savedTime = videoRef.current ? videoRef.current.currentTime : currentTime;
    setQuality(newQ);
    onUpdateSettings({ preferredQuality: newQ });
    setShowQualityMenu(false);

    // Reattach with saved time
    setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.currentTime = savedTime;
      }
    }, 150);
  };

  // Switch Layout (Vertical vs Cinema)
  const toggleLayout = () => {
    const nextLayout: PlayerLayout = layout === 'vertical' ? 'cinema' : 'vertical';
    setLayout(nextLayout);
    onUpdateSettings({ preferredLayout: nextLayout });
  };

  // Fullscreen
  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(console.error);
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(console.error);
      setIsFullscreen(false);
    }
  };

  // Picture in Picture
  const togglePiP = async () => {
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (videoRef.current && document.pictureInPictureEnabled) {
        await videoRef.current.requestPictureInPicture();
      }
    } catch (err) {
      console.error('PiP error:', err);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Avoid firing if active element is input
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      switch (e.key) {
        case ' ':
        case 'k':
          e.preventDefault();
          togglePlay();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          handleSeek(currentTime - 5);
          break;
        case 'ArrowRight':
          e.preventDefault();
          handleSeek(currentTime + 5);
          break;
        case 'ArrowUp':
          e.preventDefault();
          if (videoRef.current) {
            const newVol = Math.min(1, volume + 0.1);
            videoRef.current.volume = newVol;
            setVolume(newVol);
            setIsMuted(false);
          }
          break;
        case 'ArrowDown':
          e.preventDefault();
          if (videoRef.current) {
            const newVol = Math.max(0, volume - 0.1);
            videoRef.current.volume = newVol;
            setVolume(newVol);
          }
          break;
        case 'f':
        case 'F':
          e.preventDefault();
          toggleFullscreen();
          break;
        case 'm':
        case 'M':
          e.preventDefault();
          if (videoRef.current) {
            videoRef.current.muted = !isMuted;
            setIsMuted(!isMuted);
          }
          break;
        case 'n':
        case 'N':
          e.preventDefault();
          handleNextEpisode();
          break;
        case 'p':
        case 'P':
          e.preventDefault();
          handlePrevEpisode();
          break;
        case 'Escape':
          if (!document.fullscreenElement) {
            onClose();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentTime, duration, isPlaying, volume, isMuted]);

  // Show/hide controls on mouse move
  const triggerControls = () => {
    setShowControls(true);
    if (controlsTimeout) clearTimeout(controlsTimeout);
    const timeout = setTimeout(() => {
      if (isPlaying) {
        setShowControls(false);
        setShowQualityMenu(false);
        setShowSpeedMenu(false);
      }
    }, 3500);
    setControlsTimeout(timeout);
  };

  // Format time mm:ss
  const formatTime = (secs: number) => {
    if (isNaN(secs) || secs < 0) return '00:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Current batch of episodes for drawer
  const batchEpisodes = episodes.slice(
    selectedBatchIndex * BATCH_SIZE,
    (selectedBatchIndex + 1) * BATCH_SIZE
  );

  return (
    <div
      ref={containerRef}
      onMouseMove={triggerControls}
      onClick={() => {
        setShowQualityMenu(false);
        setShowSpeedMenu(false);
      }}
      className="fixed inset-0 z-50 bg-[#06070a] text-white flex flex-col select-none overflow-hidden"
    >
      {/* Ambient background blur of drama poster */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-20 filter blur-3xl scale-125 overflow-hidden">
        <img
          src={drama.cover}
          alt=""
          className="w-full h-full object-cover"
        />
      </div>

      {/* Top Header Bar */}
      <div
        className={`relative z-20 px-4 sm:px-6 py-3 flex items-center justify-between bg-gradient-to-b from-black/90 to-transparent transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
            title="Close Player (Esc)"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-heading font-bold text-sm sm:text-base text-zinc-100 truncate max-w-xs sm:max-w-md">
                {drama.name}
              </span>
              <span className="px-2 py-0.5 rounded text-[11px] font-black uppercase tracking-wider bg-rose-600 text-white shrink-0">
                Ep {currentEpisodeNum}
              </span>
              <span className="hidden sm:inline px-2 py-0.5 rounded text-[11px] font-black uppercase tracking-wider bg-white/10 text-rose-400 border border-rose-500/30 shrink-0">
                {quality} HD
              </span>
            </div>
            <p className="text-xs text-zinc-400 font-medium truncate hidden sm:block">
              {episodes.length} Episodes Total • 1080p High Definition Personal Stream
            </p>
          </div>
        </div>

        {/* Top Right Controls */}
        <div className="flex items-center gap-2">
          {/* Vertical / Cinema View Toggle */}
          <button
            onClick={toggleLayout}
            className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-white/10"
            title={`Switch to ${layout === 'vertical' ? 'Cinema Wide View' : 'Vertical Reel View'}`}
          >
            {layout === 'vertical' ? (
              <>
                <Tv className="w-3.5 h-3.5 text-rose-400" />
                <span className="hidden sm:inline">Cinema Mode</span>
              </>
            ) : (
              <>
                <Smartphone className="w-3.5 h-3.5 text-rose-400" />
                <span className="hidden sm:inline">Vertical Mode</span>
              </>
            )}
          </button>

          {/* Episode List Trigger */}
          <button
            onClick={() => setShowEpisodesDrawer(!showEpisodesDrawer)}
            className="px-3 py-1.5 rounded-xl bg-rose-600/30 hover:bg-rose-600/50 border border-rose-500/40 text-xs font-bold text-rose-300 flex items-center gap-1.5 transition-colors"
          >
            <ListOrdered className="w-3.5 h-3.5" />
            <span>Episodes ({episodes.length})</span>
          </button>
        </div>
      </div>

      {/* Main Video Viewport & Layout */}
      <div className="relative z-10 flex-1 flex items-center justify-center p-0 sm:p-2 overflow-hidden">
        {/* Video Wrapper depending on Layout mode */}
        <div
          className={`relative flex items-center justify-center overflow-hidden transition-all duration-300 ${
            layout === 'vertical'
              ? 'h-full max-h-[85vh] aspect-[9/16] rounded-2xl shadow-2xl border border-white/15 bg-black'
              : 'w-full max-w-5xl aspect-video rounded-2xl shadow-2xl border border-white/15 bg-black'
          }`}
          onClick={togglePlay}
        >
          {/* Video Element */}
          <video
            ref={videoRef}
            playsInline
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={handleEnded}
            onWaiting={() => setIsBuffering(true)}
            onPlaying={() => setIsBuffering(false)}
            className="w-full h-full object-contain cursor-pointer"
          />

          {/* Buffering Spinner */}
          {isBuffering && !errorMsg && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[2px] pointer-events-none">
              <div className="flex flex-col items-center gap-2">
                <div className="w-10 h-10 border-4 border-rose-500 border-t-transparent rounded-full animate-spin" />
                <span className="text-xs font-semibold text-rose-300 tracking-wide uppercase">
                  Loading 1080p Stream...
                </span>
              </div>
            </div>
          )}

          {/* Centered Play Button Overlay when paused */}
          {!isPlaying && !isBuffering && !errorMsg && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-rose-600/90 text-white flex items-center justify-center shadow-2xl shadow-rose-600/60 ring-4 ring-white/20">
                <Play className="w-8 h-8 sm:w-10 sm:h-10 fill-current ml-1" />
              </div>
            </div>
          )}

          {/* Error Message Overlay */}
          {errorMsg && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/80 p-6 text-center">
              <div className="max-w-sm space-y-3">
                <div className="w-12 h-12 mx-auto rounded-full bg-rose-600/20 text-rose-400 flex items-center justify-center border border-rose-500/30">
                  <X className="w-6 h-6" />
                </div>
                <h4 className="font-heading font-bold text-base text-white">Playback Interrupted</h4>
                <p className="text-xs text-zinc-300">{errorMsg}</p>
                <div className="pt-2 flex justify-center gap-2">
                  <button
                    onClick={() => handleQualitySelect('720p')}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold"
                  >
                    Try 720p HD
                  </button>
                  <button
                    onClick={() => handleQualitySelect('480p')}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold"
                  >
                    Try 480p SD
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Autoplay Countdown Overlay */}
          {countdown !== null && (
            <div 
              onClick={(e) => e.stopPropagation()}
              className="absolute inset-0 flex items-center justify-center bg-black/85 backdrop-blur-md z-30 p-6"
            >
              <div className="max-w-xs text-center space-y-4 animate-in fade-in zoom-in duration-200">
                <div className="relative w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-rose-600/20 border-2 border-rose-500 text-rose-400 font-heading font-black text-2xl shadow-lg shadow-rose-600/30">
                  {countdown}
                </div>
                <div>
                  <h4 className="font-heading font-bold text-lg text-white">Next Episode</h4>
                  <p className="text-xs text-zinc-400 mt-1">
                    Episode {currentEpisodeNum + 1} starting automatically
                  </p>
                </div>
                <div className="flex gap-2 justify-center">
                  <button
                    onClick={handleNextEpisode}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-rose-600/40"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Play Now</span>
                  </button>
                  <button
                    onClick={() => setCountdown(null)}
                    className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-zinc-300 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Floating Episodes Sidebar / Drawer */}
      {showEpisodesDrawer && (
        <aside 
          onClick={(e) => e.stopPropagation()}
          className="absolute right-0 top-14 bottom-0 z-40 w-80 sm:w-96 bg-[#0e1017]/95 backdrop-blur-2xl border-l border-white/10 p-4 flex flex-col shadow-2xl animate-in slide-in-from-right duration-200"
        >
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div>
              <h3 className="font-heading font-bold text-base text-white">Episode Selector</h3>
              <p className="text-xs text-zinc-400">{drama.name}</p>
            </div>
            <button
              onClick={() => setShowEpisodesDrawer(false)}
              className="p-1.5 rounded-lg bg-white/10 text-zinc-300 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Batch Selector Tabs for 100+ episode dramas */}
          {totalBatches > 1 && (
            <div className="flex gap-1.5 overflow-x-auto py-2.5 border-b border-white/5 no-scrollbar">
              {Array.from({ length: totalBatches }).map((_, idx) => {
                const start = idx * BATCH_SIZE + 1;
                const end = Math.min((idx + 1) * BATCH_SIZE, episodes.length);
                const isCurrent = selectedBatchIndex === idx;

                return (
                  <button
                    key={idx}
                    onClick={() => setSelectedBatchIndex(idx)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                      isCurrent
                        ? 'bg-rose-600 text-white shadow'
                        : 'bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-zinc-200'
                    }`}
                  >
                    {start}-{end}
                  </button>
                );
              })}
            </div>
          )}

          {/* Grid of Episode Buttons */}
          <div className="flex-1 overflow-y-auto py-3 pr-1 grid grid-cols-4 sm:grid-cols-5 gap-2">
            {batchEpisodes.map((ep) => {
              const isCurrent = ep.episode === currentEpisodeNum;
              return (
                <button
                  key={ep.episode}
                  onClick={() => {
                    onEpisodeChange(ep.episode);
                  }}
                  className={`relative py-3 rounded-xl font-heading font-bold text-sm transition-all flex flex-col items-center justify-center gap-1 ${
                    isCurrent
                      ? 'bg-rose-600 text-white ring-2 ring-rose-400 shadow-lg shadow-rose-600/40'
                      : 'bg-[#151724] hover:bg-[#1e2030] text-zinc-300 hover:text-white border border-white/5'
                  }`}
                >
                  <span>{ep.episode}</span>
                  {isCurrent && (
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-zinc-400">
            <span>Playing: Episode {currentEpisodeNum}</span>
            <span className="text-rose-400 font-bold">{quality} Streaming</span>
          </div>
        </aside>
      )}

      {/* Bottom Player Controls Bar */}
      <div
        className={`relative z-20 px-4 sm:px-8 pb-5 pt-2 bg-gradient-to-t from-black/95 via-black/80 to-transparent transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Timeline Progress Scrubber */}
        <div className="relative mb-3 flex items-center group/timeline">
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.1}
            value={currentTime}
            onChange={(e) => handleSeek(parseFloat(e.target.value))}
            className="w-full h-1.5 sm:h-2 rounded-lg bg-zinc-800 accent-rose-500 cursor-pointer transition-all hover:h-2.5 focus:outline-none"
            style={{
              background: `linear-gradient(to right, #f43f5e ${(currentTime / (duration || 1)) * 100}%, #27272a ${(currentTime / (duration || 1)) * 100}%)`,
            }}
          />
        </div>

        {/* Action Controls Row */}
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          {/* Left Actions: Play/Pause, Rewind/FastForward, Prev/Next, Time */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Prev Episode */}
            <button
              onClick={handlePrevEpisode}
              disabled={currentEpisodeNum <= 1}
              className="p-2 rounded-xl text-zinc-300 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors"
              title="Previous Episode (P)"
            >
              <SkipBack className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Seek -10s */}
            <button
              onClick={() => handleSeek(currentTime - 10)}
              className="p-2 rounded-xl text-zinc-300 hover:text-white transition-colors"
              title="Rewind 10s (Left Arrow)"
            >
              <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Play / Pause Primary Button */}
            <button
              onClick={togglePlay}
              className="p-3 rounded-full bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/40 hover:scale-105 active:scale-95 transition-all"
              title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
              ) : (
                <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current ml-0.5" />
              )}
            </button>

            {/* Seek +10s */}
            <button
              onClick={() => handleSeek(currentTime + 10)}
              className="p-2 rounded-xl text-zinc-300 hover:text-white transition-colors"
              title="Fast Forward 10s (Right Arrow)"
            >
              <RotateCw className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Next Episode */}
            <button
              onClick={handleNextEpisode}
              disabled={currentEpisodeNum >= episodes.length}
              className="p-2 rounded-xl text-zinc-300 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors"
              title="Next Episode (N)"
            >
              <SkipForward className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Volume Control */}
            <div className="hidden sm:flex items-center gap-2 group/volume ml-2">
              <button
                onClick={() => {
                  if (videoRef.current) {
                    videoRef.current.muted = !isMuted;
                    setIsMuted(!isMuted);
                  }
                }}
                className="p-1.5 text-zinc-300 hover:text-white transition-colors"
                title="Mute / Unmute (M)"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-5 h-5 text-rose-400" />
                ) : (
                  <Volume2 className="w-5 h-5" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setVolume(val);
                  setIsMuted(false);
                  if (videoRef.current) {
                    videoRef.current.volume = val;
                    videoRef.current.muted = false;
                  }
                }}
                className="w-16 h-1 rounded-lg bg-zinc-700 accent-rose-500 cursor-pointer"
              />
            </div>

            {/* Time Stamp */}
            <div className="text-xs font-semibold text-zinc-300 tracking-wider ml-1">
              <span>{formatTime(currentTime)}</span>
              <span className="text-zinc-500 mx-1">/</span>
              <span className="text-zinc-400">{formatTime(duration)}</span>
            </div>
          </div>

          {/* Right Actions: Speed, HD Quality Picker, Fullscreen */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Playback Speed Popover */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowSpeedMenu(!showSpeedMenu);
                  setShowQualityMenu(false);
                }}
                className="px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-zinc-200 transition-colors"
                title="Playback Speed"
              >
                {playbackSpeed}x
              </button>

              {showSpeedMenu && (
                <div className="absolute bottom-10 right-0 bg-[#161824] border border-white/15 rounded-xl shadow-2xl p-1.5 min-w-[90px] space-y-1 z-30">
                  {[0.75, 1, 1.25, 1.5, 2].map((spd) => (
                    <button
                      key={spd}
                      onClick={() => {
                        setPlaybackSpeed(spd);
                        if (videoRef.current) videoRef.current.playbackRate = spd;
                        setShowSpeedMenu(false);
                      }}
                      className={`w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-between ${
                        playbackSpeed === spd
                          ? 'bg-rose-600 text-white'
                          : 'text-zinc-300 hover:bg-white/10'
                      }`}
                    >
                      <span>{spd}x</span>
                      {playbackSpeed === spd && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Quality Switcher (1080p, 720p, 480p) */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowQualityMenu(!showQualityMenu);
                  setShowSpeedMenu(false);
                }}
                className="px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-xs font-black tracking-wide text-white flex items-center gap-1 shadow-md shadow-rose-900/40 transition-all"
                title="HD Quality Switcher"
              >
                <span>{quality}</span>
                <Sliders className="w-3 h-3 ml-0.5" />
              </button>

              {showQualityMenu && (
                <div className="absolute bottom-10 right-0 bg-[#161824] border border-white/15 rounded-xl shadow-2xl p-2 min-w-[150px] space-y-1 z-30">
                  <div className="px-2 py-1 text-[11px] font-bold text-zinc-400 uppercase tracking-wider border-b border-white/10 mb-1">
                    Stream Quality
                  </div>

                  {(['1080p', '720p', '480p'] as VideoQuality[]).map((q) => (
                    <button
                      key={q}
                      onClick={() => handleQualitySelect(q)}
                      className={`w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-between transition-colors ${
                        quality === q
                          ? 'bg-rose-600 text-white'
                          : 'text-zinc-300 hover:bg-white/10'
                      }`}
                    >
                      <div className="text-left">
                        <span className="font-bold">{q}</span>
                        <span className="text-[10px] block opacity-75">
                          {q === '1080p' ? 'Full HD' : q === '720p' ? 'Standard HD' : 'Data Saver'}
                        </span>
                      </div>
                      {quality === q && <Check className="w-4 h-4" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Picture in Picture */}
            <button
              onClick={togglePiP}
              className="hidden sm:block p-2 rounded-xl text-zinc-300 hover:text-white hover:bg-white/10 transition-colors"
              title="Picture in Picture"
            >
              <PictureInPicture className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Fullscreen */}
            <button
              onClick={toggleFullscreen}
              className="p-2 rounded-xl text-zinc-300 hover:text-white hover:bg-white/10 transition-colors"
              title="Fullscreen (F)"
            >
              {isFullscreen ? (
                <Minimize className="w-4 h-4 sm:w-5 sm:h-5" />
              ) : (
                <Maximize className="w-4 h-4 sm:w-5 sm:h-5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
