// Создано «Алиса AI»HTML/html_dabkrs_dabruks_examples_261212/dabkrs_dabruks_examplesHTML/html_dabkrs_dabruks_examples_261212/dabkrs_dabruks_examplesHTML/html_dabkrs_dabruks_examples_261212/dabkrs_dabruks_examplesHTML/html_dabkrs_dabruks_examples_261212/dabkrs_dabruks_examplesHTML/html_dabkrs_dabruks_examples_261212/dabkrs_dabruks_examplesHTML/html_dabkrs_dabruks_examples_261212/dabkrs_dabruks_examplesHTML/html_dabkrs_dabruks_examples_261212/dabkrs_dabruks_examplesHTML/html_dabkrs_dabruks_examples_261212/dabkrs_dabruks_examplesHTML/html_dabkrs_dabruks_examples_261212/dabkrs_dabruks_examplesHTML/html_dabkrs_dabruks_examples_261212/dabkrs_dabruks_examples
'use strict';
const CACHE_NAME = 'HTML_v8:2676112_dabkrs_dabruks_examples';
const ASSETS_TO_CACHE = [
  '/t.html',
  '/pwa.json',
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

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;

      return fetch(event.request).then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return response;
      }).catch(() => caches.match('/t.html'));
    })
  );
});

