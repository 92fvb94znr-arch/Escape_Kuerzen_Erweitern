"""Systematische QA: jede Prüfung meldet PASS/FAIL mit Befund. Aufruf: python3 qa.py <w> <h> <tag> [szenarien...]"""
import asyncio, sys, os, json, traceback
from playwright.async_api import async_playwright

W, H, TAG = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
ONLY = sys.argv[4:]
OUT = f'qa-ergebnisse/{TAG}/'; os.makedirs(OUT, exist_ok=True)
URL = 'http://localhost:8765/index.html'
RESULTS = []

def rec(scn, name, ok, info=''):
    RESULTS.append((scn, name, ok, info)); print(f"{'PASS' if ok else 'FAIL'} [{scn}] {name} {info}", flush=True)

class G:
    def __init__(s, pg, errs): s.pg, s.errs = pg, errs
    async def click(s, sel, wait=350):
        loc = s.pg.locator(sel).first
        if TAG == 'ipad': await loc.tap(force=True)
        else: await loc.click(force=True)
        await s.pg.wait_for_timeout(wait)
    async def disp(s, sel, wait=200):
        await s.pg.locator(sel).first.dispatch_event('click'); await s.pg.wait_for_timeout(wait)
    async def drag(s, src, dst, wait=350):
        if TAG == 'ipad': await s.click(src, 150); await s.click(dst, wait); return
        a = await s.pg.locator(src).first.bounding_box(); z = await s.pg.locator(dst).first.bounding_box()
        await s.pg.mouse.move(a['x'] + a['width'] / 2, a['y'] + a['height'] / 2); await s.pg.mouse.down()
        await s.pg.mouse.move(z['x'] + z['width'] / 2, z['y'] + z['height'] / 2, steps=8); await s.pg.mouse.up()
        await s.pg.wait_for_timeout(wait)
    async def hs(s, label, wait=900):
        await s.click(f'button.hotspot[aria-label^="{label}"]', wait)
        # Neue Aufgabe: Idas Notiz erscheint zuerst; schließen, damit das Rätsel bedienbar ist
        if await s.pg.locator('.screen.closeup').count() and await s.visible('.note-card .btn-brass'):
            s.notes = getattr(s, 'notes', []) + [label]; await s.click('.note-card .btn-brass', 400)
    async def st(s): return await s.pg.evaluate("import('/src/core/state.js').then(m => JSON.parse(JSON.stringify(m.store.state)))")
    async def saved(s): return await s.pg.evaluate("(() => { const x = localStorage.getItem('mitternachtswerk.save'); return x ? JSON.parse(x).data : null })()")
    async def caption(s): return (await s.pg.locator('#caption').inner_text()).strip() if await s.pg.locator('#caption.show').count() else ''
    async def shot(s, name): await s.pg.screenshot(path=OUT + name + '.png')
    async def visible(s, sel): return await s.pg.locator(sel).first.is_visible() if await s.pg.locator(sel).count() else False

    async def teleport(s, room, solved=(), inventory=('notebook',), extra='', found=()):
        """Spielstand über das Spiel selbst erzeugen (createInitialState + saveGame) und über „Weiterspielen“ laden."""
        js = f"""(async () => {{
          const st = await import('/src/core/state.js'); const sv = await import('/src/core/save.js');
          const x = st.createInitialState(); x.player = 'Test'; x.phase = 'room'; x.room = {json.dumps(room)};
          x.solved = {json.dumps(list(solved))}; x.inventory = {json.dumps(list(inventory))}; x.found = {json.dumps(list(found))};
          x.visited = ['e0-hall', x.room]; x.clock.startedAt = Date.now(); x.flags.prologDone = true; x.flags.tipShown = true;
          {extra}
          st.store.replace(x); sv.saveGame(x, true); }})()"""
        await s.pg.evaluate(js); await s.pg.reload(); await s.pg.wait_for_timeout(1300)
        await s.click('.continue', 1300)

async def new_page(b):
    ctx = await b.new_context(viewport={'width': W, 'height': H}, has_touch=(TAG == 'ipad'), is_mobile=False)
    pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'favicon' not in m.text else None)
    await pg.clock.install()
    await pg.goto(URL); await pg.wait_for_timeout(900); await pg.evaluate('localStorage.clear()'); await pg.reload(); await pg.wait_for_timeout(1300)
    return ctx, G(pg, errs)

# ------------------------------------------------------------------ Szenarien
async def s_start(g):
    sc = 'Start'
    for name, val in [('leer', ''), ('nur Leerzeichen', '   '), ('Ziffern', '1x'), ('Sonderzeichen', '<b>Mia</b>'), ('Emoji', '🙂')]:
        await g.pg.fill('#player-name', val); await g.click('form button[type=submit]', 300)
        err = (await g.pg.locator('#name-error').inner_text()).strip()
        rec(sc, f'Name ungültig ({name}) abgelehnt', bool(err) and await g.visible('#player-name'), repr(err[:40]))
    ml = await g.pg.get_attribute('#player-name', 'maxlength'); rec(sc, 'Name hat Höchstlänge', ml is not None, ml)
    await g.pg.fill('#player-name', "D'Angelo"); await g.click('form button[type=submit]', 600)
    rec(sc, 'Name mit Apostroph angenommen', (await g.saved() or {}).get('player') == "D'Angelo")
    await g.pg.evaluate('localStorage.clear()'); await g.pg.reload(); await g.pg.wait_for_timeout(1300)
    await g.pg.fill('#player-name', 'Lea-Marie Özil'); await g.click('form button[type=submit]', 1000)
    ok = await g.visible('.prolog-text'); s = await g.saved()
    rec(sc, 'gültiger Name (Bindestrich, Umlaut, Leerzeichen) startet Prolog', ok and s and s['player'] == 'Lea-Marie Özil', s and s['player'])
    for i in range(3): await g.click('.prolog-actions .btn-brass', 400)
    await g.pg.wait_for_timeout(800)
    rec(sc, 'Prolog führt in die Turmhalle', await g.visible('.room-e0-hall'))
    rec(sc, 'Uhr läuft vor dem Notizbuch noch nicht', (await g.st())['clock']['startedAt'] is None)
    await g.hs('Werkstatttür', 600); c = await g.caption()
    rec(sc, 'Tür ohne Notizbuch gesperrt, mit Meldung', 'Notizbuch' in c or len(c) > 5, c[:60])
    await g.hs('Notizbuch', 800); s = await g.st()
    rec(sc, 'Notizbuch aufgehoben, Uhr startet', 'notebook' in s['inventory'] and s['clock']['startedAt'] is not None)
    await g.hs('Fußmatte', 1500); rec(sc, 'Erinnerung 1 findbar', 'memory-1' in (await g.st())['found'] and await g.visible('.note-card'))
    await g.click('.note-card .btn-brass', 400)
    await g.hs('Fußmatte', 600); rec(sc, 'Erinnerung nicht doppelt', (await g.st())['found'].count('memory-1') == 1)

