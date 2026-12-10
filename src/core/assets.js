// Vorladen und Dekodieren der Bilder mit Fortschrittsanzeige und Wiederholungsversuchen.
import { logError } from './errors.js';

export const IMAGES = [
  'assets/img/rooms/e0-hall.webp',
  'assets/img/rooms/e1-gears.webp',
  'assets/img/rooms/e2-library.webp',
  'assets/img/rooms/e3-observatory.webp',
  'assets/img/rooms/e4-heart.webp',
  'assets/img/closeups/c7-door.webp',
  'assets/img/closeups/c8-shafts.webp',
  'assets/img/closeups/c9-shelf.webp',
  'assets/img/closeups/c10-lectern.webp',
  'assets/img/closeups/c11-trapdoor.webp',
  'assets/img/closeups/c12-zenith.webp',
  'assets/img/closeups/c13-heart.webp',
  'assets/img/characters/ida-smile.webp',
  'assets/img/items/tag.webp',
  'assets/img/items/gear.webp',
  'assets/img/items/lever.webp',
  'assets/img/items/crank.webp',
  'assets/img/items/book-0.webp',
  'assets/img/items/book-1.webp',
  'assets/img/items/book-2.webp',
  'assets/img/items/book-3.webp',
  'assets/img/items/book-4.webp',
  'assets/img/ui/certificate.webp',
  'assets/img/characters/ida-frozen.webp',
  'assets/img/items/notebook-closed.webp',
  'assets/img/items/note.webp',
  'assets/img/items/shard-red.webp',
  'assets/img/items/shard-blue.webp',
  'assets/img/items/shard-yellow.webp',
  'assets/img/ui/notebook-open.webp',
  'assets/img/ui/tower-clock.webp',
  'assets/img/transition/shaft.webp',
  'assets/img/transition/pendulum-rod.webp',
  'assets/img/transition/pendulum-bob.webp',
];

function loadOne(src, tries = 3) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(() => resolve(true));
    img.onerror = () => {
      if (tries > 1) setTimeout(() => loadOne(src, tries - 1).then(resolve), 400);
      else { logError('Bild konnte nicht geladen werden', src); resolve(false); }
    };
    img.src = src;
  });
}

export async function preloadImages(onProgress) {
  let done = 0;
  await Promise.all(IMAGES.map((src) => loadOne(src).then(() => onProgress(++done / IMAGES.length))));
}
