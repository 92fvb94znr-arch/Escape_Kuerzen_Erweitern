# QA-Bericht Phase 6 – Das Mitternachtswerk

Stand: 10.12.2026 · Commit nach diesem Bericht · Testumgebung: Chrome (Chromium-Engine) über Playwright, Laptop 1280 × 720 (Maus) und iPad-Größe 1024 × 768 (Touch-Simulation)

## 1. Was tatsächlich getestet wurde

| Bereich | Art | Ergebnis |
|---|---|---|
| Mathematik aller Rätsel | eigenes Python-Skript mit exakten Brüchen, unabhängig vom Spielcode; alle Belegungen durchprobiert | korrekt, R1/R2/R4c/R5 eindeutig, R4a/b je 6 gültige Lösungen (alle werden angenommen), R3 ergibt STERN |
| Daten, Texte, Bilder | `node --test` (22 Prüfungen) | bestanden |
| Durchspielen Start → Urkunde | automatisiert, Laptop und iPad, mit Fehlversuchen | bestanden, keine JS-Fehler |
| Einzeltests je Bereich | `tests/e2e/qa.py`, 129 Prüfungen Laptop, 127 iPad (ohne Tastatur) | alle bestanden nach den Korrekturen unten |
| Offline-Betrieb | Service Worker auf localhost registriert, Netz getrennt, neu geladen | Spiel startet offline |

Geprüft wurden u. a.: ungültige Namen (leer, Leerzeichen, Ziffern, HTML, Emoji), leere und unvollständige Abgaben bei jedem Rätsel, falsche Lösungen, Sperrzeiten 10/20 s (R1, R2) und 5 s (R4, R5), Sperre der Bedienung während der Sperrzeit, alternative Lösungen bei R4a/R4b, Rückwärtsdrehen über A/0, Tausch und Zurücklegen von Gegenständen, alle drei Hinweisstufen mit 90-s-Wartezeit (Uhr vorgespult), Leuchten des Notizbuchs, Neuladen mitten in jedem Rätsel, während der Herzteil-Anzeige und im Finale, beschädigte, veraltete und unvollständige Spielstände, Neues Spiel (Einstellungen und Urkunde), Lehrkraft-Code und Überspringen aller acht Rätsel hintereinander, Uhr (Warnung ab Minute 25, Mitternacht, Weiterlaufen nach Neuladen), Auszeichnungen auf der Urkunde, Hochformat-Hinweis, Bedienung per Tastatur, Laden der Sprachaufnahmen, Ton aus.

## 2. Was nicht getestet werden konnte

- **Safari / iPadOS:** Die WebKit-Engine ließ sich in der Testumgebung nicht installieren (Download gesperrt). Alle Tests liefen in Chrome. Safari-Eigenheiten sind nur über den Code berücksichtigt (z. B. kein `structuredClone`, keine Mischmodi, Schriftgröße im Namensfeld gegen Zoom).
- **Echtes Touch-Gerät:** Touch wurde simuliert (Tippen, Antippen + Ziel). Echtes Ziehen mit dem Finger, Mehrfingergesten und Bildschirmrotation am Gerät nicht.
- **Hörbarer Ton:** Geprüft ist, dass alle Aufnahmen laden und dekodiert werden; ob sie richtig klingen und zur richtigen Zeit hörbar sind, nicht.
- **Drucken der Urkunde:** Druckansicht (CSS) vorhanden, Ausdruck nicht geprüft.
- **GitHub Pages:** Offline-Betrieb nur auf localhost geprüft, nicht unter der echten https-Adresse.
- **Leistung auf älteren iPads.**

## 3. Fehlerliste

