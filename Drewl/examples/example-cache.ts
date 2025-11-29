import { browserCached, cacher } from '../utils/cache'

/**
 * Example usage of caching utilities.
 */

// Server-side caching with TTL
export async function fetchUserData(userId: string) {
  return cacher(
    `user-${userId}`,
    async () => {
      // Simulated API call
      const response = await fetch(`endpoint/users/${userId}`)
      return response.json()
    },
    300 // Cache for 5 minutes
  )
}

// Browser-side caching with pending state handling
export async function fetchSearchResults(query: string) {
  return browserCached(
    `search-${query}`,
    async () => {
      // If multiple components request the same query simultaneously,
      // only one request will be made
      const response = await fetch(`endpoint/search?q=${query}`)
      return response.json()
    }
  )
}

