import React, { useEffect, useState } from 'react';
import { ArrowRight, Globe, Plus, Search, Trash2, X } from 'lucide-react';
import type { SearchEngineId, ShortcutCard } from '../types/browser';
import { getHostname, resolveNavigationTarget } from '../utils/url';

interface NewTabPageProps {
  shortcuts: ShortcutCard[];
  searchEngine: SearchEngineId;
  onNavigate: (input: string) => void;
  onAddShortcut: (card: ShortcutCard) => void;
  onRemoveShortcut: (id: string) => void;
  showShortcuts: boolean;
}

export function NewTabPage({
  shortcuts,
  searchEngine,
  onNavigate,
  onAddShortcut,
  onRemoveShortcut,
  showShortcuts,
}: NewTabPageProps) {
  const [now, setNow] = useState(() => new Date());
  const [searchText, setSearchText] = useState('');
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const hours = now.getHours();
  const greeting =
    hours < 12 ? 'Good morning' : hours < 18 ? 'Good afternoon' : 'Good evening';

  const formattedTime = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const formattedDate = now.toLocaleDateString([], {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchText.trim()) return;
    onNavigate(searchText.trim());
    setSearchText('');
  };

  const handleCreateShortcut = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newUrl.trim()) return;
    const target = resolveNavigationTarget(newUrl.trim(), searchEngine);
    onAddShortcut({
      id: `sc-${Date.now()}`,
      title: newTitle.trim(),
      url: target.url,
    });
    setNewTitle('');
    setNewUrl('');
    setAdding(false);
  };

  return (
    <div className="relative flex flex-col items-center justify-center min-h-full px-4 sm:px-6 py-8 sm:py-12 bg-gradient-to-b from-white/60 via-slate-50/40 to-blue-50/35 dark:from-[#121622] dark:via-[#10141e] dark:to-[#131826]">
      <div className="w-full max-w-[680px] min-w-0 flex flex-col items-center text-center">
        <div className="font-display font-semibold text-[48px] sm:text-[68px] leading-none tracking-tight tabular-nums text-slate-900 dark:text-white">
          {formattedTime}
        </div>
        <p className="mt-2.5 text-[13px] sm:text-[14px] text-slate-500 dark:text-slate-400">
          {greeting} <span aria-hidden="true">·</span> {formattedDate}
        </p>

        <form onSubmit={handleSearch} className="w-full max-w-[540px] min-w-0 mt-6 sm:mt-8">
          <div className="flex items-center gap-2 sm:gap-3 w-full min-w-0 h-12 sm:h-13 pl-3.5 pr-2 sm:px-4 rounded-2xl overflow-hidden bg-white dark:bg-[#1a2030] border border-slate-900/10 dark:border-white/12 shadow-[0_8px_28px_-12px_rgba(15,23,42,0.12)] dark:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.5)] focus-within:ring-2 focus-within:ring-blue-500/25 focus-within:border-blue-500/50 transition-all">
            <Search className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search the web or enter a URL..."
              aria-label="New tab search"
              className="flex-1 w-full min-w-0 bg-transparent text-[14px] sm:text-[14.5px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Submit search"
              className="inline-flex items-center justify-center w-9 h-9 sm:w-8 sm:h-8 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition-opacity cursor-pointer shrink-0"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>

        {showShortcuts && (
          <div className="w-full mt-10">
            <div className="flex items-center justify-between px-1 mb-3">
              <span className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
                Quick access
              </span>
              <button
                type="button"
                onClick={() => setAdding(true)}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add shortcut
              </button>
            </div>

            {shortcuts.length === 0 ? (
              <button
                type="button"
                onClick={() => setAdding(true)}
                className="w-full flex items-center justify-center gap-2 py-8 px-4 rounded-2xl border border-dashed border-slate-900/12 dark:border-white/15 bg-white/40 dark:bg-white/[0.03] text-[13px] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/70 dark:hover:bg-white/[0.06] transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add your first shortcut
              </button>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {shortcuts.map((card) => (
                  <div
                    key={card.id}
                    onClick={() => onNavigate(card.url)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onNavigate(card.url);
                      }
                    }}
                    className="group relative flex flex-col items-start gap-2.5 p-4 rounded-2xl bg-white/90 dark:bg-[#191f2e]/90 border border-slate-900/7 dark:border-white/10 hover:bg-white dark:hover:bg-[#1f2638] hover:shadow-[0_8px_24px_-12px_rgba(15,23,42,0.14)] hover:-translate-y-0.5 transition-all duration-150 cursor-pointer text-left"
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveShortcut(card.id);
                      }}
                      title="Remove shortcut"
                      aria-label={`Remove ${card.title}`}
                      className="absolute top-2.5 right-2.5 inline-flex items-center justify-center w-6 h-6 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-slate-900/[0.05] dark:bg-white/[0.08] border border-slate-900/6 dark:border-white/8">
                      <Globe className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                    </span>

                    <div className="min-w-0 w-full">
                      <div className="text-[13.5px] font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {card.title}
                      </div>
                      <div className="text-[11.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {getHostname(card.url)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {adding && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 dark:bg-black/55 backdrop-blur-sm p-4"
          onClick={() => setAdding(false)}
        >
          <div
            className="glass-popover animate-popover w-full max-w-[380px] rounded-2xl border border-[var(--glass-border)] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-semibold text-[16px] text-slate-900 dark:text-white">
                Add shortcut
              </h3>
              <button
                type="button"
                onClick={() => setAdding(false)}
                aria-label="Close modal"
                className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-900/6 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateShortcut} className="space-y-3.5">
              <div>
                <label className="block text-[12px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. GitHub"
                  className="w-full h-9 px-3 rounded-xl bg-slate-900/[0.04] dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/12 text-[13px] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-slate-600 dark:text-slate-300 mb-1">
                  URL
                </label>
                <input
                  type="text"
                  required
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="e.g. https://github.com"
                  className="w-full h-9 px-3 rounded-xl bg-slate-900/[0.04] dark:bg-white/[0.06] border border-slate-900/10 dark:border-white/12 text-[13px] font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAdding(false)}
                  className="px-4 py-2 rounded-xl text-[12.5px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-900/5 dark:hover:bg-white/8 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-[12.5px] font-medium bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 cursor-pointer"
                >
                  Save shortcut
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
