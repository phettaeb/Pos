/**
 * This is a service worker file for the Progressive Web App (PWA).
 * It handles caching of the application shell for offline use and
 * processes background synchronization events.
 * NOTE: This file is intended to be at the root of the `public` directory.
 */

const CACHE_NAME = 'pos-cache-v1';
// These URLs would be replaced with the actual paths to your app's assets during the build process.
const APP_SHELL_URLS = [
  '/',
  '/index.html',
  // Placeholder paths - a real build process would inject the correct hashed filenames.
  '/js/app.js',
  '/css/style.css',
  '/assets/icon.png',
  '/assets/logo.svg'
];

// Q.1 & Q.3: Caching the App Shell and assets during installation for offline access.
self.addEventListener('install', event => {
  console.log('Service Worker: Installing...');
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log('Service Worker: Caching app shell and static assets.');
      return cache.addAll(APP_SHELL_URLS);
    }).catch(err => console.error("Cache open failed: ", err))
  );
});

// Serving from cache (Cache-first strategy). This makes the app load faster and work offline.
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      // If the request is in the cache, return it. Otherwise, fetch from the network.
      return response || fetch(event.request);
    })
  );
});

// Q.2: Handling the background sync event to sync queued data when connectivity is restored.
self.addEventListener('sync', event => {
  if (event.tag === 'sync-new-orders') {
    console.log('Service Worker: Received background sync event for "sync-new-orders".');
    event.waitUntil(syncNewOrders());
  }
});

/**
 * Simulates the process of syncing orders from IndexedDB to the server.
 * In a real application, this function would contain the logic from offline.service.ts
 * or would communicate with the main thread to trigger the sync.
 * Direct access to IndexedDB is also possible from a service worker.
 */
async function syncNewOrders() {
  console.log('Service Worker: Starting order synchronization...');

  // This is a simulation of the process. In a real implementation, you would:
  // 1. Open IndexedDB.
  // 2. Read all orders from the 'outbox_orders' store.
  // 3. Loop through them and POST to a server API (e.g., '/api/orders').
  // 4. If all posts are successful, clear the outbox store.
  // 5. If any post fails, the browser will automatically retry the sync later.

  console.log('[SIMULATION] Fetching orders from IndexedDB...');
  console.log('[SIMULATION] Sending orders to server API...');
  console.log('[SIMULATION] Server responded OK. Clearing outbox...');
  console.log('Service Worker: Order synchronization finished (simulated).');

  // Optional: Notify client windows that sync is complete.
  self.clients.matchAll().then(clients => {
    clients.forEach(client => {
      client.postMessage({ type: 'SYNC_COMPLETE' });
    });
  });
}

// Clean up old caches on activation
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.filter(name => name !== CACHE_NAME)
                          .map(name => caches.delete(name))
            );
        })
    );
});
