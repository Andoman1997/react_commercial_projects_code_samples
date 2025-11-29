// hooks/useDataList.ts
import { useInfiniteQuery, useQueryClient } from 'react-query';
import { useCallback, useEffect, useRef } from 'react';
import { useInfiniteScroll } from './04-infinite-scroll-hook';

// example API service - in real project this would be imported
// left as placeholder for demonstration
const DataService = {
  getDataList: async (...args: any[]) => {
    // real API call would be here
    return { items: [] };
  },
};

const DATA_LIST_QUERY_KEY = 'DATA_LIST_QUERY_KEY';

// hook for working with data list - infinite scroll + filters
// reset cache when query parameters change to avoid showing old data

export interface UseDataListProps {
  limit?: number;
  amount?: number;
  amountGte?: number;
  amountLte?: number;
  bankNameLike?: string;
  isPaid?: boolean;
  commentLike?: string;
  accountNumberLike?: string;
  bicLike?: string;
  innLike?: string;
  transactionIds?: string[];
  createdAtGte?: string | null;
  createdAtLte?: string | null;
  enabled?: boolean;
}

export const useDataList = (queries: UseDataListProps = {}) => {
  const queryClient = useQueryClient();
  const isInitialRequestRef = useRef(true);

  const {
    limit = 20,
    amount,
    amountGte,
    amountLte,
    bankNameLike,
    isPaid,
    commentLike,
    accountNumberLike,
    bicLike,
    innLike,
    transactionIds,
    createdAtGte,
    createdAtLte,
    enabled = true,
  } = queries;

  // query key includes all parameters
  const queryKey = [
    DATA_LIST_QUERY_KEY,
    JSON.stringify({
      createdAtGte,
      createdAtLte,
      limit,
      amount,
      amountGte,
      amountLte,
      bankNameLike,
      isPaid,
      commentLike,
      accountNumberLike,
      bicLike,
      innLike,
      transactionIds,
    }),
  ];

  // when parameters change - reset cache
  useEffect(() => {
    const resetCache = async () => {
      if (isInitialRequestRef.current) {
        await queryClient.resetQueries({
          queryKey: [DATA_LIST_QUERY_KEY],
        });
        isInitialRequestRef.current = false;
      }
    };

    resetCache();

    return () => {
      isInitialRequestRef.current = true;
    };
  }, [queryClient, JSON.stringify(queries)]);

  // load data with pagination
  const fetchData = useCallback(
    async ({ pageParam = 0 }) => {
      const offset = pageParam * limit;

      const response = await DataService.getDataList(
        limit,
        offset,
        amount,
        amountGte,
        amountLte,
        bankNameLike,
        isPaid,
        commentLike,
        accountNumberLike,
        bicLike,
        innLike,
        transactionIds,
        createdAtGte ?? undefined,
        createdAtLte ?? undefined
      );

      return {
        items: response.items,
        offset,
        limit,
      };
    },
    [
      limit,
      amount,
      amountGte,
      amountLte,
      bankNameLike,
      isPaid,
      commentLike,
      accountNumberLike,
      bicLike,
      innLike,
      transactionIds,
      createdAtGte,
      createdAtLte,
    ]
  );

  // configure infinite query
  const queryResult = useInfiniteQuery(queryKey, fetchData, {
    enabled: enabled,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: false,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage?.items || lastPage.items.length < limit) {
        return undefined;
      }
      return allPages.length;
    },
    retry: false,
    keepPreviousData: true,
    staleTime: 0,
  });

  // connect infinite scroll
  const infiniteScrollResult = useInfiniteScroll(queryResult, (pages) =>
    pages.flatMap((page) => page.items || [])
  );

  return {
    ...infiniteScrollResult,
    pagesLoaded: queryResult.data?.pages.length || 0,
  };
};
