/* Говори́ — offline support. Bump VERSION on every release. */
const VERSION = "govori-3.0.0";
const SHELL = ["./", "index.html", "css/app.css", "js/data.js", "js/geo.js", "js/app.js", "js/lesson.js", "js/scene.js", "js/world.js", "js/screens.js", "manifest.webmanifest",
  "fonts/onest.woff2", "fonts/unbounded.woff2", "fonts/marck.woff2",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "icons/favicon-64.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  // network first (so updates arrive quickly), falling back to the cache offline
  e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return res; })
    .catch(() => caches.match(req).then(r => r || caches.match("index.html"))));
});
