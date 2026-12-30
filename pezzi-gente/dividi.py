# Il programma della gente diviso per parti, contro quello intero, a coppie. Uso: dividi.py testo cronometra
import re, sys, os, subprocess
sys.stdout.reconfigure(encoding='utf8'); src, crono = sys.argv[1:3]; s = open(src, encoding='utf8').read(); os.makedirs('pezzi', exist_ok=True); k = s.index('PS_OUTPUT main('); R = s.split('\n')
def corpo(i): # la graffa si apre alla riga i (da 1): dà la riga dove si chiude
    d = 0
    for j in range(i - 1, len(R)):
        if R[j].startswith('{'): d += 1
        if R[j].startswith('}'): d -= 1
        if d == 0: return j + 1
def senza(*inizi):
    via = set()
    for i in inizi: assert R[i - 1].startswith('{'), R[i - 1]; via |= set(range(i + 1, corpo(i)))
    return '\n'.join(l for n, l in enumerate(R, 1) if n not in via)
CUCITO, DURO = [5250], [5535, 5592]   # cerniere e linguette; suole e attrezzi
PEL = [5335, 5516, 5877]; STOFFA = 6173
V = {'solo vestiti': senza(*PEL, *CUCITO, *DURO), 'vestiti e cerniere': senza(*PEL, *DURO), 'pelle, capelli e duro': senza(STOFFA, *CUCITO), 'pelle, capelli, duro e cerniere': senza(STOFFA), 'solo quello che serve a tutti': senza(STOFFA, *PEL, *CUCITO, *DURO),
 'vestiti senza giacche e camicie (6617)': senza(*PEL, *CUCITO, *DURO, 6617), 'vestiti solo giacche e camicie': senza(*PEL, *CUCITO, *DURO, 6411, 6580, 6856, 7026)}
def giro(b):
    for n, t in (('a', s), ('b', b)): open(f'pezzi/{n}.hlsl', 'w', encoding='utf8').write(t)
    P = [subprocess.Popen([sys.executable, '-I', crono, '--uno', f'pezzi/{n}.hlsl'], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True) for n in 'ab']; O = [p.communicate()[0].strip().replace('\n', ' ')[-300:] for p in P]; return [(lambda m: float(m.group(1)) if m else None)(re.search(r'processore ([\d.]+)', o)) for o in O], O
for n, t in V.items():
    if crono == 'x': print(n, len(t)); continue
    for _ in range(2):
        (a, b), O = giro(t); print(f'RAPPORTO {b/a:5.2f}  {n}: {b} s contro {a} · {O[1].split(",")[-1]}' if a and b else f'NO {n} {O}', flush=True)
