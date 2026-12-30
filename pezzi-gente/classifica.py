# Quanto si risparmia svuotando una funzione, a coppie contro il testo intero sulla stessa macchina. Uso: classifica.py testo cronometra parte parti
import re, sys, os, subprocess
sys.stdout.reconfigure(encoding='utf8'); src, crono, parte, parti = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); s = open(src, encoding='utf8').read(); os.makedirs('pezzi', exist_ok=True)
capo = re.compile(r'^(?:static\s+)?(void|bool\d?|int\d?|uint\d?|float\d?(?:x\d)?)\s+(f_\w+)\s*\(([^;{}]*)\)\s*\{', re.M); F = {}
for m in capo.finditer(s):
    i = m.end(); d = 1
    while d: d += (s[i] == '{') - (s[i] == '}'); i += 1
    F.setdefault(m.group(2), []).append((m.end(), i - 1, m.group(1), m.group(3)))
ops = lambda b: len(re.findall(r'[-+*/<>=]|\b(?:lerp|smoothstep|max|min|exp2|pow|frac|floor|dot|length|normalize|step|clamp|abs)\b', b)); corpo = {n: ' '.join(s[a:b] for a, b, *_ in v) for n, v in F.items()}
dentro = {n: [c for c in re.findall(r'\b(f_\w+)\s*\(', b) if c in F and c != n] for n, b in corpo.items()}; memo = {}
def tot(n):
    if n not in memo: memo[n] = 0; memo[n] = ops(corpo[n]) + sum(tot(c) for c in dentro[n])
    return memo[n]
k = s.index('PS_OUTPUT main('); copie = {}
def scendi(n):
    copie[n] = copie.get(n, 0) + 1
    for c in dentro[n]: scendi(c)
for c in re.findall(r'\b(f_\w+)\s*\(', s[k:]):
    if c in F: scendi(c)
ordine = sorted(copie, key=lambda n: -copie[n] * tot(n))
def vuota(nomi):
    t = s
    for a, b, tipo, arg in sorted((q for n in nomi for q in F[n]), reverse=True):
        fuori = ''.join(f' {m.group(2)} = ({m.group(1)})0.5;' for m in re.finditer(r'(?<!in)\bout\s+(\w+)\s+(\w+)', arg)); t = t[:a] + fuori + ('' if tipo == 'void' else f' return ({tipo})0.5;') + t[b:]
    return t
V = [('i primi %d insieme' % n, vuota(ordine[:n])) for n in (5, 10, 20, 40, 80)] + [('tutte', vuota(ordine))] + [(f'{n} (copie {copie[n]}, peso {copie[n] * tot(n)})', vuota([n])) for n in ordine[:33]]
def giro(b):
    for n, t in (('a', s), ('b', b)): open(f'pezzi/{n}.hlsl', 'w', encoding='utf8').write(t)
    P = [subprocess.Popen([sys.executable, '-I', crono, '--uno', f'pezzi/{n}.hlsl'], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True) for n in 'ab']; O = [p.communicate()[0].strip().replace('\n', ' ')[-300:] for p in P]; return [(lambda m: float(m.group(1)) if m else None)(re.search(r'processore ([\d.]+)', o)) for o in O], O
if parte < 0: print(len(V), ordine[:33]); sys.exit()
for j, (n, t) in enumerate(V):
    if j % parti != parte: continue
    (a, b), O = giro(t); print(f'RAPPORTO {b/a:5.2f}  {n}: {b} s contro {a} · {O[1].split(",")[-1]}' if a and b else f'NO {n} {O}', flush=True)
