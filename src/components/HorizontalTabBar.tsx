import { Flame, Plus, X } from 'lucide-react';
import type { BrowserTab } from '../types/browser';
import { TabIcon } from './Favicon';

interface HorizontalTabBarProps {
  tabs: BrowserTab[];
  activeTabId: string | null;
  secondaryTabId: string | null;
  splitView: boolean;
  onSelectTab: (tabId: string) => void;
  onCloseTab: (tabId: string) => void;
  onNewTab: () => void;
  onNewBurnTab: () => void;
}

export function HorizontalTabBar({
  tabs,
  activeTabId,
  secondaryTabId,
  splitView,
  onSelectTab,
  onCloseTab,
  onNewTab,
  onNewBurnTab,
}: HorizontalTabBarProps) {
  return (
    <div className="hidden md:flex glass-sidebar items-center gap-2 px-3 h-10 shrink-0 border-b border-[var(--glass-border)]">
      {/* Horizontal tabs */}
      <div className="flex-1 flex items-center gap-1 overflow-x-auto aura-scroll min-w-0">
        {tabs.map((tab) => {
          const isPrimary = tab.id === activeTabId;
          const isSecondary = splitView && tab.id === secondaryTabId;

          return (
            <div
              key={tab.id}
              role="tab"
              tabIndex={0}
              aria-selected={isPrimary || isSecondary}
              onClick={() => onSelectTab(tab.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectTab(tab.id);
                }
              }}
              className={`group flex items-center gap-2 px-3 py-1.5 rounded-lg min-w-[130px] max-w-[210px] text-[12px] font-medium transition-all cursor-pointer shrink-0 ${
                tab.isBurn
                  ? 'bg-orange-500/12 text-orange-800 dark:text-orange-200 border border-orange-500/30'
                  : isPrimary
                    ? 'bg-white dark:bg-white/15 text-slate-900 dark:text-white shadow-[0_1px_4px_rgba(15,23,42,0.08)] border border-slate-900/7 dark:border-white/12'
                    : isSecondary
                      ? 'bg-white/65 dark:bg-white/8 text-slate-800 dark:text-slate-100 border border-slate-900/5 dark:border-white/8'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-white/7 border border-transparent'
              }`}
            >
              <TabIcon url={tab.url} isBurn={tab.isBurn} className="w-3.5 h-3.5 shrink-0" />
              <span className="flex-1 truncate">{tab.title}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onCloseTab(tab.id);
                }}
                aria-label={`Close ${tab.title}`}
                className="inline-flex items-center justify-center w-4 h-4 rounded text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-900/10 dark:hover:bg-white/15 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          );
        })}

        <button
          type="button"
          onClick={onNewTab}
          title="New Tab (Ctrl+T)"
          aria-label="New tab"
          className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onNewBurnTab}
          title="Private Tab (in-memory partition)"
          aria-label="New Private Tab"
          className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-orange-500 hover:bg-orange-500/12 transition-colors cursor-pointer shrink-0"
        >
          <Flame className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