async def s_r1(g):
    sc = 'R1'
    await g.teleport('e0-hall')
    await g.hs('Werkstatttür', 900)
    await g.drag('.shard-red', '.keyhole >> nth=1'); await g.drag('.shard-blue', '.keyhole >> nth=0')
    s = await g.st(); rec(sc, 'Teilbelegung: keine Prüfung, kein Fehlversuch', s['puzzles']['R1']['fails'] == 0)
    await g.drag('.shard-yellow', '.keyhole >> nth=2', 1500)
    s = await g.st(); p = s['puzzles']['R1']; lock = (p['lockUntil'] - await g.pg.evaluate('Date.now()')) / 1000
    rec(sc, 'falsche Lösung: Fehlversuch + Sperre ~10 s', p['fails'] == 1 and 8 < lock <= 10.5, f'fails={p["fails"]} lock={lock:.1f}')
    rec(sc, 'falsches Paar protokolliert', len(p['wrong']) > 0, str(p['wrong'][:2]))
    await g.pg.clock.fast_forward(11000); await g.pg.wait_for_timeout(400)
    for c, i in [('yellow', 0), ('red', 1), ('blue', 2)]: await g.drag(f'.shard-{c}', f'.keyhole >> nth={i}', 250)
    await g.pg.wait_for_timeout(1500)
    lock = ((await g.st())['puzzles']['R1']['lockUntil'] - await g.pg.evaluate('Date.now()')) / 1000
    rec(sc, '2. Fehlversuch: Sperre ~20 s', 18 < lock <= 20.5, f'{lock:.1f}')
    await g.pg.clock.fast_forward(21000); await g.pg.wait_for_timeout(400)
    for c, i in [('red', 0), ('blue', 1), ('yellow', 2)]: await g.drag(f'.shard-{c}', f'.keyhole >> nth={i}', 250)
    await g.pg.wait_for_timeout(4500)
    rec(sc, 'richtige Lösung: Beweiskarte mit Kürzungen', await g.visible('.proof-actions .btn-brass'))
    await g.click('.proof-actions .btn-brass', 7500)
    rec(sc, 'Freischaltung: Übergang in Zahnradkammer', (await g.st())['room'] == 'e1-gears' and await g.visible('.room-e1-gears'))

async def s_r2(g):
    sc = 'R2'
    await g.teleport('e1-gears', ['R1'])
    await g.hs('Deckenluke', 600); rec(sc, 'Luke vor Lösung gesperrt', 'hängt fest' in await g.caption())
    await g.hs('Messinggehäuse', 1000)
    await g.click('.gs-lever', 800); c = await g.caption()
    rec(sc, 'leerer Versuch: Hinweis, kein Fehlversuch', (await g.st())['puzzles']['R2']['fails'] == 0 and 'Etikett' in c, c[:50])
    await g.drag('.gs-tag[aria-label$="3/4"]', '.gs-tagslot >> nth=0'); await g.drag('.gs-gear[aria-label$=" 6"]', '.gs-mount >> nth=0')
    await g.click('.gs-lever', 800)
    rec(sc, 'unvollständig (1 von 3): kein Fehlversuch', (await g.st())['puzzles']['R2']['fails'] == 0)
    # Rad in Etikettfassung? (falscher Typ)
    await g.drag('.gs-gear[aria-label$=" 2"]', '.gs-tagslot >> nth=1', 300)
    s = await g.st(); rec(sc, 'Rad passt nicht in Etikettfassung', s['puzzles']['R2']['tags']['s2'] is None)
    for t, gg, i in [('5/8', '3', 1), ('2/3', '8', 2)]:
        await g.drag(f'.gs-tag[aria-label$="{t}"]', f'.gs-tagslot >> nth={i}'); await g.drag(f'.gs-gear[aria-label$=" {gg}"]', f'.gs-mount >> nth={i}')
    await g.click('.gs-lever', 1500)
    p = (await g.st())['puzzles']['R2']; ok_cnt = await g.pg.locator('.gs-result.ok').count(); bad = await g.pg.locator('.gs-result.bad').count()
    rec(sc, 'falsch: Fehlversuch, Rechnung je Welle (2 ok, 1 falsch)', p['fails'] == 1 and ok_cnt == 2 and bad == 1, f'ok={ok_cnt} bad={bad}')
    txt = await g.pg.locator('.gs-result.bad').inner_text(); rec(sc, 'Rechnung 5·3 / 8·3 = 15/24 angezeigt', '15' in txt and '24' in txt, txt.replace('\n', ' '))
    await g.click('.gs-tagslot >> nth=1', 300); rec(sc, 'während Sperre nichts veränderbar', (await g.st())['puzzles']['R2']['tags']['s2'] == 't4')
    await g.pg.clock.fast_forward(11000); await g.pg.wait_for_timeout(400)
    await g.click('.gs-tagslot >> nth=1', 300); await g.click('.gs-mount >> nth=1', 300)
    await g.drag('.gs-tag[aria-label$="5/6"]', '.gs-tagslot >> nth=1'); await g.drag('.gs-gear[aria-label$=" 4"]', '.gs-mount >> nth=1')
    # Zwischenstand speichern/neu laden
    await g.pg.reload(); await g.pg.wait_for_timeout(1300); await g.click('.continue', 1200); await g.hs('Messinggehäuse', 1000)
    s = (await g.st())['puzzles']['R2']; rec(sc, 'Neuladen erhält Etiketten und Räder', s['tags'] == {'s1': 't1', 's2': 't2', 's3': 't3'} and s['gears'] == {'s1': 'g6', 's2': 'g4', 's3': 'g8'}, str(s['tags']))
    await g.click('.gs-lever', 3500)
    rec(sc, 'richtig: gelöst, Herzteil A angezeigt', await g.visible('.fragment-reveal') and 'fragmentA' in (await g.st())['inventory'])
    await g.pg.reload(); await g.pg.wait_for_timeout(1300); await g.click('.continue', 1300)
    rec(sc, 'Neuladen während Herzteil-Anzeige: Raum, kein Verlust', (await g.st())['room'] == 'e1-gears' and 'fragmentA' in (await g.st())['inventory'])
    await g.hs('Deckenluke', 7000)
    rec(sc, 'Freischaltung nach Neuladen über Luke', (await g.st())['room'] == 'e2-library')

