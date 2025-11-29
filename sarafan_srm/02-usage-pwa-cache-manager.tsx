// example usage of usePWACache for displaying cache information
// can show user how much space is used

import { usePWACache } from './02-pwa-cache-manager';
import { useEffect, useState } from 'react';

export function CacheInfo() {
  const { getStorageInfo, formatBytes, checkOfflineCapability } = usePWACache();
  const [storageInfo, setStorageInfo] = useState({
    used: 0,
    available: 0,
    quota: 0,
  });
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    // check storage information
    const checkStorage = async () => {
      const info = await getStorageInfo();
      setStorageInfo(info);
      
      const offline = await checkOfflineCapability();
      setIsOffline(offline);
    };

    checkStorage();
    // update once per minute
    const interval = setInterval(checkStorage, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      <p>Used: {formatBytes(storageInfo.used)}</p>
      <p>Available: {formatBytes(storageInfo.available)}</p>
      <p>Offline mode: {isOffline ? 'Available' : 'Unavailable'}</p>
    </div>
  );
}
