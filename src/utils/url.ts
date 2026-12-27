import type { SearchEngineId } from '../types/browser';

export const NEW_TAB_URL = 'aura://newtab';

export const SEARCH_ENGINE_URLS: Record<SearchEngineId, string> = {
  duckduckgo: 'https://duckduckgo.com/?q=',
  google: 'https://www.google.com/search?q=',
  bing: 'https://www.bing.com/search?q=',
  brave: 'https://search.brave.com/search?q=',
};

export function isNewTabUrl(url: string): boolean {
  return !url || url === NEW_TAB_URL || url === 'about:blank';
}

export type RuntimePlatform = 'tauri' | 'electron' | 'browser';

export function isTauriRuntime(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(window.__TAURI_INTERNALS__ || window.__TAURI__);
}

export function isElectronRuntime(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }
  const win = window as Window & {
    process?: { versions?: { electron?: string } };
  };
  return (
    Boolean(win.process?.versions?.electron) ||
    navigator.userAgent.toLowerCase().includes('electron')
  );
}

export function isMobileRuntime(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /android|iphone|ipad|ipod/i.test(navigator.userAgent);
}

export function getRuntimePlatform(): RuntimePlatform {
  if (isTauriRuntime()) return 'tauri';
  if (isElectronRuntime()) return 'electron';
  return 'browser';
}

function isLikelyHostname(value: string): boolean {
  if (/\s/.test(value)) return false;
  if (/^localhost(:\d{1,5})?(\/.*)?$/i.test(value)) return true;
  if (/^(\d{1,3}\.){3}\d{1,3}(:\d{1,5})?(\/.*)?$/.test(value)) return true;
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(value);
}

export function getHostname(rawUrl: string): string {
  if (isNewTabUrl(rawUrl)) return '';
  try {
    const parsed = new URL(rawUrl.includes('://') ? rawUrl : `https://${rawUrl}`);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return rawUrl.split('/')[0] || rawUrl;
  }
}

export function splitUrlDisplay(rawUrl: string): { host: string; path: string } {
  if (isNewTabUrl(rawUrl)) {
    return { host: '', path: '' };
  }
  try {
    const parsed = new URL(rawUrl.includes('://') ? rawUrl : `https://${rawUrl}`);
    const path = `${parsed.pathname === '/' ? '' : parsed.pathname}${parsed.search}${parsed.hash}`;
    return {
      host: parsed.hostname.replace(/^www\./, ''),
      path,
    };
  } catch {
    const idx = rawUrl.indexOf('/');
    if (idx === -1) return { host: rawUrl, path: '' };
    return { host: rawUrl.slice(0, idx), path: rawUrl.slice(idx) };
  }
}

export function resolveNavigationTarget(
  rawInput: string,
  searchEngine: SearchEngineId = 'google'
): { url: string; title: string } {
  const trimmed = rawInput.trim();
  if (!trimmed || trimmed.toLowerCase() === NEW_TAB_URL || trimmed.toLowerCase() === 'about:blank') {
    return { url: NEW_TAB_URL, title: 'New Tab' };
  }

  // Reject unsafe schemes (fall back to searching the literal string)
  if (/^(javascript|vbscript|data):/i.test(trimmed)) {
    const searchUrl = `${SEARCH_ENGINE_URLS[searchEngine]}${encodeURIComponent(trimmed)}`;
    return { url: searchUrl, title: trimmed };
  }

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      return {
        url: parsed.toString(),
        title: parsed.hostname.replace(/^www\./, ''),
      };
    } catch {
      // fall through to search
    }
  }

  if (isLikelyHostname(trimmed)) {
    const protocol = /^localhost(:\d{1,5})?(\/|$)/i.test(trimmed) ? 'http://' : 'https://';
    try {
      const parsed = new URL(`${protocol}${trimmed}`);
      return {
        url: parsed.toString(),
        title: parsed.hostname.replace(/^www\./, ''),
      };
    } catch {
      // fall through to search
    }
  }

  const searchUrl = `${SEARCH_ENGINE_URLS[searchEngine]}${encodeURIComponent(trimmed)}`;
  return {
    url: searchUrl,
    title: trimmed,
  };
}

export function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return new Date(timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const exp = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / Math.pow(1024, exp);
  return `${value >= 10 || exp === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[exp]}`;
}