async def s_r3(g):
    sc = 'R3'
    await g.teleport('e2-library', ['R1', 'R2'], ['notebook', 'fragmentA'])
    await g.hs('Falltür', 1000)
    rec(sc, 'Falltür von Anfang an bedienbar (Ringe)', await g.pg.locator('.lr-ring').count() == 5)
    await g.click('.lr-knob', 1200); p = (await g.st())['puzzles']['R3b']
    rec(sc, 'leere Eingabe AAAAA: falsch, gezählt', p['fails'] == 1 and 'AAAAA' in p['wrong'])
    await g.click('.lr-arrow.down >> nth=0', 100)
    rec(sc, 'Ring rückwärts: A → Z', (await g.st())['puzzles']['R3b']['letters'][0] == 25)
    await g.click('.hud-back', 900)
    await g.hs('Lesepult', 900); rec(sc, 'Lesepult vor R3a: Hinweistext', await g.visible('.lc-empty')); await g.click('.hud-back', 900)
    await g.hs('Bücherregal', 1000)
    for b in ['6/8', '9/12', '12/16']: await g.drag(f'.bs-tray .book[aria-label^="Buch {b},"]', '.bs-shelf >> nth=2', 250)
    await g.drag('.bs-tray .book[aria-label^="Buch 8/12,"]', '.bs-shelf >> nth=2', 400)
    c = await g.caption(); rec(sc, '4. Buch in fertiges Fach abgewiesen', (await g.st())['puzzles']['R3a']['placement'].get('b08') is None, c[:40])
    rec(sc, 'fertiges Fach rastet ein (golden)', await g.pg.locator('.bs-shelf.done').count() == 1)
    await g.drag('.bs-tray .book[aria-label^="Buch 7/12,"]', '.bs-shelf >> nth=0', 300)
    await g.drag('.bs-tray .book[aria-label^="Buch 3/5,"]', '.bs-shelf >> nth=0', 300)
    await g.drag('.bs-tray .book[aria-label^="Buch 4/9,"]', '.bs-shelf >> nth=0', 300)
    await g.drag('.bs-tray .book[aria-label^="Buch 4/8,"]', '.bs-shelf >> nth=0', 300)
    c = await g.caption(); n0 = sum(1 for v in (await g.st())['puzzles']['R3a']['placement'].values() if v == 'h1')
    rec(sc, 'Fach mit 3 falschen Büchern nimmt kein 4. auf', n0 == 3, c[:40])
    for b in ['7/12', '3/5', '4/9']: await g.drag(f'.bs-shelf .book[aria-label^="Buch {b},"]', '.bs-tray', 250)
    pl = (await g.st())['puzzles']['R3a']['placement']; rec(sc, 'Bücher zurück in die Ablage', all(k not in pl for k in ['b05', 'b02', 'b10']), str(pl))
    for sh, bs in [(0, ['4/8', '5/10', '7/14']), (1, ['6/9', '8/12', '10/15'])]:
        for b in bs: await g.drag(f'.bs-tray .book[aria-label^="Buch {b},"]', f'.bs-shelf >> nth={sh}', 250)
    await g.pg.wait_for_timeout(2600); await g.shot('r3a_end')
    s = await g.st()
    rec(sc, 'R3a gelöst, Nahansicht bleibt, 5 Fremde leuchten', 'R3a' in s['solved'] and await g.pg.locator('.bs-tray .book.stranger').count() == 5 and 'Fremden' in await g.caption())
    await g.click('.hud-back', 900)
    rec(sc, 'R3a gibt kein Herzteil und keinen Ausgang', s['room'] == 'e2-library' and 'fragmentB' not in s['inventory'])
    await g.hs('Lesepult', 900)
    for i, b in enumerate(['10/16', '3/5']): await g.drag(f'.lc-tray .book[aria-label^="Buch {b},"]', f'.lc-rest >> nth={i}', 250)
    await g.drag('.lc-tray .book[aria-label^="Buch 5/8,"]', '.lc-rest >> nth=0', 300)
    l = (await g.st())['puzzles']['R3b']['lectern']; rec(sc, 'Lesepult: Tausch beim Ablegen auf belegten Platz', l.get('b07') == 0, str(l))
    await g.pg.reload(); await g.pg.wait_for_timeout(1300); await g.click('.continue', 1200)
    rec(sc, 'Neuladen erhält Lesepult und Regal', (await g.st())['puzzles']['R3b']['lectern'] == l and 'R3a' in (await g.st())['solved'])
    await g.hs('Falltür', 1000)
    # Wort STERN: Ring 1 steht auf Z(25) -> S(18): 7 zurück
    for _ in range(7): await g.click('.lr-arrow.down >> nth=0', 15)
    for i, k in enumerate([19, 4, 17, 13], start=1):
        for _ in range(k): await g.click(f'.lr-arrow.up >> nth={i}', 15)
    word = await g.pg.locator('.lr-letter').all_inner_texts(); rec(sc, 'Ringe zeigen STERN', ''.join(word) == 'STERN', ''.join(word))
    await g.click('.lr-knob', 2800)
    rec(sc, 'R3b gelöst, Herzteil B', await g.visible('.fragment-reveal') and 'fragmentB' in (await g.st())['inventory'])
    await g.click('.fragment-reveal .btn-brass', 7000); rec(sc, 'Freischaltung Sternwarte', (await g.st())['room'] == 'e3-observatory')

