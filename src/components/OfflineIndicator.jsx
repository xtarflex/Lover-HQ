/**
 * @file OfflineIndicator.jsx
 * @description In-app connectivity alert banner. Features smooth glassmorphism styling,
 * animated status pulsing, clear human-centric connection status, and dismissibility.
 */

import React, { useEffect, useState } from 'react';
import { WifiOff, RefreshCw, X } from 'lucide-react';

/**
 * Renders an elevated floating banner at the top of the screen when connection is interrupted.
 * Listens to browser `online` and `offline` events, auto-restores when reconnected,
 * and allows manual connection retry or dismissal.
 *
 * @returns {React.ReactElement|null} The offline banner element or null when online / dismissed.
 */
export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isDismissed, setIsDismissed] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setIsDismissed(false);
      setIsRetrying(false);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setIsDismissed(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  /**
   * Attempts a light network ping check when the user clicks 'Retry'.
   *
   * @returns {Promise<void>}
   */
  const handleRetryConnection = async () => {
    setIsRetrying(true);
    try {
      // Lightweight fetch with cache busting to verify genuine connectivity
      await fetch('/favicon.ico?_ping=' + Date.now(), {
        method: 'HEAD',
        cache: 'no-store',
      });
      setIsOnline(true);
      setIsDismissed(false);
    } catch {
      // Still offline
    } finally {
      setIsRetrying(false);
    }
  };

  /**
   * Hides the banner for this session until status changes again.
   *
   * @returns {void}
   */
  const handleDismiss = () => {
    setIsDismissed(true);
  };

  if (isOnline || isDismissed) return null;

  return (
    <aside
      role="status"
      aria-live="polite"
      className="fixed top-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-[70] animate-slide-up"
    >
      <div className="bg-surface/95 backdrop-blur-2xl border border-amber-500/30 shadow-2xl shadow-amber-500/10 rounded-2xl p-3.5 sm:p-4 text-text-main flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/25 text-amber-400 flex items-center justify-center shrink-0">
            <WifiOff className="w-5 h-5 animate-pulse" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping shrink-0" />
              <p className="text-xs sm:text-sm font-bold text-text-main truncate">
                Working Offline
              </p>
            </div>
            <p className="text-[11px] sm:text-xs text-text-muted mt-0.5 truncate">
              Your edits are safely queued locally until you reconnect.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleRetryConnection}
            disabled={isRetrying}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 font-semibold text-xs rounded-xl transition-all active:scale-95 disabled:opacity-50"
            aria-label="Check connection"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRetrying ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{isRetrying ? 'Checking...' : 'Retry'}</span>
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss offline banner"
            className="p-1.5 text-text-muted hover:text-text-main rounded-xl hover:bg-surface-border/40 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}

export default OfflineIndicator;
