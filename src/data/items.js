// Gegenstände, Herzteile und Erinnerungsblätter.
export const ITEMS = {
  notebook: { id: 'notebook', image: 'assets/img/items/notebook-closed.webp', name: 'ui.notebook' },
};

// Herzteile: Darstellung als Vektorgrafik (src/ui/fragments.js), "counts" = markierter Teil / Ganzes
export const HEART_SLOTS = [
  { id: 'fragmentA', key: 'A', kind: 'gear', counts: [14, 20], label: 'fragment.A.label', name: 'fragment.A.name', floor: 1 },
  { id: 'fragmentB', key: 'B', kind: 'tiles', counts: [6, 16], label: 'fragment.B.label', name: 'fragment.B.name', floor: 2 },
  { id: 'fragmentC', key: 'C', kind: 'stars', counts: [10, 12], label: 'fragment.C.label', name: 'fragment.C.name', floor: 3 },
];

export const MEMORIES = [
  { id: 'memory-1', title: 'memory.1.title', text: 'memory.1', voice: 'ida_07_erinnerung_1' },
  { id: 'memory-2', title: 'memory.2.title', text: 'memory.2', voice: 'ida_08_erinnerung_2' },
  { id: 'memory-3', title: 'memory.3.title', text: 'memory.3', voice: 'ida_09_erinnerung_3' },
  { id: 'memory-4', title: 'memory.4.title', text: 'memory.4', voice: 'ida_10_erinnerung_4' },
  { id: 'memory-5', title: 'memory.5.title', text: 'memory.5', voice: 'ida_11_erinnerung_5' },
];