| ID | Bereich | Beschreibung | Reproduktion | Schwere | Ursache | Lösung | Status |
|---|---|---|---|---|---|---|---|
| F-01 | R4 Sternwarte, Hinweise | Kreidegitter (Stufe 2) und Kästchenzahlen (Stufe 3) erscheinen erst nach Verlassen und erneutem Öffnen des Fensters | Zenitfenster öffnen → Notizbuch → Hinweis 2 aufdecken → schließen: kein Gitter | mittel | Die Oberfläche liest die Hinweisstufe nur beim Aufbau | Nahansicht wird nach dem Schließen des Notizbuchs neu aufgebaut, wenn ein Hinweis aufgedeckt wurde (allgemein für alle Rätsel) | behoben, erneut getestet |
| F-02 | R4 Sternwarte | Während der Sperrzeit ließen sich Glasstücke per Tastatur umschalten | Falsch ausrichten → Tab auf ein Glasstück → Enter | gering | Sperre nur über Nebel-Overlay (Maus/Touch), nicht in der Umschaltfunktion | Umschalten prüft die Sperre | behoben, erneut getestet |
| F-03 | R3a Bibliothek | Nach dem Lösen sprang das Spiel nach 1,6 s in den Raum; die leuchtenden „Fremden“ und die Meldung verschwanden fast sofort | Regal vollständig sortieren | gering | Rätsel ohne Ausgang kehrte immer in den Raum zurück | R3a bleibt in der Nahansicht (`onSolve.stay`), Fremde leuchten, Meldung bleibt 6 s | behoben, erneut getestet |
| F-04 | R4 Sternwarte, Laptop | Uhrzeit-Anzeige des HUD überlappte den oberen Rahmen des Fensters | Zenitfenster am Laptop öffnen | gering | Fenster zu weit oben platziert | Fenster 45 Punkte tiefer | behoben, Sichtprüfung Laptop und iPad |
| F-05 | R4 Sternwarte | Kreidegitter verdeckte die Bleistege; Grenzen der Glasstücke schwer erkennbar | Hinweis 2 aufdecken | gering | Gitter lag über den Umrissen | Umrisse als eigene Ebene über Gitter und Zahlen | behoben, Sichtprüfung |
| F-06 | Text R5 | Idas Notiz sprach plötzlich mehrere Personen an („Stellt jeden Zeiger …“), sonst „du“ | Uhrwerk-Herz → Notizbuch → Auftrag | gering | Tippfehler | „Stell jeden Zeiger …“ (Mathematik unverändert) | behoben |

Kritische Fehler (Absturz, Softlock, falsche Mathematik, Datenverlust) wurden nicht gefunden.

## 4. Nachträglich umgesetzt (nach Rückfrage)

| ID | Änderung | Test |
|---|---|---|
| O-01 | Rückweg über die Turmkarte: Jede schon besuchte Ebene hat dort den Knopf „Hierhin gehen“ (auch aus einer Nahansicht). Der Schacht fährt dann abwärts. Gelöste Türen führen wie gewohnt wieder hinauf; der Fortschritt bleibt erhalten. | Abstieg aus der Sternwarte in die Zahnradkammer, verpasste Erinnerung 2 nachträglich gefunden, über Luke und Karte zurück, Neuladen danach, keine Knöpfe ohne besuchte Ebenen (Laptop und iPad) |
| O-02 | Namensfeld erlaubt Apostroph (' und ’), nicht am Anfang. Fehlermeldung angepasst. | „D'Angelo“ angenommen; alle ungültigen Namen weiter abgelehnt |
| O-03 | R3b ohne Sperrzeit | bleibt so (26⁵ Möglichkeiten) |

## 5. Tests wiederholen

    node --test                                   # Mathematik und Daten
    python3 tests/e2e/mathqa.py                   # unabhängige Nachrechnung in Python
    node tests/e2e/exhaustive.mjs                 # alle Eingaben gegen die Lösungskontrollen
    python3 -m http.server 8765 &                 # im Projektordner
    python3 tests/e2e/qa.py 1280 720 laptop        # braucht: pip install playwright && playwright install chromium
    python3 tests/e2e/qa.py 1024 768 ipad
