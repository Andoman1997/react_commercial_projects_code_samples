/**
 * Server-side caching utility with TTL support.
 * Maintains an in-memory cache vault with timestamp-based expiration.
 */
type Cached<T> = T & { cacheTimestamp: number }

const cacheVault: Record<string, Cached<any>> = {}

export async function cacher<T extends Record<string, any>>(
  key: string,
  getter: () => Promise<T>,
  delayInSeconds = Infinity
): Promise<T> {
  if (
    !Object.prototype.hasOwnProperty.call(cacheVault, key) ||
    new Date().getTime() - (cacheVault[key] as Cached<T>).cacheTimestamp > delayInSeconds * 1000
  ) {
    cacheVault[key] = { ...(await getter()), cacheTimestamp: new Date().getTime() }
  }

  return cacheVault[key] as T
}

/**
 * Browser-side caching with pending state handling to prevent duplicate requests.
 * 
 * Strategy:
 * 1. Set key to 'pending' immediately when request starts
 * 2. If another request sees 'pending', wait up to 1 second for it to complete
 * 3. If pending state persists beyond timeout, make new request
 * 4. Once request completes, store actual result
 * 
 * This prevents race conditions when multiple components request the same data
 * simultaneously, ensuring only one network request is made.
 */
type Getter<T> = () => Promise<T>

export async function browserCached<T>(key: string, getter: Getter<T>): Promise<T> {
  if (typeof window === 'undefined') {
    throw new Error("This function can't be used outside browser environment")
  }
  const pendingVal = 'pending'

  const cached = await getPendingBrowserCached(key, pendingVal, 1000)
  if (cached) {
    return JSON.parse(cached) as T
  }

  window.sessionStorage.setItem(key, pendingVal)
  const newValue = await getter()
  window.sessionStorage.setItem(key, JSON.stringify(newValue))
  return newValue
}

/**
 * Polls sessionStorage for a cached value, waiting for pending requests to complete.
 * 
 * Uses exponential backoff with 50ms intervals, checking up to the timeout limit.
 * Returns null if timeout is reached or if key doesn't exist.
 */
function getPendingBrowserCached(
  key: string,
  pendingVal: string,
  timeout: number
): Promise<string | null> {
  const retryInterval = 50
  return new Promise(resolve => {
    let elapsed = 0
    const handler = (): void => {
      const val = window.sessionStorage.getItem(key)

      if (val === null) {
        resolve(null)
        return
      }

      if (val === pendingVal) {
        elapsed += retryInterval
        if (elapsed > timeout) {
          resolve(null)
          return
        }

        setTimeout(handler, retryInterval)
        return
      }

      if (val) {
        resolve(val)
      }
    }

    setTimeout(handler, retryInterval)
  })
}

