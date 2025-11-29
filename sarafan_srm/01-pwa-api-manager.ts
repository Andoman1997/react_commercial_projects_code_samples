/* eslint-disable */
'use client';

// manager for PWA API calls - needed to prevent duplicate requests
// using singleton pattern so there's only one instance everywhere

interface PWAStatusCall {
  id: string;
  timestamp: number;
  type: 'install' | 'uninstall';
  status: 'pending' | 'success' | 'error';
  requestBody?: {
    installed: boolean;
    uninstalled: boolean;
  };
}

class PWAApiManager {
  private static instance: PWAApiManager;
  private activeCalls: Map<string, PWAStatusCall> = new Map();
  private lastInstallCall: number = 0;
  private lastUninstallCall: number = 0;
  private readonly DEBOUNCE_TIME = 3000; // pause between calls to avoid spamming the API

  private constructor() {}

  public static getInstance(): PWAApiManager {
    if (!PWAApiManager.instance) {
      PWAApiManager.instance = new PWAApiManager();
    }
    return PWAApiManager.instance;
  }

  // check if install call can be made now
  public canMakeInstallCall(transactionId: string): boolean {
    const now = Date.now();
    const lastCall = localStorage.getItem(`pwaInstallApiCall_${transactionId}`);
    const lastSuccessfulCall = localStorage.getItem(`pwaInstallSuccess_${transactionId}`);

    // if recently installed successfully - don't make duplicate call
    if (lastSuccessfulCall && now - parseInt(lastSuccessfulCall) < this.DEBOUNCE_TIME) {
      return false;
    }

    // global lock - to prevent too frequent calls
    if (now - this.lastInstallCall < this.DEBOUNCE_TIME) {
      return false;
    }

    // also check for specific transactionId
    if (lastCall && now - parseInt(lastCall) < this.DEBOUNCE_TIME) {
      return false;
    }

    // if there's already an active pending call - don't duplicate
    const activeCall = this.activeCalls.get(transactionId);
    if (
      activeCall &&
      activeCall.type === 'install' &&
      activeCall.status === 'pending'
    ) {
      return false;
    }

    return true;
  }

  // same for uninstall, but with additional check
  // don't do uninstall right after install - wait 5 seconds
  public canMakeUninstallCall(transactionId: string): boolean {
    const now = Date.now();
    const lastCall = localStorage.getItem(`pwaUninstallApiCall_${transactionId}`);
    const lastInstallCall = localStorage.getItem(`pwaInstallApiCall_${transactionId}`);

    // if install just happened - wait 5 seconds before uninstall
    if (lastInstallCall && now - parseInt(lastInstallCall) < 5000) {
      return false;
    }

    // other checks are the same
    if (now - this.lastUninstallCall < this.DEBOUNCE_TIME) {
      return false;
    }

    if (lastCall && now - parseInt(lastCall) < this.DEBOUNCE_TIME) {
      return false;
    }

    const activeCall = this.activeCalls.get(transactionId);
    if (
      activeCall &&
      activeCall.type === 'uninstall' &&
      activeCall.status === 'pending'
    ) {
      return false;
    }

    return true;
  }

  // register new call before sending
  public registerCall(transactionId: string, type: 'install' | 'uninstall', requestBody?: { installed: boolean; uninstalled: boolean }): void {
    const now = Date.now();

    // remove old one if exists
    this.activeCalls.delete(transactionId);

    // add new one to active calls
    this.activeCalls.set(transactionId, {
      id: transactionId,
      timestamp: now,
      type,
      status: 'pending',
      requestBody,
    });

    // save to localStorage and update global timestamps
    if (type === 'install') {
      this.lastInstallCall = now;
      localStorage.setItem(`pwaInstallApiCall_${transactionId}`, now.toString());
    } else {
      this.lastUninstallCall = now;
      localStorage.setItem(`pwaUninstallApiCall_${transactionId}`, now.toString());
    }
  }

  // mark call as successful
  public markCallSuccess(transactionId: string, type: 'install' | 'uninstall'): void {
    const call = this.activeCalls.get(transactionId);
    if (call && call.type === type) {
      call.status = 'success';
      
      // save successful call time to avoid repeating
      if (type === 'install') {
        localStorage.setItem(`pwaInstallSuccess_${transactionId}`, Date.now().toString());
      } else {
        localStorage.setItem(`pwaUninstallSuccess_${transactionId}`, Date.now().toString());
      }
    }

    // remove from active after 5 seconds
    setTimeout(() => {
      this.activeCalls.delete(transactionId);
    }, 5000);
  }

  // if error - remove timestamp so it can be retried
  public markCallError(transactionId: string, type: 'install' | 'uninstall'): void {
    const call = this.activeCalls.get(transactionId);
    if (call && call.type === type) {
      call.status = 'error';
    }

    // on error remove from localStorage so it can be retried
    if (type === 'install') {
      localStorage.removeItem(`pwaInstallApiCall_${transactionId}`);
    } else {
      localStorage.removeItem(`pwaUninstallApiCall_${transactionId}`);
    }

    setTimeout(() => {
      this.activeCalls.delete(transactionId);
    }, 5000);
  }

  // for debugging - view active calls
  public getActiveCalls(): PWAStatusCall[] {
    return Array.from(this.activeCalls.values());
  }

  // clear everything (also for debugging)
  public clearAllCalls(): void {
    this.activeCalls.clear();
    this.lastInstallCall = 0;
    this.lastUninstallCall = 0;
  }
}

// export singleton
export const pwaApiManager = PWAApiManager.getInstance();

// hook for convenient use in components
export function usePWAApiCall() {
  const makeInstallCall = (transactionId: string, updatePWAStatusMutation: any) => {
    if (!pwaApiManager.canMakeInstallCall(transactionId)) {
      return;
    }

    const requestBody = {
      installed: true,
      uninstalled: false,
    };

    pwaApiManager.registerCall(transactionId, 'install', requestBody);

    updatePWAStatusMutation.mutate(
      {
        id: transactionId,
        requestBody,
      },
      {
        onSuccess: () => {
          pwaApiManager.markCallSuccess(transactionId, 'install');
        },
        onError: (error: any) => {
          pwaApiManager.markCallError(transactionId, 'install');
        },
      }
    );
  };

  const makeUninstallCall = (transactionId: string, updatePWAStatusMutation: any) => {
    if (!pwaApiManager.canMakeUninstallCall(transactionId)) {
      return;
    }

    const requestBody = {
      installed: false,
      uninstalled: true,
    };

    pwaApiManager.registerCall(transactionId, 'uninstall', requestBody);

    updatePWAStatusMutation.mutate(
      {
        id: transactionId,
        requestBody,
      },
      {
        onSuccess: () => {
          pwaApiManager.markCallSuccess(transactionId, 'uninstall');
        },
        onError: (error: any) => {
          pwaApiManager.markCallError(transactionId, 'uninstall');
        },
      }
    );
  };

  return {
    makeInstallCall,
    makeUninstallCall,
    canMakeInstallCall: (transactionId: string) =>
      pwaApiManager.canMakeInstallCall(transactionId),
    canMakeUninstallCall: (transactionId: string) =>
      pwaApiManager.canMakeUninstallCall(transactionId),
  };
}

