export interface Drama {
  id?: number;
  code: number;
  name: string;
  cover: string;
  episodes: number;
  favorites?: number;
  views?: number;
  summary?: string;
  tagline?: string;
  tags?: string[];
}

export interface VideoStreams {
  video_1080?: string;
  video_720?: string;
  video_480?: string;
}

export interface Episode {
  id: number;
  episode: number;
  duration?: number;
  cover?: string;
  expires?: number;
  expires_in?: number;
  video: VideoStreams;
}

export interface DramaAllEpisodesData {
  code: number;
  name: string;
  cover: string;
  summary?: string;
  totalEpisodes: number;
  episodes: Episode[];
  expires?: number;
}

export interface WatchProgress {
  dramaCode: number;
  dramaTitle: string;
  dramaCover: string;
  episodeNumber: number;
  currentTime: number;
  duration: number;
  totalEpisodes: number;
  lastWatchedAt: number;
}

export interface WatchlistEntry {
  dramaCode: number;
  drama: Drama;
  addedAt: number;
}

export type VideoQuality = '1080p' | '720p' | '480p';
export type PlayerLayout = 'vertical' | 'cinema';
