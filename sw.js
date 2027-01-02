// Rhythmé offline: guarda o jogo, as bibliotecas, as fontes e as músicas já tocadas
const CACHE = "rhythme-v2";
const LOCAL = ["./", "index.html", "editor.html", "manifest.webmanifest", "assets/logo.png", "assets/ícone.png"];
const LIBS = [
  "https://cdn.tailwindcss.com",
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2",
  "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"
];

const FONTS =
  "https://fonts.googleapis.com/css2?family=Anton&family=Bangers&family=Bebas+Neue&family=Caveat:wght@700&family=Cinzel:wght@900&family=Creepster&family=Lobster&family=Luckiest+Guy&family=Monoton&family=Orbitron:wght@900&family=Pacifico&family=Permanent+Marker&family=Press+Start+2P&family=Righteous&family=Rubik+Glitch&family=Russo+One&display=swap";

const save = async (cache, url, mode) => {
  const res = await fetch(url, { mode });
  if (res.ok || res.type === "opaque") await cache.put(url, res.clone());
  return res;
};

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.allSettled([
      ...LOCAL.map((u) => save(cache, u, "same-origin")),
      ...LIBS.map((u) => save(cache, u, "no-cors")),
      // folha de fontes e cada arquivo de fonte citado nela
      save(cache, FONTS, "cors").then(async (res) => {
        const urls = [...(await res.text()).matchAll(/url\((https:[^)]+)\)/g)].map((m) => m[1]);
        await Promise.allSettled(urls.map((u) => save(cache, u, "cors")));
      })
    ]);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  // login, placares e multiplayer sempre direto na rede
  if (req.method !== "GET" || !url.protocol.startsWith("http") || url.hostname.endsWith("supabase.co")) return;
  // os arquivos das músicas ficam no IndexedDB (salvos pelo jogo), não aqui
  if (url.searchParams.get("alt") === "media") return;
  const fixed = /fonts\.gstatic\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/.test(url.hostname);

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = () => cache.match(req, { ignoreVary: true });
    if (fixed) {
      const hit = await cached();
      if (hit) return hit;
    }
    // o resto tenta a rede primeiro (para receber atualizações) e cai no cache sem internet
    try {
      const res = await fetch(req);
      if (res.status === 200 || res.type === "opaque") e.waitUntil(cache.put(req, res.clone()).catch(() => {}));
      return res;
    } catch (err) {
      const hit = (await cached()) || (req.mode === "navigate" && (await cache.match("index.html")));
      if (hit) return hit;
      throw err;
    }
  })());
});