async def s_r4(g):
    sc = 'R4'
    await g.teleport('e3-observatory', ['R1', 'R2', 'R3a', 'R3b'], ['notebook', 'fragmentA', 'fragmentB'])
    await g.hs('Gitter', 600); rec(sc, 'Gitter vor Lösung zu', 'verschlossen' in await g.caption())
    await g.hs('Teleskop', 1000)
    await g.click('.zn-lever', 1200); p = (await g.st())['puzzles']['R4a']
    rec(sc, 'leer: "Zu wenig Licht", Fehlversuch, Sperre 5 s', p['fails'] == 1 and 'wenig' in await g.caption())
    rec(sc, 'Nebel sperrt Glas während Sperre', await g.visible('.zn-fog.on'))
    await g.pg.clock.fast_forward(5500); await g.pg.wait_for_timeout(400)
    for x in 'ABC': await g.disp(f'.zn-piece[aria-label$=" {x}"]')
    await g.click('.zn-lever', 1200); rec(sc, 'zu viel: "Zu viel Licht"', 'viel' in await g.caption())
    await g.pg.clock.fast_forward(5500); await g.pg.wait_for_timeout(400)
    for x in 'BC': await g.disp(f'.zn-piece[aria-label$=" {x}"]')
    await g.disp('.zn-piece[aria-label$=" E"]'); await g.disp('.zn-piece[aria-label$=" F"]')
    await g.click('.zn-lever', 2800)
    rec(sc, 'R4a alternative Lösung A+E+F (6/16 = 3/8) angenommen', 'R4a' in (await g.st())['solved'])
    rec(sc, 'Aufgabe 2: Notiz „Sternbild 2 von 3“ erscheint', 'Sternbild 2 von 3' in (await g.pg.locator('.note-card').inner_text() if await g.visible('.note-card') else ''))
    await g.click('.note-card .btn-brass', 400)
    t = await g.pg.locator('.zn-tablet').inner_text(); rec(sc, 'nächste Tafel 2/3 automatisch', '2 / 3' in t)
    await g.disp('.zn-piece[aria-label$=" D"]'); await g.disp('.zn-piece[aria-label$=" E"]'); await g.disp('.zn-piece[aria-label$=" F"]')
    await g.pg.reload(); await g.pg.wait_for_timeout(1300); await g.click('.continue', 1200); await g.hs('Teleskop', 1000)
    lit = sorted((await g.st())['puzzles']['R4b']['lit']); t = await g.pg.locator('.zn-tablet').inner_text()
    rec(sc, 'Neuladen: Aufgabe 2 mit leuchtenden Stücken', lit == ['D', 'E', 'F'] and '2 / 3' in t and await g.pg.locator('.zn-piece.lit').count() == 3, str(lit))
    await g.disp('.zn-piece[aria-label$=" E"]'); await g.click('.zn-lever', 2800)
    rec(sc, 'R4b D+F (2+1... = 3/16)? soll falsch sein', 'R4b' not in (await g.st())['solved'])
    await g.pg.clock.fast_forward(5500); await g.pg.wait_for_timeout(400)
    for x in 'DFCE': await g.disp(f'.zn-piece[aria-label$=" {x}"]')
    # jetzt leuchten C und E = 5
    await g.click('.zn-lever', 2800); rec(sc, 'R4b C+E = 5/16 gelöst', 'R4b' in (await g.st())['solved'])
    if await g.visible('.note-card .btn-brass'): await g.click('.note-card .btn-brass', 400)
    for x in 'ABCD': await g.disp(f'.zn-piece[aria-label$=" {x}"]')
    await g.click('.zn-lever', 1200); rec(sc, 'R4c mit dunklem Quadrat C verletzt → Meldung', 'dunkel' in await g.caption() or 'oben rechts' in await g.caption(), await g.caption())
    await g.pg.clock.fast_forward(5500); await g.pg.wait_for_timeout(400)
    for x in 'CEF': await g.disp(f'.zn-piece[aria-label$=" {x}"]')
    await g.click('.zn-lever', 2800)
    rec(sc, 'R4c ABDEF gelöst, Herzteil C', await g.visible('.fragment-reveal') and 'fragmentC' in (await g.st())['inventory'])
    await g.click('.fragment-reveal .btn-brass', 7000); rec(sc, 'Freischaltung Uhrwerk-Herz', (await g.st())['room'] == 'e4-heart')

