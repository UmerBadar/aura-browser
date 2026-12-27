import {
  Bookmark,
  Flame,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  X,
} from 'lucide-react';
import type { BookmarkItem, BrowserTab } from '../types/browser';
import { AuraOrbLogo, TabIcon } from './Favicon';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  bookmarks: BookmarkItem[];
  onOpenBookmark: (bookmark: BookmarkItem) => void;
  tabs: BrowserTab[];
  activeTabId: string | null;
  secondaryTabId: string | null;
  splitView: boolean;
  onSelectTab: (tabId: string) => void;
  onCloseTab: (tabId: string) => void;
  onNewTab: () => void;
  onNewBurnTab: () => void;
  compactTabs: boolean;
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  bookmarks,
  onOpenBookmark,
  tabs,
  activeTabId,
  secondaryTabId,
  splitView,
  onSelectTab,
  onCloseTab,
  onNewTab,
  onNewBurnTab,
  compactTabs,
}: SidebarProps) {
  const pinnedBookmarks = bookmarks.slice(0, 5);

  return (
    <aside
      className={`hidden md:flex glass-sidebar relative flex-col shrink-0 h-full border-r border-[var(--glass-border)] transition-all duration-200 ease-out select-none ${
        collapsed ? 'w-[64px]' : 'w-[252px]'
      }`}
      aria-label="Vertical tabs sidebar"
    >
      {/* Brand header */}
      <div
        className={`flex items-center h-12 shrink-0 ${
          collapsed ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        {!collapsed && (
          <div className="flex items-center gap-2.5 min-w-0">
            <AuraOrbLogo className="w-5 h-5 shrink-0" />
            <span className="font-display font-semibold text-[15px] tracking-tight text-slate-900 dark:text-slate-100 truncate">
              Aura Browser
            </span>
          </div>
        )}
        <button
          type="button"
          onClick={onToggleCollapse}
          title={collapsed ? 'Expand sidebar (Ctrl+B)' : 'Collapse sidebar (Ctrl+B)'}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-900/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
        >
          {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
        </button>
      </div>

      {/* Real saved bookmarks strip (renders only when user has bookmarks) */}
      {pinnedBookmarks.length > 0 && (
        <>
          <div className={`shrink-0 ${collapsed ? 'px-2 pb-2' : 'px-3 pb-3'}`}>
            <div
              className={
                collapsed ? 'flex flex-col items-center gap-1.5' : 'grid grid-cols-5 gap-1.5'
              }
            >
              {pinnedBookmarks.map((bm) => (
                <button
                  key={bm.id}
                  type="button"
                  onClick={() => onOpenBookmark(bm)}
                  title={`${bm.title} — ${bm.url}`}
                  aria-label={`Open bookmark ${bm.title}`}
                  className={`group inline-flex items-center justify-center rounded-xl bg-white/75 dark:bg-white/8 hover:bg-white dark:hover:bg-white/15 border border-slate-900/6 dark:border-white/8 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-150 cursor-pointer ${
                    collapsed ? 'w-10 h-9' : 'h-9'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5 text-amber-500 transition-transform duration-150 group-hover:scale-110" />
                </button>
              ))}
            </div>
          </div>
          <div className={`h-px bg-[var(--glass-border)] shrink-0 ${collapsed ? 'mx-2.5' : 'mx-3'}`} />
        </>
      )}

      {/* Tab section header */}
      {!collapsed && (
        <div className="flex items-center justify-between px-4 pt-3 pb-1.5 shrink-0">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tracking-wide">
            Open tabs
          </span>
          <button
            type="button"
            onClick={onNewTab}
            title="New Tab (Ctrl+T)"
            aria-label="New tab"
            className="inline-flex items-center justify-center w-6 h-6 rounded-md text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-900/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Interactive vertical tab list */}
      <div
        className={`flex-1 overflow-y-auto aura-scroll pb-3 ${
          collapsed ? 'px-2 pt-2.5 space-y-1.5' : 'px-2.5 pt-1 space-y-1'
        }`}
      >
        {tabs.map((tab) => {
          const isPrimary = tab.id === activeTabId;
          const isSecondary = splitView && tab.id === secondaryTabId;
          const isActive = isPrimary || isSecondary;

          return (
            <div
              key={tab.id}
              role="tab"
              tabIndex={0}
              aria-selected={isActive}
              onClick={() => onSelectTab(tab.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectTab(tab.id);
                }
              }}
              title={tab.title}
              className={`group relative flex items-center rounded-xl transition-all duration-150 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 ${
                collapsed
                  ? 'justify-center h-10 w-10 mx-auto'
                  : compactTabs
                    ? 'gap-2 px-2.5 py-1.5'
                    : 'gap-2.5 px-2.5 py-2'
              } ${
                tab.isBurn
                  ? isPrimary
                    ? 'bg-orange-500/12 dark:bg-orange-500/18 text-slate-900 dark:text-orange-100 border border-orange-500/35 shadow-[0_2px_8px_rgba(249,115,22,0.12)]'
                    : 'bg-orange-500/[0.06] dark:bg-orange-500/10 text-orange-900 dark:text-orange-200 border border-orange-500/20 hover:bg-orange-500/12'
                  : isPrimary
                    ? 'bg-white/95 dark:bg-white/14 text-slate-900 dark:text-white shadow-[0_2px_8px_rgba(15,23,42,0.06)] dark:shadow-[0_2px_10px_rgba(0,0,0,0.3)] border border-slate-900/7 dark:border-white/12'
                    : isSecondary
                      ? 'bg-white/60 dark:bg-white/8 text-slate-800 dark:text-slate-100 border border-slate-900/6 dark:border-white/8'
                      : 'text-slate-600 dark:text-slate-300 border border-transparent hover:bg-white/55 dark:hover:bg-white/7 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span className="shrink-0 flex items-center justify-center w-5 h-5">
                <TabIcon url={tab.url} isBurn={tab.isBurn} className="w-4 h-4" />
              </span>

              {!collapsed && (
                <>
                  <span className="flex-1 min-w-0 text-[13px] font-medium truncate">
                    {tab.title}
                  </span>

                  {tab.isBurn && (
                    <span className="text-[10px] font-medium text-orange-600 dark:text-orange-400 shrink-0 group-hover:hidden">
                      Private
                    </span>
                  )}

                  {splitView && (isPrimary || isSecondary) && !tab.isBurn && (
                    <span className="text-[10px] font-mono tabular-nums px-1 py-0.5 rounded text-slate-400 dark:text-slate-500 shrink-0 group-hover:hidden">
                      {isPrimary ? 'L' : 'R'}
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onCloseTab(tab.id);
                    }}
                    title={tab.isBurn ? 'Close private tab' : 'Close tab'}
                    aria-label={`Close ${tab.title}`}
                    className={`inline-flex items-center justify-center w-5 h-5 rounded-md text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-900/8 dark:hover:bg-white/14 transition-opacity cursor-pointer shrink-0 ${
                      isActive
                        ? 'opacity-70 hover:opacity-100'
                        : 'opacity-0 group-hover:opacity-100 focus:opacity-100'
                    }`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>
          );
        })}

        {/* + New Tab & Private Tab buttons */}
        {collapsed ? (
          <div className="flex flex-col items-center gap-1 pt-1">
            <button
              type="button"
              onClick={onNewTab}
              title="New Tab (Ctrl+T)"
              aria-label="New Tab"
              className="flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-white/50 dark:hover:bg-white/7 transition-colors cursor-pointer h-10 w-10"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onNewBurnTab}
              title="Private Tab (in-memory partition)"
              aria-label="Open Private Tab"
              className="flex items-center justify-center rounded-xl text-orange-500 hover:bg-orange-500/12 transition-colors cursor-pointer h-9 w-10"
            >
              <Flame className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 pt-1">
            <button
              type="button"
              onClick={onNewTab}
              title="New Tab"
              className="flex-1 flex items-center gap-2 px-2.5 py-2 rounded-xl text-[13px] font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-white/50 dark:hover:bg-white/7 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span className="whitespace-nowrap">New Tab</span>
            </button>
            <button
              type="button"
              onClick={onNewBurnTab}
              title="Open Private Tab (in-memory partition)"
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-[12px] font-medium text-orange-600 dark:text-orange-400 bg-orange-500/[0.08] hover:bg-orange-500/15 border border-orange-500/15 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Private</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
