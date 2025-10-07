const CACHE_NAME = 'tienda-campus-v1';
const APP_SHELL_FILES = [
    '/',
    '/index.html',
    '/manifest.json'
];

self.addEventListener('install', (event) => {
    console.log('Service Worker: Instalando...');
    
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('Service Worker: Almacenando App Shell en caché');
                return cache.addAll(APP_SHELL_FILES);
            })
            .then(() => {
                console.log('Service Worker: App Shell almacenado correctamente');
                return self.skipWaiting(); 
            })
    );
});

self.addEventListener('activate', (event) => {
    console.log('Service Worker: Activando...');
    
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('Service Worker: Eliminando caché antiguo:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => {
            console.log('Service Worker: Activado y listo');
            return self.clients.claim(); 
        })
    );
});

self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request)
            .then((response) => {
                if (response) {
                    console.log('Service Worker: Sirviendo desde caché:', event.request.url);
                    return response;
                }
                
                console.log('Service Worker: Descargando de red:', event.request.url);
                return fetch(event.request)
                    .then((networkResponse) => {
                        return caches.open(CACHE_NAME)
                            .then((cache) => {
                                if (event.request.method === 'GET') {
                                    cache.put(event.request, networkResponse.clone());
                                }
                                return networkResponse;
                            });
                    })
                    .catch(() => {
                        console.log('No tienes conexió');
                    });
            })
    );
});