async def s_r5(g):
    sc = 'R5'
    await g.teleport('e4-heart', ['R1', 'R2', 'R3a', 'R3b', 'R4a', 'R4b', 'R4c'], ['notebook', 'fragmentA', 'fragmentB', 'fragmentC'])
    await g.hs('Das Herz', 1000)
    await g.click('.ht-crank', 800); rec(sc, 'leer: Hinweis, kein Fehlversuch', (await g.st())['puzzles']['R5']['fails'] == 0 and 'Herzteile' in await g.caption())
    await g.drag('.ht-chip[aria-label^="Zahnrad"]', '.ht-socket[aria-label$="Innenring"]')
    await g.drag('.ht-chip[aria-label^="Fliesenblatt"]', '.ht-socket[aria-label$="Mittelring"]')
    await g.drag('.ht-chip[aria-label^="Sternbild"]', '.ht-socket[aria-label$="Außenring"]')
    await g.click('.ht-crank', 1500); p = (await g.st())['puzzles']['R5']
    rec(sc, '1. Fehlversuch ohne Zählhinweis', p['fails'] == 1 and 'von 3' not in await g.caption(), await g.caption())
    await g.pg.clock.fast_forward(5500); await g.pg.wait_for_timeout(400)
    # Tausch: Sternbild auf Innenring legen (tauscht mit Zahnrad)
    await g.click('.ht-socket[aria-label$="Außenring"]', 300)
    so = (await g.st())['puzzles']['R5']['sockets']; rec(sc, 'Herzteil per Antippen der Fassung zurück', so['outer'] is None, str(so))
    await g.click('.ht-socket[aria-label$="Innenring"]', 300)
    await g.drag('.ht-chip[aria-label^="Sternbild"]', '.ht-socket[aria-label$="Innenring"]')
    await g.drag('.ht-chip[aria-label^="Zahnrad"]', '.ht-socket[aria-label$="Außenring"]')
    for _ in range(9): await g.click('button[aria-label="Zeiger einen Strich vor (Mittelring)"]', 15)
    for _ in range(2): await g.click('button[aria-label="Zeiger einen Strich zurück (Innenring)"]', 15)
    p = (await g.st())['puzzles']['R5']; rec(sc, 'Zeiger rückwärts über 0 → 10', p['pointers']['inner'] == 10, str(p['pointers']))
    await g.click('.ht-crank', 1500); c = await g.caption()
    rec(sc, '2. Fehlversuch: Zählhinweis "2 von 3"', '2 von 3' in c, c)
    await g.pg.clock.fast_forward(5500); await g.pg.wait_for_timeout(400)
    await g.pg.reload(); await g.pg.wait_for_timeout(1300); await g.click('.continue', 1200); await g.hs('Das Herz', 1000)
    p = (await g.st())['puzzles']['R5']; rec(sc, 'Neuladen erhält Fassungen und Zeiger', p['sockets'] == {'inner': 'C', 'middle': 'B', 'outer': 'A'} and p['pointers']['middle'] == 9)
    for _ in range(42): await g.click('button[aria-label="Zeiger einen Strich vor (Außenring)"]', 10)
    await g.click('.ht-crank', 2500)
    rec(sc, 'richtig: Finale startet, Uhr stoppt', (await g.st())['phase'] == 'finale' and (await g.st())['clock']['finishedAt'])
    await g.pg.reload(); await g.pg.wait_for_timeout(1300); await g.click('.continue', 1300)
    rec(sc, 'Neuladen im Finale → Epilog', await g.visible('.epilog-box'))
    await g.click('.epilog-box .btn-brass', 1200); rec(sc, 'Urkunde erreichbar', await g.visible('.certificate'))
    n = await g.pg.locator('.cert-name').inner_text(); rec(sc, 'Urkunde zeigt Namen', n == 'Test')
    await g.click('.cert-actions .btn-brass', 1200)
    rec(sc, 'Neues Spiel von der Urkunde → Titel ohne Spielstand', await g.visible('#player-name') and await g.saved() is None and not await g.visible('.continue'))

async def s_hints(g):
    sc = 'Hinweise'
    await g.teleport('e1-gears', ['R1'])
    await g.hs('Messinggehäuse', 1000)
    await g.disp('.hud-notebook', 600); await g.click('.nb-index button[data-tab=hints]', 300)
    rec(sc, 'Stufe 1 sofort verfügbar', await g.pg.locator('.nb-right .btn-brass').count() == 1)
    await g.click('.nb-right .btn-brass', 300)
    rec(sc, 'Stufe 1 aufgedeckt, Stufe 2 wartet', await g.pg.locator('.nb-hints li').count() == 1 and await g.visible('.nb-wait'), await g.pg.locator('.nb-wait').inner_text() if await g.visible('.nb-wait') else '')
    await g.pg.clock.fast_forward(91000); await g.pg.wait_for_timeout(1500)
    rec(sc, 'nach 90 s Stufe 2 verfügbar', await g.pg.locator('.nb-right .btn-brass').count() == 1)
    await g.click('.nb-right .btn-brass', 300); await g.pg.clock.fast_forward(91000); await g.pg.wait_for_timeout(1500)
    await g.click('.nb-right .btn-brass', 300)
    rec(sc, '3 Stufen, danach kein Knopf mehr', await g.pg.locator('.nb-hints li').count() == 3 and await g.pg.locator('.nb-right .btn-brass').count() == 0)
    await g.click('.nb-close', 500)
    # Leuchten nach 2 Fehlversuchen nur wenn Hinweis bereit -> R3b testen
    await g.teleport('e2-library', ['R1', 'R2'], ['notebook', 'fragmentA'])
    await g.hs('Falltür', 900); await g.click('.lr-knob', 1200); await g.click('.lr-knob', 1200)
    cls = await g.pg.get_attribute('.hud-notebook', 'class'); rec(sc, 'Notizbuch leuchtet nach 2 Fehlversuchen', 'glow' in (cls or ''), cls)
    await g.click('.hud-back', 900)
    await g.disp('.hud-notebook', 600); await g.click('.nb-index button[data-tab=task]', 300)
    rec(sc, 'Auftrag zeigt Raumnotiz der Bibliothek', 'Gleiches zu Gleichem' in await g.pg.locator('.nb-right').inner_text())
    await g.click('.nb-index button[data-tab=map]', 300)
    rec(sc, 'Turmkarte markiert Ebene 2', 'Bibliothek' in await g.pg.locator('.nb-floor.here').inner_text())

