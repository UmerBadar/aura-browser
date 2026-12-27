import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Download,
  Flame,
  Home,
  Plus,
  Settings,
  X,
} from 'lucide-react';
import type { BrowserTab, DownloadItem } from '../types/browser';
import { formatBytes, getHostname } from '../utils/url';
import { TabIcon } from './Favicon';

interface MobileBottomBarProps {
  tabs: BrowserTab[];
  activeTabId: string | null;
  canGoBack: boolean;
  canGoForward: boolean;
  downloads: DownloadItem[];
  onBack: () => void;
  onForward: () => void;
  onHome: () => void;
  onSelectTab: (tabId: string) => void;
  onCloseTab: (tabId: string) => void;
  onNewTab: () => void;
  onNewBurnTab: () => void;
  onRemoveDownload: (id: string) => void;
  onClearDownloads: () => void;
  onOpenSettings: () => void;
}

export function MobileBottomBar({
  tabs,
  activeTabId,
  canGoBack,
  canGoForward,
  downloads,
  onBack,
  onForward,
  onHome,
  onSelectTab,
  onCloseTab,
  onNewTab,
  onNewBurnTab,
  onRemoveDownload,
  onClearDownloads,
  onOpenSettings,
}: MobileBottomBarProps) {
  const [tabsSheetOpen, setTabsSheetOpen] = useState(false);
  const [downloadsSheetOpen, setDownloadsSheetOpen] = useState(false);
  const [newMenuOpen, setNewMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const activeDownloads = downloads.filter((d) => d.state === 'progressing').length;

  useEffect(() => {
    if (!newMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setNewMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [newMenuOpen]);

  return (
    <>
      <nav
        aria-label="Mobile navigation"
        className="md:hidden glass-surface pb-safe px-safe shrink-0 z-30 border-t border-[var(--glass-border)]"
      >
        <div className="relative flex items-center justify-between h-[54px] px-1">
          <button
            type="button"
            onClick={onBack}
            disabled={!canGoBack}
            aria-label="Go back"
            className="flex-1 min-w-[44px] h-11 inline-flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 active:bg-slate-900/8 dark:active:bg-white/10 disabled:opacity-30 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-[19px] h-[19px]" />
          </button>

          <button
            type="button"
            onClick={onForward}
            disabled={!canGoForward}
            aria-label="Go forward"
            className="flex-1 min-w-[44px] h-11 inline-flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 active:bg-slate-900/8 dark:active:bg-white/10 disabled:opacity-30 transition-colors cursor-pointer"
          >
            <ArrowRight className="w-[19px] h-[19px]" />
          </button>

          <button
            type="button"
            onClick={() => {
              setTabsSheetOpen(false);
              setDownloadsSheetOpen(false);
              setNewMenuOpen(false);
              onHome();
            }}
            aria-label="Home"
            className="flex-1 min-w-[44px] h-11 inline-flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 active:bg-slate-900/8 dark:active:bg-white/10 transition-colors cursor-pointer"
          >
            <Home className="w-[19px] h-[19px]" />
          </button>

          <button
            type="button"
            onClick={() => {
              setDownloadsSheetOpen(false);
              setNewMenuOpen(false);
              setTabsSheetOpen((o) => !o);
            }}
            aria-label={`Open tabs (${tabs.length})`}
            className="flex-1 min-w-[44px] h-11 inline-flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 active:bg-slate-900/8 dark:active:bg-white/10 transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1 rounded-md border-[1.75px] border-current text-[11px] font-bold leading-none tabular-nums">
              {tabs.length}
            </span>
          </button>

          <div ref={menuRef} className="relative flex-1 flex justify-center">
            <button
              type="button"
              onClick={() => {
                setTabsSheetOpen(false);
                setDownloadsSheetOpen(false);
                setNewMenuOpen((o) => !o);
              }}
              aria-label="New tab or private tab"
              className="w-full min-w-[44px] h-11 inline-flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 active:bg-slate-900/8 dark:active:bg-white/10 transition-colors cursor-pointer"
            >
              <Plus className="w-5 h-5" />
            </button>

            {newMenuOpen && (
              <div className="glass-popover animate-popover absolute bottom-[calc(100%+10px)] left-1/2 -translate-x-1/2 w-[164px] rounded-2xl border border-[var(--glass-border)] p-1.5 z-50">
                <button
                  type="button"
                  onClick={() => {
                    onNewTab();
                    setNewMenuOpen(false);
                  }}
                  className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl text-[13px] font-medium text-slate-800 dark:text-slate-100 active:bg-slate-900/8 dark:active:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4 shrink-0" />
                  <span>New Tab</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNewBurnTab();
                    setNewMenuOpen(false);
                  }}
                  className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl text-[13px] font-medium text-orange-600 dark:text-orange-400 active:bg-orange-500/12 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Flame className="w-4 h-4 shrink-0" />
                  <span>Private Tab</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setTabsSheetOpen(false);
              setNewMenuOpen(false);
              setDownloadsSheetOpen((o) => !o);
            }}
            aria-label="Open downloads"
            className="relative flex-1 min-w-[44px] h-11 inline-flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 active:bg-slate-900/8 dark:active:bg-white/10 transition-colors cursor-pointer"
          >
            <Download className="w-[19px] h-[19px]" />
            {activeDownloads > 0 && (
              <span className="absolute top-1.5 right-2 min-w-[14px] h-[14px] px-0.5 inline-flex items-center justify-center rounded-full bg-blue-600 text-white text-[9px] font-bold tabular-nums">
                {activeDownloads}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setTabsSheetOpen(false);
              setDownloadsSheetOpen(false);
              setNewMenuOpen(false);
              onOpenSettings();
            }}
            aria-label="Open settings"
            className="flex-1 min-w-[44px] h-11 inline-flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 active:bg-slate-900/8 dark:active:bg-white/10 transition-colors cursor-pointer"
          >
            <Settings className="w-[19px] h-[19px]" />
          </button>
        </div>
      </nav>

      {/* Mobile Tabs Bottom Sheet */}
      {tabsSheetOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 flex flex-col justify-end bg-slate-900/40 dark:bg-black/60 backdrop-blur-xs"
          onClick={() => setTabsSheetOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Open tabs"
        >
          <div
            className="glass-popover pb-safe px-safe rounded-t-3xl border-t border-[var(--glass-border)] max-h-[75dvh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 mx-auto mt-2.5 mb-2 shrink-0" />
            <div className="flex items-center justify-between px-4 pb-3 border-b border-[var(--glass-border)] shrink-0">
              <h2 className="font-display font-semibold text-[16px] text-slate-900 dark:text-white">
                Tabs ({tabs.length})
              </h2>
              <button
                type="button"
                onClick={() => setTabsSheetOpen(false)}
                aria-label="Close tabs sheet"
                className="inline-flex items-center justify-center w-9 h-9 rounded-xl text-slate-500 dark:text-slate-400 active:bg-slate-900/8 dark:active:bg-white/10 cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto aura-scroll p-3 space-y-1.5">
              {tabs.length === 0 ? (
                <p className="py-8 text-center text-[13px] text-slate-500 dark:text-slate-400">
                  No open tabs yet.
                </p>
              ) : (
                tabs.map((tab) => {
                  const isActive = tab.id === activeTabId;
                  return (
                    <div
                      key={tab.id}
                      onClick={() => {
                        onSelectTab(tab.id);
                        setTabsSheetOpen(false);
                      }}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectTab(tab.id);
                          setTabsSheetOpen(false);
                        }
                      }}
                      className={`flex items-center gap-3 px-3 py-3 rounded-2xl border transition-colors cursor-pointer ${
                        tab.isBurn
                          ? isActive
                            ? 'bg-orange-500/14 border-orange-500/35 text-slate-900 dark:text-orange-100'
                            : 'bg-orange-500/[0.06] border-orange-500/15 text-orange-900 dark:text-orange-200'
                          : isActive
                            ? 'bg-blue-500/10 border-blue-500/35 text-slate-900 dark:text-white'
                            : 'bg-white/60 dark:bg-white/[0.04] border-slate-900/6 dark:border-white/8 text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-slate-900/[0.05] dark:bg-white/[0.08] shrink-0">
                        <TabIcon url={tab.url} isBurn={tab.isBurn} className="w-4 h-4" />
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="text-[13.5px] font-medium truncate">{tab.title}</div>
                        <div className="text-[11.5px] text-slate-500 dark:text-slate-400 truncate">
                          {tab.isBurn ? 'Private tab' : getHostname(tab.url) || 'New Tab'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onCloseTab(tab.id);
                        }}
                        aria-label={`Close ${tab.title}`}
                        className="inline-flex items-center justify-center w-9 h-9 rounded-xl text-slate-400 active:bg-slate-900/10 dark:active:bg-white/12 cursor-pointer shrink-0"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex items-center gap-2 p-3 border-t border-[var(--glass-border)] shrink-0">
              <button
                type="button"
                onClick={() => {
                  onNewTab();
                  setTabsSheetOpen(false);
                }}
                className="flex-1 h-11 inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[13px] font-semibold cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                New Tab
              </button>
              <button
                type="button"
                onClick={() => {
                  onNewBurnTab();
                  setTabsSheetOpen(false);
                }}
                className="h-11 px-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-orange-500/14 text-orange-600 dark:text-orange-400 border border-orange-500/25 text-[13px] font-semibold cursor-pointer whitespace-nowrap"
              >
                <Flame className="w-4 h-4" />
                Private
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Downloads Bottom Sheet */}
      {downloadsSheetOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 flex flex-col justify-end bg-slate-900/40 dark:bg-black/60 backdrop-blur-xs"
          onClick={() => setDownloadsSheetOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Downloads"
        >
          <div
            className="glass-popover pb-safe px-safe rounded-t-3xl border-t border-[var(--glass-border)] max-h-[70dvh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 mx-auto mt-2.5 mb-2 shrink-0" />
            <div className="flex items-center justify-between px-4 pb-3 border-b border-[var(--glass-border)] shrink-0">
              <h2 className="font-display font-semibold text-[16px] text-slate-900 dark:text-white">
                Downloads
              </h2>
              <div className="flex items-center gap-2">
                {downloads.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearDownloads}
                    className="text-[12px] font-medium text-red-500 px-2 py-1 rounded-lg cursor-pointer"
                  >
                    Clear all
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDownloadsSheetOpen(false)}
                  aria-label="Close downloads sheet"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-xl text-slate-500 dark:text-slate-400 active:bg-slate-900/8 dark:active:bg-white/10 cursor-pointer"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto aura-scroll p-3">
              {downloads.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-[13px] font-medium text-slate-600 dark:text-slate-300">
                    No downloads yet
                  </p>
                  <p className="text-[12px] text-slate-400 dark:text-slate-500 mt-1">
                    Files you download will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {downloads.map((dl) => (
                    <div
                      key={dl.id}
                      className="flex items-center gap-3 p-3 rounded-2xl bg-white/60 dark:bg-white/[0.04] border border-slate-900/6 dark:border-white/8"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] font-medium text-slate-900 dark:text-slate-100 truncate">
                          {dl.filename}
                        </div>
                        <div className="text-[11.5px] text-slate-500 dark:text-slate-400 tabular-nums">
                          {formatBytes(dl.totalBytes || dl.receivedBytes)} · {dl.state}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveDownload(dl.id)}
                        aria-label={`Remove ${dl.filename}`}
                        className="inline-flex items-center justify-center w-9 h-9 rounded-xl text-slate-400 active:text-red-500 cursor-pointer shrink-0"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
