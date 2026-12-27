import React, { useRef, useState } from 'react';
import { Columns2, Flame, Plus, X } from 'lucide-react';
import type { BrowserTab, SearchEngineId, ShortcutCard } from '../types/browser';
import type { ElectronWebviewElement } from '../types/electron';
import { TabIcon } from './Favicon';
import { WebViewPane } from './WebViewPane';

interface BrowserViewportProps {
  primaryTab: BrowserTab | null;
  secondaryTab: BrowserTab | null;
  splitView: boolean;
  focusedPane: 'primary' | 'secondary';
  onFocusPane: (pane: 'primary' | 'secondary') => void;
  onCloseSplit: () => void;
  onCloseTab: (tabId: string) => void;
  onNewTab: (targetPane: 'primary' | 'secondary') => void;
  onNavigate: (input: string, pane: 'primary' | 'secondary') => void;
  onWebviewEvent: (
    tabId: string,
    patch: { title?: string; url?: string; isLoading?: boolean }
  ) => void;
  registerWebview: (tabId: string, el: ElectronWebviewElement | null) => void;
  shortcuts: ShortcutCard[];
  searchEngine: SearchEngineId;
  onAddShortcut: (card: ShortcutCard) => void;
  onRemoveShortcut: (id: string) => void;
  showShortcuts: boolean;
}