async def s_save(g):
    sc = 'Spielstand'
    p = g.pg
    async def load_raw(raw, label, expect_continue):
        await p.evaluate(f"localStorage.setItem('mitternachtswerk.save', {json.dumps(raw)})"); await p.reload(); await p.wait_for_timeout(1300)
        cont = await g.visible('.continue'); rec(sc, label, cont == expect_continue and not [e for e in g.errs if 'PAGEERROR' in e], f'Weiterspielen={cont}')
    await load_raw('kein json', 'kaputtes JSON → Neustart ohne Absturz', False)
    await load_raw(json.dumps({'checksum': 'x', 'data': {'version': 1, 'player': 'A'}}), 'falsche Prüfsumme → Neustart', False)
    bk = await p.evaluate("localStorage.getItem('mitternachtswerk.save.backup')"); rec(sc, 'beschädigter Stand als Sicherung abgelegt', bool(bk))
    mk = lambda d: "(async()=>{const s=await import('/src/core/save.js'); const d=" + json.dumps(d) + "; return JSON.stringify({checksum:s.fnv(JSON.stringify(d)),data:d});})()"
    raw = await p.evaluate(mk({'version': 99, 'player': 'A'})); await load_raw(raw, 'andere Version → Neustart', False)
    raw = await p.evaluate(mk({'version': 1, 'player': 'Unvollständig', 'room': 'e2-library', 'solved': ['R1', 'R2', 42], 'inventory': 'x', 'phase': 'preview'}))
    await load_raw(raw, 'unvollständiger Stand (Felder fehlen, falsche Typen, alte Phase) lädt', True)
    await g.click('.continue', 1300); s = await g.st()
    rec(sc, 'fehlende Felder ergänzt, falsche verworfen', s['room'] == 'e2-library' and s['solved'] == ['R1', 'R2'] and s['inventory'] == [] and 'R5' in s['puzzles'] and s['phase'] == 'room', f"inv={s['inventory']} phase={s['phase']}")
    rec(sc, 'Bibliothek mit unvollständigem Stand spielbar', await g.visible('.room-e2-library'))
    raw = await p.evaluate(mk({'version': 1, 'player': 'X', 'room': 'gibts-nicht', 'phase': 'room'}))
    await load_raw(raw, 'unbekannter Raum lädt', True); await g.click('.continue', 1300)
    rec(sc, 'unbekannter Raum → kein Absturz', not [e for e in g.errs if 'PAGEERROR' in e] and (await g.visible('.room') or await g.visible('.error-card')), str(g.errs[-2:]))
    # Neues Spiel über Einstellungen
    await g.teleport('e1-gears', ['R1'])
    await g.click('.hud-settings', 500); await g.click('.dialog-actions button >> nth=0', 500)
    await g.click('.dialog-actions .btn-brass', 1200)
    rec(sc, 'Neues Spiel (Einstellungen, mit Rückfrage) setzt zurück', await g.visible('#player-name') and await g.saved() is None)

async def s_teacher(g):
    sc = 'Lehrkraft'
    await g.pg.fill('#player-name', 'Mia'); await g.click('form button[type=submit]', 900); await g.click('.prolog-actions .btn-plain', 1200)
    await g.click('.hud-teacher', 500); await g.pg.fill('#teacher-code', '0000'); await g.click('.dialog-actions .btn-brass', 400)
    rec(sc, 'falscher Code abgelehnt', await g.visible('#teacher-code') and len((await g.pg.locator('.dialog-text.error').inner_text()).strip()) > 0)
    await g.pg.fill('#teacher-code', '1224'); await g.click('.dialog-actions .btn-brass', 500)
    rec(sc, 'Code 1224 öffnet Menü', await g.visible('.teacher-actions'))
    await g.click('.dialog-actions .btn-brass', 400)
    path = []
    for i in range(12):
        s = await g.st()
        if s['phase'] != 'room': break
        await g.click('.hud-teacher', 500); await g.pg.fill('#teacher-code', '1224'); await g.click('.dialog-actions .btn-brass', 500)
        btn = g.pg.locator('.teacher-actions button >> nth=0')
        if await btn.is_disabled(): rec(sc, f'Überspringen in {s["room"]} möglich', False); break
        await btn.click(force=True); await g.pg.wait_for_timeout(1200)
        if await g.visible('.proof-actions .btn-brass'): await g.click('.proof-actions .btn-brass', 400)
        if await g.visible('.fragment-reveal .btn-brass'): await g.click('.fragment-reveal .btn-brass', 400)
        await g.pg.wait_for_timeout(7000)
        path.append(s['room'])
    s = await g.st()
    rec(sc, 'alle Rätsel per Überspringen bis zum Ende (kein Softlock)', s['phase'] in ('finale', 'epilog', 'certificate') and len(s['solved']) == 8, f"{s['phase']} {s['solved']} Weg={path}")
    rec(sc, 'Herzteile beim Überspringen vergeben', all(f in s['inventory'] for f in ['fragmentA', 'fragmentB', 'fragmentC']))
    await g.click('.finale-skip', 1200); await g.click('.epilog-box .btn-brass', 1200)
    rec(sc, 'Urkunde vermerkt Lehrkraft-Hilfe', '8 ×' in await g.pg.locator('.certificate').inner_text())

