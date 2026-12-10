# Das Mitternachtswerk

Mathematisches Escape-Game für Klasse 5 zu Brüchen: Anteile angeben, Kürzen, Erweitern.
Einzelspiel im Browser, etwa 30 Minuten, für Computer und iPad.

Im Uhrturm der Uhrmacherin Ida Teilmann steht die Zeit still. Fünf Ebenen, sieben Rätsel und drei Herzteile führen hinauf zum Uhrwerk-Herz, das vor Mitternacht wieder laufen muss.

| Ebene | Raum | Rätsel | Mathematik |
|---|---|---|---|
| 0 | Turmhalle | R1 Mosaiktür | Anteile ablesen und kürzen (1/4, 1/3, 5/12) |
| 1 | Zahnradkammer | R2 Wellen und Räder → Herzteil A | Erweitern auf 24stel |
| 2 | Bibliothek | R3a Bücherregal, R3b Losungswort → Herzteil B | Gleichwertige Brüche erkennen, Kürzen |
| 3 | Sternwarte | R4a–c Zenitfenster → Herzteil C | Anteile an Flächen (Sechzehntel) |
| 4 | Uhrwerk-Herz | R5 Drei Ringe | Erweitern auf 12, 24 und 60 Striche |

Danach folgen Finale, Epilog mit Ida und eine Urkunde.

## Starten

**Im Internet (empfohlen):** Das Spiel liegt auf GitHub Pages. Im Repository unter *Settings → Pages* als Quelle „Deploy from a branch“, Branch `main`, Ordner `/ (root)` wählen. Nach ein bis zwei Minuten ist es unter `https://<benutzername>.github.io/Escape_Kuerzen_Erweitern/` erreichbar.

**Auf dem eigenen Rechner:** Die Datei `index.html` lässt sich nicht direkt per Doppelklick öffnen (JavaScript-Module brauchen einen Webserver). Im Projektordner:

    python3 -m http.server 8080

Dann im Browser `http://localhost:8080` öffnen.

**Offline im Unterricht:** Wird das Spiel einmal über GitHub Pages (https) geöffnet und vollständig geladen, speichert der Browser alle Dateien. Danach startet es auch ohne Netz. Auf dem iPad kann man es über *Teilen → Zum Home-Bildschirm* wie eine App ablegen (Vollbild, Querformat).

Systemvoraussetzungen: aktuelles Safari (iPadOS/macOS), Chrome, Edge oder Firefox. Querformat; im Hochformat erscheint ein Hinweis zum Drehen.

## Bedienung

- **Räume erkunden:** Gegenstände antippen oder anklicken. Noch nicht benutzte Stellen funkeln kurz.
- **Gegenstände bewegen** (Scherben, Etiketten, Räder, Bücher, Herzteile), drei Wege:
  ziehen; antippen und dann das Ziel antippen; mit der Tastatur Tab, dann Leertaste oder Enter auf Gegenstand und Ziel.
  Einen eingesetzten Gegenstand nimmt man durch Antippen seines Platzes wieder heraus.
- **Idas Notizbuch** (unten links): Auftrag des Raums, gestufte Hinweise (die nächste Stufe frühestens 90 Sekunden nach der vorigen), Herzteile, Turmkarte (mit „Hierhin gehen“ zu jeder schon besuchten Ebene, etwa um verpasste Erinnerungen nachzuholen), Erinnerungen. Nach zwei Fehlversuchen leuchtet das Notizbuch, wenn ein Hinweis bereitliegt.
- **Idas Notiz** in den Nahansichten öffnet die Rätselnotiz in voller Größe.
- **Zurück** (unten Mitte) verlässt eine Nahansicht.
- **Uhr** (oben Mitte): läuft ab dem Aufheben des Notizbuchs von 23:30 bis Mitternacht, auch wenn der Tab im Hintergrund ist. Nach Mitternacht darf weitergespielt werden (Auszeichnung „Nachtschicht“).
- **Einstellungen** (oben rechts): Ton, reduzierte Bewegung, neues Spiel.
- Fehlversuche sperren ein Rätsel kurz (R1: 10/20/30 s, R2 wie R1, R4 und R5: 5 s).

## Lehrkraft

- Schloss-Symbol oben links, Platzhalter-Code: **1224**
- Funktionen: aktuelles Rätsel überspringen (wird auf der Urkunde vermerkt), Uhr zurücksetzen, Fehlversuche und falsche Eingaben je Rätsel ansehen, Spielstand löschen, Testmodus (zeigt die Hotspots).
- Neuen Code festlegen: `node tools/hash-code.mjs <code>` und das Ergebnis in `src/data/config.js` bei `teacherCodeHash` eintragen.

## Speicherverhalten

