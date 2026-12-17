/**
 * @file usePwaInstall.js
 * @description Shared Progressive Web App (PWA) installation state and hook.
 * Captures the browser's `beforeinstallprompt` event at module load time so
 * installation can be triggered from both the engagement banner and Settings.
 */

import { useEffect, useState, useCallback } from 'react';

const DISMISS_STORAGE_KEY = 'pwa-prompt-dismissed-at';
const DISMISS_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

let deferredInstallPrompt = null;
const listeners = new Set();

/**
 * Notifies all subscribed hook instances of a state change.
 *
 * @returns {void}
 */
function notifyListeners() {
  listeners.forEach((listener) => listener());
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    notifyListeners();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    notifyListeners();
  });
}

/**
 * Checks whether the app is currently running in standalone (installed) mode.
 *
 * @returns {boolean} True if running as an installed PWA.
 */
function checkIsStandalone() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)')?.matches === true ||
    window.navigator?.standalone === true
  );
}

/**
 * Checks whether the current device is running iOS/iPadOS Safari.
 *
 * @returns {boolean} True if on iOS.
 */
function checkIsIos() {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator?.userAgent || '';
  return /iPad|iPhone|iPod/.test(ua) && !window.MSStream;
}

/**
 * Checks whether the install banner is currently within its dismissal cooldown.
 *
 * @returns {boolean} True if dismissed within the cooldown window.
 */
function checkIsDismissed() {
  if (typeof window === 'undefined') return false;
  try {
    const dismissedAt = localStorage.getItem(DISMISS_STORAGE_KEY);
    if (!dismissedAt) return false;
    const elapsed = Date.now() - Number(dismissedAt);
    return Number.isFinite(elapsed) && elapsed < DISMISS_COOLDOWN_MS;
  } catch {
    return false;
  }
}

/**
 * Hook providing PWA installation state and actions.
 *
 * @returns {{
 *   canInstall: boolean,
 *   isInstalled: boolean,
 *   isIos: boolean,
 *   isPromptDismissed: boolean,
 *   promptInstall: () => Promise<'accepted'|'dismissed'|'unavailable'>,
 *   dismissPrompt: () => void
 * }} PWA install state and handlers.
 */
export function usePwaInstall() {
  const [, setTick] = useState(0);
  const [isInstalled, setIsInstalled] = useState(checkIsStandalone);
  const [isPromptDismissed, setIsPromptDismissed] = useState(checkIsDismissed);

  useEffect(() => {
    const handleUpdate = () => {
      setIsInstalled(checkIsStandalone());
      setTick((prev) => prev + 1);
    };

    listeners.add(handleUpdate);

    const mediaQuery = window.matchMedia?.('(display-mode: standalone)');
    const handleDisplayModeChange = (e) => {
      if (e.matches) {
        setIsInstalled(true);
      }
    };
    mediaQuery?.addEventListener?.('change', handleDisplayModeChange);

    return () => {
      listeners.delete(handleUpdate);
      mediaQuery?.removeEventListener?.('change', handleDisplayModeChange);
    };
  }, []);

  /**
   * Triggers the native browser PWA install prompt if available.
   *
   * @returns {Promise<'accepted'|'dismissed'|'unavailable'>}
   */
  const promptInstall = useCallback(async () => {
    if (!deferredInstallPrompt) return 'unavailable';

    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;

    if (outcome === 'accepted') {
      deferredInstallPrompt = null;
      setIsInstalled(true);
    }

    notifyListeners();
    return outcome;
  }, []);

  /**
   * Dismisses the install banner and records a 7-day cooldown timestamp.
   *
   * @returns {void}
   */
  const dismissPrompt = useCallback(() => {
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
    } catch {
      // Ignore storage errors in restricted environments
    }
    setIsPromptDismissed(true);
  }, []);

  return {
    canInstall: Boolean(deferredInstallPrompt) && !isInstalled,
    isInstalled,
    isIos: checkIsIos(),
    isPromptDismissed,
    promptInstall,
    dismissPrompt,
  };
}
