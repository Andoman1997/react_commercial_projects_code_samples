import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { useForm } from 'react-hook-form';
import { isEqual } from 'lodash';
import { useCustomQuery } from '@/hooks/useFetch';
import { useResetPageOnFilterChange } from '@/hooks/useResetPageOnFilterChange';
import { isDateValid } from '@/lib/helpers';

interface Item {
  id: string;
  name: string;
  country: string;
  status: string;
}

interface Filters {
  country?: string[];
  status?: string;
  score?: number;
}

/**
 * Complex component demonstrating advanced state management patterns:
 * 
 * 1. URL synchronization - Filters and pagination state synced with URL query params
 * 2. Session storage persistence - Selected items persist across navigation
 * 3. Browser history handling - Custom popstate handling for back/forward navigation
 * 4. Filter management - Complex filter state with URL updates
 * 5. Shallow routing - URL updates without page reloads
 * 
 * This pattern is useful for data tables with filters, pagination, and detail views.
 */
const ItemDetails: React.FC<{ id: string }> = ({ id }) => {
  const router = useRouter();
  
  const [datePeriod, setDatePeriod] = useState({
    startDate: '',
    endDate: '',
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(16);
  const [selectedRowData, setSelectedRowData] = useState<Item | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | undefined>(undefined);

  const { reset, control, watch, getValues } = useForm<Filters>();
  const watchFilterQueryParams = watch();

  const [queryParams, setQueryParams] = useState<any>({
    page: currentPage,
    limit: perPage,
    search: id,
    period_start: datePeriod.startDate || '',
    period_end: datePeriod.endDate || '',
  });

  /**
   * Updates URL with current filters using shallow routing.
   * Removes empty/null values to keep URL clean.
   */
  const updateUrlWithFilters = useCallback(
    (filters: any) => {
      const query = {
        ...router.query,
        ...filters,
        period_start: datePeriod.startDate,
        period_end: datePeriod.endDate,
      };

      // Clean up empty values
      Object.keys(query).forEach((key) => {
        if (
          !query[key] ||
          (Array.isArray(query[key]) && query[key].length === 0)
        ) {
          delete query[key];
        }
      });

      router.replace(
        {
          pathname: router.pathname,
          query,
        },
        undefined,
        { shallow: true },
      );
    },
    [router, datePeriod],
  );

  /**
   * Resets a specific filter and updates URL accordingly.
   */
  const resetFilterValue = useCallback(
    (filterName: string) => {
      const newValues = {
        ...getValues(),
        [filterName]: null,
      };
      reset(newValues);

      const query = { ...router.query };
      delete query[filterName];
      updateUrlWithFilters(query);
    },
    [getValues, reset, updateUrlWithFilters, router],
  );

  /**
   * Initialize form values from URL query params on mount.
   * Handles both array and string formats for filters.
   */
  useEffect(() => {
    if (router.isReady) {
      const {
        country,
        status,
        score,
        period_start,
        period_end,
        ...otherParams
      } = router.query;

      const formValues: any = {
        ...otherParams,
        country: country
          ? Array.isArray(country)
            ? country
            : country.split(',')
          : null,
        status: status || null,
        score: score || null,
      };

      if (period_start && period_end) {
        setDatePeriod({
          startDate: period_start as string,
          endDate: period_end as string,
        });
      }

      reset(formValues);
    }
  }, [router.isReady, reset]);

  /**
   * Sync query params with form state and filters.
   * Only updates if values actually changed (prevents infinite loops).
   */
  useEffect(() => {
    if (!router.isReady) return;

    const filteredParams = Object.entries(watchFilterQueryParams).reduce(
      (acc, [key, value]) => {
        if (
          value !== '' &&
          value !== null &&
          !(Array.isArray(value) && value.length === 0)
        ) {
          acc[key] = value;
        }
        return acc;
      },
      {} as Record<string, any>,
    );

    const newQueryParams = {
      ...filteredParams,
      period_start: datePeriod.startDate,
      period_end: datePeriod.endDate,
      search: id,
      page: currentPage,
      limit: perPage,
    };

    if (!isEqual(newQueryParams, queryParams)) {
      setQueryParams(newQueryParams);
    }
  }, [
    watchFilterQueryParams,
    datePeriod.startDate,
    datePeriod.endDate,
    id,
    currentPage,
    perPage,
    router.isReady,
    queryParams,
  ]);

  // Only fetch when required params are valid
  const queryParamsExistAndValid =
    router.isReady &&
    !!queryParams.period_start &&
    !!queryParams.period_end &&
    isDateValid(queryParams.period_start) &&
    isDateValid(queryParams.period_end);

  const {
    data: items,
    isLoading: isLoading,
    error: isError,
  } = useCustomQuery<any>(
    'items',
    queryParams,
    {
      enabled: queryParamsExistAndValid,
    },
  );

  /**
   * Reset page to 1 when filters change.
   * Uses custom hook for reusable logic.
   */
  useResetPageOnFilterChange({
    watchFilterQueryParams,
    filterKeys: ['country', 'status', 'score'],
    setCurrentPage,
    setQueryParams,
  });

  /**
   * Handles row selection with session storage persistence.
   * Updates URL without adding history entry (shallow routing).
   */
  const handleSetSelectedRowData = useCallback(
    (row: Item) => {
      setSelectedRowData(row);
      // Persist to session storage for navigation persistence
      sessionStorage.setItem('selectedItem', JSON.stringify(row));
      setSelectedIndex(
        items?.data?.findIndex((item: Item) => item.id === row.id),
      );

      // Update URL without history entry
      const newQuery = { ...router.query, detail: row.id };
      router.replace(
        { pathname: router.pathname, query: newQuery },
        undefined,
        { shallow: true },
      );
    },
    [router, items?.data],
  );

  /**
   * Restore selected item from session storage if URL has detail param.
   * Useful for page refresh or direct navigation.
   */
  useEffect(() => {
    if (router.isReady && router.query.detail && !selectedRowData) {
      const stored = sessionStorage.getItem('selectedItem');
      if (stored) {
        const row = JSON.parse(stored);
        setSelectedRowData(row);
        const rowIndex = items?.data?.findIndex(
          (item: Item) => item.id === row.id,
        );
        setSelectedIndex(rowIndex);
      }
    }
  }, [router.isReady, router.query.detail, selectedRowData, items?.data]);

  /**
   * Handle browser back/forward navigation.
   * Manages state restoration and scroll position.
   */
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const state = event.state as any | null;

      // If returning to list view, clear selection
      if (!state || state.type === 'list-view') {
        sessionStorage.removeItem('selectedItem');
        setSelectedRowData(null);
        setSelectedIndex(undefined);
        window.scrollTo(0, state?.scrollPosition || 0);
      } else if (state.type === 'detail-view' && state.rowData) {
        // Restore detail view state
        setSelectedRowData(state.rowData);
        const rowIndex = items?.data?.indexOf(state.rowData) ?? undefined;
        setSelectedIndex(rowIndex);
        window.scrollTo(0, state.scrollPosition || 0);
      }
    };

    window.addEventListener('popstate', handlePopState);

    // Initialize history state if not present
    if (!window.history.state) {
      window.history.replaceState(
        {
          type: 'list-view',
          itemId: id,
          queryParams,
          scrollPosition: window.scrollY,
        },
        '',
        window.location.href,
      );
    }

    return () => window.removeEventListener('popstate', handlePopState);
  }, [id, queryParams, items?.data]);

  /**
   * Close detail view and update URL.
   */
  const handleCloseDetail = useCallback(() => {
    const { detail, ...restQuery } = router.query;
    router
      .replace({ pathname: router.pathname, query: restQuery }, undefined, {
        shallow: true,
      })
      .then(() => {
        setSelectedRowData(null);
        setSelectedIndex(undefined);
      });
  }, [router]);

  return (
    <div>
      {selectedRowData ? (
        <div>
          {/* Detail view */}
          <button onClick={handleCloseDetail}>Close</button>
          <div>Selected: {selectedRowData.name}</div>
        </div>
      ) : (
        <div>
          {/* List view with filters */}
          <div>
            {/* Filters would go here */}
            <button onClick={() => resetFilterValue('country')}>
              Reset Country
            </button>
          </div>

          {/* Table would go here */}
          {isLoading && <div>Loading...</div>}
          {isError && <div>Error loading data</div>}
          {items?.data?.map((item: Item) => (
            <div
              key={item.id}
              onClick={() => handleSetSelectedRowData(item)}
              style={{
                cursor: 'pointer',
                backgroundColor: selectedIndex === items.data.indexOf(item) ? '#e0e0e0' : 'transparent',
              }}
            >
              {item.name} - {item.country}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ItemDetails;

