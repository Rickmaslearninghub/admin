export const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Professional'] as const;
export type LevelName = (typeof LEVELS)[number];

export type VideoItem = {
  id: string;
  title: string;
  description: string;
  youtubeUrl: string;
  level: LevelName;
  isPublished: boolean;
  createdAt: string;
};

export type NewsItem = {
  id: string;
  title: string;
  summary: string;
  pdfUrl?: string;
  createdAt: string;
};

export const CONTACT_EMAIL = 'fedrickmashili601@gmail.com';

const cookieKeys = {
  videos: 'rmcodelab_videos',
  news: 'rmcodelab_news',
  banner: 'rmcodelab_banner',
};

export function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const value = document.cookie
    .split('; ')
    .find((entry) => entry.startsWith(`${name}=`));
  return value ? decodeURIComponent(value.split('=').slice(1).join('=')) : null;
}

export function setCookie(name: string, value: string, maxAge = 60 * 60 * 24 * 365): void {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

export function readJsonCookie<T>(key: string, fallback: T): T {
  const raw = getCookie(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJsonCookie<T>(key: string, value: T): void {
  setCookie(key, JSON.stringify(value));
}

export function getVideoLibrary(): VideoItem[] {
  return readJsonCookie<VideoItem[]>(cookieKeys.videos, []);
}

export function setVideoLibrary(videos: VideoItem[]): void {
  writeJsonCookie(cookieKeys.videos, videos);
}

export function getNewsItems(): NewsItem[] {
  return readJsonCookie<NewsItem[]>(cookieKeys.news, []);
}

export function setNewsItems(items: NewsItem[]): void {
  writeJsonCookie(cookieKeys.news, items);
}

export function getBannerText(): string {
  return readJsonCookie<string>(cookieKeys.banner, 'Learn with confidence. Build your future with RMCodeLab Academy.');
}

export function setBannerText(value: string): void {
  writeJsonCookie(cookieKeys.banner, value);
}

export function normalizeLevel(value: string): LevelName {
  const match = LEVELS.find((level) => level.toLowerCase() === value.toLowerCase());
  return match || 'Beginner';
}

export function getYouTubeVideoId(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    const id = host === 'youtu.be'
      ? parsed.pathname.split('/')[1]
      : parsed.searchParams.get('v') || parsed.pathname.match(/^\/(?:embed|shorts|live)\/([^/?#]+)/)?.[1];
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

export function isSupportedVideoUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname.toLowerCase();
    // YouTube supported via getYouTubeVideoId
    if (getYouTubeVideoId(url)) return true;
    // Bunny.net / mediadelivery player embed host
    if (hostname.includes('mediadelivery.net') || hostname.includes('bunny.net')) return true;
    // Common embed hosts could be added here as needed
    return false;
  } catch {
    return false;
  }
}
