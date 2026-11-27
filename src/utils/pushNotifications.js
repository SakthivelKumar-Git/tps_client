import { api } from '../services/api';

export const isPushSupported = () =>
  typeof window !== 'undefined' && 'serviceWorker' in navigator && 'Notification' in window;

export const registerNotificationWorker = async () => {
  if (!isPushSupported()) return null;
  try {
    const registration = await navigator.serviceWorker.register('/sw.js');
    return registration;
  } catch {
    return null;
  }
};

export const requestAndRegisterPush = async () => {
  if (!isPushSupported()) {
    return { ok: false, message: 'Push notifications are not supported on this browser/device.' };
  }
  const permission = await window.Notification.requestPermission();
  if (permission !== 'granted') {
    return { ok: false, message: 'Browser notification permission was denied.' };
  }

  const reg = await registerNotificationWorker();
  let endpoint = `browser-local://${window.location.origin}/${Date.now()}`;
  let keys = {};

  if (reg && reg.pushManager) {
    try {
      const existingSub = await reg.pushManager.getSubscription();
      if (existingSub) {
        const j = existingSub.toJSON();
        endpoint = j.endpoint;
        keys = j.keys || {};
      }
    } catch {
      // Fall back cleanly if browser does not have an applicationServerKey configured
    }
  }

  const deviceType = /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'mobile' : 'desktop';
  await api.subscribePushNotification({ endpoint, keys, deviceType });
  return { ok: true, permission, endpoint };
};

export const showOsNotification = async ({ title, body, link = '/admin/dashboard' }) => {
  if (!isPushSupported() || window.Notification.permission !== 'granted') return;
  try {
    const reg = await navigator.serviceWorker.getRegistration('/sw.js');
    if (reg) {
      await reg.showNotification(title, {
        body,
        icon: '/assets/images/tps-logo.png',
        data: { link }
      });
      return;
    }
    // Fallback standard browser Notification API
    new window.Notification(title, { body, icon: '/assets/images/tps-logo.png' });
  } catch {
    // Ignore OS notification failures gracefully
  }
};
