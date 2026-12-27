import {
  LayoutPanelLeft,
  Moon,
  PanelTop,
  RotateCcw,
  Search,
  Sparkles,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { SEARCH_ENGINES } from '../config/browserConfig';
import type {
  BrowserSettings,
  GlassIntensity,
  SearchEngineId,
} from '../types/browser';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: BrowserSettings;
  onUpdateSettings: (patch: Partial<BrowserSettings>) => void;
  onClearHistory: () => void;
  onResetWorkspace: () => void;
}

export function SettingsModal({
  open,
  onClose,
  settings,
  onUpdateSettings,
  onClearHistory,
  onResetWorkspace,
}: SettingsModalProps) {
  if (!open) return null;

  const intensities: { id: GlassIntensity; label: string; desc: string }[] = [
    { id: 'subtle', label: 'Subtle', desc: 'Crisp & solid' },
    { id: 'balanced', label: 'Balanced', desc: 'Soft frost' },
    { id: 'rich', label: 'Rich', desc: 'Airy glass' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 dark:bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Browser settings"
    >
      <div
        className="glass-popover animate-popover w-full max-w-[490px] rounded-[20px] border border-[var(--glass-border)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--glass-border)]">
          <div>
            <h2 className="font-display font-bold text-[18px] text-slate-900 dark:text-white">
              Settings
            </h2>
            <p className="text-[12.5px] text-slate-500 dark:text-slate-400">
              Customize appearance, tab layout, and default search engine.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="inline-flex items-center justify-center w-8 h-8 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-900/6 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto aura-scroll">
          {/* Theme */}
          <section>
            <label className="block text-[12.5px] font-semibold text-slate-800 dark:text-slate-200 mb-2.5">
              Appearance
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: 'light' })}
                className={`flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  settings.theme === 'light'
                    ? 'bg-blue-500/10 border-blue-500/45 text-slate-900 dark:text-white'
                    : 'bg-slate-900/[0.03] dark:bg-white/[0.04] border-slate-900/8 dark:border-white/10 text-slate-600 dark:text-slate-300'
                }`}
              >
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white dark:bg-white/10 text-amber-500 shadow-sm shrink-0">
                  <Sun className="w-4.5 h-4.5" />
                </span>
                <div>
                  <div className="text-[13px] font-semibold">Light Mode</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Pearl canvas</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: 'dark' })}
                className={`flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  settings.theme === 'dark'
                    ? 'bg-blue-500/12 border-blue-500/50 text-slate-900 dark:text-white'
                    : 'bg-slate-900/[0.03] dark:bg-white/[0.04] border-slate-900/8 dark:border-white/10 text-slate-600 dark:text-slate-300'
                }`}
              >
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-slate-900 text-indigo-300 shadow-sm shrink-0">
                  <Moon className="w-4.5 h-4.5" />
                </span>
                <div>
                  <div className="text-[13px] font-semibold">Dark Mode</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Dark glass</div>
                </div>
              </button>
            </div>
          </section>

          {/* Tab Layout */}
          <section>
            <label className="block text-[12.5px] font-semibold text-slate-800 dark:text-slate-200 mb-2.5">
              Tab layout
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onUpdateSettings({ tabLayout: 'vertical' })}
                className={`flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  settings.tabLayout === 'vertical'
                    ? 'bg-blue-500/10 border-blue-500/45 text-slate-900 dark:text-white'
                    : 'bg-slate-900/[0.03] dark:bg-white/[0.04] border-slate-900/8 dark:border-white/10 text-slate-600 dark:text-slate-300'
                }`}
              >
                <LayoutPanelLeft className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
                <div>
                  <div className="text-[13px] font-semibold">Vertical</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Sidebar strip</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onUpdateSettings({ tabLayout: 'horizontal' })}
                className={`flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  settings.tabLayout === 'horizontal'
                    ? 'bg-blue-500/10 border-blue-500/45 text-slate-900 dark:text-white'
                    : 'bg-slate-900/[0.03] dark:bg-white/[0.04] border-slate-900/8 dark:border-white/10 text-slate-600 dark:text-slate-300'
                }`}
              >
                <PanelTop className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
                <div>
                  <div className="text-[13px] font-semibold">Horizontal</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Top tab bar</div>
                </div>
              </button>
            </div>
          </section>

          {/* Search engine */}
          <section>
            <div className="flex items-center gap-1.5 mb-2">
              <Search className="w-3.5 h-3.5 text-slate-500" />
              <label
                htmlFor="search-engine-select"
                className="text-[12.5px] font-semibold text-slate-800 dark:text-slate-200"
              >
                Default search engine
              </label>
            </div>
            <select
              id="search-engine-select"
              value={settings.searchEngine}
              onChange={(e) =>
                onUpdateSettings({ searchEngine: e.target.value as SearchEngineId })
              }
              className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#171c29] border border-slate-900/10 dark:border-white/12 text-[13px] font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/30 cursor-pointer"
            >
              {SEARCH_ENGINES.map((engine) => (
                <option key={engine.id} value={engine.id}>
                  {engine.name}
                </option>
              ))}
            </select>
          </section>

          {/* Glassmorphism Intensity */}
          <section>
            <div className="flex items-center gap-1.5 mb-2.5">
              <Sparkles className="w-3.5 h-3.5 text-violet-500" />
              <label className="text-[12.5px] font-semibold text-slate-800 dark:text-slate-200">
                Glassmorphism intensity
              </label>
            </div>
            <div className="grid grid-cols-3 gap-2 p-1 rounded-2xl bg-slate-900/[0.045] dark:bg-white/[0.05]">
              {intensities.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onUpdateSettings({ glassIntensity: item.id })}
                  className={`py-2 px-2 rounded-xl text-center transition-all cursor-pointer ${
                    settings.glassIntensity === item.id
                      ? 'bg-white dark:bg-white/15 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <div className="text-[12.5px] font-semibold">{item.label}</div>
                  <div className="text-[10.5px] opacity-75">{item.desc}</div>
                </button>
              ))}
            </div>
          </section>

          {/* Toggles */}
          <section className="space-y-3 pt-1">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-[13px] font-medium text-slate-800 dark:text-slate-100">
                  Compact vertical tabs
                </div>
                <div className="text-[11.5px] text-slate-500 dark:text-slate-400">
                  Tighter spacing to fit more open tabs at once
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.compactTabs}
                onClick={() => onUpdateSettings({ compactTabs: !settings.compactTabs })}
                className={`relative w-10 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
                  settings.compactTabs ? 'bg-blue-500' : 'bg-slate-300 dark:bg-slate-600'
                }`}
              >
                <span
                  className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                    settings.compactTabs ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-[13px] font-medium text-slate-800 dark:text-slate-100">
                  Show quick-access shortcuts on New Tab
                </div>
                <div className="text-[11.5px] text-slate-500 dark:text-slate-400">
                  Display your saved shortcut cards below the search bar
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.showShortcutsInNewTab}
                onClick={() =>
                  onUpdateSettings({ showShortcutsInNewTab: !settings.showShortcutsInNewTab })
                }
                className={`relative w-10 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
                  settings.showShortcutsInNewTab ? 'bg-blue-500' : 'bg-slate-300 dark:bg-slate-600'
                }`}
              >
                <span
                  className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                    settings.showShortcutsInNewTab ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </section>

          {/* Data actions */}
          <section className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-[var(--glass-border)]">
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[12px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-900/6 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear history
            </button>
            <button
              type="button"
              onClick={onResetWorkspace}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[12px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-900/6 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset workspace
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
