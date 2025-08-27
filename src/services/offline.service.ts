import { Order } from '../models/order.model';

const DB_NAME = 'pos-db';
const DB_VERSION = 1;
const OUTBOX_STORE_NAME = 'outbox_orders';
const MENU_CACHE_STORE_NAME = 'menu_cache';

/**
 * NOTE: This file uses browser-specific APIs like `indexedDB` and `navigator`.
 * It is intended to be run in a browser environment and demonstrates the
 * structure for implementing offline capabilities as per requirement Q.
 */

// A function to open the DB connection and create stores if needed
const openDb = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(`Error opening DB: ${request.error}`);
    request.onsuccess = () => resolve(request.result);

    // This event is fired when the version changes or the DB is created for the first time.
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(OUTBOX_STORE_NAME)) {
        db.createObjectStore(OUTBOX_STORE_NAME, { keyPath: 'id' });
        console.log(`Object store created: ${OUTBOX_STORE_NAME}`);
      }
      if (!db.objectStoreNames.contains(MENU_CACHE_STORE_NAME)) {
        db.createObjectStore(MENU_CACHE_STORE_NAME, { keyPath: 'id' });
        console.log(`Object store created: ${MENU_CACHE_STORE_NAME}`);
      }
    };
  });
};

/**
 * Adds an order to the offline outbox for later synchronization.
 * This would be called when the app is offline and a user tries to send an order.
 * @param order The order object to be queued.
 */
export const addToOutbox = async (order: Order) => {
  // Q.2: Queue orders in the machine
  const db = await openDb();
  const tx = db.transaction(OUTBOX_STORE_NAME, 'readwrite');
  const store = tx.objectStore(OUTBOX_STORE_NAME);
  await store.add(order);
  console.log(`Order ${order.orderNumber} added to offline outbox.`);

  // Q.1: Register a background sync task with the service worker
  if ('serviceWorker' in navigator && 'SyncManager' in window) {
    navigator.serviceWorker.ready.then(swRegistration => {
      swRegistration.sync.register('sync-new-orders');
      console.log('Background sync for "sync-new-orders" registered.');
    }).catch(console.error);
  } else {
    console.warn('Background Sync not supported.');
  }
};

/**
 * Retrieves all orders currently in the outbox.
 * This would be called by the service worker during a sync event.
 * @returns A promise that resolves to an array of Order objects.
 */
export const getOutboxOrders = async (): Promise<Order[]> => {
  const db = await openDb();
  const tx = db.transaction(OUTBOX_STORE_NAME, 'readonly');
  const store = tx.objectStore(OUTBOX_STORE_NAME);
  return new Promise((resolve, reject) => {
    const request = store.getAll();
    request.onerror = () => reject(`Error fetching from outbox: ${request.error}`);
    request.onsuccess = () => resolve(request.result);
  });
};

/**
 * Clears all orders from the outbox.
 * This should be called after a successful synchronization.
 */
export const clearOutbox = async () => {
    const db = await openDb();
    const tx = db.transaction(OUTBOX_STORE_NAME, 'readwrite');
    const store = tx.objectStore(OUTBOX_STORE_NAME);
    await store.clear();
    console.log('Offline outbox cleared successfully.');
};

// Q.3: Offline capabilities for menu
// In a real app, you would also cache products/menu in IndexedDB
// so the POS can be used fully offline.
// e.g., cacheProducts(products: Product[])
// e.g., getProductsFromCache(): Promise<Product[]>
