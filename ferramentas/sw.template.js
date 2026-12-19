/* Treino por músculo: funciona sem internet.
   Na primeira visita baixa todos os arquivos do app (uma vez só) e depois abre direto do aparelho. */
const VERSION = '__VERSION__';
const CACHE = 'treino-' + VERSION;
const FILES = __FILES__;
const canal = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('offline') : null;

self.addEventListener('install', ev => {
  ev.waitUntil((async () => {
    const c = await caches.open(CACHE);
    let n = 0;
    // em pequenos grupos, para não pesar o celular nem a conexão
    for (let i = 0; i < FILES.length; i += 6) {
      await Promise.all(FILES.slice(i, i + 6).map(async f => {
        try { const r = await fetch(f, { cache: 'reload' }); if (r.ok) await c.put(f, r); } catch (e) {}
        n++; canal && canal.postMessage({ tipo: 'progresso', n, total: FILES.length });
      }));
    }
    canal && canal.postMessage({ tipo: 'pronto', versao: VERSION });
    self.skipWaiting();
  })());
});

self.addEventListener('activate', ev => {
  ev.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('treino-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('message', ev => {
  if (ev.data === 'status') caches.open(CACHE).then(c => c.keys()).then(k => ev.source && ev.source.postMessage({ tipo: 'status', n: k.length, total: FILES.length, versao: VERSION }));
});

self.addEventListener('fetch', ev => {
  const req = ev.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  ev.respondWith((async () => {
    const c = await caches.open(CACHE);
    // página: tenta a versão nova se houver internet, senão abre a salva
    if (req.mode === 'navigate') {
      try { const r = await fetch(req); if (r.ok) c.put('./index.html', r.clone()); return r; }
      catch (e) { return (await c.match('./index.html')) || Response.error(); }
    }
    const hit = await c.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try { const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r; }
    catch (e) { return Response.error(); }
  })());
});
