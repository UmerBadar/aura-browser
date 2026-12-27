import type * as React from 'react';
import type { DownloadItem } from './browser';

export interface ElectronWebviewElement extends HTMLElement {
  src: string;
  partition?: string;
  allowpopups?: boolean;
  canGoBack: () => boolean;
  canGoForward: () => boolean;
  goBack: () => void;
  goForward: () => void;
  reload: () => void;
  stop: () => void;
  getURL: () => string;
  getTitle: () => string;
  loadURL: (url: string) => Promise<void>;
}

export interface ElectronWebviewPageTitleEvent extends Event {
  title: string;
}

export interface ElectronWebviewNavigateEvent extends Event {
  url: string;
}

/**
 * Preload IPC bridge contract for Electron's `session.on('will-download')` handler.
 * Expose this via `contextBridge.exposeInMainWorld('electronAPI', { downloads: ... })`.
 */
export interface ElectronDownloadsAPI {
  onCreated?: (callback: (item: DownloadItem) => void) => (() => void) | void;
  onUpdated?: (
    callback: (update: Partial<DownloadItem> & { id: string }) => void
  ) => (() => void) | void;
  openPath?: (id: string, savePath?: string) => Promise<void> | void;
  showItemInFolder?: (id: string, savePath?: string) => Promise<void> | void;
  cancel?: (id: string) => Promise<void> | void;
}

export interface ElectronAPI {
  downloads?: ElectronDownloadsAPI;
}

export interface TauriInternals {
  invoke?: <T = unknown>(cmd: string, args?: Record<string, unknown>) => Promise<T>;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
    __TAURI_INTERNALS__?: TauriInternals;
    __TAURI__?: {
      core?: {
        invoke?: <T = unknown>(cmd: string, args?: Record<string, unknown>) => Promise<T>;
      };
    };
  }
}

interface ElectronWebviewHTMLAttributes<T> extends React.HTMLAttributes<T> {
  src?: string;
  partition?: string;
  allowpopups?: boolean;
  webpreferences?: string;
  useragent?: string;
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      webview: React.DetailedHTMLProps<
        ElectronWebviewHTMLAttributes<ElectronWebviewElement>,
        ElectronWebviewElement
      >;
    }
  }
}

export {};
