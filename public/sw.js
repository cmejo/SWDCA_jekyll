/**
 * Service Worker for Spanish Water Dog Club Website
 * Implements caching strategies for improved performance
 */

const CACHE_NAME = 'swdclub-v1.0.0';
const STATIC_CACHE = 'swdclub-static-v1.0.0';
const DYNAMIC_CACHE = 'swdclub-dynamic-v1.0.0';
const IMAGE_CACHE = 'swdclub-images-v1.0.0';

// Assets to cache immediately
const STATIC_ASSETS = [
    '/',
    '/css/style.default.css',
    '/css/custom.css',
    '/js/front.js',
    '/js/performance.js',
    '/js/accessibility.js',
    '/js/mobile-nav.js',
    '/img/logo.png',
    '/img/logo-small.png',
    '/manifest.json'
];

// Assets to cache on first request
const CACHE_ON_REQUEST = [
    '/breed/',
    '/health/',
    '/training/',
    '/membership/',
    '/events/',
    '/breeders/',
    '/resources/',
    '/contact/'
];

// Install event - cache static assets
self.addEventListener('install', event => {
    console.log('Service Worker: Installing...');
    
    event.waitUntil(
        Promise.all([
            // Cache static assets
            caches.open(STATIC_CACHE).then(cache => {
                console.log('Service Worker: Caching static assets');
                return cache.addAll(STATIC_ASSETS);
            }),
            
            // Cache main pages
            caches.open(DYNAMIC_CACHE).then(cache => {
                console.log('Service Worker: Caching main pages');
                return cache.addAll(CACHE_ON_REQUEST);
            })
        ]).then(() => {
            console.log('Service Worker: Installation complete');
            return self.skipWaiting();
        }).catch(error => {
            console.error('Service Worker: Installation failed', error);
        })
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
    console.log('Service Worker: Activating...');
    
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    // Delete old caches
                    if (cacheName !== STATIC_CACHE && 
                        cacheName !== DYNAMIC_CACHE && 
                        cacheName !== IMAGE_CACHE) {
                        console.log('Service Worker: Deleting old cache', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => {
            console.log('Service Worker: Activation complete');
            return self.clients.claim();
        })
    );
});

// Fetch event - implement caching strategies
self.addEventListener('fetch', event => {
    const { request } = event;
    const url = new URL(request.url);
    
    // Skip non-GET requests
    if (request.method !== 'GET') {
        return;
    }
    
    // Skip external requests
    if (url.origin !== location.origin) {
        return;
    }
    
    // Handle different types of requests
    if (isStaticAsset(request.url)) {
        event.respondWith(cacheFirst(request, STATIC_CACHE));
    } else if (isImage(request.url)) {
        event.respondWith(cacheFirst(request, IMAGE_CACHE));
    } else if (isPage(request.url)) {
        event.respondWith(staleWhileRevalidate(request, DYNAMIC_CACHE));
    } else {
        event.respondWith(networkFirst(request, DYNAMIC_CACHE));
    }
});

// Cache strategies

// Cache First - for static assets
async function cacheFirst(request, cacheName) {
    try {
        const cache = await caches.open(cacheName);
        const cachedResponse = await cache.match(request);
        
        if (cachedResponse) {
            return cachedResponse;
        }
        
        const networkResponse = await fetch(request);
        
        if (networkResponse.ok) {
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
    } catch (error) {
        console.error('Cache First strategy failed:', error);
        return new Response('Offline content not available', {
            status: 503,
            statusText: 'Service Unavailable'
        });
    }
}

// Network First - for dynamic content
async function networkFirst(request, cacheName) {
    try {
        const networkResponse = await fetch(request);
        
        if (networkResponse.ok) {
            const cache = await caches.open(cacheName);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
    } catch (error) {
        console.log('Network failed, trying cache:', error);
        
        const cache = await caches.open(cacheName);
        const cachedResponse = await cache.match(request);
        
        if (cachedResponse) {
            return cachedResponse;
        }
        
        return new Response('Content not available offline', {
            status: 503,
            statusText: 'Service Unavailable'
        });
    }
}

// Stale While Revalidate - for pages
async function staleWhileRevalidate(request, cacheName) {
    const cache = await caches.open(cacheName);
    const cachedResponse = await cache.match(request);
    
    // Fetch from network in background
    const networkResponsePromise = fetch(request).then(networkResponse => {
        if (networkResponse.ok) {
            cache.put(request, networkResponse.clone());
        }
        return networkResponse;
    }).catch(error => {
        console.log('Background fetch failed:', error);
    });
    
    // Return cached version immediately if available
    if (cachedResponse) {
        return cachedResponse;
    }
    
    // Otherwise wait for network
    try {
        return await networkResponsePromise;
    } catch (error) {
        return new Response('Content not available', {
            status: 503,
            statusText: 'Service Unavailable'
        });
    }
}

// Helper functions

function isStaticAsset(url) {
    return url.includes('/css/') || 
           url.includes('/js/') || 
           url.includes('/fonts/') ||
           url.endsWith('.css') ||
           url.endsWith('.js') ||
           url.endsWith('.woff') ||
           url.endsWith('.woff2') ||
           url.endsWith('.ttf') ||
           url.endsWith('.eot');
}

function isImage(url) {
    return url.includes('/img/') ||
           url.endsWith('.jpg') ||
           url.endsWith('.jpeg') ||
           url.endsWith('.png') ||
           url.endsWith('.gif') ||
           url.endsWith('.webp') ||
           url.endsWith('.svg');
}

function isPage(url) {
    return !isStaticAsset(url) && 
           !isImage(url) && 
           (url.endsWith('/') || url.includes('.html') || !url.includes('.'));
}

// Background sync for form submissions
self.addEventListener('sync', event => {
    if (event.tag === 'contact-form') {
        event.waitUntil(syncContactForm());
    }
});

async function syncContactForm() {
    // Handle offline form submissions
    try {
        const cache = await caches.open(DYNAMIC_CACHE);
        const requests = await cache.keys();
        
        for (const request of requests) {
            if (request.url.includes('/contact') && request.method === 'POST') {
                try {
                    await fetch(request);
                    await cache.delete(request);
                } catch (error) {
                    console.log('Failed to sync form submission:', error);
                }
            }
        }
    } catch (error) {
        console.error('Background sync failed:', error);
    }
}

// Push notifications (placeholder for future implementation)
self.addEventListener('push', event => {
    if (event.data) {
        const data = event.data.json();
        const options = {
            body: data.body,
            icon: '/img/logo-small.png',
            badge: '/img/logo-small.png',
            data: data.url
        };
        
        event.waitUntil(
            self.registration.showNotification(data.title, options)
        );
    }
});

// Handle notification clicks
self.addEventListener('notificationclick', event => {
    event.notification.close();
    
    if (event.notification.data) {
        event.waitUntil(
            clients.openWindow(event.notification.data)
        );
    }
});

// Periodic background sync (if supported)
self.addEventListener('periodicsync', event => {
    if (event.tag === 'content-sync') {
        event.waitUntil(syncContent());
    }
});

async function syncContent() {
    // Sync latest content in background
    try {
        const cache = await caches.open(DYNAMIC_CACHE);
        const mainPages = [
            '/',
            '/breed/',
            '/health/',
            '/events/',
            '/membership/'
        ];
        
        for (const page of mainPages) {
            try {
                const response = await fetch(page);
                if (response.ok) {
                    await cache.put(page, response);
                }
            } catch (error) {
                console.log(`Failed to sync ${page}:`, error);
            }
        }
    } catch (error) {
        console.error('Content sync failed:', error);
    }
}

// Cache management - clean up old entries
setInterval(async () => {
    try {
        const cache = await caches.open(IMAGE_CACHE);
        const requests = await cache.keys();
        
        // Keep only the 100 most recent images
        if (requests.length > 100) {
            const oldRequests = requests.slice(0, requests.length - 100);
            await Promise.all(oldRequests.map(request => cache.delete(request)));
        }
    } catch (error) {
        console.error('Cache cleanup failed:', error);
    }
}, 24 * 60 * 60 * 1000); // Run daily