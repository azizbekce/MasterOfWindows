/* Windows Ustasi — Offline-first Service Worker */
const CACHE_NAME = "windows-ustasi-v10";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/tokens.css",
  "./css/layout.css",
  "./css/components.css",
  "./css/simulator.css",
  "./css/print.css",
  "./assets/img/cover.png",
  "./assets/img/back-cover.png",
  "./assets/img/book-qr.png",
  "./assets/img/logo-mehnatkash.png",
  "./assets/img/logo-mehnatkash-horizontal.png",
  "./assets/img/logo-mehnatkash-wordmark.png",
  "./assets/img/logo-mehnatkash-stacked.png",
  "./assets/img/logo-mehnatkash-bird.png",
  "./assets/img/favicon.png",
  "./assets/img/icon-192.png",
  "./assets/img/icon-512.png",
  "./assets/img/sim/studio-backdrop.jpg",
  "./assets/img/sim/win11-spotlight.jpg",
  "./assets/img/sim/win11-bloom.jpg",
  "./assets/img/sim/hw-mouse.png",
  "./assets/img/sim/touchpad-deck.jpg",
  "./assets/img/sim/yt-hardware.jpg",
  "./js/namespace.js",
  "./js/data/book-pages.js",
  "./js/data/book-items.js",
  "./js/data/book-extras.js",
  "./js/data/sim-outputs.js",
  "./js/engine/sound.js",
  "./js/engine/srs.js",
  "./js/engine/keyboard.js",
  "./js/engine/win11-icons.js",
  "./js/engine/stage.js",
  "./js/engine/animator.js",
  "./js/engine/terminal-sim.js",
  "./js/engine/mouse-touchpad-sim.js",
  "./js/views/home.js",
  "./js/views/reader.js",
  "./js/views/lab.js",
  "./js/views/practice-hub.js",
  "./js/views/troubleshooting.js",
  "./js/views/win10-11.js",
  "./js/views/pdf-viewer.js",
  "./js/views/worksheets.js",
  "./js/views/coverage.js",
  "./js/views/progress.js",
  "./js/app.js",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request).then((resp) => {
      if (resp && resp.status === 200 && resp.type === "basic") {
        const clone = resp.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
      }
      return resp;
    }).catch(() =>
      caches.match(event.request, { ignoreSearch: true }).then((cached) => cached || caches.match("./index.html"))
    )
  );
});
