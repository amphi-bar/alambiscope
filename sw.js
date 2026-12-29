// Alambiscope : lecture hors ligne. Le réseau d'abord, la copie locale en secours.
const CACHE = 'alambiscope-20261229-3329919';
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'index.html', 'manifest.webmanifest', 'icons/favicon.svg'])).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const POLICES = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
self.addEventListener('fetch', e => {
  const ici = new URL(e.request.url).origin === location.origin;
  if (e.request.method !== 'GET' || (!ici && !POLICES.test(e.request.url))) return;
  // une page d'erreur ne remplace jamais la bonne copie
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copie = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copie)); } return r; }).catch(() => caches.match(e.request, {ignoreSearch: ici}).then(r => r || (ici ? caches.match('index.html') : Response.error()))));
});
