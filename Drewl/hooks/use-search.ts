import { useRef, useState, useEffect, Dispatch, SetStateAction, useCallback } from 'react'
import { useDebounce } from './use-debounce'

interface SearchResponse {
  items: unknown[]
  total: number
}

interface UseSearchOpts {
  pending: boolean
  results: SearchResponse | null
  setValue: Dispatch<SetStateAction<string>>
  value: string
  clearResults: () => void
  currentQuery: string
}

export type SearchHandler = (query: string) => Promise<SearchResponse | null>

/**
 * Custom hook for search functionality with debouncing and async handling.
 * 
 * Features:
 * - Debounced input (300ms default)
 * - Loading state management
 * - Automatic search on query change
 * - Smart result clearing (only clears if results exist)
 * 
 * Uses a ref to store the search handler, preventing stale closures
 * and unnecessary re-searches when the handler reference changes.
 */
export function useSearch(searchHandler: SearchHandler): UseSearchOpts {
  const search = useRef<SearchHandler>()
  const [pending, setPending] = useState(false)
  const [results, setResults] = useState<SearchResponse | null>(null)
  const [value, setValue] = useState('')

  useEffect(() => {
    search.current = searchHandler
  }, [searchHandler])

  const currentQuery = useDebounce(value, 300)
  
  useEffect(() => {
    if (currentQuery) {
      void (async () => {
        const { current } = search
        if (current) {
          setPending(true)
          setResults(await current(currentQuery))
          setPending(false)
        }
      })()
    }
  }, [currentQuery])

  return {
    currentQuery,
    pending,
    results,
    setValue,
    value,
    clearResults: useCallback(() => {
      setResults(prev => {
        // Only clear if we have results to avoid unnecessary state updates
        if (prev && prev.items.length) {
          return null
        }
        return prev
      })
      setValue('')
    }, []),
  }
}

