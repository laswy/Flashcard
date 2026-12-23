// Cho app mở được khi mất mạng: lấy bản mới từ mạng trước, chậm quá 3 giây hoặc mất mạng thì dùng bản đã lưu.
const CACHE = "vocab-pet";
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(["./", "say.html", "manifest.webmanifest"])));
  self.skipWaiting();
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const { request } = e, url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;   // máy chủ tiến độ thì luôn hỏi thẳng
  const fresh = fetch(request).then(async r => {
    if (r.ok) {
      const cache = await caches.open(CACHE), copy = r.clone();
      for (const old of await cache.keys()) if (old.url !== request.url && new URL(old.url).pathname === url.pathname) await cache.delete(old);   // bỏ bản ?v= cũ
      await cache.put(request, copy);
    }
    return r;
  });
  e.waitUntil(fresh.catch(() => {}));
  const saved = () => caches.match(request, { ignoreSearch: request.mode === "navigate" });
  e.respondWith(Promise.race([fresh, new Promise(done => setTimeout(done, 3000))])
    .then(async r => r ?? (await saved()) ?? fresh, async () => (await saved()) ?? Response.error()));
});
