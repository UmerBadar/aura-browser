import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Columns2,
  Download,
  FileDown,
  Flame,
  FolderOpen,
  History,
  Home,
  Link2,
  Lock,
  Moon,
  PanelLeft,
  RotateCw,
  Search,
  Settings,
  Star,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import type {
  BookmarkItem,
  BrowserTab,
  BrowsingHistoryItem,
  DownloadItem,
} from '../types/browser';
import {
  formatBytes,
  formatRelativeTime,
  isNewTabUrl,
  splitUrlDisplay,
} from '../utils/url';

interface TopBarProps {
  activeTab: BrowserTab | null;
  canGoBack: boolean;
  canGoForward: boolean;
  onBack: () => void;
  onForward: () => void;
  onReload: () => void;
  onHome: () => void;
  isReloading: boolean;
  onNavigate: (input: string) => void;
  onToggleBookmark: () => void;
  splitView: boolean;
  onToggleSplitView: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenSettings: () => void;
  sidebarToggleVisible: boolean;
  onToggleSidebar: () => void;
  bookmarks: BookmarkItem[];
  onRemoveBookmark: (id: string) => void;
  historyItems: BrowsingHistoryItem[];
  onRemoveHistoryItem: (id: string) => void;
  onClearHistory: () => void;
  downloads: DownloadItem[];
  onRemoveDownload: (id: string) => void;
  onClearDownloads: () => void;
  onOpenDownload?: (item: DownloadItem) => void;
  onShowDownloadInFolder?: (item: DownloadItem) => void;
  onCancelDownload?: (id: string) => void;
  onOpenCommandPalette: () => void;
  addressInputRef: React.RefObject<HTMLInputElement | null>;
}

