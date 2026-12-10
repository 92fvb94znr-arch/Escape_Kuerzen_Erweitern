// Verzeichnis der Rätseloberflächen: Rätseltyp → Funktion, die die Oberfläche aufbaut.
// Neue Rätsel werden hier eingetragen; der Spielablauf (core/flow.js) bleibt unverändert.
import { mountMosaicDoor } from './mosaic-door.js';
import { mountGearShafts } from './gear-shafts.js';
import { mountBookshelf } from './bookshelf.js';
import { mountLetterRings } from './letter-rings.js';
import { mountZenith } from './zenith.js';
import { mountHeart } from './heart.js';
import { mountLectern } from './lectern.js';

export const PUZZLE_UI = {
  'mosaic-door': mountMosaicDoor,
  'gear-shafts': mountGearShafts,
  bookshelf: mountBookshelf,
  'letter-rings': mountLetterRings,
  zenith: mountZenith,
  heart: mountHeart,
};

// Nahansichten ohne eigenes Rätsel (Ordnungshilfen), über closeup.view angesprochen
export const VIEW_UI = {
  lectern: mountLectern,
};
