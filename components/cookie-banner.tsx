'use client';

import { useEffect, useState } from 'react';

const KEY = 'wl_cookie_consent';

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!window.localStorage.getItem(KEY)) setVisible(true);
    } catch {
      /* storage blocked: keep the banner hidden rather than blocking the page */
    }
  }, []);

  const choose = (value: 'all' | 'essential') => {
    try {
      window.localStorage.setItem(KEY, value);
    } catch {
      /* ignore */
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed inset-x-3 bottom-3 z-50 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:max-w-sm">
      <div className="card animate-rise p-4 shadow-lift">
        <p className="text-sm font-semibold text-ink">Cookies</p>
        <p className="mt-1 text-xs leading-5 text-ink-mute">
          We use one essential session cookie and first-party analytics to keep you signed in and
          measure launch performance. No ad trackers.
        </p>
        <div className="mt-3 flex gap-2">
          <button type="button" className="btn-accent px-3 py-1.5 text-xs" onClick={() => choose('all')}>
            Accept all
          </button>
          <button type="button" className="btn-ghost px-3 py-1.5 text-xs" onClick={() => choose('essential')}>
            Essential only
          </button>
        </div>
      </div>
    </div>
  );
}
