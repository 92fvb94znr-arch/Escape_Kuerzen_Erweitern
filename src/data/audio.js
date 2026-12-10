// Audioliste. Sprachdateien liegen in assets/audio/voice/ (aufgenommen mit ElevenLabs).
// Nur Einträge mit present: true werden geladen; für eine fehlende Datei present auf false setzen.
// Fehlt eine Datei, zeigt das Spiel nur den Text und kein Lautsprecher-Symbol.
const v = (name) => ({ url: `assets/audio/voice/${name}.mp3`, present: true });
export const VOICE = {
  erz_01_prolog_a: v('erz_01_prolog_a'),
  erz_02_prolog_b: v('erz_02_prolog_b'),
  erz_03_prolog_c: v('erz_03_prolog_c'),
  erz_04_epilog: v('erz_04_epilog'),
  ida_01_zettel: v('ida_01_zettel'),
  ida_02_regal: v('ida_02_regal'),
  ida_03_herz: v('ida_03_herz'),
  ida_04_mitternacht: v('ida_04_mitternacht'),
  ida_05_epilog: v('ida_05_epilog'),
  ida_06_bonus: v('ida_06_bonus'),
  ida_07_erinnerung_1: v('ida_07_erinnerung_1'),
  ida_08_erinnerung_2: v('ida_08_erinnerung_2'),
  ida_09_erinnerung_3: v('ida_09_erinnerung_3'),
  ida_10_erinnerung_4: v('ida_10_erinnerung_4'),
  ida_11_erinnerung_5: v('ida_11_erinnerung_5'),
  // Noch aufzunehmen (Texte: note.r1, note.r2, note.r4); bis dahin present: false
  ida_12_tuer: { ...v('ida_12_tuer'), present: false },
  ida_13_wellen: { ...v('ida_13_wellen'), present: false },
  ida_14_kuppel: { ...v('ida_14_kuppel'), present: false },
};
