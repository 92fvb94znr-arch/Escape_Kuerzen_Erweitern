// Erzeugt sw.js mit der Liste aller Spieldateien und einer Version aus deren Inhalt.
// Aufruf nach jeder Änderung an Dateien des Spiels:  node tools/build-sw.mjs
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const include = ['index.html', 'manifest.webmanifest', 'src', 'assets'];
const files = [];
const walk = (rel) => {
  const abs = path.join(root, rel);
  if (fs.statSync(abs).isDirectory()) for (const f of fs.readdirSync(abs).sort()) walk(path.join(rel, f));
  else if (!/(^|\/)\.|\.md$/.test(rel)) files.push(rel.split(path.sep).join('/'));
};
include.forEach(walk);
const hash = crypto.createHash('sha256');
for (const f of files) hash.update(f).update(fs.readFileSync(path.join(root, f)));
const version = hash.digest('hex').slice(0, 12);

const sw = `// Automatisch erzeugt von tools/build-sw.mjs – nicht von Hand bearbeiten.
// Offline-Betrieb: Beim ersten Besuch werden alle Spieldateien gespeichert; danach läuft das Spiel ohne Netz.
const CACHE = 'mitternachtswerk-${version}';
const FILES = ${JSON.stringify(['./', ...files], null, 2)};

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
`;
fs.writeFileSync(path.join(root, 'sw.js'), sw);
console.log(`sw.js geschrieben: ${files.length} Dateien, Version ${version}`);
