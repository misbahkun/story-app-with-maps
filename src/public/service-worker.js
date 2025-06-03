import CONFIG from '../scripts/config';
import { cleanupOutdatedCaches, precacheAndRoute, matchPrecache } from 'workbox-precaching';
import { registerRoute, setCatchHandler } from 'workbox-routing';
import { StaleWhileRevalidate, CacheFirst, NetworkFirst } from 'workbox-strategies';
import { CacheableResponsePlugin } from 'workbox-cacheable-response';
import { ExpirationPlugin } from 'workbox-expiration';

// Bersihkan cache lama
cleanupOutdatedCaches();

// Precache aset dari manifest Webpack
precacheAndRoute(self.__WB_MANIFEST || []);

// Offline fallback untuk navigasi
registerRoute(
  ({ request }) => request.mode === 'navigate',
  async ({ event }) => {
    try {
      const networkResponse = await fetch(event.request);
      return networkResponse;
    } catch (error) {
      console.warn('SW: Navigasi jaringan gagal, tampilkan halaman offline.', event.request.url, error);
      const offlinePage = await matchPrecache('/offline.html');
      return offlinePage || Response.error();
    }
  }
);

registerRoute(
  ({ url }) => url.origin === 'https://fonts.googleapis.com',
  new StaleWhileRevalidate({ cacheName: 'google-fonts-stylesheets' })
);

registerRoute(
  ({ url }) => url.origin === 'https://unpkg.com' || url.origin === 'https://cdnjs.cloudflare.com',
  new CacheFirst({
    cacheName: 'external-cdn-cache',
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({ maxAgeSeconds: 60 * 60 * 24 * 30 }),
    ],
  })
);

registerRoute(
  ({ url }) => url.origin === 'https://fonts.gstatic.com',
  new CacheFirst({
    cacheName: 'google-fonts-webfonts',
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({ maxAgeSeconds: 60 * 60 * 24 * 365, maxEntries: 30 }),
    ],
  })
);

registerRoute(
  ({ request, url }) => request.destination === 'image' ||
    url.hostname.includes('tile.openstreetmap.org') ||
    url.hostname.includes('api.maptiler.com'),
  new StaleWhileRevalidate({
    cacheName: 'image-cache',
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({ maxEntries: 100, maxAgeSeconds: 30 * 24 * 60 * 60 }),
    ],
  })
);

registerRoute(
  ({ url, request }) => url.pathname === new URL(CONFIG.BASE_URL + '/stories').pathname && request.method === 'GET',
  new StaleWhileRevalidate({
    cacheName: 'story-api-cache',
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({ maxEntries: 100, maxAgeSeconds: 24 * 60 * 60 }),
    ],
  })
);

registerRoute(
  ({ url, request }) => url.pathname === new URL(CONFIG.BASE_URL + '/stories').pathname && request.method === 'POST',
  async ({ event }) => {
    try {
      const networkResponse = await fetch(event.request);
      return networkResponse;
    } catch (error) {
      console.warn('SW: POST /stories gagal, menampilkan offline.html.', event.request.url, error);
      const offlinePage = await matchPrecache('/offline.html');
      return offlinePage || Response.error();
    }
  }
);

// Push Notification
self.addEventListener('push', (event) => {
  let notificationPayload = {
    title: 'StoryShare',
    options: {
      body: 'Ada cerita baru untukmu!',
      icon: '/favicon.png',
      badge: '/favicon.png',
      data: { url: '/index.html#/' },
    },
  };

  async function chainPromise() {
    console.log('Service worker pushing...', 'Event data:', event.data);

    try {
      if (event.data) {
        const rawData = await event.data.text();
        console.log('Raw push data:', rawData);
        let parsedData;
        try {
          parsedData = JSON.parse(rawData);
          console.log('Parsed push data:', parsedData);
          notificationPayload.title = parsedData.title || notificationPayload.title;
          notificationPayload.options.body = parsedData.options?.body || notificationPayload.options.body;
          notificationPayload.options.icon = parsedData.options?.icon || notificationPayload.options.icon;
          notificationPayload.options.badge = parsedData.options?.badge || notificationPayload.options.badge;
          notificationPayload.options.data = parsedData.options?.data || notificationPayload.options.data;
        } catch (parseError) {
          console.error('SW: Invalid JSON data:', parseError.message, 'Raw data:', rawData);
          notificationPayload.options.body = rawData || 'Pesan push tidak valid';
        }
      } else {
        console.warn('No data received with push event');
      }
    } catch (e) {
      console.error('SW: Error processing push data:', e.message);
    }

    await self.registration.showNotification(notificationPayload.title, notificationPayload.options)
      .then(() => console.log('SW: Notification shown successfully.'))
      .catch((err) => console.error('SW: Error showing notification:', err));
  }

  event.waitUntil(chainPromise());
});

// Notification Click
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const urlToOpen = event.notification.data?.url || '/index.html';
  event.waitUntil(
    clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        const targetBaseUrl = new URL(urlToOpen, self.location.origin).pathname;
        for (const client of clientList) {
          const clientBaseUrl = new URL(client.url, self.location.origin).pathname;
          if (clientBaseUrl === targetBaseUrl && 'focus' in client) {
            return client.focus().then((focusedClient) => {
              if (focusedClient.navigate) return focusedClient.navigate(urlToOpen);
              return focusedClient;
            });
          }
        }
        if (clients.openWindow) return clients.openWindow(urlToOpen);
      })
      .catch((err) => console.error('SW: Error handling notification click:', err))
  );
});

// Install dan Activate
self.addEventListener('install', () => self.skipWaiting());

// Catch Handler untuk error navigasi
setCatchHandler(async ({ event }) => {
  if (event.request.mode === 'navigate') {
    console.warn(`SW: Navigasi gagal untuk ${event.request.url}, menampilkan halaman offline.`);
    const offlinePage = await matchPrecache('/offline.html');
    return offlinePage || Response.error();
  }
  return Response.error();
});