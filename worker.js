self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName);
      const existing = (await caches.keys()).filter(
        (k) => k.startsWith("athar-abi-") && k !== cacheName,
      );
      if (!existing.length) return cache.addAll(assets);
      const old = await caches.open(existing.at(-1));
      const missing = [];
      try {
        for (const path of assets) {
          const hit = path.startsWith("assets/") && (await old.match(path));
          if (hit) await cache.put(path, hit);
          else missing.push(path);
        }
        await cache.addAll(missing);
      } catch (e) {
        await caches.delete(cacheName);
        throw e;
      }
    })(),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys())
        if (name.startsWith("athar-abi-") && name !== cacheName)
          await caches.delete(name);
      if ((await caches.keys()).includes("athar-recordings-v1")) {
        const audio = await caches.open("athar-recordings-v1");
        await audio.delete(self.registration.scope+"audio/20261231_083411-2.mp3",{ignoreSearch:true});
        await audio.delete(
          self.registration.scope + "audio/full-recording.m4a",
          { ignoreSearch: true },
        );
      }
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method === "GET" && request.mode === "navigate" &&
      ["", "index.html", "open.html"].some(path =>
        request.url.split(/[?#]/)[0] === self.registration.scope + path)) {
    event.respondWith(new Response(shell, {headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"}}));
    return;
  }
  if (
    request.method === "GET" &&
    request.url.startsWith(self.registration.scope + "audio/")
  ) {
    event.respondWith(recording(request));
    return;
  }
  if (
    request.method !== "GET" ||
    !request.url.startsWith(self.registration.scope) ||
    request.headers.has("range")
  )
    return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(cacheName);
      return (
        (await cache.match(request, { ignoreSearch: true })) || fetch(request)
      );
    })(),
  );
});
self.addEventListener("message", (event) => {
  if (event.data === "activate") event.waitUntil(self.skipWaiting());
});
async function recording(request) {
  let response;
  try {
    response = await (
      await caches.open("athar-recordings-v1")
    ).match(request.url);
  } catch {
    return fetch(request);
  }
  if (!response) return fetch(request);
  const range = request.headers.get("range");
  if (!range) return response;
  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!match || (!match[1] && !match[2])) return response;
  const bytes = await response.blob(),
    size = bytes.size,
    start = match[1] ? +match[1] : Math.max(0, size - Number(match[2])),
    end = match[1] && match[2] ? Math.min(size - 1, +match[2]) : size - 1;
  if (start > end)
    return new Response(null, {
      status: 416,
      headers: { "Content-Range": "bytes */" + size },
    });
  return new Response(bytes.slice(start, end + 1), {
    status: 206,
    headers: {
      "Content-Type":
        response.headers.get("Content-Type") ||
        (request.url.split("?")[0].endsWith(".m4a")
          ? "audio/mp4"
          : "audio/mpeg"),
      "Content-Length": String(end - start + 1),
      "Content-Range": "bytes " + start + "-" + end + "/" + size,
      "Accept-Ranges": "bytes",
    },
  });
}
