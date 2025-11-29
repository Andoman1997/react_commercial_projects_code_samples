/**
 * Debounce utility function that delays execution of a function until after
 * a specified wait time has elapsed since the last invocation.
 * 
 * Returns a Promise that resolves with the function's return value,
 * making it suitable for async operations.
 * 
 * @template T - Function argument types
 * @template U - Function return type
 * @param callback - Function to debounce (can be async)
 * @param wait - Wait time in milliseconds
 * @returns Debounced function that returns a Promise
 * 
 * @example
 * const debouncedSearch = debounce(async (query: string) => {
 *   return await fetch(`/api/search?q=${query}`);
 * }, 300);
 * 
 * debouncedSearch('react').then(results => console.log(results));
 */
export const debounce = <T extends unknown[], U>(
  callback: (...args: T) => PromiseLike<U> | U,
  wait: number,
) => {
  let timer: ReturnType<typeof setTimeout>;

  return (...args: T): Promise<U> => {
    clearTimeout(timer);
    return new Promise(resolve => {
      timer = setTimeout(() => resolve(callback(...args)), wait);
    });
  };
};

