import React from 'react';

type UseMediaQueryInput = (bp: any) => string;

interface UseMediaQueryOptions {
  defaultMatches?: boolean;
  noSsr?: boolean;
  ssrMatchMedia?: (query: string) => { matches: boolean };
}

/**
 * SSR-aware media query hook with proper cleanup and browser compatibility.
 * Handles server-side rendering, window.matchMedia availability, and memory leaks.
 */
export function useMediaQuery(queryInput: UseMediaQueryInput, options: UseMediaQueryOptions = {}) {
  const breakpoints = {
    up: (key: string) => `@media (min-width:${key}px)`,
    down: (key: string) => `@media (max-width:${key}px)`,
  };

  let query = typeof queryInput === 'function' ? queryInput(breakpoints) : queryInput;

  // Remove @media prefix if present
  query = query.replace(/^@media( ?)/m, '');

  const supportMatchMedia =
    typeof window !== 'undefined' && typeof window.matchMedia !== 'undefined';

  const {
    defaultMatches = false,
    matchMedia = supportMatchMedia ? window.matchMedia : null,
    noSsr = false,
    ssrMatchMedia = null,
  } = {
    ...options,
  };

  // Initialize state with SSR-safe default
  const [match, setMatch] = React.useState(() => {
    if (noSsr && supportMatchMedia) {
      return matchMedia!(query).matches;
    }
    if (ssrMatchMedia) {
      return ssrMatchMedia(query).matches;
    }

    return defaultMatches;
  });

  React.useEffect(() => {
    let active = true;

    if (!supportMatchMedia) {
      return undefined;
    }

    const queryList = matchMedia!(query);
    
    const updateMatch = () => {
      if (active) {
        setMatch(queryList.matches);
      }
    };
    
    // Set initial match
    updateMatch();
    
    // Listen for changes
    queryList.addEventListener('change', updateMatch);
    
    // Cleanup: prevent state updates after unmount and remove listener
    return () => {
      active = false;
      queryList.removeEventListener('change', updateMatch);
    };
  }, [query, matchMedia, supportMatchMedia]);

  return match;
}

