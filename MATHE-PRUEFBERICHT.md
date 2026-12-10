# Mathematischer Prüfbericht – Das Mitternachtswerk

Stand: 10.12.2026 · geprüfter Commit: a3e8d24 · Bei der Prüfung wurde nichts verändert; M-01 und M-02 wurden danach auf Freigabe umgesetzt.

## Grundlage und Methode

**Vergleichsgrundlage.** Das freigegebene Rätseldokument (Phase 3, konsolidierte Fassung nach der QS) liegt als Datei weder im Projekt noch in deinem Bilderordner vor. Verglichen wurde deshalb mit den Zahlenwerten und Entscheidungen, die aus Phase 3 festgehalten sind (Raster, Brüche, Bögen, Faktoren, Bücher mit Buchstaben, Fensterstücke, Ringe, Sperrzeiten). **Ein wörtlicher Vergleich der Aufgabentexte mit dem Dokument war nicht möglich.** Für diesen Teil das Dokument bitte noch einmal hochladen oder einfügen.

**Durchgeführte Prüfungen**

| Prüfung | Werkzeug | Ergebnis |
|---|---|---|
| Unabhängige Nachrechnung aller Rätsel mit exakten Brüchen | `tests/e2e/mathqa.py` (Python, eigener Code) | alles korrekt |
| Programmierte Lösungskontrollen gegen unabhängige Wahrheit, **alle** möglichen Eingaben (R3a: alle Einzelfälle + 20 000 Zufallsbelegungen) | `tests/e2e/exhaustive.mjs` | 134 740 Fälle, 0 Abweichungen |
| Bedienung im Spiel: richtige, falsche, leere, unvollständige Eingaben | `tests/e2e/qa.py` (Browser) | bestanden (Laptop und iPad) |
| Übereinstimmung Grafik ↔ Daten (Mosaik, Herzteile, Kreissektoren, Fenster, Anzeigen) | automatische Tests + Sichtprüfung in hoher Auflösung | eine Abweichung (M-01) |
| Hinweise und Notizen nachgerechnet | von Hand | korrekt |

**Rundungen und Einheiten.** In keinem Rätsel kommen Dezimalzahlen, Rundungen oder Einheiten vor. Alle Eingaben sind ganzzahlig oder Zuordnungen; verglichen wird mit exakter Ganzzahlarithmetik (Kreuzprodukt), nicht mit Kommazahlen. Rundungsfehler sind daher ausgeschlossen.

## Bewertung der einzelnen Rätsel

### R1 – Mosaiktür (Turmhalle)
- **Aufgabe:** Fenster aus 12 Scheiben (Raster YBRY / BYYR / RBYB); drei Glasschlüssel in die Schlösser 1/4, 1/3, 5/12.
- **Zahlenwerte:** Rot 3, Blau 4, Gelb 5 von 12 – stimmt mit Phase 3 überein.
- **Lösung:** Rot → 1/4 (3/12), Blau → 1/3 (4/12), Gelb → 5/12. Eindeutig (1 von 6 Belegungen).
- **Kontrolle:** alle 34 möglichen Teil- und Vollbelegungen richtig bewertet; Teilbelegungen lösen keine Prüfung aus.
- **Beweiskarte und Hinweise:** 3/12 = 1/4, 4/12 = 1/3, 5/12 nicht kürzbar – korrekt.
- **Klasse 5:** geeignet (Anteile auszählen, einfaches Kürzen).
- **Bewertung: in Ordnung.**

### R2 – Wellen und Räder (Zahnradkammer)
- **Aufgabe:** Drei Anzeigen mit 24 Strichen, goldene Bögen 18, 20, 16; Etiketten 3/4, 5/6, 2/3, 5/8 (Ablenker); Räder 2, 3, 4, 6, 8.
- **Lösung:** I: 3/4 mit 6 → 18/24; II: 5/6 mit 4 → 20/24; III: 2/3 mit 8 → 16/24. Eindeutig unter allen 9 928 Belegungen; Ablenker 5/8 und die Räder 2, 3 passen nirgends.
- **Kontrolle:** korrekt; Rechnung je Welle wird angezeigt (z. B. 5·3 / 8·3 = 15/24 „passt nicht zum Bogen“).
- **Abweichung M-01 (siehe unten):** Darstellung des goldenen Bogens.
- **Klasse 5:** geeignet (Erweitern auf einen gemeinsamen Nenner, Einmaleins).
- **Bewertung: mathematisch in Ordnung, Darstellung korrigieren (M-01).**

### R3a – Bücherregal (Bibliothek)
- **Aufgabe:** Fächer 1/2, 2/3, 3/4 (je 3 Plätze); 14 Bücher.
- **Lösung:** 1/2: 4/8, 5/10, 7/14 · 2/3: 6/9, 8/12, 10/15 · 3/4: 9/12, 12/16, 6/8. Jedes Buch passt in höchstens ein Fach, jedes Fach bekommt genau 3. Alle Fachbücher müssen gekürzt werden.
- **Fremde:** 3/5, 5/8, 4/9, 7/12, 10/16 – keine davon gleicht einem Fach.
- **Kontrolle:** korrekt; ein Fach rastet nur mit genau den drei richtigen Büchern ein.
- **Gute Fallen:** 8/12 und 9/12 sehen ähnlich aus; 7/12 liegt neben 2/3 und 3/4.
- **Klasse 5:** geeignet (Kürzen mit Teilern bis 5).
- **Bewertung: in Ordnung.**

