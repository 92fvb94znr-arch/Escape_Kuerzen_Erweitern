// Zentrale Einstellungen. Hier können Lehrkräfte Zeiten und den Lehrkraft-Code anpassen.
export const CONFIG = {
  stage: { width: 1920, height: 1080, safeWidth: 1440 },
  clock: {
    startHour: 23,
    startMinute: 30,
    durationMinutes: 30,
    bellAtMinutes: [15, 20, 25, 29], // Spielminuten nach Start: 23:45, 23:50, 23:55, 23:59
    warnFromMinute: 25,              // ab 23:55 glimmt die Turmuhr kupfern
    stutterFromMinute: 20,           // ab 23:50 Zeitstocken
  },
  hints: {
    delayBetweenLevelsMs: 90_000,    // Stufe n+1 frühestens 90 s nach Stufe n
    glowAfterFails: 2,
  },
  // Lehrkraft-Code: gespeichert wird nur eine Prüfsumme von "mitternachtswerk:" + Code.
  // Platzhalter-Code im Prototyp: 1224. Neuen Wert mit tools/hash-code.mjs erzeugen.
  teacherCodeHash: 'e76480b3',
  saveKey: 'mitternachtswerk.save',
  saveVersion: 1,
  playerName: { maxLength: 20, pattern: /^[A-Za-zÄÖÜäöüßÀ-ÿ][A-Za-zÄÖÜäöüßÀ-ÿ '’\-]{0,19}$/ },
};
