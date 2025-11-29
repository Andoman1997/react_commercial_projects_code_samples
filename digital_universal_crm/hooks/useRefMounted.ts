import { useCallback, useEffect, useRef } from 'react';

/**
 * useRefMounted Hook - Prevents state updates on unmounted components
 * 
 * Pattern: Uses ref to track mount status and provides a stable callback
 * to check if component is still mounted before async operations complete.
 * 
 * This prevents memory leaks and React warnings when async operations
 * try to update state after component unmounts.
 * 
 * @returns A memoized function that returns current mount status
 */
export const useRefMounted = () => {
  const isRef = useRef(false);

  useEffect(() => {
    isRef.current = true;

    return () => {
      isRef.current = false;
    };
  }, []);

  // Memoized callback ensures stable reference
  // Component can safely call this in async operations
  return useCallback(() => isRef.current, []);
};

