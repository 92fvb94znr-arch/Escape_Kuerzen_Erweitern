// Audioliste. Sprachdateien sind optional: Nur Einträge mit present: true werden geladen.
// Wenn du eine Datei nach assets/audio/voice/ legst, setze hier present auf true.
// Fehlt eine Datei, zeigt das Spiel nur den Text und kein Lautsprecher-Symbol.
// Geräusche werden im Prototyp synthetisch erzeugt.
export const VOICE = {
  erz_01_prolog_a: { url: 'assets/audio/voice/erz_01_prolog_a.mp3', present: false },
  erz_02_prolog_b: { url: 'assets/audio/voice/erz_02_prolog_b.mp3', present: false },
  erz_03_prolog_c: { url: 'assets/audio/voice/erz_03_prolog_c.mp3', present: false },
  ida_01_zettel: { url: 'assets/audio/voice/ida_01_zettel.mp3', present: false },
  ida_04_mitternacht: { url: 'assets/audio/voice/ida_04_mitternacht.mp3', present: false },
  ida_07_erinnerung_1: { url: 'assets/audio/voice/ida_07_erinnerung_1.mp3', present: false },
};
