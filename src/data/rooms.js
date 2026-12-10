// Räume, Bildebenen und Hotspots. Alle Koordinaten in Bühnenpunkten (1920 × 1080).
// Bedingungen: { has }, { notHas }, { solved }, { notSolved }, { found }, { notFound }, { all: [...] }
// sparkle: Punkt (relativ zum Hotspot, 0–1), an dem ein noch nicht benutzter Hotspot funkelt.
// Nahansichten: fit 'cover' (Bild füllt die Bühne) oder 'safe' (Bild vollständig im sicheren Bereich,
// Ränder unscharf fortgesetzt; für sehr breite Motive, damit auf dem iPad nichts abgeschnitten wird).

const closeupAction = (closeup, extra = {}) => ({ type: 'closeup', closeup, ...extra });

export const ROOMS = {
  'e0-hall': {
    id: 'e0-hall', floor: 0,
    background: 'assets/img/rooms/e0-hall.webp',
    task: ['note.zettel', 'note.r1'],
    mosaic: { x: 777, y: 315, w: 331, h: 125, puzzle: 'R1' },
    props: [
      { id: 'ida', image: 'assets/img/characters/ida-frozen.webp', x: 421, y: 365, w: 422, h: 500, cls: 'ida', visibleIf: { notSolved: 'R5' } },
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
        action: closeupAction('c7-door', { requires: { has: 'notebook' }, lockedText: 'e0.shards' }) },
      { id: 'mat', label: 'Fußmatte', shape: { x: 680, y: 770, w: 530, h: 64 }, sparkle: [0.82, 0.5],
        action: { type: 'secret', memory: 'memory-1', text: 'e0.matFound', emptyText: 'e0.matEmpty' } },
      { id: 'snow', label: 'Eingangstür mit Schneeflocken', shape: { x: 1330, y: 255, w: 195, h: 515 }, sparkle: [0.5, 0.3],
        action: { type: 'text', text: 'e0.snow' } },
    ],
    snowArea: { x: 1330, y: 255, w: 195, h: 515 },
    exits: { 'e0-to-e1': { to: 'e1-gears', requires: { solved: 'R1' }, label: 'transition.floor1' } },
  },

  'e1-gears': {
    id: 'e1-gears', floor: 1,
    background: 'assets/img/rooms/e1-gears.webp',
    task: ['note.r2'],
    props: [],
    hotspots: [
      { id: 'wheel', label: 'Tagesrad', shape: { x: 480, y: 20, w: 940, h: 400 }, sparkle: [0.28, 0.6],
        action: { type: 'text', text: 'e1.wheel', textIfSolved: { R2: 'e1.wheelSolved' } } },
      { id: 'hatch', label: 'Deckenluke mit Gegengewicht', shape: { x: 880, y: 0, w: 180, h: 150 }, sparkle: [0.5, 0.5],
        action: { type: 'puzzleDoor', puzzle: 'R2', exit: 'e1-to-e2', requires: { solved: 'R2' }, lockedText: 'e1.hatchLocked', openText: 'e1.hatchOpen' } },
      { id: 'housing', label: 'Messinggehäuse mit drei Wellen', shape: { x: 470, y: 440, w: 970, h: 330 }, sparkle: [0.5, 0.45],
        action: closeupAction('c8-shafts') },
      { id: 'bench', label: 'Werkbankschublade', shape: { x: 440, y: 860, w: 550, h: 150 }, sparkle: [0.3, 0.5],
        action: { type: 'secret', memory: 'memory-2', text: 'e1.drawerFound', emptyText: 'e1.drawerEmpty' } },
    ],
    exits: { 'e1-to-e2': { to: 'e2-library', requires: { solved: 'R2' }, label: 'transition.floor2' } },
  },

  'e2-library': {
    id: 'e2-library', floor: 2,
    background: 'assets/img/rooms/e2-library.webp',
    task: ['note.r3a'],
    props: [],
    hotspots: [
      { id: 'shelf', label: 'Bücherregal', shape: { x: 450, y: 178, w: 990, h: 610 }, sparkle: [0.5, 0.45],
        action: closeupAction('c9-shelf') },
      { id: 'lectern', label: 'Lesepult', shape: { x: 1370, y: 588, w: 305, h: 272 }, sparkle: [0.45, 0.35],
        action: closeupAction('c10-lectern') },
      { id: 'trapdoor', label: 'Falltür mit Buchstabenringen', shape: { x: 660, y: 0, w: 480, h: 104 }, sparkle: [0.5, 0.6],
        action: { type: 'puzzleDoor', puzzle: 'R3b', closeup: 'c11-trapdoor', exit: 'e2-to-e3', requires: {}, openText: 'e2.trapdoorOpen' } },
      { id: 'armchair', label: 'Ohrensessel', shape: { x: 240, y: 640, w: 230, h: 300 }, sparkle: [0.5, 0.4],
        action: { type: 'secret', memory: 'memory-3', text: 'e2.chairFound', emptyText: 'e2.chairEmpty' } },
    ],
    exits: { 'e2-to-e3': { to: 'e3-observatory', requires: { solved: 'R3b' }, label: 'transition.floor3' } },
  },

  'e3-observatory': {
    id: 'e3-observatory', floor: 3,
    background: 'assets/img/rooms/e3-observatory.webp',
    task: ['note.r4'],
    props: [],
    hotspots: [
      { id: 'dome', label: 'Teleskop und Glaskuppel', shape: { x: 980, y: 40, w: 600, h: 750 }, sparkle: [0.4, 0.15],
        action: closeupAction('c12-zenith') },
      { id: 'gate', label: 'Gitter vor der Wendeltreppe', shape: { x: 300, y: 220, w: 300, h: 480 }, sparkle: [0.5, 0.4],
        action: { type: 'puzzleDoor', puzzle: 'R4c', exit: 'e3-to-e4', requires: { solved: 'R4c' }, lockedText: 'e3.gateLocked', openText: 'e3.gateOpen' } },
      { id: 'sphere', label: 'Armillarsphäre', shape: { x: 690, y: 440, w: 230, h: 260 }, sparkle: [0.5, 0.4],
        action: { type: 'text', text: 'e3.sphere' } },
      { id: 'case', label: 'Fernrohrkoffer', shape: { x: 690, y: 930, w: 270, h: 140 }, sparkle: [0.5, 0.4],
        action: { type: 'secret', memory: 'memory-4', text: 'e3.caseFound', emptyText: 'e3.caseEmpty' } },
    ],
    exits: { 'e3-to-e4': { to: 'e4-heart', requires: { solved: 'R4c' }, label: 'transition.floor4' } },
  },

  'e4-heart': {
    id: 'e4-heart', floor: 4,
    background: 'assets/img/rooms/e4-heart.webp',
    task: ['note.r5'],
    props: [],
    hotspots: [
      { id: 'clockface', label: 'Zifferblatt von hinten', shape: { x: 480, y: 20, w: 880, h: 450 }, sparkle: [0.75, 0.3],
        action: { type: 'text', text: 'e4.clockface' } },
      { id: 'heart', label: 'Das Herz der Uhr', shape: { x: 760, y: 480, w: 340, h: 580 }, sparkle: [0.5, 0.25],
        action: closeupAction('c13-heart') },
      { id: 'crank', label: 'Anlasskurbel', shape: { x: 1270, y: 560, w: 410, h: 340 }, sparkle: [0.3, 0.4],
        action: closeupAction('c13-heart') },
      { id: 'bell', label: 'Glocke mit Glockenseil', shape: { x: 240, y: 0, w: 230, h: 380 }, sparkle: [0.5, 0.6],
        action: { type: 'secret', memory: 'memory-5', text: 'e4.bellFound', emptyText: 'e4.bellEmpty' } },
    ],
    exits: {},
  },
};

