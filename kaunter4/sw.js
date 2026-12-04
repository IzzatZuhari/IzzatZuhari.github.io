const VERSION = "2.0.1";
const CACHE = `k4-v${VERSION}`;
const CORE = [
  "./",
  "index.html",
  "cards.js?v=2.0.1",
  "balance.js?v=2.0.1",
  "game.js?v=2.0.1",
  "enhancements.js?v=2.0.1",
  "enhancements.css?v=2.0.1",
  "visual-overhaul.js?v=2.0.1",
  "visual-overhaul.css?v=2.0.1",
  "art/office-scene.webp",
  "manifest.json",
  "icon.svg",
  "icon-192.png",
  "icon-512.png",
  "icon-maskable-512.png",
];
const AUDIO = [
  "audio/ac.mp3",
  "audio/alarm.mp3",
  "audio/bad.mp3",
  "audio/bell.mp3",
  "audio/bgm.mp3",
  "audio/chime.mp3",
  "audio/drip.mp3",
  "audio/kompang.mp3",
  "audio/sigh.mp3",
  "audio/stamp.mp3",
  "audio/type.mp3",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await cache.addAll(
        CORE.map((url) => new Request(url, { cache: "reload" })),
      );
      await Promise.allSettled(
        AUDIO.map(async (url) => {
          const response = await fetch(new Request(url, { cache: "reload" }));
          if (response.ok) await cache.put(url, response);
        }),
      );
    })(),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith("k4-") && key !== CACHE)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || !request.url.startsWith(self.location.origin))
    return;

  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);
          if (response.ok)
            (await caches.open(CACHE)).put(request, response.clone());
          return response;
        } catch {
          return (
            (await caches.match(request)) ||
            (await caches.match("./")) ||
            (await caches.match("index.html"))
          );
        }
      })(),
    );
    return;
  }

  event.respondWith(
    (async () => {
      const cached =
        (await caches.match(request, { ignoreSearch: false })) ||
        (await caches.match(request, { ignoreSearch: true }));
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok)
        (await caches.open(CACHE)).put(request, response.clone());
      return response;
    })(),
  );
});
