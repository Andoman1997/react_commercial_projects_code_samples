// example usage of usePWAApiCall in PWA prompt component
// automatically detects PWA install/uninstall and sends to backend

import { useEffect } from 'react';
import { usePWAApiCall } from './01-pwa-api-manager';

// example hook for updating PWA status
function useUpdatePWAStatus() {
  return {
    mutate: (data: any, options?: any) => {
      // real API call would be here
      if (options?.onSuccess) {
        options.onSuccess();
      }
    },
    isLoading: false,
  };
}

export function PWAAutoPrompt({ transactionId }: { transactionId?: string }) {
  const updatePWAStatusMutation = useUpdatePWAStatus();
  const { makeInstallCall, makeUninstallCall } = usePWAApiCall();

  // when PWA installed - send to backend
  const markPWAAsInstalled = () => {
    localStorage.setItem('pwaInstalled', 'true');
    localStorage.setItem('pwaInstallTimestamp', Date.now().toString());

    // manager will check if call can be made and won't duplicate
    if (transactionId) {
      makeInstallCall(transactionId, updatePWAStatusMutation);
    }
  };

  // when PWA uninstalled - also send
  const markPWAAsUninstalled = () => {
    const installTimestamp = localStorage.getItem('pwaInstallTimestamp');
    // if just installed - don't do uninstall immediately
    if (installTimestamp && Date.now() - parseInt(installTimestamp) < 5000) {
      return;
    }

    localStorage.removeItem('pwaInstalled');
    localStorage.removeItem('pwaInstallTimestamp');

    if (transactionId) {
      makeUninstallCall(transactionId, updatePWAStatusMutation);
    }
  };

  // track install/uninstall events
  useEffect(() => {
    if (!transactionId) return;

    const handleAppInstalled = () => {
      markPWAAsInstalled();
    };

    const handleDisplayModeChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        markPWAAsInstalled();
      } else {
        // switched to browser mode - possibly uninstalled
        setTimeout(() => {
          const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
          if (!isStandalone) {
            markPWAAsUninstalled();
          }
        }, 2000);
      }
    };

    window.addEventListener('appinstalled', handleAppInstalled);
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    mediaQuery.addEventListener('change', handleDisplayModeChange);

    return () => {
      window.removeEventListener('appinstalled', handleAppInstalled);
      mediaQuery.removeEventListener('change', handleDisplayModeChange);
    };
  }, [transactionId]);

  return null; // component only for logic
}
