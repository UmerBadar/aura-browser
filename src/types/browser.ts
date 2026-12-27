export type GlassIntensity = 'subtle' | 'balanced' | 'rich';

export type TabLayoutMode = 'vertical' | 'horizontal';

export type SearchEngineId = 'duckduckgo' | 'google' | 'bing' | 'brave';

export interface HistoryEntry {
  url: string;
  title: string;
}

export interface BrowserTab {
  id: string;
  title: string;
  url: string;
  isBookmarked: boolean;
  isLoading: boolean;
  isBurn: boolean;
  history: HistoryEntry[];
  historyIndex: number;
}

export interface ShortcutCard {
  id: string;
  title: string;
  url: string;
}

export interface BookmarkItem {
  id: string;
  title: string;
  url: string;
  createdAt: number;
}

export interface BrowsingHistoryItem {
  id: string;
  title: string;
  url: string;
  visitedAt: number;
}

export type DownloadState = 'progressing' | 'completed' | 'cancelled' | 'interrupted';

export interface DownloadItem {
  id: string;
  filename: string;
  url: string;
  savePath?: string;
  receivedBytes: number;
  totalBytes: number;
  state: DownloadState;
  startedAt: number;
}

export interface BrowserSettings {
  theme: 'light' | 'dark';
  tabLayout: TabLayoutMode;
  glassIntensity: GlassIntensity;
  compactTabs: boolean;
  showShortcutsInNewTab: boolean;
  searchEngine: SearchEngineId;
}
