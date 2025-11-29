'use client';

// manager for PWA cache via Service Worker
// also singleton to avoid creating multiple instances
export class PWACacheManager {
  private static instance: PWACacheManager;

  private constructor() {}

  static getInstance(): PWACacheManager {
    if (!PWACacheManager.instance) {
      PWACacheManager.instance = new PWACacheManager();
    }
    return PWACacheManager.instance;
  }

  // cache important resources in advance for offline use
  async precacheImportantResources(): Promise<void> {
    if (
      !('serviceWorker' in navigator) ||
      !navigator.serviceWorker.controller
    ) {
      return;
    }

    try {
      const importantUrls = ['/manifest.json', '/icons/icon-72x72.png'];

      // send message to service worker to cache
      navigator.serviceWorker.controller.postMessage({
        type: 'PRECACHE_RESOURCES',
        urls: importantUrls,
      });

    } catch (error) {
      // ignore errors
    }
  }

  // cache current page for offline use
  async cacheCurrentPage(): Promise<void> {
    if (
      !('serviceWorker' in navigator) ||
      !navigator.serviceWorker.controller
    ) {
      return;
    }

    try {
      const currentUrl = window.location.href;

      navigator.serviceWorker.controller.postMessage({
        type: 'CACHE_CURRENT_PAGE',
        url: currentUrl,
      });

    } catch (error) {
      // ignore
    }
  }

  // clear expired cache
  async clearExpiredCache(): Promise<void> {
    if (
      !('serviceWorker' in navigator) ||
      !navigator.serviceWorker.controller
    ) {
      return;
    }

    try {
      navigator.serviceWorker.controller.postMessage({
        type: 'CLEAR_EXPIRED_CACHE',
      });

    } catch (error) {
      // ignore
    }
  }

  // cache size
  async getCacheSize(): Promise<number> {
    if (!('storage' in navigator && 'estimate' in navigator.storage)) {
      return 0;
    }

    try {
      const estimate = await navigator.storage.estimate();
      return estimate.usage || 0;
    } catch (error) {
      return 0;
    }
  }

  // storage information
  async getStorageInfo(): Promise<{
    used: number;
    available: number;
    quota: number;
  }> {
    if (!('storage' in navigator && 'estimate' in navigator.storage)) {
      return { used: 0, available: 0, quota: 0 };
    }

    try {
      const estimate = await navigator.storage.estimate();
      const used = estimate.usage || 0;
      const quota = estimate.quota || 0;
      const available = quota - used;

      return { used, available, quota };
    } catch (error) {
      return { used: 0, available: 0, quota: 0 };
    }
  }

  // format bytes to readable format
  formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // check if offline mode works
  async checkOfflineCapability(): Promise<boolean> {
    try {
      if (!('serviceWorker' in navigator)) {
        return false;
      }

      const registration = await navigator.serviceWorker.getRegistration();
      if (!registration) {
        return false;
      }

      if ('caches' in window) {
        const cacheNames = await caches.keys();
        return cacheNames.length > 0;
      }

      return false;
    } catch (error) {
      return false;
    }
  }

  // update service worker
  async updateServiceWorker(): Promise<boolean> {
    try {
      if (!('serviceWorker' in navigator)) {
        return false;
      }

      const registration = await navigator.serviceWorker.getRegistration();
      if (!registration) {
        return false;
      }

      await registration.update();
      return true;
    } catch (error) {
      return false;
    }
  }
}

// hook for components
export function usePWACache() {
  const manager = PWACacheManager.getInstance();

  return {
    precacheResources: () => manager.precacheImportantResources(),
    cacheCurrentPage: () => manager.cacheCurrentPage(),
    clearExpiredCache: () => manager.clearExpiredCache(),
    getCacheSize: () => manager.getCacheSize(),
    getStorageInfo: () => manager.getStorageInfo(),
    formatBytes: (bytes: number) => manager.formatBytes(bytes),
    checkOfflineCapability: () => manager.checkOfflineCapability(),
    updateServiceWorker: () => manager.updateServiceWorker(),
  };
}

// automatically start caching on load
if (typeof window !== 'undefined') {
  // cache important resources 5 seconds after load
  setTimeout(() => {
    const manager = PWACacheManager.getInstance();
    manager.precacheImportantResources();
  }, 5000);

  // clear old cache once per hour
  setInterval(
    () => {
      const manager = PWACacheManager.getInstance();
      manager.clearExpiredCache();
    },
    60 * 60 * 1000
  );
}
