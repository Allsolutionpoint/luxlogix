'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';

interface MapsContextValue {
  hasMapsKey: boolean;
  quotaExceeded: boolean;
}

const MapsContext = createContext<MapsContextValue>({
  hasMapsKey: false,
  quotaExceeded: false,
});

export function useMapsStatus() {
  return useContext(MapsContext);
}

export function MapsProvider({
  apiKey,
  children,
}: {
  apiKey: string;
  children: React.ReactNode;
}) {
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => {
    const win = window as unknown as {
      gm_authFailure?: () => void;
      __luxlogixConsolePatched?: boolean;
    };

    win.gm_authFailure = () => {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    };

    if (!win.__luxlogixConsolePatched) {
      win.__luxlogixConsolePatched = true;
      const origError = console.error;
      console.error = (...args: unknown[]) => {
        origError.apply(console, args);
        const msg = args.map((a) => String(a)).join(' ');
        if (msg.includes('OverQuotaMapError') || msg.includes('QuotaExceededError')) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
      };
    }

    const handleQuota = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  const hasMapsKey = Boolean(apiKey && apiKey.trim().length > 0);

  return (
    <MapsContext.Provider value={{ hasMapsKey, quotaExceeded }}>
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold hover:text-amber-700"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      {hasMapsKey ? (
        <APIProvider apiKey={apiKey} libraries={['routes', 'marker']} language="en" region="IN">
          {children}
        </APIProvider>
      ) : (
        children
      )}
    </MapsContext.Provider>
  );
}
