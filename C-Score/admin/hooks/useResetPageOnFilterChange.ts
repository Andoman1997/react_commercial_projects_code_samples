import { useEffect, useState } from 'react';
import { isEqual } from 'lodash';

interface UseResetPageOnFilterChangeParams {
  watchFilterQueryParams: Record<string, any>;
  filterKeys: string[]; // e.g., ['country', 'brands', 'score', 'rate']
  setCurrentPage: (page: number) => void;
  setQueryParams?: (updater: (prev: any) => any) => void;
}

/**
 * Custom hook that automatically resets pagination to page 1 when specified filters change.
 * 
 * This is useful for data tables where changing filters should reset to the first page
 * to show the most relevant results. The hook uses deep equality checking to detect
 * actual filter changes, preventing unnecessary resets.
 * 
 * @example
 * ```tsx
 * const { watch } = useForm();
 * const watchFilterQueryParams = watch();
 * 
 * useResetPageOnFilterChange({
 *   watchFilterQueryParams,
 *   filterKeys: ['country', 'status', 'dateRange'],
 *   setCurrentPage,
 *   setQueryParams,
 * });
 * ```
 */
export function useResetPageOnFilterChange({
  watchFilterQueryParams,
  filterKeys,
  setCurrentPage,
  setQueryParams,
}: UseResetPageOnFilterChangeParams) {
  const [prevFilters, setPrevFilters] = useState<Record<string, any>>({});

  useEffect(() => {
    // Extract only the relevant filter keys
    const newFilters: Record<string, any> = {};
    filterKeys.forEach((key) => {
      newFilters[key] = watchFilterQueryParams[key] ?? null;
    });

    // Deep comparison to detect actual changes
    if (!isEqual(newFilters, prevFilters)) {
      // Reset to first page when filters change
      setCurrentPage(1);
      if (setQueryParams) {
        setQueryParams((prev) => ({
          ...prev,
          page: 1,
        }));
      }
      setPrevFilters(newFilters);
    }
  }, [
    watchFilterQueryParams,
    filterKeys,
    prevFilters,
    setCurrentPage,
    setQueryParams,
  ]);
}

