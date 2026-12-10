// Verzeichnis der Rätseloberflächen: Rätseltyp → Funktion, die die Oberfläche aufbaut.
// Neue Rätsel (R2–R5) werden hier eingetragen; der Spielablauf bleibt unverändert.
import { mountMosaicDoor } from './mosaic-door.js';

export const PUZZLE_UI = {
  'mosaic-door': mountMosaicDoor,
};
