const CACHE = "yll-v6";
const SHELL = ["./", "./index.html", "./assets/app.js", "./assets/app.css", "./assets/data.js", "./assets/icon-192.png", "./manifest.json", "./assets/buddies/liuliu-idle-192.webp", "./assets/buddies/lianlian-idle-192.webp", "./assets/buddies/feifei-idle-192.webp", "./assets/buddies/daodao-idle-192.webp"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  if (url.origin !== location.origin) return;
  if (/generativelanguage\.googleapis\.com/i.test(url.href)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const net = await fetch(e.request, { cache: "no-store" });
      if (net && net.ok) cache.put(e.request, net.clone());
      return net;
    } catch {
      const hit = await cache.match(e.request);
      return hit || cache.match("./index.html");
    }
  })());
});
