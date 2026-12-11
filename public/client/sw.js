const CACHE = "vox-s-client-v0.9.39";
const SHELL = [
  "/client/",
  "/client/styles.css",
  "/client/refresh.css",
  "/client/legibility.css",
  "/client/controls.css",
  "/client/app.js",
  "/client/clientBuild.js",
  "/client/clientIce.js",
  "/client/notificationLocale.js",
  "/client/clientViews.js",
  "/client/audioFader.js",
  "/client/roomControlEvents.js",
  "/client/clientOperations.js",
  "/client/capturePolicy.js",
  "/client/eventConnection.js",
  "/client/documentViewer.js",
  "/client/waitingRoom.js",
  "/client/roomSeatScheme.js",
  "/client/vendor/pdf.mjs",
  "/client/vendor/pdf.worker.mjs",
  "/client/identityEncoding.js",
  "/client/serviceRequestLocale.js",
  "/client/i18n.js",
  "/client/dockLayout.js",
  "/client/programCaptions.js",
  "/client/icon.svg",
  "/client/manifest.webmanifest",
  "/client/assets/voxordia-logo.svg",
  "/client/assets/fonts/geologica-cyrillic-ext.woff2",
  "/client/assets/fonts/geologica-cyrillic.woff2",
  "/client/assets/fonts/geologica-latin-ext.woff2",
  "/client/assets/fonts/geologica-latin.woff2",
  "/client/vendor/hls.min.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith("vox-s-client-v") && key !== CACHE).map((key) => caches.delete(key))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.pathname.startsWith("/api/")) return;
  if (!url.pathname.startsWith("/client/")) return;
  const isScript = event.request.destination === "script" || /\.(?:m?js)$/i.test(url.pathname);
  const isDocument = event.request.mode === "navigate" || event.request.destination === "document";
  const validScript = (response) => response?.ok &&
    /(?:javascript|ecmascript)/i.test(response.headers.get("content-type") ?? "");
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (isScript && !validScript(response)) return Response.error();
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(event.request);
        if (cached && (!isScript || validScript(cached))) return cached;
        if (isDocument) return await caches.match("/client/") ?? Response.error();
        return Response.error();
      })
  );
});
