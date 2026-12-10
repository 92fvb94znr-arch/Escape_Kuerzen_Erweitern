# Das Mitternachtswerk – Prototyp

Mathematisches Escape-Game für Klasse 5 (Anteile, Kürzen, Erweitern). Dieser Prototyp enthält Startbildschirm, Prolog, die Turmhalle mit dem Rätsel R1 (Mosaiktür), Idas Notizbuch mit Hinweisen und den Übergang zur Zahnradkammer.

## Starten
Das Spiel braucht einen Webserver (direktes Öffnen der Datei funktioniert wegen der JavaScript-Module nicht):

    python3 -m http.server 8080

Dann im Browser `http://localhost:8080` öffnen.

## Lehrkraft
- Schloss-Symbol oben links, Platzhalter-Code: **1224**
- Neuen Code festlegen: `node tools/hash-code.mjs <code>` und das Ergebnis in `src/data/config.js` bei `teacherCodeHash` eintragen.

## Sprachaufnahmen
MP3-Dateien mit den Namen aus `src/data/audio.js` nach `assets/audio/voice/` legen und dort beim jeweiligen Eintrag `present: true` setzen. Fehlt eine Datei, zeigt das Spiel nur den Text.

## Tests
    node --test

## Aufbau
- `src/data/` Spieldaten und Texte
- `src/math/` Mathematik und Prüflogik (keine gespeicherten Lösungen)
- `src/core/` Spielmechanik
- `src/ui/` Oberfläche
- `assets/` Bilder, Schriften, Audio
