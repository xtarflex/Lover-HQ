/**
 * @file InstallPrompt.jsx
 * @description Progressive Web App (PWA) install prompt banner. Uses the shared
 * `usePwaInstall` hook to surface an engagement-delayed banner (with a 7-day
 * dismissal cooldown) for both Chromium-based browsers and iOS Safari.
 */

import React, { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePwaInstall } from '../hooks/usePwaInstall';

const ENGAGEMENT_DELAY_MS = 10000;

/**
 * Renders a slide-up bottom banner prompting the user to install the app.
 *
 * @returns {React.ReactElement|null} The banner element, or null when hidden.
 */
export function InstallPrompt() {
  const { canInstall, isInstalled, isIos, isPromptDismissed, promptInstall, dismissPrompt } =
    usePwaInstall();
  const [hasReachedEngagementDelay, setHasReachedEngagementDelay] = useState(false);

  const isEligible = !isInstalled && !isPromptDismissed && (canInstall || isIos);

  useEffect(() => {
    if (!isEligible) {
      return undefined;
    }

    const timer = setTimeout(() => {
      setHasReachedEngagementDelay(true);
    }, ENGAGEMENT_DELAY_MS);

    return () => clearTimeout(timer);
  }, [isEligible]);

  if (!isEligible || !hasReachedEngagementDelay) {
    return null;
  }

  /**
   * Triggers the native PWA install dialog.
   *
   * @returns {Promise<void>}
   */
  const handleInstall = async () => {
    await promptInstall();
  };

  return (
    <div className="fixed bottom-20 left-4 right-4 z-50 animate-slide-up">
      <div className="bg-slate-800 rounded-xl p-4 shadow-lg border border-slate-700">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-amber-500/20 rounded-full flex items-center justify-center flex-shrink-0">
            {isIos && !canInstall ? (
              <Share className="w-5 h-5 text-amber-500" />
            ) : (
              <Download className="w-5 h-5 text-amber-500" />
            )}
          </div>

          <div className="flex-1">
            <h3 className="text-slate-100 font-semibold text-sm">Install Lover-HQ</h3>
            <p className="text-slate-400 text-xs mt-1">
              {isIos && !canInstall
                ? 'Tap the Share button in Safari, then choose "Add to Home Screen".'
                : 'Add to your home screen for quick, full-screen access.'}
            </p>
          </div>

          <button
            type="button"
            onClick={dismissPrompt}
            className="text-slate-400 hover:text-slate-300 transition-colors"
            aria-label="Dismiss"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex gap-2 mt-3">
          {canInstall ? (
            <button
              type="button"
              onClick={handleInstall}
              className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-900 font-semibold py-2 px-4 rounded-lg text-sm transition-colors"
            >
              Install
            </button>
          ) : null}
          <button
            type="button"
            onClick={dismissPrompt}
            className={`${
              canInstall ? 'px-4' : 'flex-1 bg-slate-700 hover:bg-slate-600 text-slate-100'
            } py-2 text-slate-400 hover:text-slate-300 text-sm font-medium rounded-lg transition-colors`}
          >
            {canInstall ? 'Not now' : 'Got it'}
          </button>
        </div>
      </div>
    </div>
  );
}
