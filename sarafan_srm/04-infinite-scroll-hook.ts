import { useCallback, useEffect, useRef } from 'react';
import { UseInfiniteQueryResult } from 'react-query';

// hook for infinite scroll via Intersection Observer
// works with react-query infinite queries - automatically loads next page

export type LastElementRef = (node: HTMLElement | null) => void;

export function useInfiniteScroll<TData, TItem>(
  queryResult: UseInfiniteQueryResult<TData, unknown>,
  getItemsFromPages: (pages: TData[]) => TItem[]
) {
  const observer = useRef<IntersectionObserver | null>(null);

  const lastElementRef = useCallback<LastElementRef>(
    (node) => {
      if (observer.current) {
        observer.current.disconnect();
      }

      // create observer only if there's next page and no errors
      if (
        node &&
        queryResult.hasNextPage &&
        !queryResult.isFetching &&
        !queryResult.isError
      ) {
        observer.current = new IntersectionObserver(
          (entries) => {
            if (entries[0]?.isIntersecting) {
              queryResult.fetchNextPage();
            }
          },
          {
            root: null,
            rootMargin: '100px', // start loading 100px before end of list
            threshold: 0.1,
          }
        );

        observer.current.observe(node);
      }
    },
    [
      queryResult.hasNextPage,
      queryResult.isFetching,
      queryResult.fetchNextPage,
      queryResult.isError,
    ]
  );

  // cleanup observer on unmount
  useEffect(() => {
    return () => {
      if (observer.current) {
        observer.current.disconnect();
      }
    };
  }, []);

  // transform pages into flat array
  const data = queryResult.data?.pages
    ? getItemsFromPages(queryResult.data.pages)
    : [];

  return {
    ...queryResult,
    data,
    lastElementRef,
  };
}
