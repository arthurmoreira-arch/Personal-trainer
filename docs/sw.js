// Cache para funcionar offline na academia. Mude a versão a cada atualização.
const CACHE = "meu-treino-v11";
const FILES = ["./", "index.html", "app.js", "logic.js", "media.js", "setup.js", "manifest.webmanifest", "icon-180.png", "icon-512.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== MEDIA_CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
// Demonstrações: cache próprio, baixadas uma vez e usadas offline
const MEDIA_CACHE = "meu-treino-media-v1";
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !new URL(e.request.url).pathname.includes("/ex/")) return;
  e.respondWith(caches.open(MEDIA_CACHE).then((c) => c.match(e.request).then((hit) => hit ||
    fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
});
// Rede primeiro (pega atualizações), cache se estiver offline
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).pathname.includes("/ex/")) return;
  e.respondWith(
    fetch(e.request.mode === "navigate" ? new Request(e.request.url, { cache: "no-cache" }) : new Request(e.request, { cache: "no-cache" })).then((r) => {
      const copy = r.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
