/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  createEmptyTab,
} from './config/browserConfig';
import type {
  BookmarkItem,
  BrowserSettings,
  BrowserTab,
  BrowsingHistoryItem,
  DownloadItem,
  ShortcutCard,
} from './types/browser';
import type { ElectronWebviewElement } from './types/electron';
import {
  getHostname,
  isMobileRuntime,
  isNewTabUrl,
  isTauriRuntime,
  NEW_TAB_URL,
  resolveNavigationTarget,
} from './utils/url';
import { Sidebar } from './components/Sidebar';
import { HorizontalTabBar } from './components/HorizontalTabBar';
import { TopBar } from './components/TopBar';
import { BrowserViewport } from './components/BrowserViewport';
import { MobileBottomBar } from './components/MobileBottomBar';
import { SettingsModal } from './components/SettingsModal';
import { CommandPalette } from './components/CommandPalette';

const STORAGE_KEY = 'aura-browser-state-v2';

interface SavedState {
  settings: BrowserSettings;
  shortcuts: ShortcutCard[];
  bookmarks: BookmarkItem[];
  historyItems: BrowsingHistoryItem[];
  downloads: DownloadItem[];
}

function loadSavedState(): SavedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        settings: DEFAULT_SETTINGS,
        shortcuts: [],
        bookmarks: [],
        historyItems: [],
        downloads: [],
      };
    }
    const parsed = JSON.parse(raw) as Partial<SavedState>;
    return {
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
      shortcuts: Array.isArray(parsed.shortcuts) ? parsed.shortcuts : [],
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      historyItems: Array.isArray(parsed.historyItems) ? parsed.historyItems : [],
      downloads: Array.isArray(parsed.downloads) ? parsed.downloads : [],
    };
  } catch {
    return {
      settings: DEFAULT_SETTINGS,
      shortcuts: [],
      bookmarks: [],
      historyItems: [],
      downloads: [],
    };
  }
}

