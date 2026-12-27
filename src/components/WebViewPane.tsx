import { useEffect, useMemo, useRef, useState } from 'react';
import { AppWindow, ArrowLeft, Check, Copy, ExternalLink, Globe, Lock } from 'lucide-react';
import type { BrowserTab, SearchEngineId, ShortcutCard } from '../types/browser';
import type {
  ElectronWebviewElement,
  ElectronWebviewNavigateEvent,
  ElectronWebviewPageTitleEvent,
} from '../types/electron';
import {
  getHostname,
  getRuntimePlatform,
  isMobileRuntime,
  isNewTabUrl,
  NEW_TAB_URL,
} from '../utils/url';
import { NewTabPage } from './NewTabPage';

interface WebViewPaneProps {
  tab: BrowserTab | null;
  shortcuts: ShortcutCard[];
  searchEngine: SearchEngineId;
  showShortcuts: boolean;
  onNavigate: (input: string) => void;
  onAddShortcut: (card: ShortcutCard) => void;
  onRemoveShortcut: (id: string) => void;
  onWebviewEvent?: (patch: {
    title?: string;
    url?: string;
    isLoading?: boolean;
  }) => void;
  registerWebview?: (el: ElectronWebviewElement | null) => void;
}

export function WebViewPane({
  tab,
  shortcuts,
  searchEngine,
  showShortcuts,
  onNavigate,
  onAddShortcut,
  onRemoveShortcut,
  onWebviewEvent,
  registerWebview,
}: WebViewPaneProps) {
  const webviewRef = useRef<ElectronWebviewElement | null>(null);
  const [copied, setCopied] = useState(false);
  const [windowError, setWindowError] = useState<string | null>(null);

  const platform = useMemo(() => getRuntimePlatform(), []);
  const isMobile = useMemo(() => isMobileRuntime(), []);

  useEffect(() => {
    setWindowError(null);
  }, [tab?.url]);

  useEffect(() => {
    if (platform !== 'electron') return;
    const el = webviewRef.current;
    registerWebview?.(el);
    if (!el || !onWebviewEvent) return;

    const handleStartLoading = () => onWebviewEvent({ isLoading: true });
    const handleStopLoading = () => onWebviewEvent({ isLoading: false });
    const handleTitleUpdate = (event: Event) => {
      const e = event as ElectronWebviewPageTitleEvent;
      if (e.title) onWebviewEvent({ title: e.title });
    };
    const handleNavigate = (event: Event) => {
      const e = event as ElectronWebviewNavigateEvent;
      if (e.url) onWebviewEvent({ url: e.url });
    };

    el.addEventListener('did-start-loading', handleStartLoading);
    el.addEventListener('did-stop-loading', handleStopLoading);
    el.addEventListener('page-title-updated', handleTitleUpdate);
    el.addEventListener('did-navigate', handleNavigate);
    el.addEventListener('did-navigate-in-page', handleNavigate);

    return () => {
      el.removeEventListener('did-start-loading', handleStartLoading);
      el.removeEventListener('did-stop-loading', handleStopLoading);
      el.removeEventListener('page-title-updated', handleTitleUpdate);
      el.removeEventListener('did-navigate', handleNavigate);
      el.removeEventListener('did-navigate-in-page', handleNavigate);
      registerWebview?.(null);
    };
  }, [onWebviewEvent, registerWebview, tab?.id, platform]);

  if (!tab || isNewTabUrl(tab.url)) {
    return (
      <div className="h-full overflow-y-auto aura-scroll">
        <NewTabPage
          shortcuts={shortcuts}
          searchEngine={searchEngine}
          onNavigate={onNavigate}
          onAddShortcut={onAddShortcut}
          onRemoveShortcut={onRemoveShortcut}
          showShortcuts={showShortcuts}
        />
      </div>
    );
  }

  // Electron desktop runtime: mount native <webview> tag safely
  if (platform === 'electron' && !isMobile) {
    return (
      <webview
        key={tab.id}
        ref={webviewRef}
        src={tab.url}
        partition={tab.isBurn ? 'memory:private' : 'persist:aura'}
        allowpopups
        className="w-full h-full border-0 bg-white dark:bg-[#131722]"
      />
    );
  }

  const host = getHostname(tab.url);
  const isSecure = tab.url.startsWith('https://');
  const canOpenTauriWindow = platform === 'tauri' && !isMobile;
  const isTauriMobile = platform === 'tauri' && isMobile;

  const handleCopy = () => {
    navigator.clipboard?.writeText(tab.url).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const handleOpenTauriWindow = async () => {
    setWindowError(null);
    const invoke = window.__TAURI_INTERNALS__?.invoke ?? window.__TAURI__?.core?.invoke;
    if (!invoke) return;
    try {
      await invoke('open_url_in_window', { url: tab.url });
    } catch (err) {
      setWindowError(err instanceof Error ? err.message : 'Unable to open window.');
    }
  };

  const handleOpenInMobileWebview = async () => {
    setWindowError(null);
    const invoke = window.__TAURI_INTERNALS__?.invoke ?? window.__TAURI__?.core?.invoke;
    if (invoke) {
      try {
        await invoke('navigate_main_webview', { url: tab.url });
        return;
      } catch {
        // Fall through to direct WebView location navigation
      }
    }
    window.location.href = tab.url;
  };

  if (isTauriMobile) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-5 py-10 text-center bg-gradient-to-b from-white/70 to-slate-50/60 dark:from-[#131722] dark:to-[#10141f]">
        <div className="w-full max-w-[400px] rounded-2xl border border-slate-900/8 dark:border-white/10 bg-white/90 dark:bg-[#1a2030]/90 p-6 shadow-[0_12px_36px_-18px_rgba(15,23,42,0.18)]">
          <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-slate-900/[0.05] dark:bg-white/[0.08] mb-3.5">
            <Globe className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </span>

          <h2 className="font-display font-semibold text-[17px] text-slate-900 dark:text-white truncate">
            {host || tab.title}
          </h2>

          <p className="mt-1.5 text-[12px] font-mono text-slate-500 dark:text-slate-400 truncate">
            {tab.url}
          </p>

          <p className="mt-3 text-[13px] text-slate-500 dark:text-slate-400">
            Ready to load inside Aura Browser.
          </p>

          <div className="mt-5 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate(NEW_TAB_URL)}
              className="inline-flex items-center justify-center gap-1.5 h-11 px-4 rounded-xl text-[13px] font-medium bg-slate-900/[0.05] dark:bg-white/[0.08] text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Home
            </button>
            <button
              type="button"
              onClick={() => void handleOpenInMobileWebview()}
              className="flex-1 inline-flex items-center justify-center gap-1.5 h-11 px-4 rounded-xl text-[13px] font-semibold bg-slate-900 dark:bg-white text-white dark:text-slate-900 cursor-pointer"
            >
              <Globe className="w-4 h-4" />
              Open Page
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full px-4 sm:px-6 py-10 sm:py-12 text-center bg-gradient-to-b from-white/70 to-slate-50/60 dark:from-[#131722] dark:to-[#10141f]">
      <div className="w-full max-w-[480px] rounded-2xl border border-slate-900/8 dark:border-white/10 bg-white/90 dark:bg-[#1a2030]/90 p-6 sm:p-7 shadow-[0_12px_36px_-18px_rgba(15,23,42,0.18)]">
        <span className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-slate-900/[0.05] dark:bg-white/[0.08] mb-4">
          <Globe className="w-6 h-6 text-slate-600 dark:text-slate-300" />
        </span>

        <h2 className="font-display font-semibold text-[18px] text-slate-900 dark:text-white truncate">
          {host || tab.title}
        </h2>

        <div className="mt-2 inline-flex items-center justify-center gap-1.5 max-w-full px-3 py-1 rounded-full bg-slate-900/[0.04] dark:bg-white/[0.06] text-[12px] font-mono text-slate-600 dark:text-slate-300">
          {isSecure && <Lock className="w-3 h-3 text-emerald-500 shrink-0" />}
          <span className="truncate">{tab.url}</span>
        </div>

        <p className="mt-4 text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">
          {canOpenTauriWindow
            ? 'Open this destination in a native Aura WebView window or in your default browser.'
            : 'Live embedded pages run natively inside the Tauri or Electron app.'}
        </p>

        {windowError && (
          <p className="mt-2 text-[12px] text-red-500 dark:text-red-400">{windowError}</p>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate(NEW_TAB_URL)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-[12.5px] font-medium bg-slate-900/[0.05] dark:bg-white/[0.08] text-slate-700 dark:text-slate-200 hover:bg-slate-900/10 dark:hover:bg-white/14 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            New Tab
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-[12.5px] font-medium bg-slate-900/[0.05] dark:bg-white/[0.08] text-slate-700 dark:text-slate-200 hover:bg-slate-900/10 dark:hover:bg-white/14 transition-colors cursor-pointer"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-500" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            {copied ? 'Copied' : 'Copy URL'}
          </button>
          {canOpenTauriWindow && (
            <button
              type="button"
              onClick={handleOpenTauriWindow}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-[12.5px] font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer"
            >
              <AppWindow className="w-3.5 h-3.5" />
              Open in Window
            </button>
          )}
          <a
            href={tab.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-[12.5px] font-medium bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition-opacity"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Open in Browser
          </a>
        </div>
      </div>
    </div>
  );
}
