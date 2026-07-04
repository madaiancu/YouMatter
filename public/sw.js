

const CACHE_NAME = 'youmatter-v1';
const APP_SHELL = ['/', '/manifest.json', '/images/pwa-icon.svg', '/images/pwa-icon-maskable.svg'];

self.addEventListener('install', (event) => {
  console.log('Service Worker installing...');
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).catch(() => Promise.resolve())
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  console.log('Service Worker activating...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        const responseClone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone));
        return response;
      })
      .catch(() =>
        caches.match(request).then((cachedResponse) => {
          if (cachedResponse) return cachedResponse;
          return caches.match('/');
        })
      )
  );
});

self.addEventListener('push', (event) => {
  console.log('Push notification received');
  
  const defaultData = {
    title: 'YouMatter',
    body: 'Cum te simți azi? Ai reușit să vorbești cu un adult?',
    icon: '/images/pwa-icon.svg',
    badge: '/images/pwa-icon.svg',
    tag: 'followup',
    data: {
      url: '/chat',
    },
  };

  let notificationData = defaultData;

  if (event.data) {
    try {
      const data = event.data.json();
      notificationData = { ...defaultData, ...data };
    } catch (e) {
      notificationData.body = event.data.text() || defaultData.body;
    }
  }

  event.waitUntil(
    self.registration.showNotification(notificationData.title, {
      body: notificationData.body,
      icon: notificationData.icon,
      badge: notificationData.badge,
      tag: notificationData.tag,
      requireInteraction: true,
      actions: [
        { action: 'open', title: 'Deschide' },
        { action: 'dismiss', title: 'Mai târziu' },
      ],
      data: notificationData.data,
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  console.log('Notification clicked:', event.action);
  event.notification.close();

  if (event.action === 'dismiss') {
    return;
  }

  const urlToOpen = event.notification.data?.url || '/chat';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {

      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          client.focus();
          client.navigate(urlToOpen);
          return;
        }
      }

      return clients.openWindow(urlToOpen);
    })
  );
});

self.addEventListener('sync', (event) => {
  if (event.tag === 'followup-reminder') {
    console.log('Background sync for follow-up reminder');

  }
});

self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'daily-followup') {
    console.log('Periodic sync for daily follow-up');

  }
});
