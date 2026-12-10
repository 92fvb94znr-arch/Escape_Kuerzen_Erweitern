# Unabhängige Nachprüfung aller Rätsel (Python, Fraction) – nutzt nur die Daten, nicht den JS-Code.
import json, itertools
from fractions import Fraction as F
import subprocess
d=json.loads(subprocess.check_output(['node','-e',"import('./src/data/puzzles.js').then(m=>console.log(JSON.stringify({P:m.PUZZLES,Z:m.ZENITH})))"])); P=d['P']; Z=d['Z']; ok=True
def chk(c,msg):
    global ok; print(('OK   ' if c else 'FEHL ')+msg); ok&=c
# R1
g=''.join(P['R1']['grid']); n=len(g)
share={c:F(g.count(c),n) for c in 'RBY'}
print('R1 Anteile', share)
sols=[p for p in itertools.permutations('RBY') if all(share[c]==F(*k['fraction']) for c,k in zip(p,P['R1']['keyholes']))]
chk(len(sols)==1, f'R1 eindeutig: {sols}')
# R2
r=P['R2']; m=r['marks']; sols=[]
for tags in itertools.permutations(r['tags'],3):
  for gears in itertools.permutations(r['gears'],3):
    if all(F(*t['fraction'])==F(s['arc'],m) and t['fraction'][1]*g['factor']==m for s,t,g in zip(r['shafts'],tags,gears)):
      sols.append([(t['id'],g['id']) for t,g in zip(tags,gears)])
chk(len(sols)==1, f'R2 eindeutig: {sols}')
# R3
r=P['R3a']; shelf={s['id']:F(*s['fraction']) for s in r['shelves']}
fits={b['id']:[k for k,v in shelf.items() if F(*b['fraction'])==v] for b in r['books']}
chk(all(len(v)<=1 for v in fits.values()), 'R3a jedes Buch passt in höchstens ein Fach')
chk(all(sum(1 for v in fits.values() if v==[k])==3 for k in shelf), 'R3a je Fach genau 3 Bücher (Fachgröße 3)')
fr=[b for b in r['books'] if not fits[b['id']]]
dens=[b['fraction'][1] for b in fr]; chk(len(set(dens))==len(dens), f'R3b Nenner der Fremden verschieden {sorted(dens)}')
word=''.join(b['letter'] for b in sorted(fr,key=lambda b:b['fraction'][1])); chk(word=='STERN', f'R3b Losungswort {word}')
chk(all(F(*b['fraction']).denominator!=b['fraction'][1] or b in fr for b in r['books']), 'R3a Fachbücher sind alle ungekürzt (Kürzen nötig)')
# R4
def area(pts): return abs(sum(x1*y2-x2*y1 for (x1,y1),(x2,y2) in zip(pts,pts[1:]+pts[:1])))/2
A={p['id']:F(area(p['points'])).limit_denominator() for p in Z['pieces']}
chk(sum(A.values())==Z['side']**2, f'R4 Stücke füllen Quadrat {A}')
for pid in ['R4a','R4b','R4c']:
  t=P[pid]['task']; target=F(*t['target'])*Z['side']**2
  s=[''.join(c) for k in range(7) for c in itertools.combinations(A,k) if sum(A[x] for x in c)==target and not set(t['dark'])&set(c)]
  chk(len(s)>=1, f'{pid} {t["target"]} Lösungen: {s}')
# R5
r=P['R5']; sols=[]
for perm in itertools.permutations(r['fragments']):
  ptr=[]
  for f,ring in zip(perm,r['rings']):
    v=F(*f['fraction'])*ring['marks']
    if v.denominator!=1: break
    ptr.append(int(v))
  else: sols.append([(f['id'],ring['id'],p) for f,ring,p in zip(perm,r['rings'],ptr)])
chk(len(sols)==1, f'R5 eindeutig: {sols}')
print('ALLES KORREKT' if ok else 'FEHLER GEFUNDEN')