export default function App() {
  const initialSaved = useMemo(() => loadSavedState(), []);

  const [settings, setSettings] = useState<BrowserSettings>(initialSaved.settings);
  const [tabs, setTabs] = useState<BrowserTab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);
  const [secondaryTabId, setSecondaryTabId] = useState<string | null>(null);
  const [splitView, setSplitView] = useState<boolean>(false);
  const [focusedPane, setFocusedPane] = useState<'primary' | 'secondary'>('primary');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(true);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [paletteOpen, setPaletteOpen] = useState<boolean>(false);

  const [shortcuts, setShortcuts] = useState<ShortcutCard[]>(initialSaved.shortcuts);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(initialSaved.bookmarks);
  const [historyItems, setHistoryItems] = useState<BrowsingHistoryItem[]>(
    initialSaved.historyItems
  );
  const [downloads, setDownloads] = useState<DownloadItem[]>(initialSaved.downloads);
  const [toast, setToast] = useState<string | null>(null);

  const addressInputRef = useRef<HTMLInputElement | null>(null);
  const webviewMapRef = useRef<Map<string, ElectronWebviewElement>>(new Map());

  const registerWebview = useCallback(
    (tabId: string, el: ElectronWebviewElement | null) => {
      if (el) {
        webviewMapRef.current.set(tabId, el);
      } else {
        webviewMapRef.current.delete(tabId);
      }
    },
    []
  );

  // Sync Tailwind v4 dark class and glass intensity attribute on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', settings.theme === 'dark');
    root.setAttribute('data-glass', settings.glassIntensity);
  }, [settings.theme, settings.glassIntensity]);

  // Persist real user settings, shortcuts, bookmarks, history, and downloads in localStorage
  useEffect(() => {
    try {
      const payload: SavedState = {
        settings,
        shortcuts,
        bookmarks,
        historyItems,
        downloads,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [settings, shortcuts, bookmarks, historyItems, downloads]);

  // Connect to Electron preload downloads IPC (`session.on('will-download')`) when available
  useEffect(() => {
    const bridge = window.electronAPI?.downloads;
    if (!bridge) return;

    const offCreated = bridge.onCreated?.((item) => {
      setDownloads((prev) => [item, ...prev.filter((d) => d.id !== item.id)]);
    });
    const offUpdated = bridge.onUpdated?.((update) => {
      setDownloads((prev) =>
        prev.map((d) => (d.id === update.id ? { ...d, ...update } : d))
      );
    });

    return () => {
      if (typeof offCreated === 'function') offCreated();
      if (typeof offUpdated === 'function') offUpdated();
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2000);
  }, []);

  const primaryTab = useMemo(
    () =>
      (activeTabId ? tabs.find((t) => t.id === activeTabId) : undefined) ??
      tabs[0] ??
      null,
    [tabs, activeTabId]
  );

  const secondaryTab = useMemo(
    () => (secondaryTabId ? tabs.find((t) => t.id === secondaryTabId) ?? null : null),
    [tabs, secondaryTabId]
  );

  const focusedTab: BrowserTab | null =
    splitView && focusedPane === 'secondary' && secondaryTab
      ? secondaryTab
      : primaryTab;

  const updateSettings = useCallback((patch: Partial<BrowserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const isUrlBookmarked = useCallback(
    (url: string) => bookmarks.some((b) => b.url === url),
    [bookmarks]
  );

  const recordHistory = useCallback((url: string, title: string) => {
    if (isNewTabUrl(url)) return;
    setHistoryItems((prev) => [
      {
        id: `h-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        title,
        url,
        visitedAt: Date.now(),
      },
      ...prev.filter((h) => h.url !== url).slice(0, 99),
    ]);
  }, []);

  const createNewTab = useCallback(
    (targetPane?: 'primary' | 'secondary', isBurn = false) => {
      const tab = createEmptyTab(isBurn);
      setTabs((prev) => [...prev, tab]);
      const pane = targetPane ?? focusedPane;
      if (splitView && pane === 'secondary') {
        setSecondaryTabId(tab.id);
        setFocusedPane('secondary');
      } else {
        setActiveTabId(tab.id);
        setFocusedPane('primary');
      }
      if (isBurn) {
        showToast('Private tab opened');
      }
    },
    [focusedPane, splitView, showToast]
  );

  const handleSelectTab = useCallback(
    (tabId: string) => {
      if (splitView) {
        if (tabId === activeTabId) {
          setFocusedPane('primary');
          return;
        }
        if (tabId === secondaryTabId) {
          setFocusedPane('secondary');
          return;
        }
        if (focusedPane === 'secondary') {
          setSecondaryTabId(tabId);
        } else {
          setActiveTabId(tabId);
        }
      } else {
        setActiveTabId(tabId);
        setFocusedPane('primary');
      }
    },
    [splitView, activeTabId, secondaryTabId, focusedPane]
  );

  const handleCloseTab = useCallback(
    (tabId: string) => {
      const closing = tabs.find((t) => t.id === tabId);
      webviewMapRef.current.delete(tabId);
      const remaining = tabs.filter((t) => t.id !== tabId);
      setTabs(remaining);

      if (closing?.isBurn) {
        showToast('Private tab closed');
      }

      if (remaining.length === 0) {
        setActiveTabId(null);
        setSecondaryTabId(null);
        setSplitView(false);
        setFocusedPane('primary');
        return;
      }

      if (tabId === activeTabId) {
        const nextPrimary =
          remaining.find((t) => t.id !== secondaryTabId) ?? remaining[0];
        setActiveTabId(nextPrimary.id);
        if (nextPrimary.id === secondaryTabId) {
          setSplitView(false);
          setSecondaryTabId(null);
          setFocusedPane('primary');
        }
      }
      if (tabId === secondaryTabId) {
        const nextSec = remaining.find((t) => t.id !== activeTabId);
        if (nextSec) {
          setSecondaryTabId(nextSec.id);
        } else {
          setSplitView(false);
          setSecondaryTabId(null);
          setFocusedPane('primary');
        }
      }
    },
    [tabs, activeTabId, secondaryTabId, showToast]
  );

  const handleNavigate = useCallback(
    (rawInput: string, paneOverride?: 'primary' | 'secondary') => {
      const target = resolveNavigationTarget(rawInput, settings.searchEngine);
      const targetPane = paneOverride ?? focusedPane;
      const targetTab =
        splitView && targetPane === 'secondary' && secondaryTab
          ? secondaryTab
          : primaryTab;

      const openInTauriMobileWebview = () => {
        if (!isTauriRuntime() || !isMobileRuntime() || isNewTabUrl(target.url)) return;
        const shouldRecord = !targetTab?.isBurn;
        if (shouldRecord) {
          try {
            const nextHistoryItems: BrowsingHistoryItem[] = [
              {
                id: `h-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                title: target.title,
                url: target.url,
                visitedAt: Date.now(),
              },
              ...historyItems.filter((h) => h.url !== target.url).slice(0, 99),
            ];
            localStorage.setItem(
              STORAGE_KEY,
              JSON.stringify({
                settings,
                shortcuts,
                bookmarks,
                historyItems: nextHistoryItems,
                downloads,
              } satisfies SavedState)
            );
          } catch {
            // ignore storage errors before navigation
          }
        }

        const invoke = window.__TAURI_INTERNALS__?.invoke ?? window.__TAURI__?.core?.invoke;
        if (invoke) {
          invoke('navigate_main_webview', { url: target.url }).catch(() => {
            window.location.href = target.url;
          });
        } else {
          window.location.href = target.url;
        }
      };

      if (!targetTab) {
        if (isNewTabUrl(target.url)) return;
        const created = createEmptyTab(false);
        const tabWithTarget: BrowserTab = {
          ...created,
          title: target.title,
          url: target.url,
          isBookmarked: isUrlBookmarked(target.url),
          history: [{ url: target.url, title: target.title }],
          historyIndex: 0,
        };
        setTabs((prev) => [...prev, tabWithTarget]);
        setActiveTabId(tabWithTarget.id);
        setFocusedPane('primary');
        recordHistory(target.url, target.title);
        openInTauriMobileWebview();
        return;
      }

      setTabs((prev) =>
        prev.map((t) => {
          if (t.id !== targetTab.id) return t;
          const sliced = t.history.slice(0, t.historyIndex + 1);
          const nextHistory = [...sliced, { url: target.url, title: target.title }];
          return {
            ...t,
            title: target.title,
            url: target.url,
            isBookmarked: isUrlBookmarked(target.url),
            history: nextHistory,
            historyIndex: nextHistory.length - 1,
          };
        })
      );

      if (!isNewTabUrl(target.url) && !targetTab.isBurn) {
        recordHistory(target.url, target.title);
      }

      openInTauriMobileWebview();
    },
    [
      settings,
      shortcuts,
      bookmarks,
      historyItems,
      downloads,
      focusedPane,
      splitView,
      secondaryTab,
      primaryTab,
      isUrlBookmarked,
      recordHistory,
    ]
  );

  const handleWebviewEvent = useCallback(
    (
      tabId: string,
      patch: { title?: string; url?: string; isLoading?: boolean }
    ) => {
      setTabs((prev) =>
        prev.map((t) => {
          if (t.id !== tabId) return t;
          const nextUrl = patch.url ?? t.url;
          const nextTitle =
            patch.title ??
            (patch.url ? getHostname(patch.url) || t.title : t.title);
          let nextHistory = t.history;
          let nextHistoryIndex = t.historyIndex;

          if (patch.url && patch.url !== t.url) {
            if (!t.isBurn) {
              recordHistory(patch.url, nextTitle);
            }
            const currentEntry = t.history[t.historyIndex];
            const prevEntry = t.historyIndex > 0 ? t.history[t.historyIndex - 1] : undefined;
            const fwdEntry =
              t.historyIndex < t.history.length - 1
                ? t.history[t.historyIndex + 1]
                : undefined;

            if (prevEntry?.url === patch.url) {
              nextHistoryIndex = t.historyIndex - 1;
            } else if (fwdEntry?.url === patch.url) {
              nextHistoryIndex = t.historyIndex + 1;
            } else if (currentEntry?.url !== patch.url) {
              const sliced = t.history.slice(0, t.historyIndex + 1);
              nextHistory = [...sliced, { url: patch.url, title: nextTitle }];
              nextHistoryIndex = nextHistory.length - 1;
            }
          } else if (patch.title && t.history[t.historyIndex]) {
            nextHistory = t.history.map((entry, idx) =>
              idx === t.historyIndex ? { ...entry, title: patch.title! } : entry
            );
          }

          return {
            ...t,
            title: nextTitle,
            url: nextUrl,
            isLoading: patch.isLoading ?? t.isLoading,
            isBookmarked: isUrlBookmarked(nextUrl),
            history: nextHistory,
            historyIndex: nextHistoryIndex,
          };
        })
      );
    },
    [isUrlBookmarked, recordHistory]
  );

  const handleBack = useCallback(() => {
    if (!focusedTab) return;
    const wv = webviewMapRef.current.get(focusedTab.id);
    if (wv && typeof wv.canGoBack === 'function' && wv.canGoBack()) {
      wv.goBack();
      return;
    }
    if (focusedTab.historyIndex <= 0) return;
    const prevIdx = focusedTab.historyIndex - 1;
    const entry = focusedTab.history[prevIdx];
    setTabs((prev) =>
      prev.map((t) =>
        t.id === focusedTab.id
          ? {
              ...t,
              title: entry.title,
              url: entry.url,
              isBookmarked: isUrlBookmarked(entry.url),
              historyIndex: prevIdx,
            }
          : t
      )
    );
  }, [focusedTab, isUrlBookmarked]);

  const handleForward = useCallback(() => {
    if (!focusedTab) return;
    const wv = webviewMapRef.current.get(focusedTab.id);
    if (wv && typeof wv.canGoForward === 'function' && wv.canGoForward()) {
      wv.goForward();
      return;
    }
    if (focusedTab.historyIndex >= focusedTab.history.length - 1) return;
    const nextIdx = focusedTab.historyIndex + 1;
    const entry = focusedTab.history[nextIdx];
    setTabs((prev) =>
      prev.map((t) =>
        t.id === focusedTab.id
          ? {
              ...t,
              title: entry.title,
              url: entry.url,
              isBookmarked: isUrlBookmarked(entry.url),
              historyIndex: nextIdx,
            }
          : t
      )
    );
  }, [focusedTab, isUrlBookmarked]);

  const handleReload = useCallback(() => {
    if (!focusedTab || isNewTabUrl(focusedTab.url)) return;
    const wv = webviewMapRef.current.get(focusedTab.id);
    if (wv && typeof wv.reload === 'function') {
      wv.reload();
    }
  }, [focusedTab]);

  const handleToggleBookmark = useCallback(() => {
    if (!focusedTab || isNewTabUrl(focusedTab.url)) return;
    const exists = bookmarks.find((b) => b.url === focusedTab.url);
    if (exists) {
      setBookmarks((prev) => prev.filter((b) => b.id !== exists.id));
      setTabs((prev) =>
        prev.map((t) =>
          t.url === focusedTab.url ? { ...t, isBookmarked: false } : t
        )
      );
      showToast('Bookmark removed');
    } else {
      const item: BookmarkItem = {
        id: `bm-${Date.now()}`,
        title: focusedTab.title,
        url: focusedTab.url,
        createdAt: Date.now(),
      };
      setBookmarks((prev) => [item, ...prev]);
      setTabs((prev) =>
        prev.map((t) =>
          t.url === focusedTab.url ? { ...t, isBookmarked: true } : t
        )
      );
      showToast('Bookmark saved');
    }
  }, [focusedTab, bookmarks, showToast]);

  const handleRemoveBookmark = useCallback((id: string) => {
    setBookmarks((prev) => {
      const target = prev.find((b) => b.id === id);
      if (target) {
        setTabs((curr) =>
          curr.map((t) =>
            t.url === target.url ? { ...t, isBookmarked: false } : t
          )
        );
      }
      return prev.filter((b) => b.id !== id);
    });
  }, []);

  const handleToggleSplitView = useCallback(() => {
    if (splitView) {
      setSplitView(false);
      setFocusedPane('primary');
      return;
    }
    if (tabs.length === 0) {
      const first = createEmptyTab();
      const second = createEmptyTab();
      setTabs([first, second]);
      setActiveTabId(first.id);
      setSecondaryTabId(second.id);
      setSplitView(true);
      setFocusedPane('primary');
      return;
    }
    const other = tabs.find((t) => t.id !== activeTabId);
    if (other) {
      setSecondaryTabId(other.id);
    } else {
      const companion = createEmptyTab();
      setTabs((prev) => [...prev, companion]);
      setSecondaryTabId(companion.id);
    }
    setSplitView(true);
  }, [splitView, tabs, activeTabId]);

  const handleJumpToTab = useCallback((target: BrowserTab) => {
    setActiveTabId(target.id);
    setFocusedPane('primary');
  }, []);

  // Desktop keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      const key = e.key.toLowerCase();
      if (key === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      } else if (key === 'l') {
        e.preventDefault();
        addressInputRef.current?.focus();
        addressInputRef.current?.select();
      } else if (key === 'b') {
        e.preventDefault();
        setSidebarCollapsed((c) => !c);
      } else if (key === '\\') {
        e.preventDefault();
        handleToggleSplitView();
      } else if (key === 't') {
        e.preventDefault();
        createNewTab();
      } else if (key === 'w' && focusedTab) {
        e.preventDefault();
        handleCloseTab(focusedTab.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleToggleSplitView, createNewTab, handleCloseTab, focusedTab]);

  const handleResetWorkspace = () => {
    webviewMapRef.current.clear();
    setSettings(DEFAULT_SETTINGS);
    setTabs([]);
    setShortcuts([]);
    setBookmarks([]);
    setHistoryItems([]);
    setDownloads([]);
    setActiveTabId(null);
    setSecondaryTabId(null);
    setSplitView(false);
    setSidebarCollapsed(true);
    setFocusedPane('primary');
    setSettingsOpen(false);
    showToast('Workspace reset');
  };

  return (
    <div
      className={`h-[100dvh] w-full overflow-hidden flex flex-col transition-colors duration-200 ${
        settings.theme === 'dark'
          ? 'aura-canvas-dark text-slate-100'
          : 'aura-canvas-light text-slate-900'
      }`}
    >
      <TopBar
        activeTab={focusedTab}
        canGoBack={Boolean(focusedTab && focusedTab.historyIndex > 0)}
        canGoForward={Boolean(
          focusedTab && focusedTab.historyIndex < focusedTab.history.length - 1
        )}
        onBack={handleBack}
        onForward={handleForward}
        onReload={handleReload}
        onHome={() => handleNavigate(NEW_TAB_URL)}
        isReloading={Boolean(focusedTab?.isLoading)}
        onNavigate={(input) => handleNavigate(input)}
        onToggleBookmark={handleToggleBookmark}
        splitView={splitView}
        onToggleSplitView={handleToggleSplitView}
        theme={settings.theme}
        onToggleTheme={() =>
          updateSettings({ theme: settings.theme === 'light' ? 'dark' : 'light' })
        }
        onOpenSettings={() => setSettingsOpen(true)}
        sidebarToggleVisible={settings.tabLayout === 'vertical'}
        onToggleSidebar={() => setSidebarCollapsed((c) => !c)}
        bookmarks={bookmarks}
        onRemoveBookmark={handleRemoveBookmark}
        historyItems={historyItems}
        onRemoveHistoryItem={(id) =>
          setHistoryItems((prev) => prev.filter((h) => h.id !== id))
        }
        onClearHistory={() => {
          setHistoryItems([]);
          showToast('Browsing history cleared');
        }}
        downloads={downloads}
        onRemoveDownload={(id) =>
          setDownloads((prev) => prev.filter((d) => d.id !== id))
        }
        onClearDownloads={() => {
          setDownloads([]);
          showToast('Downloads list cleared');
        }}
        onOpenDownload={
          window.electronAPI?.downloads?.openPath
            ? (item) => {
                void window.electronAPI?.downloads?.openPath?.(item.id, item.savePath);
              }
            : undefined
        }
        onShowDownloadInFolder={
          window.electronAPI?.downloads?.showItemInFolder
            ? (item) => {
                void window.electronAPI?.downloads?.showItemInFolder?.(
                  item.id,
                  item.savePath
                );
              }
            : undefined
        }
        onCancelDownload={
          window.electronAPI?.downloads?.cancel
            ? (id) => {
                void window.electronAPI?.downloads?.cancel?.(id);
              }
            : undefined
        }
        onOpenCommandPalette={() => setPaletteOpen(true)}
        addressInputRef={addressInputRef}
      />

      {settings.tabLayout === 'horizontal' && (
        <HorizontalTabBar
          tabs={tabs}
          activeTabId={activeTabId}
          secondaryTabId={secondaryTabId}
          splitView={splitView}
          onSelectTab={handleSelectTab}
          onCloseTab={handleCloseTab}
          onNewTab={() => createNewTab()}
          onNewBurnTab={() => createNewTab(undefined, true)}
        />
      )}

      <div className="flex-1 flex min-h-0 min-w-0 overflow-hidden">
        {settings.tabLayout === 'vertical' && (
          <Sidebar
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
            bookmarks={bookmarks}
            onOpenBookmark={(bm) => handleNavigate(bm.url)}
            tabs={tabs}
            activeTabId={activeTabId}
            secondaryTabId={secondaryTabId}
            splitView={splitView}
            onSelectTab={handleSelectTab}
            onCloseTab={handleCloseTab}
            onNewTab={() => createNewTab()}
            onNewBurnTab={() => createNewTab(undefined, true)}
            compactTabs={settings.compactTabs}
          />
        )}

        <BrowserViewport
          primaryTab={primaryTab}
          secondaryTab={secondaryTab}
          splitView={splitView}
          focusedPane={focusedPane}
          onFocusPane={setFocusedPane}
          onCloseSplit={() => {
            setSplitView(false);
            setFocusedPane('primary');
          }}
          onCloseTab={handleCloseTab}
          onNewTab={(pane) => createNewTab(pane)}
          onNavigate={handleNavigate}
          onWebviewEvent={handleWebviewEvent}
          registerWebview={registerWebview}
          shortcuts={shortcuts}
          searchEngine={settings.searchEngine}
          onAddShortcut={(card) => setShortcuts((prev) => [...prev, card])}
          onRemoveShortcut={(id) =>
            setShortcuts((prev) => prev.filter((c) => c.id !== id))
          }
          showShortcuts={settings.showShortcutsInNewTab}
        />
      </div>

      <MobileBottomBar
        tabs={tabs}
        activeTabId={activeTabId}
        canGoBack={Boolean(focusedTab && focusedTab.historyIndex > 0)}
        canGoForward={Boolean(
          focusedTab && focusedTab.historyIndex < focusedTab.history.length - 1
        )}
        downloads={downloads}
        onBack={handleBack}
        onForward={handleForward}
        onHome={() => handleNavigate(NEW_TAB_URL)}
        onSelectTab={handleSelectTab}
        onCloseTab={handleCloseTab}
        onNewTab={() => createNewTab()}
        onNewBurnTab={() => createNewTab(undefined, true)}
        onRemoveDownload={(id) =>
          setDownloads((prev) => prev.filter((d) => d.id !== id))
        }
        onClearDownloads={() => {
          setDownloads([]);
          showToast('Downloads list cleared');
        }}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        tabs={tabs}
        bookmarks={bookmarks}
        historyItems={historyItems}
        theme={settings.theme}
        splitView={splitView}
        onNewTab={() => createNewTab()}
        onNewBurnTab={() => createNewTab(undefined, true)}
        onToggleTheme={() =>
          updateSettings({ theme: settings.theme === 'light' ? 'dark' : 'light' })
        }
        onToggleSplitView={handleToggleSplitView}
        onOpenSettings={() => setSettingsOpen(true)}
        onJumpToTab={handleJumpToTab}
        onNavigate={(url) => handleNavigate(url)}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={updateSettings}
        onClearHistory={() => {
          setHistoryItems([]);
          showToast('Browsing history cleared');
        }}
        onResetWorkspace={handleResetWorkspace}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-5 left-1/2 -translate-x-1/2 z-[80] px-4 py-2 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[12.5px] font-medium shadow-lg animate-popover pointer-events-none whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
