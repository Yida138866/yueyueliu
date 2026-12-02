importScripts("./assets/northern-index.js", "./assets/northern-reader.js");
const PREFIX = "yll-north-" + self.registration.scope + "-";
const CACHE = PREFIX + "v2";
const SHELL = ["./assets/northern-index.js", "./assets/northern-reader.js", "./", "./index.html", "./assets/app.js", "./assets/app.css", "./assets/data.js", "./assets/icon-192.png", "./manifest.json", "./assets/buddies/liuliu-idle-192.webp", "./assets/buddies/lianlian-idle-192.webp", "./assets/buddies/feifei-idle-192.webp", "./assets/buddies/daodao-idle-192.webp"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  if (url.origin !== location.origin) return;
  if (url.pathname.includes("/audio-north/")) {
    e.respondWith((async () => {
      const file = decodeURIComponent(url.pathname.split("/").pop());
      const key = self.northernClipIndex[file];
      if (!key) return new Response(null, {status: 404});
      const cache = await caches.open(CACHE);
      const pack = new URL("./assets/northern-audio/" + key + ".json", self.location.href);
      let response = await cache.match(pack);
      if (!response) {
        response = await fetch(pack);
        if (!response.ok) return response;
        await cache.put(pack, response.clone()).catch(() => {});
      }
      const encoded = (await response.json())[file];
      const bytes = Uint8Array.from(atob(encoded), ch => ch.charCodeAt(0));
      const h = {"Content-Type":"audio/mpeg","Accept-Ranges":"bytes","Content-Length":String(bytes.length)};
      const range = e.request.headers.get("range");
      if (!range) return new Response(bytes, {headers:h});
      const match = /^bytes=(\d+)-(\d*)$/.exec(range);
      if (!match) return new Response(bytes, {headers:h});
      const start = Number(match[1]);
      const end = match[2] ? Math.min(bytes.length-1, Number(match[2])) : bytes.length-1;
      if (start > end) return new Response(null, {status:416,headers:{"Content-Range":"bytes */"+bytes.length}});
      return new Response(bytes.slice(start,end+1), {status:206,headers:{...h,"Content-Length":String(end-start+1),"Content-Range":"bytes "+start+"-"+end+"/"+bytes.length}});
    })());
    return;
  }
  if (/generativelanguage\.googleapis\.com/i.test(url.href)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (url.pathname.includes("/assets/voice/") || url.pathname.includes("/audio/")) {
      const active = await cache.match(e.request);
      if (active) return active;
    }
    try {
      const net = await fetch(e.request, { cache: "no-store" });
      if (net && net.status === 200) await cache.put(e.request, net.clone()).catch(() => {});
      return net;
    } catch {
      const hit = await cache.match(e.request);
      return hit || (e.request.mode === "navigate" && await cache.match("./index.html")) || Response.error();
    }
  })());
});