export const CLOSEUPS = {
  'c7-door': {
    id: 'c7-door', room: 'e0-hall', fit: 'cover', background: 'assets/img/closeups/c7-door.webp', puzzles: ['R1'],
    window: { x: 581, y: 225, w: 707, h: 231 },
    plate: { x: 672, y: 534, w: 526, h: 137 },
    tray: { x: 520, y: 770, w: 880, h: 230 },
    noteCard: { x: 250, y: 100 },
  },
  'c8-shafts': {
    id: 'c8-shafts', room: 'e1-gears', fit: 'safe', background: 'assets/img/closeups/c8-shafts.webp', puzzles: ['R2'],
    dials: [{ x: 515, y: 375 }, { x: 951, y: 375 }, { x: 1381, y: 375 }], dialRadius: 135,
    mounts: [{ x: 510, y: 626 }, { x: 952, y: 626 }, { x: 1387, y: 626 }],
    gearRow: { x: 262, y: 830, w: 470, h: 110 },
    hooks: [{ x: 1095, y: 862 }, { x: 1230, y: 862 }, { x: 1365, y: 862 }, { x: 1507, y: 862 }],
    lever: { x: 760, y: 790, w: 150, h: 170 },
    noteCard: { x: 250, y: 145 },
  },
  'c9-shelf': {
    id: 'c9-shelf', room: 'e2-library', fit: 'safe', background: 'assets/img/closeups/c9-shelf.webp', puzzles: ['R3a'],
    shelves: [{ x: 300, y: 285, w: 382, h: 405 }, { x: 712, y: 285, w: 428, h: 405 }, { x: 1170, y: 285, w: 420, h: 405 }],
    tray: { x: 262, y: 700, w: 1396, h: 280 },
    noteCard: { x: 250, y: 145 },
  },
  'c10-lectern': {
    id: 'c10-lectern', room: 'e2-library', fit: 'safe', background: 'assets/img/closeups/c10-lectern.webp', puzzles: ['R3b'], view: 'lectern',
    rests: [{ x: 337, y: 570 }, { x: 555, y: 570 }, { x: 795, y: 570 }, { x: 1039, y: 570 }, { x: 1260, y: 570 }],
    tray: { x: 420, y: 700, w: 960, h: 280 },
    noteCard: { x: 250, y: 145 },
  },
  'c11-trapdoor': {
    id: 'c11-trapdoor', room: 'e2-library', fit: 'cover', background: 'assets/img/closeups/c11-trapdoor.webp', puzzles: ['R3b'],
    rings: [{ x: 480, y: 425 }, { x: 705, y: 425 }, { x: 930, y: 425 }, { x: 1155, y: 425 }, { x: 1380, y: 425 }], ringRadius: 95,
    knob: { x: 935, y: 735, r: 72 },
  },
  'c12-zenith': {
    id: 'c12-zenith', room: 'e3-observatory', fit: 'cover', background: 'assets/img/closeups/c12-zenith.webp', puzzles: ['R4a', 'R4b', 'R4c'],
    square: { x: 675, y: 245, size: 560 },
    tablet: { x: 1290, y: 120, w: 380, h: 300 },
    lever: { x: 1420, y: 520, w: 210, h: 250 },
    noteCard: { x: 250, y: 120 },
  },
  'c13-heart': {
    id: 'c13-heart', room: 'e4-heart', fit: 'cover', background: 'assets/img/closeups/c13-heart.webp', puzzles: ['R5'],
    center: { x: 958, y: 415 }, radii: { inner: 190, middle: 282, outer: 372 },
    panel: { x: 1415, y: 60, w: 265, h: 760 },
    tray: { x: 245, y: 60, w: 280, h: 760 },
    crank: { x: 1450, y: 840, w: 230, h: 210 },
  },
};
