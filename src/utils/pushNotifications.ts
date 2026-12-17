const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || '/api';

const getAuthToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return sessionStorage.getItem('token') || localStorage.getItem('token');
};

const urlBase64ToUint8Array = (base64String: string): Uint8Array => {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
};

export const isSecureContextForPush = (): boolean => {
  if (typeof window === 'undefined') return false;
  return Boolean(window.isSecureContext);
};

export const isPushNotificationSupported = (): boolean => {
  if (typeof window === 'undefined') return false;
  return (
    window.isSecureContext &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
};

export const isStandalonePwa = (): boolean => {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean((window.navigator as any).standalone)
  );
};

export const getNotificationPermissionState = (): NotificationPermission | 'unsupported' => {
  if (typeof window === 'undefined' || !('Notification' in window) || !window.isSecureContext) {
    return 'unsupported';
  }
  return Notification.permission;
};

/**
 * Updates the installed PWA App Icon unread badge number (Badging API)
 * and synchronizes document title + service worker badge state.
 */
export const updateAppBadge = async (count: number): Promise<void> => {
  if (typeof window === 'undefined') return;
  const safeCount = Math.max(0, Math.floor(Number(count) || 0));

  try {
    document.title = safeCount > 0 ? `(${safeCount}) Unnati Arts ERP` : 'Unnati Arts ERP';
  } catch {
    // Ignore title errors
  }

  try {
    const nav = navigator as any;
    if (typeof nav.setAppBadge === 'function') {
      if (safeCount > 0) {
        await nav.setAppBadge(safeCount);
      } else if (typeof nav.clearAppBadge === 'function') {
        await nav.clearAppBadge();
      } else {
        await nav.setAppBadge(0);
      }
    }
  } catch {
    // Ignore Badging API platform errors
  }

  try {
    if ('serviceWorker' in navigator && window.isSecureContext) {
      const reg = await navigator.serviceWorker.getRegistration('/sw.js');
      if (reg?.active) {
        reg.active.postMessage({ type: 'SET_APP_BADGE', count: safeCount });
      }
    }
  } catch {
    // Ignore SW message errors
  }
};

export const registerPushServiceWorker = async (): Promise<ServiceWorkerRegistration | null> => {
  if (!isPushNotificationSupported()) return null;
  try {
    const existing = await navigator.serviceWorker.getRegistration('/sw.js');
    if (existing) {
      await existing.update().catch(() => {});
      await navigator.serviceWorker.ready;
      return existing;
    }
    const reg = await navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' });
    await reg.update().catch(() => {});
    return await navigator.serviceWorker.ready;
  } catch {
    return null;
  }
};

const postSubscriptionToServer = async (subscription: PushSubscription): Promise<{ totalUnread?: number }> => {
  const token = getAuthToken();
  if (!token) return {};

  const res = await fetch(`${API_BASE_URL}/push/subscribe`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ subscription: subscription.toJSON() })
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message || 'Failed to save push subscription');
  }
  return res.json();
};

const fetchVapidPublicKey = async (): Promise<string> => {
  const res = await fetch(`${API_BASE_URL}/push/vapid-public-key`);
  if (!res.ok) {
    throw new Error('Could not load notification key from server');
  }
  const data = await res.json();
  if (!data?.publicKey) {
    throw new Error('Server VAPID key missing');
  }
  return String(data.publicKey);
};

/**
 * Silently ensures an existing granted browser permission is subscribed and synced
 * to the currently logged-in user on the backend.
 */
export const syncExistingPushSubscription = async (): Promise<boolean> => {
  if (!isPushNotificationSupported() || Notification.permission !== 'granted' || !getAuthToken()) {
    return false;
  }

  try {
    const reg = await registerPushServiceWorker();
    if (!reg) return false;

    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      const publicKey = await fetchVapidPublicKey();
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey) as unknown as BufferSource
      });
    }

    const res = await postSubscriptionToServer(sub);
    if (typeof res?.totalUnread === 'number') {
      await updateAppBadge(res.totalUnread);
    }
    return true;
  } catch (err) {
    console.warn('Silent push sync skipped:', err);
    return false;
  }
};

/**
 * Must be called from a direct user tap/click on mobile browsers (especially iOS PWA & Android).
 */
export const enablePushNotifications = async (): Promise<{
  status: 'enabled' | 'denied' | 'unsupported' | 'error';
  message?: string;
}> => {
  if (!window.isSecureContext) {
    return {
      status: 'unsupported',
      message: 'Mobile Push works on HTTPS (live site) or localhost. Plain HTTP IP URLs block browser push.'
    };
  }
  if (!isPushNotificationSupported()) {
    return {
      status: 'unsupported',
      message: 'On iPhone/iPad, please Add to Home Screen first, then tap Enable inside the installed app.'
    };
  }

  try {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      return {
        status: 'denied',
        message: 'Notification permission was blocked. Please enable it in App / Site Settings.'
      };
    }

    const reg = await registerPushServiceWorker();
    if (!reg) {
      return { status: 'error', message: 'Service Worker could not initialize.' };
    }

    const publicKey = await fetchVapidPublicKey();
    const expectedKey = urlBase64ToUint8Array(publicKey);

    let sub = await reg.pushManager.getSubscription();
    if (sub && sub.options?.applicationServerKey) {
      const existingKey = new Uint8Array(sub.options.applicationServerKey);
      const keysMatch =
        existingKey.length === expectedKey.length &&
        existingKey.every((val, idx) => val === expectedKey[idx]);
      if (!keysMatch) {
        await sub.unsubscribe().catch(() => {});
        sub = null;
      }
    }

    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: expectedKey as unknown as BufferSource
      });
    }

    const data = await postSubscriptionToServer(sub);
    if (typeof data?.totalUnread === 'number') {
      await updateAppBadge(data.totalUnread);
    }

    return { status: 'enabled', message: 'Mobile Unnati Chat alerts enabled!' };
  } catch (err: any) {
    return {
      status: 'error',
      message: err?.message || 'Failed to enable push notifications'
    };
  }
};

export const sendTestPushNotification = async (): Promise<{
  success: boolean;
  sent?: number;
  unreadCount?: number;
  message?: string;
}> => {
  const token = getAuthToken();
  if (!token) {
    return { success: false, message: 'Please log in first.' };
  }

  const res = await fetch(`${API_BASE_URL}/push/test`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { success: false, message: data?.message || 'Failed to trigger test notification.' };
  }
  return {
    success: Boolean(data?.sent > 0),
    sent: data?.sent || 0,
    unreadCount: data?.unreadCount ?? 0,
    message:
      data?.sent > 0
        ? 'Test notification sent! Check your phone/desktop notification tray & app icon badge.'
        : 'No active push subscription found for this device yet. Tap Enable Mobile Alerts first.'
  };
};

export const disablePushNotificationsOnLogout = async (): Promise<void> => {
  await updateAppBadge(0);
  const token = getAuthToken();
  if (!token || typeof window === 'undefined' || !window.isSecureContext || !('serviceWorker' in navigator)) {
    return;
  }

  try {
    const reg = await navigator.serviceWorker.getRegistration('/sw.js');
    const sub = await reg?.pushManager?.getSubscription();
    await fetch(`${API_BASE_URL}/push/unsubscribe`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ endpoint: sub?.endpoint || '' }),
      keepalive: true
    });
  } catch {
    // Non-blocking on logout
  }
};