- Der Spielstand wird automatisch nach jeder Änderung im Browser gespeichert (`localStorage`, Schlüssel `mitternachtswerk.save`), zusätzlich beim Schließen der Seite.
- Beim nächsten Öffnen bietet der Titel „Weiterspielen“ an. Das Spiel setzt im zuletzt besuchten Raum, im Epilog oder bei der Urkunde fort; Teilschritte innerhalb eines Rätsels (eingesetzte Gegenstände, Zeigerstellungen) bleiben erhalten.
- Gespeichert wird nur im jeweiligen Browser auf dem jeweiligen Gerät. Ein anderes Gerät oder ein anderer Browser beginnt neu.
- Der Stand trägt eine Versionsnummer und eine Prüfsumme. Ist er beschädigt, startet das Spiel neu und legt eine Sicherung unter `mitternachtswerk.save.backup` ab.
- Im privaten Modus mancher Browser ist Speichern nicht möglich; der Titel weist dann darauf hin.

## Musik und Geräusche

Ruhige Klaviermusik (`assets/audio/music/klavier.mp3`, nahtlose Schleife, leise abgemischt) sowie elf Geräusche und eine Turm-Atmosphäre (`assets/audio/sfx/`) wurden mit ElevenLabs erzeugt. Musik lässt sich in den Einstellungen abschalten; während Ida spricht, wird sie am Computer leiser.

## Sprachaufnahmen

15 Aufnahmen liegen in `assets/audio/voice/`: Prolog und Finale (Erzählerin, spielen automatisch) sowie Idas Zettel, Notizen, Erinnerungen und Epilog (Lautsprecher-Knopf; der Epilog startet automatisch, die Mitternachtsansage beim Überziehen der Zeit ebenfalls). Eine Aufnahme ersetzen: Datei gleichen Namens überschreiben und `node tools/build-sw.mjs` ausführen. Fehlt eine Datei, beim Eintrag in `src/data/audio.js` `present: false` setzen; das Spiel zeigt dann nur den Text.

## Entwicklung

    node --test               # Mathematik, Daten und Zusammenhänge prüfen
    node tools/build-sw.mjs   # Offline-Liste nach jeder Dateiänderung neu erzeugen

Es gibt keine Abhängigkeiten und keinen Build-Schritt; das Spiel ist reines HTML, CSS und JavaScript (ES2020-Module).

### Projektstruktur

    index.html                 Bühne (1920 × 1080, skaliert), HUD, Ladeanzeige
    manifest.webmanifest       App-Angaben für „Zum Home-Bildschirm“
    sw.js                      Offline-Speicher (erzeugt von tools/build-sw.mjs)
    src/main.js                Einstieg: Bühne einpassen, Bilder laden, Spiel starten
    src/data/                  Spieldaten: config, puzzles, rooms (Räume, Hotspots, Nahansichten),
                               items (Herzteile, Erinnerungen), texts.de (alle Texte), audio
    src/math/                  Mathematik und Prüflogik je Rätsel; Lösungen werden nie gespeichert,
                               sondern aus den Daten berechnet
    src/core/                  Zustand, Speichern, Spielablauf (flow), Uhr, Hinweise, Eingabe,
                               Ton, Partikel, Bildvorladen, Fehlerbehandlung
    src/ui/                    Bildschirme (screens, ending), Notizbuch, HUD, Dialoge, Bausteine
    src/ui/puzzles/            eine Datei je Rätseloberfläche, Verzeichnis in index.js
    src/styles/game.css        alle Stile
    assets/img/                gemalte Räume, Nahansichten, Gegenstände, Figuren
    assets/fonts/              Cinzel, Atkinson Hyperlegible, Patrick Hand (lokal eingebunden)
    tests/                     node --test
    tools/                     Lehrkraft-Code, Offline-Liste

Ein neues Rätsel braucht: Daten in `src/data/puzzles.js`, Prüflogik in `src/math/`, eine Oberfläche in `src/ui/puzzles/` (Eintrag in `index.js`), eine Nahansicht in `src/data/rooms.js` und Texte in `src/data/texts.de.js`. Der Spielablauf muss dafür nicht geändert werden.

## Bekannte Einschränkungen

- Ton erst nach der ersten Berührung oder dem ersten Klick (Vorgabe der Browser); auf dem iPad muss der Stummschalter aus sein.
- Offline-Betrieb nur nach einem vollständigen Besuch über https; in der Vorschau auf claude.ai gibt es ihn nicht.
- Kein Austausch von Spielständen zwischen Geräten; keine Auswertung für die Lehrkraft über die Urkunde und das Lehrkraft-Menü hinaus.
- Bildschirmleser: Bedienelemente sind beschriftet und per Tastatur erreichbar, die gemalten Räume selbst werden nicht beschrieben.
- Sehr kleine Fenster (unter etwa 700 px Breite) machen Texte schwer lesbar; gedacht ist das Spiel für Laptop, Desktop und iPad im Querformat.
- Drucken der Urkunde nutzt den Druckdialog des Browsers; auf dem iPad über *Teilen → Drucken*.
