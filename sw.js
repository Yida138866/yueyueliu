importScripts("./north/assets/northern-index.js");
const CACHE = "yll-home-north-1";
const SHELL = ["./", "./index.html", "./learning-entry.js", "./partner-speech.js", "./north/assets/northern-index.js", "./assets/app.js", "./assets/app.css", "./assets/data.js", "./assets/icon-192.png", "./manifest.json", "./assets/buddies/liuliu-idle-192.webp", "./assets/buddies/lianlian-idle-192.webp", "./assets/buddies/feifei-idle-192.webp", "./assets/buddies/daodao-idle-192.webp"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => /^yll-v\d+$/.test(k)).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  if (url.origin !== location.origin) return;
  const base = new URL("./", self.registration.scope);
  if (url.pathname.startsWith(base.pathname + "north/")) return;
  if (url.pathname.startsWith(base.pathname + "audio/")) {
    e.respondWith((async () => {
      const file = decodeURIComponent(url.pathname.split("/").pop());
      const key = self.northernClipIndex[file];
      if (!key) return new Response(null,{status:404});
      const cache = await caches.open(CACHE);
      const path = new URL("north/assets/northern-audio/" + key + ".json",base);
      let response = await cache.match(path);
      if (!response) {
        response = await fetch(path);
        if (!response.ok) return response;
        await cache.put(path,response.clone()).catch(()=>{});
      }
      const bytes = Uint8Array.from(atob((await response.json())[file]), c=>c.charCodeAt(0));
      const headers = {"Content-Type":"audio/mpeg","Accept-Ranges":"bytes","Content-Length":String(bytes.length)};
      const range = /^bytes=(\d+)-(\d*)$/.exec(e.request.headers.get("Range") || "");
      if (!range) return new Response(bytes,{headers});
      const start=Number(range[1]), end=Math.min(range[2] ? Number(range[2]) : bytes.length-1,bytes.length-1);
      if (start>end) return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+bytes.length}});
      return new Response(bytes.slice(start,end+1),{status:206,headers:{...headers,"Content-Length":String(end-start+1),"Content-Range":"bytes "+start+"-"+end+"/"+bytes.length}});
    })());
    return;
  }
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
