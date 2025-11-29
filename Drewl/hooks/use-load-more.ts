import { useState, useEffect, useRef } from 'react'

interface PaginatedList<T> {
  items: T[]
  currentPage: number
  perPage: number
  totalItems: number
}

interface PaginatedProps<T> {
  currentPage: number
  items: T[]
  loading: boolean
  loadMore: () => void
  complete: boolean
}

type LoaderProps<T> = (page: number, perPage: number) => Promise<T[]>

/**
 * Custom hook for infinite scroll / load more pagination.
 * 
 * Manages pagination state and loading logic, automatically fetching
 * the next page when loadMore() is called. Handles edge cases like:
 * - Resetting when initial data changes
 * - Preventing duplicate requests
 * - Tracking completion state
 * 
 * Uses a ref to store the loader function, preventing unnecessary
 * re-fetches when the loader reference changes.
 */
export function useLoadMore<T>(
  initial: PaginatedList<T>,
  loader: LoaderProps<T>
): PaginatedProps<T> {
  const [currentPage, setCurrentPage] = useState(initial.currentPage)
  const [loading, setLoading] = useState(false)
  const [items, setItems] = useState<T[]>(initial.items)
  const handler = useRef<LoaderProps<T>>()

  useEffect(() => {
    handler.current = loader
  }, [loader])

  // Reset when initial data changes (e.g., new search results)
  useEffect(() => {
    setCurrentPage(initial.currentPage)
    setLoading(false)
    setItems(initial.items)
  }, [initial])

  // Fetch next page when loading is triggered
  useEffect(() => {
    const { current: loadHandler } = handler
    if (!loading || !loadHandler) {
      return
    }

    void (async () => {
      const newItems = await loadHandler(currentPage, initial.perPage)
      setItems(oldItems => [...oldItems, ...newItems])
      setLoading(false)
    })()
  }, [loading, currentPage, initial.perPage])

  return {
    complete: Math.ceil(initial.totalItems / initial.perPage) <= currentPage,
    items,
    currentPage,
    loading,
    loadMore: () => {
      setCurrentPage(s => s + 1)
      setLoading(true)
    },
  }
}

