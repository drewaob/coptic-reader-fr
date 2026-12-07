const SHELL = "cr-shell-v14", DATA = "cr-data-v1", API = "cr-api-v1";
const APP = ["./", "index.html", "css/style.css", "js/app.js", "js/coptic.js", "manifest.webmanifest", "icons/icon.svg", "icons/icon-192.png", "img/logo-blanc.png", "img/logo-noir.png", "fonts/dco/DCO-Regular.ttf", "fonts/dco/DCO-Bold.ttf", "fonts/dco/DCO-Italic.ttf", "fonts/dco/ArialCoptic.ttf", "fonts/dco/Coptic1.ttf",
  "fonts/eb-garamond-latin-400-normal.woff2", "fonts/eb-garamond-latin-ext-400-normal.woff2", "fonts/eb-garamond-latin-400-italic.woff2", "fonts/eb-garamond-latin-600-normal.woff2",
  "fonts/noto-sans-coptic-coptic-400-normal.woff2", "fonts/noto-sans-coptic-latin-400-normal.woff2", "fonts/noto-sans-coptic-latin-ext-400-normal.woff2", "fonts/amiri-arabic-400-normal.woff2", "fonts/amiri-arabic-700-normal.woff2"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(SHELL).then((c) => c.addAll(APP)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => ![SHELL, DATA, API].includes(k)).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  if (u.hostname === "api.katameros.app") { // réseau d'abord, repli sur le cache
    e.respondWith(fetch(e.request).then((r) => { const c = r.clone(); caches.open(API).then((x) => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
    return;
  }
  if (u.origin !== location.origin) return;
  const isData = u.pathname.includes("/data/");
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); caches.open(isData ? DATA : SHELL).then((x) => x.put(e.request, c)); } return r; })));
});