async def s_clock(g):
    sc = 'Uhr'
    await g.teleport('e2-library', ['R1', 'R2'], ['notebook', 'fragmentA'])
    await g.pg.clock.fast_forward(26 * 60 * 1000); await g.pg.wait_for_timeout(1500)
    rec(sc, 'ab Minute 25 Warnfarbe', 'warn' in (await g.pg.get_attribute('.hud-clock', 'class') or ''))
    await g.pg.clock.fast_forward(5 * 60 * 1000); await g.pg.wait_for_timeout(2500)
    cls = await g.pg.get_attribute('.hud-clock', 'class'); c = await g.caption()
    rec(sc, 'Mitternacht: Ansage, weiterspielen möglich', 'overtime' in (cls or '') and 'Glocke' in c, c[:40])
    await g.pg.reload(); await g.pg.wait_for_timeout(1300); await g.click('.continue', 1200); await g.pg.wait_for_timeout(2500)
    rec(sc, 'Ansage nach Neuladen nicht wiederholt', 'Glocke' not in await g.caption())
    rec(sc, 'Uhr läuft nach Neuladen weiter (0:0x)', (await g.pg.locator('.clock-label').inner_text()).startswith('0:'), await g.pg.locator('.clock-label').inner_text())

async def s_finale_badges(g):
    sc = 'Ende'
    await g.teleport('e4-heart', ['R1', 'R2', 'R3a', 'R3b', 'R4a', 'R4b', 'R4c'], ['notebook', 'fragmentA', 'fragmentB', 'fragmentC'],
                     extra="x.found=['memory-1','memory-2','memory-3','memory-4']; x.clock.startedAt=Date.now()-35*60000; x.flags.overtimeShown=true;")
    await g.hs('Glocke', 1500); rec(sc, 'Erinnerung 5 an der Glocke', 'memory-5' in (await g.st())['found']); await g.click('.note-card .btn-brass', 400)
    await g.pg.evaluate("import('/src/core/state.js').then(m=>m.store.update(x=>{x.puzzles.R5.sockets={inner:'C',middle:'B',outer:'A'};x.puzzles.R5.pointers={inner:10,middle:9,outer:42};}))")
    await g.hs('Das Herz', 1000); await g.click('.ht-crank', 2500); await g.click('.finale-skip', 1200)
    rec(sc, 'Bonus-Text bei 5 Erinnerungen', await g.visible('.epilog-bonus'))
    await g.click('.epilog-box .btn-brass', 1200); t = await g.pg.locator('.certificate').inner_text()
    rec(sc, 'Auszeichnungen Chronist + Nachtschicht', 'Chronist' in t and 'Nachtschicht' in t, t.replace('\n', ' | ')[:200])
    await g.shot('cert_badges')

async def s_orient(g):
    sc = 'Darstellung'
    await g.pg.set_viewport_size({'width': 768, 'height': 1024}); await g.pg.wait_for_timeout(600)
    rec(sc, 'Hochformat: Hinweis zum Drehen', await g.visible('#orientation'))
    await g.pg.set_viewport_size({'width': W, 'height': H}); await g.pg.wait_for_timeout(600)
    rec(sc, 'Querformat: Hinweis verschwindet', not await g.visible('#orientation'))

async def s_keyboard(g):
    sc = 'Tastatur'
    await g.teleport('e2-library', ['R1', 'R2'], ['notebook', 'fragmentA'])
    await g.hs('Bücherregal', 1000)
    await g.pg.locator('.bs-tray .book[aria-label^="Buch 4/8,"]').focus(); await g.pg.keyboard.press('Enter'); await g.pg.wait_for_timeout(200)
    await g.pg.locator('.bs-shelf >> nth=0').focus(); await g.pg.keyboard.press('Enter'); await g.pg.wait_for_timeout(300)
    rec(sc, 'Buch per Tastatur (Enter, Enter) einsortiert', (await g.st())['puzzles']['R3a']['placement'].get('b01') == 'h1')
    await g.pg.keyboard.press('Escape'); await g.pg.wait_for_timeout(200)

async def s_audio(g):
    sc = 'Audio'
    await g.pg.fill('#player-name', 'Mia'); await g.click('form button[type=submit]', 4000)
    n = await g.pg.evaluate("import('/src/core/audio.js').then(m => ['erz_01_prolog_a','ida_01_zettel','ida_05_epilog','erz_04_epilog','ida_11_erinnerung_5'].filter(m.hasVoice).length)")
    rec(sc, 'Sprachaufnahmen nach Start dekodiert (5 Stichproben)', n == 5, f'{n}/5')
    await g.click('.prolog-actions .btn-plain', 1000); await g.click('.hud-settings', 500)
    await g.click('.setting-row .toggle >> nth=0', 300); await g.click('.dialog-actions .btn-brass', 300)
    rec(sc, 'Ton aus wird gespeichert', (await g.st())['settings']['sound'] is False)

SCEN = {'start': s_start, 'r1': s_r1, 'r2': s_r2, 'r3': s_r3, 'r4': s_r4, 'r5': s_r5, 'hints': s_hints, 'save': s_save,
        'teacher': s_teacher, 'clock': s_clock, 'ende': s_finale_badges, 'orient': s_orient, 'keyboard': s_keyboard, 'audio': s_audio}

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        for name, fn in SCEN.items():
            if ONLY and name not in ONLY: continue
            if TAG == 'ipad' and name == 'keyboard': continue
            ctx, g = await new_page(b)
            try: await fn(g)
            except Exception as e:
                rec(name, 'Szenario abgebrochen', False, f'{type(e).__name__}: {str(e)[:200]}'); await g.shot(f'abbruch_{name}')
            errs = [e for e in g.errs if 'Failed to load resource' not in e or '404' in e]
            rec(name, 'keine JS-Fehler', not errs, str(errs[:3]))
            await ctx.close()
        await b.close()
    fails = [r for r in RESULTS if not r[2]]
    print(f'\n== {TAG}: {len(RESULTS) - len(fails)} bestanden, {len(fails)} fehlgeschlagen ==')
    json.dump(RESULTS, open(OUT + 'results.json', 'w'), ensure_ascii=False, indent=1)


