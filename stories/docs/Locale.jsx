import React, { useEffect, useState } from 'react';

/**
 * Locale for MDX docs. Storybook preview hooks (useGlobals) cannot run inside
 * MDX, so read the `globals` URL parameter the toolbar maintains
 * (e.g. ?globals=locale:pt-BR) and react to navigation changes.
 */
function readLocale() {
  if (typeof window === 'undefined') return 'en';
  const params = new URLSearchParams(window.location.search);
  const globals = params.get('globals') || '';
  const match = globals.match(/(?:^|;)locale:([^;]+)/);
  return match ? decodeURIComponent(match[1]) : 'en';
}

function useLocale() {
  const [locale, setLocale] = useState(readLocale);
  useEffect(() => {
    const update = () => setLocale(readLocale());
    window.addEventListener('popstate', update);
    const id = setInterval(update, 500);
    return () => {
      window.removeEventListener('popstate', update);
      clearInterval(id);
    };
  }, []);
  return locale;
}

/** Render children only in English (default locale). */
export function En({ children }) {
  return useLocale() === 'pt-BR' ? null : <>{children}</>;
}

/** Render children only in pt-BR. */
export function Pt({ children }) {
  return useLocale() === 'pt-BR' ? <>{children}</> : null;
}