export function TopBar({
  activeTab,
  canGoBack,
  canGoForward,
  onBack,
  onForward,
  onReload,
  onHome,
  isReloading,
  onNavigate,
  onToggleBookmark,
  splitView,
  onToggleSplitView,
  theme,
  onToggleTheme,
  onOpenSettings,
  sidebarToggleVisible,
  onToggleSidebar,
  bookmarks,
  onRemoveBookmark,
  historyItems,
  onRemoveHistoryItem,
  onClearHistory,
  downloads,
  onRemoveDownload,
  onClearDownloads,
  onOpenDownload,
  onShowDownloadInFolder,
  onCancelDownload,
  onOpenCommandPalette,
  addressInputRef,
}: TopBarProps) {
  const activeUrl = activeTab?.url ?? '';
  const isNewTab = !activeTab || isNewTabUrl(activeUrl);
  const isSecure = !isNewTab && activeUrl.startsWith('https://');
  const isBookmarked = Boolean(activeTab?.isBookmarked);

  const [urlValue, setUrlValue] = useState(isNewTab ? '' : activeUrl);
  const [isEditingUrl, setIsEditingUrl] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryTab, setLibraryTab] = useState<'bookmarks' | 'history'>('bookmarks');
  const [downloadsOpen, setDownloadsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isEditingUrl) {
      setUrlValue(isNewTab ? '' : activeUrl);
    }
  }, [activeUrl, isNewTab, isEditingUrl]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setLibraryOpen(false);
        setDownloadsOpen(false);
        setIsEditingUrl(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLibraryOpen(false);
        setDownloadsOpen(false);
        setIsEditingUrl(false);
        addressInputRef.current?.blur();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [addressInputRef]);

  const filteredMatches = useMemo(() => {
    const q = urlValue.trim().toLowerCase();
    const matchedBookmarks = bookmarks.filter(
      (b) =>
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.url.toLowerCase().includes(q)
    );
    const matchedHistory = historyItems.filter(
      (h) =>
        !q ||
        h.title.toLowerCase().includes(q) ||
        h.url.toLowerCase().includes(q)
    );
    return {
      bookmarks: matchedBookmarks.slice(0, 4),
      history: matchedHistory.slice(0, 5),
    };
  }, [urlValue, bookmarks, historyItems]);

  const { host, path } = splitUrlDisplay(activeUrl);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlValue.trim()) return;
    onNavigate(urlValue);
    setIsEditingUrl(false);
    addressInputRef.current?.blur();
  };

  const handleCopyLink = () => {
    if (isNewTab) return;
    navigator.clipboard?.writeText(activeUrl).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <header
      ref={barRef}
      className="glass-surface pt-safe px-safe relative z-30 shrink-0 border-b border-[var(--glass-border)]"
    >
      <div className="flex items-center justify-between gap-2 md:gap-3 h-[50px] md:h-[54px] px-2.5 sm:px-3.5 min-w-0">
      {/* Left: Desktop navigation buttons */}
      <div className="hidden md:flex items-center gap-1 shrink-0">
        {sidebarToggleVisible && (
          <button
            type="button"
            onClick={onToggleSidebar}
            title="Toggle Sidebar (Ctrl+B)"
            aria-label="Toggle sidebar"
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-900/6 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <PanelLeft className="w-4 h-4" />
          </button>
        )}

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={onBack}
            disabled={!canGoBack}
            title="Back"
            aria-label="Go back"
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-900/6 dark:hover:bg-white/10 disabled:opacity-35 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-default"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onForward}
            disabled={!canGoForward}
            title="Forward"
            aria-label="Go forward"
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-900/6 dark:hover:bg-white/10 disabled:opacity-35 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-default"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onReload}
            disabled={isNewTab}
            title="Reload page"
            aria-label="Reload page"
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-900/6 dark:hover:bg-white/10 disabled:opacity-35 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-default"
          >
            <RotateCw className={`w-4 h-4 ${isReloading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={onHome}
            title="Home (New Tab)"
            aria-label="Home"
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-900/6 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Center: Floating pill Address Bar / Omnibox (full width on mobile) */}
      <div className="relative flex-1 w-full min-w-0 md:max-w-[620px] md:mx-auto">
        <div
          className={`flex items-center gap-1.5 sm:gap-2 h-9 px-2.5 sm:px-3 rounded-full border transition-all duration-150 min-w-0 overflow-hidden ${
            isEditingUrl
              ? 'bg-white dark:bg-[#191f2e] border-blue-500/50 ring-2 ring-blue-500/15 shadow-sm'
              : 'bg-white/75 dark:bg-white/[0.07] border-slate-900/8 dark:border-white/10 hover:bg-white/95 dark:hover:bg-white/[0.1]'
          }`}
        >
          {activeTab?.isBurn && (
            <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-orange-500/12 text-orange-600 dark:text-orange-400 text-[10.5px] font-semibold shrink-0">
              <Flame className="w-3 h-3" />
              Private
            </span>
          )}

          <form onSubmit={handleSubmit} className="relative flex-1 min-w-0 flex items-center">
            {!isEditingUrl ? (
              <button
                type="button"
                onClick={() => {
                  setIsEditingUrl(true);
                  setLibraryOpen(false);
                  window.setTimeout(() => {
                    addressInputRef.current?.focus();
                    addressInputRef.current?.select();
                  }, 0);
                }}
                className="flex items-center justify-center gap-1.5 w-full h-7 text-[13px] truncate cursor-text"
              >
                {!isNewTab && isSecure && (
                  <Lock className="w-3 h-3 text-emerald-500 shrink-0" />
                )}
                {isNewTab ? (
                  <span className="text-slate-400 dark:text-slate-500 truncate">
                    Search or enter website name
                  </span>
                ) : (
                  <span className="truncate font-mono text-[12px]">
                    <span className="text-slate-900 dark:text-slate-100 font-medium">{host}</span>
                    <span className="text-slate-400 dark:text-slate-500">{path}</span>
                  </span>
                )}
              </button>
            ) : (
              <input
                ref={addressInputRef}
                type="text"
                value={urlValue}
                onChange={(e) => setUrlValue(e.target.value)}
                placeholder="Search or enter website name"
                aria-label="Address bar"
                className="w-full min-w-0 h-7 bg-transparent text-[13px] font-mono text-slate-900 dark:text-slate-100 placeholder:text-slate-400 placeholder:font-sans focus:outline-none"
              />
            )}
          </form>

          <button
            type="button"
            onClick={onToggleBookmark}
            disabled={isNewTab}
            title={isBookmarked ? 'Remove bookmark' : 'Bookmark this page'}
            aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark this page'}
            className={`inline-flex items-center justify-center w-6 h-6 rounded-full transition-colors cursor-pointer shrink-0 disabled:opacity-30 disabled:cursor-default ${
              isBookmarked
                ? 'text-amber-500 hover:bg-amber-500/12'
                : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-900/6 dark:hover:bg-white/10'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            disabled={isNewTab}
            title={copied ? 'Link copied' : 'Copy link'}
            aria-label="Copy current URL"
            className={`inline-flex items-center justify-center w-6 h-6 rounded-full transition-colors cursor-pointer shrink-0 disabled:opacity-30 disabled:cursor-default ${
              copied
                ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/12'
                : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-900/6 dark:hover:bg-white/10'
            }`}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Real autocomplete dropdown from user's bookmarks & history */}
        {isEditingUrl &&
          (urlValue.trim() ||
            filteredMatches.bookmarks.length > 0 ||
            filteredMatches.history.length > 0) && (
            <div className="glass-popover animate-popover absolute left-0 right-0 top-[calc(100%+8px)] rounded-2xl border border-[var(--glass-border)] p-2 z-50 max-h-[60vh] overflow-y-auto aura-scroll">
              {urlValue.trim() && (
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onNavigate(urlValue);
                    setIsEditingUrl(false);
                  }}
                  className="flex items-center gap-3 w-full px-3 py-2 rounded-xl text-left text-[13px] bg-blue-500/8 dark:bg-blue-400/12 text-blue-700 dark:text-blue-300 transition-colors cursor-pointer mb-1"
                >
                  <Search className="w-4 h-4 shrink-0" />
                  <span className="truncate font-medium">
                    Go to or search for &ldquo;{urlValue.trim()}&rdquo;
                  </span>
                </button>
              )}

              {filteredMatches.bookmarks.length > 0 && (
                <div className="mb-1.5">
                  <div className="flex items-center gap-1.5 px-3 py-1 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                    <Bookmark className="w-3 h-3" />
                    <span>Bookmarks</span>
                  </div>
                  {filteredMatches.bookmarks.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        onNavigate(item.url);
                        setIsEditingUrl(false);
                      }}
                      className="flex items-center gap-3 w-full px-3 py-2 rounded-xl text-left hover:bg-slate-900/5 dark:hover:bg-white/8 transition-colors cursor-pointer"
                    >
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-current shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] font-medium text-slate-800 dark:text-slate-100 truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] font-mono text-slate-400 dark:text-slate-500 truncate">
                          {item.url}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {filteredMatches.history.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 px-3 py-1 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                    <History className="w-3 h-3" />
                    <span>History</span>
                  </div>
                  {filteredMatches.history.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        onNavigate(item.url);
                        setIsEditingUrl(false);
                      }}
                      className="flex items-center gap-3 w-full px-3 py-2 rounded-xl text-left hover:bg-slate-900/5 dark:hover:bg-white/8 transition-colors cursor-pointer"
                    >
                      <History className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] font-medium text-slate-800 dark:text-slate-100 truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] font-mono text-slate-400 dark:text-slate-500 truncate">
                          {item.url}
                        </div>
                      </div>
                      <span className="text-[11px] text-slate-400 shrink-0 tabular-nums">
                        {formatRelativeTime(item.visitedAt)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
      </div>

      {/* Mobile compact actions (Reload + Theme) */}
      <div className="flex md:hidden items-center gap-0.5 shrink-0">
        {!isNewTab && (
          <button
            type="button"
            onClick={onReload}
            title="Reload page"
            aria-label="Reload page"
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl text-slate-600 dark:text-slate-300 active:bg-slate-900/8 dark:active:bg-white/10 transition-colors cursor-pointer"
          >
            <RotateCw className={`w-4 h-4 ${isReloading ? 'animate-spin' : ''}`} />
          </button>
        )}
        <button
          type="button"
          onClick={onToggleTheme}
          title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          className="inline-flex items-center justify-center w-9 h-9 rounded-xl text-slate-600 dark:text-slate-300 active:bg-slate-900/8 dark:active:bg-white/10 transition-colors cursor-pointer"
        >
          {theme === 'light' ? (
            <Moon className="w-4 h-4 text-slate-700" />
          ) : (
            <Sun className="w-4 h-4 text-amber-300" />
          )}
        </button>
      </div>

      {/* Right desktop toolbar icons */}
      <div className="hidden md:flex relative items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={onOpenCommandPalette}
          title="Command Palette (Ctrl+K / Cmd+K)"
          aria-label="Open Command Palette"
          className="hidden md:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg text-[11.5px] font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-900/6 dark:hover:bg-white/10 transition-colors cursor-pointer"
        >
          <Search className="w-3.5 h-3.5" />
          <kbd className="font-mono text-[10.5px] opacity-80">⌘K</kbd>
        </button>

        <button
          type="button"
          onClick={onToggleSplitView}
          title="Toggle Split-View (Ctrl+\)"
          aria-label="Toggle split view"
          className={`inline-flex items-center justify-center w-8 h-8 rounded-lg transition-colors cursor-pointer ${
            splitView
              ? 'bg-blue-500/14 text-blue-700 dark:bg-blue-400/18 dark:text-blue-300'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-900/6 dark:hover:bg-white/10'
          }`}
        >
          <Columns2 className="w-4 h-4" />
        </button>

        {/* Bookmarks & History Popover */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setLibraryOpen((o) => !o);
              setDownloadsOpen(false);
              setIsEditingUrl(false);
            }}
            title="Bookmarks & History"
            aria-label="Open bookmarks and history"
            className={`inline-flex items-center justify-center w-8 h-8 rounded-lg transition-colors cursor-pointer ${
              libraryOpen
                ? 'bg-slate-900/8 dark:bg-white/14 text-slate-900 dark:text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-900/6 dark:hover:bg-white/10'
            }`}
          >
            <Bookmark className="w-4 h-4" />
          </button>

          {libraryOpen && (
            <div className="glass-popover animate-popover absolute right-0 top-[calc(100%+10px)] w-[330px] rounded-2xl border border-[var(--glass-border)] p-3.5 z-50">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-900/[0.05] dark:bg-white/[0.06] mb-3">
                <button
                  type="button"
                  onClick={() => setLibraryTab('bookmarks')}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[12px] font-medium transition-colors cursor-pointer ${
                    libraryTab === 'bookmarks'
                      ? 'bg-white dark:bg-white/15 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  Bookmarks ({bookmarks.length})
                </button>
                <button
                  type="button"
                  onClick={() => setLibraryTab('history')}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[12px] font-medium transition-colors cursor-pointer ${
                    libraryTab === 'history'
                      ? 'bg-white dark:bg-white/15 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <History className="w-3.5 h-3.5" />
                  History ({historyItems.length})
                </button>
              </div>

              {libraryTab === 'bookmarks' ? (
                bookmarks.length === 0 ? (
                  <p className="py-6 text-center text-[12px] text-slate-500 dark:text-slate-400">
                    No bookmarks saved yet.
                  </p>
                ) : (
                  <div className="space-y-1 max-h-[260px] overflow-y-auto aura-scroll">
                    {bookmarks.map((bm) => (
                      <div
                        key={bm.id}
                        className="group flex items-center gap-2 p-2 rounded-xl hover:bg-slate-900/5 dark:hover:bg-white/8 transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onNavigate(bm.url);
                            setLibraryOpen(false);
                          }}
                          className="flex-1 min-w-0 text-left cursor-pointer"
                        >
                          <div className="text-[12.5px] font-medium text-slate-800 dark:text-slate-100 truncate">
                            {bm.title}
                          </div>
                          <div className="text-[11px] font-mono text-slate-400 truncate">
                            {bm.url}
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveBookmark(bm.id)}
                          aria-label={`Remove bookmark ${bm.title}`}
                          className="inline-flex items-center justify-center w-6 h-6 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )
              ) : historyItems.length === 0 ? (
                <p className="py-6 text-center text-[12px] text-slate-500 dark:text-slate-400">
                  No browsing history yet.
                </p>
              ) : (
                <div>
                  <div className="space-y-1 max-h-[240px] overflow-y-auto aura-scroll">
                    {historyItems.map((h) => (
                      <div
                        key={h.id}
                        className="group flex items-center gap-2 p-2 rounded-xl hover:bg-slate-900/5 dark:hover:bg-white/8 transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onNavigate(h.url);
                            setLibraryOpen(false);
                          }}
                          className="flex-1 min-w-0 text-left cursor-pointer"
                        >
                          <div className="text-[12.5px] font-medium text-slate-800 dark:text-slate-100 truncate">
                            {h.title}
                          </div>
                          <div className="text-[11px] font-mono text-slate-400 truncate">
                            {h.url}
                          </div>
                        </button>
                        <span className="text-[10.5px] text-slate-400 tabular-nums shrink-0 group-hover:hidden">
                          {formatRelativeTime(h.visitedAt)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveHistoryItem(h.id)}
                          aria-label={`Remove history item ${h.title}`}
                          className="hidden group-hover:inline-flex items-center justify-center w-6 h-6 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-500/10 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={onClearHistory}
                    className="mt-2.5 w-full py-1.5 rounded-xl text-[11.5px] font-medium text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/8 transition-colors cursor-pointer"
                  >
                    Clear browsing history
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Downloads Popover */}
        <div className="relative">
          {(() => {
            const activeCount = downloads.filter((d) => d.state === 'progressing').length;
            return (
              <button
                type="button"
                onClick={() => {
                  setDownloadsOpen((o) => !o);
                  setLibraryOpen(false);
                  setIsEditingUrl(false);
                }}
                title="Downloads"
                aria-label="Open downloads"
                className={`relative inline-flex items-center justify-center w-8 h-8 rounded-lg transition-colors cursor-pointer ${
                  downloadsOpen
                    ? 'bg-slate-900/8 dark:bg-white/14 text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-900/6 dark:hover:bg-white/10'
                }`}
              >
                <Download className="w-4 h-4" />
                {activeCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[15px] h-[15px] px-1 inline-flex items-center justify-center rounded-full bg-blue-600 text-white text-[9px] font-bold tabular-nums">
                    {activeCount}
                  </span>
                )}
              </button>
            );
          })()}

          {downloadsOpen && (
            <div className="glass-popover animate-popover absolute right-0 top-[calc(100%+10px)] w-[332px] rounded-2xl border border-[var(--glass-border)] p-3.5 z-50">
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="font-display font-semibold text-[14px] text-slate-900 dark:text-slate-100">
                  Downloads
                </h3>
                {downloads.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearDownloads}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    Clear all
                  </button>
                )}
              </div>

              {downloads.length === 0 ? (
                <div className="py-7 text-center">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-slate-900/[0.04] dark:bg-white/[0.06] text-slate-400 mb-2">
                    <FileDown className="w-4.5 h-4.5" />
                  </span>
                  <p className="text-[12.5px] font-medium text-slate-600 dark:text-slate-300">
                    No downloads yet
                  </p>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                    Files you download will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5 max-h-[260px] overflow-y-auto aura-scroll">
                  {downloads.map((dl) => {
                    const pct =
                      dl.totalBytes > 0
                        ? Math.min(100, Math.round((dl.receivedBytes / dl.totalBytes) * 100))
                        : 0;
                    const statusLabel =
                      dl.state === 'progressing'
                        ? dl.totalBytes > 0
                          ? `${formatBytes(dl.receivedBytes)} / ${formatBytes(dl.totalBytes)} (${pct}%)`
                          : formatBytes(dl.receivedBytes)
                        : dl.state === 'completed'
                          ? `${formatBytes(dl.totalBytes || dl.receivedBytes)} · Completed`
                          : dl.state === 'cancelled'
                            ? 'Cancelled'
                            : 'Interrupted';

                    return (
                      <div
                        key={dl.id}
                        className="group flex items-start gap-2.5 p-2 rounded-xl hover:bg-slate-900/5 dark:hover:bg-white/8 transition-colors"
                      >
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-900/5 dark:bg-white/8 shrink-0 mt-0.5">
                          <FileDown
                            className={`w-4 h-4 ${
                              dl.state === 'completed'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : dl.state === 'progressing'
                                  ? 'text-blue-600 dark:text-blue-400'
                                  : 'text-slate-400'
                            }`}
                          />
                        </span>
                        <div className="flex-1 min-w-0">
                          <button
                            type="button"
                            disabled={!onOpenDownload || dl.state !== 'completed'}
                            onClick={() => onOpenDownload?.(dl)}
                            className="block w-full text-left text-[12.5px] font-medium text-slate-800 dark:text-slate-100 truncate disabled:cursor-default enabled:hover:underline cursor-pointer"
                          >
                            {dl.filename}
                          </button>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums truncate">
                            {statusLabel}
                          </div>
                          {dl.state === 'progressing' && (
                            <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-900/8 dark:bg-white/10 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-blue-500 transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-0.5 shrink-0">
                          {dl.state === 'completed' && onShowDownloadInFolder && (
                            <button
                              type="button"
                              onClick={() => onShowDownloadInFolder(dl)}
                              title="Show in folder"
                              aria-label={`Show ${dl.filename} in folder`}
                              className="inline-flex items-center justify-center w-6 h-6 rounded-md text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-900/8 dark:hover:bg-white/12 cursor-pointer"
                            >
                              <FolderOpen className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {dl.state === 'progressing' && onCancelDownload ? (
                            <button
                              type="button"
                              onClick={() => onCancelDownload(dl.id)}
                              title="Cancel download"
                              aria-label={`Cancel ${dl.filename}`}
                              className="inline-flex items-center justify-center w-6 h-6 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-500/10 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onRemoveDownload(dl.id)}
                              title="Remove from list"
                              aria-label={`Remove ${dl.filename}`}
                              className="inline-flex items-center justify-center w-6 h-6 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Light / Dark mode toggle pill */}
        <button
          type="button"
          onClick={onToggleTheme}
          title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          className="relative flex items-center w-[54px] h-7 p-0.5 rounded-full bg-gradient-to-r from-sky-200 to-indigo-200 dark:from-indigo-950 dark:to-slate-800 border border-slate-900/8 dark:border-white/12 transition-colors cursor-pointer mx-1"
        >
          <span
            className={`inline-flex items-center justify-center w-6 h-6 rounded-full bg-white dark:bg-slate-900 shadow-sm transition-transform duration-200 ${
              theme === 'dark' ? 'translate-x-[24px]' : 'translate-x-0'
            }`}
          >
            {theme === 'light' ? (
              <Sun className="w-3.5 h-3.5 text-amber-500" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-indigo-300" />
            )}
          </span>
        </button>

        {/* Settings */}
        <button
          type="button"
          onClick={onOpenSettings}
          title="Browser Settings"
          aria-label="Open settings"
          className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-900/6 dark:hover:bg-white/10 transition-colors cursor-pointer"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
      </div>
    </header>
  );
}