async def s_grid(g):
    sc = 'R4-Hilfe'
    await g.teleport('e3-observatory', ['R1', 'R2', 'R3a', 'R3b'], ['notebook', 'fragmentA', 'fragmentB'])
    await g.hs('Teleskop', 1000)
    for lvl in range(2):
        await g.disp('.hud-notebook', 600); await g.click('.nb-right .btn-brass', 300); await g.click('.nb-close', 600)
        if lvl == 0: await g.pg.clock.fast_forward(91000); await g.pg.wait_for_timeout(500)
    rec(sc, 'Hinweis 2: Kreidegitter erscheint sofort', await g.pg.locator('.zn-grid').count() == 1)
    await g.pg.clock.fast_forward(91000); await g.pg.wait_for_timeout(500)
    await g.disp('.hud-notebook', 600); await g.click('.nb-right .btn-brass', 300); await g.click('.nb-close', 600)
    n = await g.pg.locator('.zn-count').all_text_contents(); rec(sc, 'Hinweis 3: Kästchenzahlen 4,4,4,2,1,1', sorted(n) == sorted(['4', '4', '4', '2', '1', '1']), str(n))
    await g.shot('r4_grid')
    await g.click('.zn-lever', 1200)
    await g.pg.locator('.zn-piece[aria-label$=" A"]').focus(); await g.pg.keyboard.press('Enter'); await g.pg.wait_for_timeout(200)
    rec(sc, 'während Sperre kein Umschalten per Tastatur', (await g.st())['puzzles']['R4a']['lit'] == [])
SCEN['grid'] = s_grid


async def s_travel(g):
    sc = 'Rückweg'
    await g.teleport('e3-observatory', ['R1', 'R2', 'R3a', 'R3b'], ['notebook', 'fragmentA', 'fragmentB'],
                     extra="x.visited=['e0-hall','e1-gears','e2-library','e3-observatory'];")
    await g.hs('Teleskop', 1000)   # aus einer Nahansicht heraus
    await g.disp('.hud-notebook', 600); await g.click('.nb-index button[data-tab=map]', 400)
    n = await g.pg.locator('.nb-go').count(); rec(sc, 'Turmkarte: 3 besuchte Ebenen anwählbar, aktuelle nicht', n == 3, str(n))
    await g.shot('map'); await g.click('.nb-go[aria-label$="Zahnradkammer"]', 6000)
    rec(sc, 'Abstieg in die Zahnradkammer', (await g.st())['room'] == 'e1-gears' and await g.visible('.room-e1-gears'))
    await g.hs('Werkbankschublade', 1500); rec(sc, 'verpasste Erinnerung 2 nachträglich gefunden', 'memory-2' in (await g.st())['found'])
    await g.click('.note-card .btn-brass', 400)
    await g.hs('Deckenluke', 7000); rec(sc, 'gelöste Luke führt wieder hinauf', (await g.st())['room'] == 'e2-library')
    await g.disp('.hud-notebook', 600); await g.click('.nb-index button[data-tab=map]', 400)
    await g.click('.nb-go[aria-label$="Sternwarte"]', 6000)
    rec(sc, 'zurück in die Sternwarte, Fortschritt erhalten', (await g.st())['room'] == 'e3-observatory' and (await g.st())['solved'] == ['R1', 'R2', 'R3a', 'R3b'])
    await g.pg.reload(); await g.pg.wait_for_timeout(1300); await g.click('.continue', 1200)
    rec(sc, 'Neuladen nach Rückweg: richtige Ebene', await g.visible('.room-e3-observatory'))
    # vor dem Notizbuch / auf Ebene 0 ohne weitere Ebenen: kein Knopf
    await g.teleport('e0-hall', [], [])
    await g.disp('.hud-notebook', 600)
    rec(sc, 'ohne besuchte Ebenen keine Reiseknöpfe', await g.pg.locator('.nb-go').count() == 0)
SCEN['travel'] = s_travel


async def s_notes(g):
    sc = 'Notizen'
    await g.pg.fill('#player-name', 'Mia'); await g.click('form button[type=submit]', 900); await g.click('.prolog-actions .btn-plain', 1200)
    await g.hs('Notizbuch', 800)
    await g.click('button.hotspot[aria-label^="Werkstatttür"]', 1200)
    rec(sc, 'R1: Notiz erscheint beim ersten Öffnen', await g.visible('.note-card') and 'Glasschlüssel' in await g.pg.locator('.note-card').inner_text())
    await g.click('.note-card .btn-brass', 400); await g.click('.hud-back', 900)
    await g.click('button.hotspot[aria-label^="Werkstatttür"]', 1200)
    rec(sc, 'R1: beim zweiten Öffnen keine Notiz mehr', not await g.visible('.note-card'))
    await g.click('.hud-back', 900)
    await g.hs('Zettel', 1000)
    v = await g.pg.evaluate("import('/src/core/audio.js').then(m => m.voiceState())")
    rec(sc, 'Zettel: Aufnahme startet automatisch', v and v['src'] == 'ida_01_zettel.mp3' and not v['paused'], str(v))
    await g.click('.note-card .btn-brass', 400)
    await g.teleport('e2-library', ['R1', 'R2'], ['notebook', 'fragmentA'])
    await g.click('button.hotspot[aria-label^="Bücherregal"]', 1500)
    v = await g.pg.evaluate("import('/src/core/audio.js').then(m => m.voiceState())")
    rec(sc, 'Regal: Notiz + Aufnahme ida_02 automatisch', await g.visible('.note-card') and v and v['src'] == 'ida_02_regal.mp3' and not v['paused'], str(v))
    await g.click('.note-card .btn-brass', 500)
    v = await g.pg.evaluate("import('/src/core/audio.js').then(m => m.voiceState())")
    rec(sc, 'Schließen der Notiz stoppt die Aufnahme', v['paused'])
    t1 = await g.pg.locator('.clock-left').inner_text(); await g.pg.wait_for_timeout(2200); t2 = await g.pg.locator('.clock-left').inner_text()
    rec(sc, 'Restzeit zählt sekundengenau herunter', t1 != t2 and t1.startswith('noch'), f'{t1} → {t2}')
SCEN['notes'] = s_notes

asyncio.run(main())