### R3b – Losungswort (Falltür)
- **Aufgabe:** Fremde nach Nennern ordnen, Buchstaben ergeben das Wort.
- **Lösung:** 5 (S), 8 (T), 9 (E), 12 (R), 16 (N) → STERN. Die Nenner sind verschieden, die Reihenfolge ist eindeutig.
- **Kontrolle:** alle 676 Varianten der ersten beiden Buchstaben und Schreibweisen geprüft; Groß-/Kleinschreibung und Leerzeichen spielen keine Rolle, STERNE, NRETS, STER usw. werden abgelehnt.
- **Hinweis M-02 (gering):** Wer die Fremden vorher kürzt, erhält 10/16 = 5/8. Dann haben zwei Bücher den Nenner 8, und die Reihenfolge ist nicht mehr eindeutig. Idas Notiz sagt „nach ihren Nennern“, Hinweis 2 präzisiert „nach der unteren Zahl“.
- **Klasse 5:** geeignet.
- **Bewertung: in Ordnung, kleine Unschärfe im Notiztext (M-02).**

### R4a–c – Zenitfenster (Sternwarte)
- **Aufgabe:** Quadrat 4 × 4 aus sechs Glasstücken: zwei Dreiecke A, B (je 4 Kästchen), Quadrat C (4), Rechteck D (2), Quadrate E, F (je 1). Summe 16.
- **Lösungen:**
  - R4a 3/8 = 6/16: AD, BD, CD, AEF, BEF, CEF (6 Lösungen)
  - R4b 5/16: AE, AF, BE, BF, CE, CF (6 Lösungen)
  - R4c 3/4 = 12/16, C dunkel: nur ABDEF (eindeutig)
- **Kontrolle:** alle 64 Kombinationen je Aufgabe richtig bewertet, auch die Rückmeldungen „zu wenig“, „zu viel“ und „Quadrat muss dunkel bleiben“.
- **Alternative Lösungen:** Bei R4a und R4b sind die mehrfachen Lösungen beabsichtigt: Es zählt der Flächenanteil, nicht ein bestimmtes Stück. Das ist so in den Tests festgelegt. Bitte bestätigen, dass das dem Rätseldokument entspricht.
- **Voraussetzung (M-03, Hinweis):** Die Dreiecke lassen sich nicht durch Auszählen ganzer Kästchen bestimmen. Man braucht die Idee „Diagonale halbiert ein Rechteck aus 2 × 4 Kästchen“. Eine Flächenformel ist dafür nicht nötig, und der Hinweis zu R4c („Wie viele Kästchen haben die beiden Dreiecke zusammen?“) und die Kästchenzahlen auf Stufe 3 helfen. Für Klasse 5 anspruchsvoll, aber machbar.
- **Bewertung: in Ordnung.**

### R5 – Uhrwerk-Herz
- **Aufgabe:** Herzteile 14/20 (Zahnrad, 14 von 20 Zähnen golden), 6/16 (6 von 16 Fliesen blau), 10/12 (10 von 12 Sternen leuchtend); Ringe mit 12, 24, 60 Strichen.
- **Lösung:** Innenring (12): 10/12 → Zeiger 10 · Mittelring (24): 6/16 = 3/8 = 9/24 → Zeiger 9 · Außenring (60): 14/20 = 42/60 → Zeiger 42. Eindeutig unter allen 103 680 Kombinationen aus Zuordnung und Zeigerstellung.
- **Warum eindeutig:** 6/16 passt nur auf 24, 14/20 nur auf 60; 10/12 bleibt für den Innenring.
- **Grafiken:** Zähne, Fliesen und Sterne stimmen mit den Brüchen überein (automatischer Test und Sichtprüfung).
- **Kontrolle:** korrekt; ab dem 2. Fehlversuch „x von 3 Ringen stehen richtig“ (geprüft).
- **Klasse 5:** anspruchsvollster Schritt ist 6/16 → 9/24 (erst kürzen, dann erweitern). Hinweis 3 sagt genau das. Geeignet als Abschlussrätsel.
- **Bewertung: in Ordnung.**

## Abweichungen und Korrekturvorschläge

| ID | Rätsel | Befund | Schwere | Vorschlag | Status |
|---|---|---|---|---|---|
| M-01 | R2 | Aufgabe und Hinweis 1 sprechen von „24 Strichen, davon golden“. Seit einer Kontrastverbesserung in Phase 5 sind aber alle Striche dunkel und nur der **Bogen** golden. Auf dem goldenen Bogen von Welle I liegen 19 Striche (Strich 0 bis 18), nicht 18. Wer Striche zählt, kommt auf 19/24. | mittel | Wieder goldene Striche zeigen: Die Striche 1 bis 18 golden (bei II: 1–20, bei III: 1–16), Strich 0 oben bleibt als dunkle Startmarke. Dann stimmen „24 Striche“, „18 golden“ und der Bogen überein. | nach Freigabe umgesetzt; im Spiel gezählt: 18, 20, 16 goldene von je 24 Strichen |
| M-02 | R3b | Werden die Fremden zuerst gekürzt, haben 5/8 und 10/16 denselben Nenner, und die Reihenfolge ist nicht eindeutig. | gering | Idas Notiz ergänzen: „… wenn man sie nach den Nennern ordnet, **so wie sie auf den Buchrücken stehen**, vom kleinsten zum größten.“ | nach Freigabe umgesetzt (Sprachaufnahme ida_02_regal enthält noch den alten Text) |
| M-03 | R4 | Die Fläche der Dreiecke ist nur über „halbes Rechteck“ erschließbar. | Hinweis | Keine Änderung nötig; im Unterricht ggf. vorab an einem Beispiel zeigen. | – |

## Nicht geprüft

- Wortlaut aller Aufgaben- und Hinweistexte gegen das freigegebene Rätseldokument (Dokument nicht verfügbar).
- Einordnung in den sächsischen Lehrplan im Einzelnen; bewertet wurde der mathematische Anspruch der einzelnen Schritte.