export function BrowserViewport({
  primaryTab,
  secondaryTab,
  splitView,
  focusedPane,
  onFocusPane,
  onCloseSplit,
  onCloseTab,
  onNewTab,
  onNavigate,
  onWebviewEvent,
  registerWebview,
  shortcuts,
  searchEngine,
  onAddShortcut,
  onRemoveShortcut,
  showShortcuts,
}: BrowserViewportProps) {
  const [splitRatio, setSplitRatio] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
    const onMove = (ev: PointerEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const pct = ((ev.clientX - rect.left) / rect.width) * 100;
      setSplitRatio(Math.min(70, Math.max(30, pct)));
    };
    const onUp = () => {
      setIsDragging(false);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const renderPane = (
    tab: BrowserTab | null,
    pane: 'primary' | 'secondary',
    showSplitHeader: boolean
  ) => {
    const isFocused = focusedPane === pane;

    return (
      <div
        onClick={() => onFocusPane(pane)}
        style={
          showSplitHeader
            ? { width: pane === 'primary' ? `${splitRatio}%` : `${100 - splitRatio}%` }
            : undefined
        }
        className={`relative flex flex-col min-w-0 min-h-0 h-full md:rounded-[16px] overflow-hidden bg-white dark:bg-[#131722] md:border transition-shadow duration-150 ${
          showSplitHeader ? 'shrink-0' : 'flex-1 w-full'
        } ${
          showSplitHeader && isFocused
            ? 'md:border-blue-500/35 md:shadow-[0_8px_30px_-14px_rgba(79,110,247,0.22)] dark:md:shadow-[0_12px_36px_-14px_rgba(0,0,0,0.65)]'
            : 'md:border-slate-900/8 dark:md:border-white/9 md:shadow-[0_6px_24px_-14px_rgba(15,23,42,0.12)] dark:md:shadow-[0_10px_30px_-14px_rgba(0,0,0,0.5)]'
        }`}
      >
        {tab?.isLoading && (
          <div className="absolute top-0 left-0 right-0 h-[2px] z-30 overflow-hidden bg-blue-500/15">
            <div className="h-full w-1/2 bg-gradient-to-r from-transparent via-blue-500 to-transparent animate-load-sweep" />
          </div>
        )}

        {showSplitHeader && tab && (
          <div className="flex items-center justify-between gap-2 h-9 px-2.5 shrink-0 bg-slate-50/90 dark:bg-[#181e2b] border-b border-slate-900/6 dark:border-white/8 select-none">
            <div className="flex items-center gap-1.5 min-w-0">
              <div
                className={`flex items-center gap-2 h-7 px-2.5 rounded-lg max-w-[240px] min-w-0 ${
                  isFocused
                    ? 'bg-white dark:bg-white/12 text-slate-900 dark:text-white shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <TabIcon url={tab.url} isBurn={tab.isBurn} className="w-3.5 h-3.5 shrink-0" />
                <span className="text-[12px] font-medium truncate">{tab.title}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCloseTab(tab.id);
                  }}
                  title="Close tab"
                  aria-label={`Close ${tab.title}`}
                  className="inline-flex items-center justify-center w-4 h-4 rounded text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-900/8 dark:hover:bg-white/12 cursor-pointer shrink-0"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onNewTab(pane);
                }}
                title="New tab in this pane"
                aria-label="New tab in pane"
                className="inline-flex items-center justify-center w-6 h-6 rounded-md text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-900/6 dark:hover:bg-white/10 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {pane === 'secondary' && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onCloseSplit();
                }}
                title="Close split view"
                aria-label="Close split view"
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-900/6 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Columns2 className="w-3 h-3" />
                Close split
              </button>
            )}
          </div>
        )}

        {tab?.isBurn && (
          <div className="flex items-center justify-between gap-2 px-4 py-1.5 bg-orange-500/10 dark:bg-orange-500/14 border-b border-orange-500/20 text-[11.5px] text-orange-800 dark:text-orange-200 shrink-0">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Flame className="w-3.5 h-3.5 text-orange-500 shrink-0" />
              Private Tab — uses an in-memory session partition and is excluded from history.
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onCloseTab(tab.id);
              }}
              className="text-[11px] font-semibold underline hover:opacity-80 cursor-pointer shrink-0 whitespace-nowrap"
            >
              Close
            </button>
          </div>
        )}

        <div className="flex-1 min-h-0 overflow-hidden">
          <WebViewPane
            tab={tab}
            shortcuts={shortcuts}
            searchEngine={searchEngine}
            showShortcuts={showShortcuts}
            onNavigate={(input) => onNavigate(input, pane)}
            onAddShortcut={onAddShortcut}
            onRemoveShortcut={onRemoveShortcut}
            onWebviewEvent={
              tab ? (patch) => onWebviewEvent(tab.id, patch) : undefined
            }
            registerWebview={
              tab ? (el) => registerWebview(tab.id, el) : undefined
            }
          />
        </div>
      </div>
    );
  };

  const activeMobileTab =
    splitView && focusedPane === 'secondary' && secondaryTab
      ? secondaryTab
      : primaryTab;

  return (
    <main
      ref={containerRef}
      className={`flex-1 flex min-w-0 min-h-0 h-full p-0 md:p-3 overflow-hidden ${
        isDragging ? 'select-none cursor-col-resize' : ''
      }`}
    >
      {splitView && secondaryTab ? (
        <>
          <div className="flex md:hidden flex-1 min-w-0 min-h-0 h-full">
            {renderPane(
              activeMobileTab,
              focusedPane === 'secondary' && secondaryTab ? 'secondary' : 'primary',
              false
            )}
          </div>
          <div className="hidden md:flex flex-1 min-w-0 min-h-0 h-full items-stretch">
            {renderPane(primaryTab, 'primary', true)}

            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize split view"
              onPointerDown={handlePointerDown}
              onDoubleClick={() => setSplitRatio(50)}
              title="Drag to resize · Double-click to reset"
              className="group relative flex items-center justify-center w-3 shrink-0 cursor-col-resize touch-none"
            >
              <div
                className={`w-1 h-12 rounded-full transition-colors ${
                  isDragging
                    ? 'bg-blue-500'
                    : 'bg-slate-400/35 dark:bg-white/18 group-hover:bg-blue-500/75'
                }`}
              />
            </div>

            {renderPane(secondaryTab, 'secondary', true)}
          </div>
        </>
      ) : (
        renderPane(primaryTab, 'primary', false)
      )}
    </main>
  );
}
