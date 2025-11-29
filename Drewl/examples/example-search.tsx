import React from 'react'
import { useSearch } from '../hooks/use-search'

/**
 * Example usage of useSearch hook with debouncing.
 */
export function SearchExample() {
  const { value, setValue, results, pending, clearResults } = useSearch(
    async (query: string) => {
      if (!query.trim()) {
        return null
      }
      
      const response = await fetch(`endpoint/search?q=${encodeURIComponent(query)}`)
      const data = await response.json()
      return { items: data.results, total: data.total }
    }
  )

  return (
    <div>
      <input
        type="text"
        value={value}
        onChange={e => setValue(e.target.value)}
        placeholder="Search..."
      />
      
      {pending && <div>Searching...</div>}
      
      {results && (
        <div>
          <button onClick={clearResults}>Clear</button>
          <ul>
            {results.items.map((item: any, index: number) => (
              <li key={index}>{item.title}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

