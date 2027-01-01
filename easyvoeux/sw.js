// EasyVoeux sans connexion (favoris consultables, écriture impossible) : le réseau d'abord, la copie gardée sinon.
// Le nom ne commence pas par « zoom- » : Zoom Actus efface ses propres réserves.
const NOM = 'easyvoeux-2';
const FICHIERS = ['./', 'app.js', 'manifest.webmanifest', 'logo.svg', 'icone-180.png', 'icone-192.png', 'icone-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NOM).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('easyvoeux-') && n !== NOM).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), police = /^fonts\.(googleapis|gstatic)\.com$/.test(u.host);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !police)) return;
  e.respondWith((async () => {
    const c = await caches.open(NOM), cle = e.request.mode === 'navigate' ? './' : e.request;
    if (police) { const g = await c.match(cle); if (g) return g; }
    try {
      const r = await fetch(e.request, { signal: AbortSignal.timeout(6000) });
      if (r.ok) c.put(cle, r.clone());
      return r;
    } catch (x) { const g = await c.match(cle, { ignoreSearch: true }); if (g) return g; throw x; }
  })());
});
