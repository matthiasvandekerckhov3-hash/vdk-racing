// Pièces VDK — fonctionne hors ligne. Changer VERSION à chaque mise à jour.
const VERSION = "pieces-vdk-v21";
const FILES = [
  "./", "index.html", "manifest.json", "jspdf.umd.min.js",
  "icon-192.png", "icon-512.png", "apple-touch-icon.png", "splash-vdk.png", "splash-laurier.png", "logos/wsk.png", "logos/cotf.png", "logos/fia.png", "logos/ies.png", "logos/isb.png", "logos/eurocup.png",
  "fonts/saira-latin-400-normal.woff2", "fonts/saira-latin-500-normal.woff2", "fonts/saira-latin-600-normal.woff2",
  "fonts/saira-condensed-latin-600-normal.woff2", "fonts/saira-condensed-latin-800-normal.woff2"
];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  // Page : réseau d'abord (pour recevoir les mises à jour), sinon la copie hors ligne
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(VERSION).then(c => c.put("index.html", cp)); return r; })
      .catch(() => caches.match("index.html")));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { const cp = r.clone(); caches.open(VERSION).then(c => c.put(e.request, cp)); return r; })));
});
