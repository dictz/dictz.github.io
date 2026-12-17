'use strict';
const CACHE_NAME = 'dictz.github.io_index.html_v_1';
const ASSETS_TO_CACHE = [
  '/index.html',
  '/bkrs-db_to_dsx.html',
  '/dictz.html',
  '/dsl_viewer.html',
  '/cedict_viewer.html',
  '/bkrs-db_viewer.html',
  '/dsl_converter.html',
  '/cedict_to_dsl.html',
  '/cedict_converter.html',
  '/bkrs-db_converter.html',
];

// Рассылка сообщения всем открытым вкладкам
function broadcast(message) {
  self.clients.matchAll({ includeUncontrolled: true, type: 'window' })
    .then((clients) => {
      clients.forEach((client) => client.postMessage(message));
    });
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      // Если нашлись кеши другой версии — это обновление, иначе первая установка
      const isUpdate = keys.some((key) => key !== CACHE_NAME);

      return Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ).then(() => {
        broadcast({
          type: isUpdate ? 'APP_UPDATED' : 'APP_INSTALLED',
          version: CACHE_NAME,
        });
      });
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  // Игнорируем не-HTTP запросы (например, расширения браузера)
  if (!event.request.url.startsWith('http')) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;

      return fetch(event.request).then((response) => {
        // Кэшируем только успешные ответы с нашего домена
        if (response && response.status === 200 && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      }).catch(() => caches.match('/index.html'));
    })
  );
});

