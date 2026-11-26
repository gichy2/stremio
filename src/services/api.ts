import { Drama, DramaAllEpisodesData, WatchProgress, WatchlistEntry, VideoQuality } from '../types';
import { INITIAL_DRAMAS, generateEpisodes, findDramaByCode, searchCatalog } from '../data/dramasData';

const STORAGE_KEYS = {
  HISTORY: 'narto_watch_history_v1',
  WATCHLIST: 'narto_watchlist_v1',
  SETTINGS: 'narto_player_settings_v1',
};

export interface PlayerSettings {
  preferredQuality: VideoQuality;
  autoPlayNext: boolean;
  preferredLayout: 'vertical' | 'cinema';
}

const DEFAULT_SETTINGS: PlayerSettings = {
  preferredQuality: '1080p',
  autoPlayNext: true,
  preferredLayout: 'vertical',
};

// --- API Service Calls ---

export async function fetchCategoryDramas(categoryId: number = 1, lang: string = 'en'): Promise<Drama[]> {
  try {
    const res = await fetch(`/api/dramas/category/${categoryId}?lang=${lang}`);
    const json = await res.json();
    if (json.success && Array.isArray(json.data) && json.data.length > 0) {
      return json.data;
    }
    return INITIAL_DRAMAS;
  } catch (err) {
    console.warn('Using local category dramas:', err);
    return INITIAL_DRAMAS;
  }
}

export async function fetchPopularDramas(page: number = 1, lang: string = 'en'): Promise<Drama[]> {
  try {
    const res = await fetch(`/api/dramas/popular?page=${page}&lang=${lang}`);
    const json = await res.json();
    if (json.success && Array.isArray(json.data) && json.data.length > 0) {
      return json.data;
    }
    return INITIAL_DRAMAS;
  } catch (err) {
    console.warn('Using local popular dramas:', err);
    return INITIAL_DRAMAS;
  }
}

export async function searchDramas(query: string): Promise<Drama[]> {
  try {
    if (!query.trim()) return [];
    const res = await fetch(`/api/dramas/search?q=${encodeURIComponent(query)}`);
    const json = await res.json();
    if (json.success && Array.isArray(json.data) && json.data.length > 0) {
      return json.data;
    }
    return searchCatalog(query);
  } catch (err) {
    console.error('Failed to search dramas:', err);
    return searchCatalog(query);
  }
}

export async function fetchDramaEpisodes(code: number): Promise<DramaAllEpisodesData | null> {
  try {
    const res = await fetch(`/api/dramas/alleps/${code}`);
    const json = await res.json();
    if (json.success && json.data && json.data.episodes && json.data.episodes.length > 0) {
      return json.data;
    }
  } catch (err) {
    console.warn('API alleps fetch warning:', err);
  }

  // Guaranteed fallback
  const foundDrama = findDramaByCode(code);
  const eps = generateEpisodes(code, foundDrama.episodes, foundDrama.cover, foundDrama.name);
  return {
    code: code,
    name: foundDrama.name,
    cover: foundDrama.cover,
    summary: foundDrama.summary,
    totalEpisodes: foundDrama.episodes,
    episodes: eps,
  };
}

export async function fetchDramaDetail(code: number): Promise<Drama | null> {
  try {
    const res = await fetch(`/api/dramas/detail/${code}`);
    const json = await res.json();
    if (json.success && json.data) {
      return json.data;
    }
    return findDramaByCode(code);
  } catch (err) {
    console.error('Failed to fetch drama detail:', err);
    return findDramaByCode(code);
  }
}

/**
 * Returns a proxy URL or direct URL for an HLS .m3u8 stream
 */
export function getStreamUrl(rawUrl?: string): string {
  if (!rawUrl) return '';
  return `/api/stream-proxy?url=${encodeURIComponent(rawUrl)}`;
}

// --- Local Storage Watch History & Watchlist ---

export function getWatchHistory(): WatchProgress[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveWatchProgress(progress: WatchProgress): void {
  try {
    const list = getWatchHistory().filter((p) => p.dramaCode !== progress.dramaCode);
    list.unshift(progress); // put newest at top
    // Keep max 40 entries
    const trimmed = list.slice(0, 40);
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(trimmed));
  } catch (err) {
    console.error('Failed to save watch progress:', err);
  }
}

export function removeWatchProgress(dramaCode: number): void {
  try {
    const list = getWatchHistory().filter((p) => p.dramaCode !== dramaCode);
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(list));
  } catch (err) {
    console.error('Failed to remove watch progress:', err);
  }
}

export function clearWatchHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.HISTORY);
  } catch (err) {
    console.error('Failed to clear watch history:', err);
  }
}

export function getWatchlist(): WatchlistEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.WATCHLIST);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function isDramaInWatchlist(dramaCode: number): boolean {
  const list = getWatchlist();
  return list.some((item) => item.dramaCode === dramaCode);
}

export function toggleWatchlist(drama: Drama): boolean {
  try {
    const list = getWatchlist();
    const index = list.findIndex((item) => item.dramaCode === drama.code);
    if (index >= 0) {
      list.splice(index, 1);
      localStorage.setItem(STORAGE_KEYS.WATCHLIST, JSON.stringify(list));
      return false;
    } else {
      list.unshift({
        dramaCode: drama.code,
        drama,
        addedAt: Date.now(),
      });
      localStorage.setItem(STORAGE_KEYS.WATCHLIST, JSON.stringify(list));
      return true;
    }
  } catch (err) {
    console.error('Failed to toggle watchlist:', err);
    return false;
  }
}

export function getPlayerSettings(): PlayerSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function savePlayerSettings(settings: Partial<PlayerSettings>): PlayerSettings {
  try {
    const current = getPlayerSettings();
    const updated = { ...current, ...settings };
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
    return updated;
  } catch {
    return DEFAULT_SETTINGS;
  }
}
