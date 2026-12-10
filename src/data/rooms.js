// Räume, Bildebenen und Hotspots. Alle Koordinaten in Bühnenpunkten (1920 × 1080).
// Bedingungen: { has }, { notHas }, { solved }, { notSolved }, { found }, { notFound }, { all: [...] }
// sparkle: Punkt (relativ zum Hotspot, 0–1), an dem ein noch nicht benutzter Hotspot funkelt.

export const ROOMS = {
  'e0-hall': {
    id: 'e0-hall',
    floor: 0,
    background: 'assets/img/rooms/e0-hall.webp',
    mosaic: { x: 777, y: 315, w: 331, h: 125, puzzle: 'R1' },
    props: [
      { id: 'ida', image: 'assets/img/characters/ida-frozen.webp', x: 421, y: 365, w: 422, h: 500, cls: 'ida' },
      { id: 'notebook', image: 'assets/img/items/notebook-closed.webp', x: 640, y: 872, w: 118, h: 108, rot: -12, visibleIf: { notHas: 'notebook' } },
      { id: 'note', image: 'assets/img/items/note.webp', x: 452, y: 906, w: 104, h: 100, rot: 8 },
      { id: 'shard-red', image: 'assets/img/items/shard-red.webp', x: 800, y: 900, w: 42, h: 96, rot: 62, visibleIf: { notSolved: 'R1' } },
      { id: 'shard-yellow', image: 'assets/img/items/shard-yellow.webp', x: 905, y: 918, w: 46, h: 92, rot: -48, visibleIf: { notSolved: 'R1' } },
      { id: 'shard-blue', image: 'assets/img/items/shard-blue.webp', x: 1040, y: 896, w: 42, h: 96, rot: 75, visibleIf: { notSolved: 'R1' } },
    ],
    hotspots: [
      { id: 'ida', label: 'Ida Teilmann', shape: { x: 430, y: 380, w: 280, h: 470 }, sparkle: [0.45, 0.12],
        action: { type: 'text', text: 'e0.ida', textIfSolved: { R1: 'e0.idaSolved' } } },
      { id: 'notebook', label: 'Notizbuch', shape: { x: 620, y: 850, w: 160, h: 150 }, visibleIf: { notHas: 'notebook' }, sparkle: [0.5, 0.35],
        action: { type: 'pickup', item: 'notebook', text: 'e0.notebookTaken', startClock: true } },
      { id: 'note', label: 'Zettel', shape: { x: 432, y: 890, w: 150, h: 140 }, sparkle: [0.5, 0.4],
        action: { type: 'note', title: 'note.zettel.title', text: 'note.zettel', voice: 'ida_01_zettel' } },
      { id: 'door', label: 'Werkstatttür mit Mosaikfenster', shape: { x: 730, y: 160, w: 440, h: 590 }, sparkle: [0.5, 0.58],
        action: { type: 'puzzleDoor', puzzle: 'R1', closeup: 'c7-door', exit: 'e0-to-e1', requires: { has: 'notebook' }, lockedText: 'e0.doorNeedsNotebook', openText: 'e0.doorOpen' } },
      { id: 'shards', label: 'Glasscherben', shape: { x: 780, y: 870, w: 330, h: 150 }, visibleIf: { notSolved: 'R1' }, sparkle: [0.42, 0.35],
        action: { type: 'closeup', closeup: 'c7-door', requires: { has: 'notebook' }, lockedText: 'e0.shards' } },
      { id: 'mat', label: 'Fußmatte', shape: { x: 680, y: 770, w: 530, h: 64 }, sparkle: [0.82, 0.5],
        action: { type: 'secret', memory: 'memory-1', text: 'e0.matFound', emptyText: 'e0.matEmpty' } },
      { id: 'snow', label: 'Eingangstür mit Schneeflocken', shape: { x: 1330, y: 255, w: 195, h: 515 }, sparkle: [0.5, 0.3],
        action: { type: 'text', text: 'e0.snow' } },
    ],
    snowArea: { x: 1330, y: 255, w: 195, h: 515 },
    exits: { 'e0-to-e1': { to: 'e1-gears', requires: { solved: 'R1' }, label: 'transition.floor1' } },
  },

  'e1-gears': {
    id: 'e1-gears',
    floor: 1,
    background: 'assets/img/rooms/e1-gears.webp',
    preview: true,
    props: [],
    hotspots: [],
  },
};

export const CLOSEUPS = {
  'c7-door': {
    id: 'c7-door',
    room: 'e0-hall',
    background: 'assets/img/closeups/c7-door.webp',
    puzzle: 'R1',
    window: { x: 581, y: 225, w: 707, h: 231 },
    plate: { x: 672, y: 534, w: 526, h: 137 },
    tray: { x: 520, y: 770, w: 880, h: 230 },
    noteCard: { x: 250, y: 100 },
  },
};
