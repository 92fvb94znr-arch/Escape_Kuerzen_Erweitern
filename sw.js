// Automatisch erzeugt von tools/build-sw.mjs – nicht von Hand bearbeiten.
// Offline-Betrieb: Beim ersten Besuch werden alle Spieldateien gespeichert; danach läuft das Spiel ohne Netz.
const CACHE = 'mitternachtswerk-137d6e1c7437';
const FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "src/core/assets.js",
  "src/core/audio.js",
  "src/core/clock.js",
  "src/core/conditions.js",
  "src/core/errors.js",
  "src/core/flow.js",
  "src/core/hints.js",
  "src/core/input.js",
  "src/core/particles.js",
  "src/core/save.js",
  "src/core/stage.js",
  "src/core/state.js",
  "src/data/audio.js",
  "src/data/config.js",
  "src/data/items.js",
  "src/data/puzzles.js",
  "src/data/rooms.js",
  "src/data/texts.de.js",
  "src/main.js",
  "src/math/fraction.js",
  "src/math/r1-mosaic.js",
  "src/math/r2-gears.js",
  "src/math/r3-books.js",
  "src/math/r4-zenith.js",
  "src/math/r5-heart.js",
  "src/styles/game.css",
  "src/ui/components.js",
  "src/ui/dialogs.js",
  "src/ui/ending.js",
  "src/ui/fragments.js",
  "src/ui/hud.js",
  "src/ui/mosaic.js",
  "src/ui/notebook.js",
  "src/ui/puzzles/bookshelf.js",
  "src/ui/puzzles/gear-shafts.js",
  "src/ui/puzzles/heart.js",
  "src/ui/puzzles/index.js",
  "src/ui/puzzles/lectern.js",
  "src/ui/puzzles/letter-rings.js",
  "src/ui/puzzles/mosaic-door.js",
  "src/ui/puzzles/shared.js",
  "src/ui/puzzles/zenith.js",
  "src/ui/screens.js",
  "assets/audio/music/klavier.mp3",
  "assets/audio/sfx/ambience.mp3",
  "assets/audio/sfx/bell.mp3",
  "assets/audio/sfx/page.mp3",
  "assets/audio/sfx/pane.mp3",
  "assets/audio/sfx/pickup.mp3",
  "assets/audio/sfx/place.mp3",
  "assets/audio/sfx/secret.mp3",
  "assets/audio/sfx/success.mp3",
  "assets/audio/sfx/tap.mp3",
  "assets/audio/sfx/unlock.mp3",
  "assets/audio/sfx/whoosh.mp3",
  "assets/audio/sfx/wrong.mp3",
  "assets/audio/voice/erz_01_prolog_a.mp3",
  "assets/audio/voice/erz_02_prolog_b.mp3",
  "assets/audio/voice/erz_03_prolog_c.mp3",
  "assets/audio/voice/erz_04_epilog.mp3",
  "assets/audio/voice/ida_01_zettel.mp3",
  "assets/audio/voice/ida_02_regal.mp3",
  "assets/audio/voice/ida_03_herz.mp3",
  "assets/audio/voice/ida_04_mitternacht.mp3",
  "assets/audio/voice/ida_05_epilog.mp3",
  "assets/audio/voice/ida_06_bonus.mp3",
  "assets/audio/voice/ida_07_erinnerung_1.mp3",
  "assets/audio/voice/ida_08_erinnerung_2.mp3",
  "assets/audio/voice/ida_09_erinnerung_3.mp3",
  "assets/audio/voice/ida_10_erinnerung_4.mp3",
  "assets/audio/voice/ida_11_erinnerung_5.mp3",
  "assets/audio/voice/ida_12_tuer.mp3",
  "assets/audio/voice/ida_13_wellen.mp3",
  "assets/audio/voice/ida_14_kuppel.mp3",
  "assets/fonts/atkinson-400.woff2",
  "assets/fonts/atkinson-700.woff2",
  "assets/fonts/cinzel-600.woff2",
  "assets/fonts/cinzel-700.woff2",
  "assets/fonts/patrick-hand-400.woff2",
  "assets/icons/apple-touch-icon.png",
  "assets/icons/favicon-32.png",
  "assets/icons/icon-192.png",
  "assets/icons/icon-512.png",
  "assets/img/characters/ida-frozen.webp",
  "assets/img/characters/ida-smile.webp",
  "assets/img/closeups/c10-lectern.webp",
  "assets/img/closeups/c11-trapdoor.webp",
  "assets/img/closeups/c12-zenith.webp",
  "assets/img/closeups/c13-heart.webp",
  "assets/img/closeups/c7-door.webp",
  "assets/img/closeups/c8-shafts.webp",
  "assets/img/closeups/c9-shelf.webp",
  "assets/img/items/book-0.webp",
  "assets/img/items/book-1.webp",
  "assets/img/items/book-2.webp",
  "assets/img/items/book-3.webp",
  "assets/img/items/book-4.webp",
  "assets/img/items/crank.webp",
  "assets/img/items/gear.webp",
  "assets/img/items/lever.webp",
  "assets/img/items/note.webp",
  "assets/img/items/notebook-closed.webp",
  "assets/img/items/shard-blue.webp",
  "assets/img/items/shard-red.webp",
  "assets/img/items/shard-yellow.webp",
  "assets/img/items/tag.webp",
  "assets/img/rooms/e0-hall.webp",
  "assets/img/rooms/e1-gears.webp",
  "assets/img/rooms/e2-library.webp",
  "assets/img/rooms/e3-observatory.webp",
  "assets/img/rooms/e4-heart.webp",
  "assets/img/transition/pendulum-bob.webp",
  "assets/img/transition/pendulum-rod.webp",
  "assets/img/transition/shaft.webp",
  "assets/img/ui/certificate.webp",
  "assets/img/ui/notebook-open.webp",
  "assets/img/ui/tower-clock.webp"
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('mitternachtswerk-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Seitenaufrufe: immer die gespeicherte Startseite (das Spiel hat nur eine Seite)
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match('./index.html')));
    return;
  }
  // Alles andere: zuerst aus dem Speicher, sonst aus dem Netz (z. B. später ergänzte Sprachaufnahmen)
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok && new URL(req.url).pathname.includes('/assets/')) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  })));
});
