// ============================================================
// PUSATPERIZINAN.COM — SERVICE WORKER (ROADMAP-99 langkah 57)
// Offline shell minimal & aman:
//   • Navigasi (HTML)  → network-first; gagal → halaman /offline
//   • Aset statis (_next/static, ikon, font) → stale-while-revalidate
//   • API & segalanya  → network-only (tanpa cache — data harga/
//     status pesanan tidak boleh basi)
// Registri hanya di production (lihat sw-register.tsx) agar HMR
// dev tidak terganggu. Versi naikkan CACHE_VERSION saat asset
// berubah besar.
// ============================================================

const CACHE_VERSION = "pp-v1.76.0";
const SHELL_CACHE = `${CACHE_VERSION}-shell`;
const ASSET_CACHE = `${CACHE_VERSION}-asset`;
const OFFLINE_URL = "/offline.html";

const PRECACHE = [
  OFFLINE_URL,
  "/logo-icon.png",
  "/logo-icon.webp",
  "/favicon.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => !k.startsWith(CACHE_VERSION))
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return; // POST/PUT selalu jaringan
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // GA4/Clarity/gateway lewat
  if (url.pathname.startsWith("/api/")) return; // API tanpa cache

  // 1. Navigasi halaman — network-first, fallback offline shell.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          caches.open(SHELL_CACHE).then((c) => c.put(request, copy)).catch(() => {});
          return res;
        })
        .catch(async () => {
          const cache = await caches.open(SHELL_CACHE);
          const cached =
            (await cache.match(request)) ||
            (await cache.match(OFFLINE_URL));
          return cached || new Response("Offline", { status: 503 });
        })
    );
    return;
  }

  // 2. Aset statis immutable — stale-while-revalidate (instan + segar).
  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/logo-") ||
    url.pathname.endsWith(".svg") ||
    url.pathname.endsWith(".webp")
  ) {
    event.respondWith(
      caches.open(ASSET_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const network = fetch(request)
          .then((res) => {
            if (res.ok) cache.put(request, res.clone()).catch(() => {});
            return res;
          })
          .catch(() => cached);
        return cached || network;
      })
    );
  }
  // Selain itu: biarkan default (network).
});
