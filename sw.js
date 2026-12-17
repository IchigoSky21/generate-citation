const CACHE_NAME = 'sitasi-cache-v19';
const RUNTIME_CACHE = 'sitasi-runtime-v1';   // aset CDN (font, ikon, pdf.js): disimpan saat pertama dimuat
const CDN_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'unpkg.com'];
const BASE_URL = self.registration.scope;

const urlsToCache = [
    BASE_URL,
    new URL('./index.html', BASE_URL).href,
    new URL('./style.css', BASE_URL).href,
    new URL('./app.js', BASE_URL).href,
    new URL('./manifest.json', BASE_URL).href,
    new URL('./icon-192.svg', BASE_URL).href,
    new URL('./icon-512.svg', BASE_URL).href
];

self.addEventListener('install', event => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => cache.addAll(urlsToCache))
    );
});

self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET') return;
    const url = new URL(event.request.url);

    // Aset CDN: pakai salinan tersimpan bila ada, jika tidak ambil lalu simpan untuk pemakaian offline.
    // API data (CrossRef, Google Books) sengaja tidak disimpan agar hasil pencarian selalu terbaru.
    if (CDN_HOSTS.includes(url.hostname)) {
        event.respondWith(
            caches.open(RUNTIME_CACHE).then(cache =>
                cache.match(event.request).then(hit => hit || fetch(event.request).then(res => {
                    if (res && (res.ok || res.type === 'opaque')) cache.put(event.request, res.clone());
                    return res;
                }))
            ).catch(() => Response.error())
        );
        return;
    }

    event.respondWith(
        caches.match(event.request).then(response => {
            return response || fetch(event.request);
        }).catch(() => {
            // Offline: hanya halaman (navigasi) yang boleh diganti index.html.
            // Untuk skrip/gaya/font yang gagal dimuat, kembalikan error biasa agar
            // browser tidak menerima HTML sebagai pengganti file JS atau CSS.
            if (event.request.mode === 'navigate') {
                return caches.match(new URL('./index.html', BASE_URL).href);
            }
            return Response.error();
        })
    );
});

self.addEventListener('activate', event => {
    const cacheWhitelist = [CACHE_NAME, RUNTIME_CACHE];
    event.waitUntil(
        caches.keys().then(cacheNames => Promise.all(
            cacheNames.map(cacheName => {
                if (!cacheWhitelist.includes(cacheName)) {
                    return caches.delete(cacheName);
                }
            })
        )).then(() => self.clients.claim())
    );
});
