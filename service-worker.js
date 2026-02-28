const CACHE_NAME = 'aplus-science-ai-v1';
const STATIC_ASSETS = [
    './',
    './index.html',
    './style.css',
    './manifest.json',
    './js/main.js',
    './js/firebase.js',
    './js/db.js',
    './js/openrouter.js',
    './js/ui.js'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(STATIC_ASSETS);
        })
    );
});

self.addEventListener('fetch', (event) => {
    // Only cache GET requests for static files, let API/Firebase calls pass through
    if (event.request.method !== 'GET' || event.request.url.includes('firestore') || event.request.url.includes('openrouter')) {
        return;
    }
    
    event.respondWith(
        caches.match(event.request).then((cachedResponse) => {
            return cachedResponse || fetch(event.request);
        })
    );
});