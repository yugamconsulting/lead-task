import { useState, useEffect } from 'react';

export function useOffline() {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [pendingActions, setPendingActions] = useState<any[]>([]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      // Sync pending actions when back online
      if (pendingActions.length > 0) {
        syncPendingActions();
      }
    };

    const handleOffline = () => {
      setIsOffline(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [pendingActions]);

  // Register service worker
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          console.log('Service Worker registered:', registration);
        })
        .catch((error) => {
          console.error('Service Worker registration failed:', error);
        });
    }
  }, []);

  // Add action to pending queue (for offline use)
  const addPendingAction = (action: any) => {
    if (isOffline) {
      setPendingActions(prev => [...prev, action]);
    }
  };

  // Sync pending actions with server
  const syncPendingActions = async () => {
    // TODO: Implement actual sync logic with backend
    console.log('Syncing pending actions:', pendingActions);
    setPendingActions([]);
  };

  return {
    isOffline,
    pendingActionsCount: pendingActions.length,
    addPendingAction,
  };
}

// Request notification permission
export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) {
    console.warn('This browser does not support notifications');
    return false;
  }

  const permission = await Notification.requestPermission();
  return permission === 'granted';
}

// Send local notification
export function sendNotification(title: string, options?: NotificationOptions) {
  if (Notification.permission === 'granted') {
    new Notification(title, {
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      ...(options as any),
    });
  }
}

// Schedule notification
export function scheduleNotification(title: string, options?: NotificationOptions, delay: number = 0) {
  if (delay === 0) {
    sendNotification(title, options);
  } else {
    setTimeout(() => {
      sendNotification(title, options);
    }, delay);
  }
}
