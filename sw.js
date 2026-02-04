// sw.js - ULTIMATE BULLETPROOF SERVICE WORKER
const CACHE_NAME = 'scientia-compendium-v6';

// Step 1: Start with ONLY THESE 5 FILES (they definitely exist)
const CORE_FILES = [
  './',                    // index.html
  './index.html',          // same as above
  './style.css',           // CSS
  './app.js',              // JavaScript
  './manifest.json'        // PWA manifest
];

// Install - ONLY CACHE WHAT WE CAN PROVE EXISTS
self.addEventListener('install', event => {
  console.log('🚀 Service Worker installing - Bulletproof mode');
  
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(CACHE_NAME);
        console.log('✅ Cache opened successfully');
        
        // STEP 1: CACHE CORE FILES FIRST
        console.log('📦 Step 1: Caching core files...');
        for (const url of CORE_FILES) {
          try {
            // Try to fetch first to see if file exists
            const response = await fetch(url, { mode: 'no-cors' });
            console.log(`   ✅ ${url} exists, adding to cache...`);
            await cache.add(url);
            console.log(`   ✓ ${url} cached successfully`);
          } catch (error) {
            console.log(`   ⚠️ Skipping ${url}: ${error.message}`);
            // Skip this file, continue with others
          }
        }
        
        // STEP 2: TRY TO CACHE OPTIONAL FILES
        console.log('📦 Step 2: Trying optional files...');
        const optionalFiles = [
          './offline.html',
          './icon.jpg',
          './chapter1.html',
          './chapter2.html',
          './chapter3.html',
          './quizzes.html'
        ];
        
        for (const url of optionalFiles) {
          try {
            const response = await fetch(url, { mode: 'no-cors' });
            if (response.ok || response.type === 'opaque') {
              console.log(`   ✅ ${url} exists, caching...`);
              await cache.add(url).catch(e => {
                console.log(`   ⚠️ Couldn't cache ${url}, but it exists`);
              });
            }
          } catch (error) {
            // File doesn't exist or can't be cached - that's OK
            console.log(`   ⚠️ ${url} not available, skipping`);
          }
        }
        
        console.log('🎉 Installation completed successfully!');
        return self.skipWaiting();
        
      } catch (error) {
        console.error('❌ Cache setup failed:', error);
        // STILL skip waiting so Service Worker activates
        return self.skipWaiting();
      }
    })()
  );
});

// Activate - Clean old caches
self.addEventListener('activate', event => {
  console.log('🔄 Service Worker activating...');
  
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log(`🗑️ Deleting old cache: ${cacheName}`);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      console.log('✅ Service Worker activated');
      return self.clients.claim();
    })
  );
});

// Fetch - Simple but effective
self.addEventListener('fetch', event => {
  // Skip non-GET requests
  if (event.request.method !== 'GET') return;
  
  event.respondWith(
    (async () => {
      // Try cache first
      const cachedResponse = await caches.match(event.request);
      if (cachedResponse) {
        return cachedResponse;
      }
      
      // Try network
      try {
        return await fetch(event.request);
      } catch (error) {
        // If offline, show offline page for navigation requests
        if (event.request.mode === 'navigate') {
          const offlinePage = await caches.match('./offline.html');
          if (offlinePage) return offlinePage;
          
          // Fallback to index.html
          const indexPage = await caches.match('./index.html');
          if (indexPage) return indexPage;
        }
        
        // Return simple offline message
        return new Response('You are offline', {
          status: 503,
          headers: { 'Content-Type': 'text/plain' }
        });
      }
    })()
  );
});

// Skip waiting when requested
self.addEventListener('message', event => {
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
  }
});

console.log('🔧 Service Worker loaded successfully');