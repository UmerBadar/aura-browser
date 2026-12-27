import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Columns2,
  CornerDownLeft,
  Flame,
  History,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
} from 'lucide-react';
import type {
  BookmarkItem,
  BrowserTab,
  BrowsingHistoryItem,
} from '../types/browser';
import { formatRelativeTime } from '../utils/url';
import { TabIcon } from './Favicon';

interface PaletteItem {
  id: string;
  group: 'Actions' | 'Open Tabs' | 'Bookmarks' | 'History';
  label: string;
  subtitle?: string;
  shortcut?: string;
  icon: React.ReactNode;
  onSelect: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  tabs: BrowserTab[];
  bookmarks: BookmarkItem[];
  historyItems: BrowsingHistoryItem[];
  theme: 'light' | 'dark';
  splitView: boolean;
  onNewTab: () => void;
  onNewBurnTab: () => void;
  onToggleTheme: () => void;
  onToggleSplitView: () => void;
  onOpenSettings: () => void;
  onJumpToTab: (tab: BrowserTab) => void;
  onNavigate: (url: string) => void;
}

export function CommandPalette({
  open,
  onClose,
  tabs,
  bookmarks,
  historyItems,
  theme,
  splitView,
  onNewTab,
  onNewBurnTab,
  onToggleTheme,
  onToggleSplitView,
  onOpenSettings,
  onJumpToTab,
  onNavigate,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const actions: PaletteItem[] = [
      {
        id: 'act-new-tab',
        group: 'Actions',
        label: 'New Tab',
        subtitle: 'Open a fresh start page',
        shortcut: '⌘T',
        icon: <Plus className="w-4 h-4 text-blue-600 dark:text-blue-400" />,
        onSelect: onNewTab,
      },
      {
        id: 'act-burn-tab',
        group: 'Actions',
        label: 'New Private Tab',
        subtitle: 'Open tab with in-memory session partition',
        icon: <Flame className="w-4 h-4 text-orange-500" />,
        onSelect: onNewBurnTab,
      },
      {
        id: 'act-theme',
        group: 'Actions',
        label: `Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`,
        subtitle: 'Toggle appearance theme',
        icon:
          theme === 'light' ? (
            <Moon className="w-4 h-4 text-indigo-500" />
          ) : (
            <Sun className="w-4 h-4 text-amber-400" />
          ),
        onSelect: onToggleTheme,
      },
      {
        id: 'act-split',
        group: 'Actions',
        label: splitView ? 'Exit Split-View' : 'Toggle Split-View',
        subtitle: 'View two tabs side by side',
        shortcut: '⌘\\',
        icon: <Columns2 className="w-4 h-4 text-sky-600 dark:text-sky-400" />,
        onSelect: onToggleSplitView,
      },
      {
        id: 'act-settings',
        group: 'Actions',
        label: 'Open Settings',
        subtitle: 'Theme, tab layout, glass intensity & search engine',
        icon: <Settings className="w-4 h-4 text-slate-500 dark:text-slate-300" />,
        onSelect: onOpenSettings,
      },
    ];

    const tabItems: PaletteItem[] = tabs.map((tab) => ({
      id: `tab-${tab.id}`,
      group: 'Open Tabs',
      label: tab.title,
      subtitle: tab.url,
      icon: <TabIcon url={tab.url} isBurn={tab.isBurn} className="w-4 h-4" />,
      onSelect: () => onJumpToTab(tab),
    }));

    const bmItems: PaletteItem[] = bookmarks.slice(0, 6).map((bm) => ({
      id: `bm-${bm.id}`,
      group: 'Bookmarks',
      label: bm.title,
      subtitle: bm.url,
      icon: <Bookmark className="w-4 h-4 text-amber-500" />,
      onSelect: () => onNavigate(bm.url),
    }));

    const histItems: PaletteItem[] = historyItems.slice(0, 6).map((h) => ({
      id: `hist-${h.id}`,
      group: 'History',
      label: h.title,
      subtitle: `${h.url} · ${formatRelativeTime(h.visitedAt)}`,
      icon: <History className="w-4 h-4 text-slate-400" />,
      onSelect: () => onNavigate(h.url),
    }));

    const all = [...actions, ...tabItems, ...bmItems, ...histItems];
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(q)) ||
        item.group.toLowerCase().includes(q)
    );
  }, [
    query,
    tabs,
    bookmarks,
    historyItems,
    theme,
    splitView,
    onNewTab,
    onNewBurnTab,
    onToggleTheme,
    onToggleSplitView,
    onOpenSettings,
    onJumpToTab,
    onNavigate,
  ]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const activeEl = listRef.current?.querySelector(`[data-idx="${activeIndex}"]`);
    if (activeEl instanceof HTMLElement) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex, open]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (items.length === 0 ? 0 : (prev + 1) % items.length));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        items.length === 0 ? 0 : (prev - 1 + items.length) % items.length
      );
      return;
    }
    if (e.key === 'Enter' && items[activeIndex]) {
      e.preventDefault();
      items[activeIndex].onSelect();
      onClose();
    }
  };

  const groups: PaletteItem['group'][] = [
    'Actions',
    'Open Tabs',
    'Bookmarks',
    'History',
  ];

  let flatCursor = -1;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center pt-[12vh] px-4 bg-slate-900/35 dark:bg-black/60 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
    >
      <div
        className="glass-popover animate-popover w-full max-w-[560px] rounded-[20px] border border-[var(--glass-border)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 px-4 h-14 border-b border-[var(--glass-border)]">
          <Search className="w-4.5 h-4.5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command, tab, or bookmark..."
            aria-label="Command palette search"
            className="flex-1 bg-transparent text-[14.5px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md bg-slate-900/6 dark:bg-white/10 text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
            Esc
          </kbd>
        </div>

        <div ref={listRef} className="max-h-[360px] overflow-y-auto aura-scroll p-2">
          {items.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-[13px] text-slate-500 dark:text-slate-400">
                No matching commands for &ldquo;{query}&rdquo;
              </p>
            </div>
          ) : (
            groups.map((group) => {
              const groupItems = items.filter((it) => it.group === group);
              if (groupItems.length === 0) return null;
              return (
                <div key={group} className="mb-2 last:mb-0">
                  <div className="px-3 py-1.5 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                    {group}
                  </div>
                  {groupItems.map((item) => {
                    flatCursor += 1;
                    const idx = flatCursor;
                    const selected = idx === activeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-idx={idx}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => {
                          item.onSelect();
                          onClose();
                        }}
                        className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                          selected
                            ? 'bg-blue-500/12 dark:bg-blue-400/16 text-slate-900 dark:text-white'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.06]'
                        }`}
                      >
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-white/80 dark:bg-white/[0.08] border border-slate-900/6 dark:border-white/8 shrink-0">
                          {item.icon}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="text-[13px] font-medium truncate">{item.label}</div>
                          {item.subtitle && (
                            <div className="text-[11.5px] text-slate-500 dark:text-slate-400 truncate">
                              {item.subtitle}
                            </div>
                          )}
                        </div>
                        {item.shortcut ? (
                          <kbd className="text-[11px] font-mono text-slate-400 px-1.5 py-0.5 rounded bg-slate-900/5 dark:bg-white/8 shrink-0">
                            {item.shortcut}
                          </kbd>
                        ) : selected ? (
                          <CornerDownLeft className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                        ) : (
                          <ArrowRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between px-4 py-2 border-t border-[var(--glass-border)] text-[11px] text-slate-400 bg-slate-900/[0.02] dark:bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
          </div>
          <span>Aura Command</span>
        </div>
      </div>
    </div>
  );
}
