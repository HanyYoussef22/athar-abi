self.addEventListener("install", (event) =>
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(assets))),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys())
        if (name.startsWith("athar-abi-") && name !== cacheName)
          await caches.delete(name);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const request = event.request;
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
  const cache = await caches.open("athar-recordings-v1");
  const response = await cache.match(request.url);
  if (!response) return fetch(request);
  const range = request.headers.get("range");
  if (!range) return response;
  const match = /^bytes=(\d+)-(\d*)$/.exec(range);
  if (!match) return response;
  const bytes = await response.arrayBuffer(),
    size = bytes.byteLength,
    start = +match[1],
    end = match[2] ? Math.min(size - 1, +match[2]) : size - 1;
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
