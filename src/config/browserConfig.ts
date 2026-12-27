import type {
  BrowserSettings,
  BrowserTab,
  SearchEngineId,
} from '../types/browser';
import { NEW_TAB_URL } from '../utils/url';

export const DEFAULT_SETTINGS: BrowserSettings = {
  theme: 'light',
  tabLayout: 'vertical',
  glassIntensity: 'balanced',
  compactTabs: false,
  showShortcutsInNewTab: true,
  searchEngine: 'google',
};

export const SEARCH_ENGINES: { id: SearchEngineId; name: string }[] = [
  { id: 'google', name: 'Google' },
  { id: 'duckduckgo', name: 'DuckDuckGo' },
  { id: 'brave', name: 'Brave Search' },
  { id: 'bing', name: 'Bing' },
];

export function createEmptyTab(
  isBurn = false,
  idOverride?: string
): BrowserTab {
  const id =
    idOverride ??
    `${isBurn ? 'burn' : 'tab'}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const title = isBurn ? 'Private Tab' : 'New Tab';
  return {
    id,
    title,
    url: NEW_TAB_URL,
    isBookmarked: false,
    isLoading: false,
    isBurn,
    history: [{ url: NEW_TAB_URL, title }],
    historyIndex: 0,
  };
}
