# Pixel della gente: quale funzione costa a Windows. Ognuna svuotata, poi con un'uscita sola, contro l'intero, a coppie sulla stessa macchina. Uso: vertici.py testo cronometra|x parte
import re, sys, os, subprocess
sys.stdout.reconfigure(encoding='utf8'); src, crono, parte = sys.argv[1], sys.argv[2], int(sys.argv[3]); s = open(src, encoding='utf8').read().replace('\r', ''); os.makedirs('pezzi', exist_ok=True); s = re.sub(r'^\}(?=.)', '}\n', s, flags=re.M)
exec(re.search(r'^def chiude.*?^def tutte', open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'uscite.py'), encoding='utf8').read(), re.S | re.M).group(0).replace('def tutte', ''))
T = re.compile(r'^(\w+) (f_\w+)\(([^\n]*)\)\n\{\n', re.M)
def corpo(t, n): m = next(m for m in T.finditer(t) if m.group(2) == n); L = t[m.end() - 2:].split('\n'); return m, L, chiude(L, 0)
def vuota(t, *N):
    for n in N:
        m, L, j = corpo(t, n); tipo = m.group(1); fuori = re.findall(r'(?:^|, )out (\w+) (\w+)', m.group(3)); C = [f'({v} = ({q})0);' for q, v in fuori] + ([f'return ({tipo})0;'] if tipo != 'void' else []); t = t[:m.end()] + '\n'.join(C) + '\n' + '\n'.join(L[j:])
    return t
NOMI = [m.group(2) for m in T.finditer(s)]; lungo = {}; piu = []
for n in NOMI:
    m, L, j = corpo(s, n); b = '\n'.join(L[1:j]); lungo[n] = len(b)
    if len(re.findall(r'^return\b', b, re.M)) > 1 or (m.group(1) == 'void' and re.search(r'^return;', b, re.M)): piu.append(n)
def sole(*N):
    t = s
    for n in N: t = cambia(t, n)
    return t
def corta(n, corpo_nuovo): # la stessa funzione, ma col corpo piu' corto possibile che dipende ancora da quello che riceve
    def f(t):
        m, L, j = corpo(t, n); a = [x.split()[-1] for x in m.group(3).split(',')]; return t[:m.end()] + corpo_nuovo.format(*a) + '\n' + '\n'.join(L[j:])
    return f
PROVE = {'f_onde': 'return frac({0}.x + {0}.y);', 'f_caso': 'return frac({0}.x + {0}.y);', 'f_rumore3': 'return frac({0}.x + {0}.y + {0}.z);', 'f_tinta': 'return float4({0}, {0}, {0}, {0});', 'f_grezza': 'return float4({0}, {0}, {0}, {0});'}
def insieme(*N):
    t = s
    for n in N: t = corta(n, PROVE[n])(t)
    return t
FINTA = {'f_grezza': 'return frac(_uvChi * ({0} + 1.7));', 'f_tinta': 'return frac(_uvChi * ({0} + 1.7));'}  # dipende dalla persona: i rami restano tutti
def finte(*N):
    t = s
    for n in N: t = corta(n, FINTA[n])(t)
    return t
def una_volta(t, n, pref, minimo=1): # ogni posto letto una volta sola, in cima al programma
    C = [k for k in dict.fromkeys(re.findall(n + r'\(([0-9.]+)\)', t)) if len(re.findall(n + r'\(' + re.escape(k) + r'\)', t)) >= minimo]; nomi = {k: pref + re.sub(r'\D', '_', k) for k in C}
    for k in C: t = t.replace(f'{n}({k})', nomi[k])
    m = T.search(t); t = t[:m.start()] + ''.join(f'static float4 {v} = {{0, 0, 0, 0}};\n' for v in nomi.values()) + t[m.start():]
    return t.replace('@@ MAIN PROLOGUE @@\n', '@@ MAIN PROLOGUE @@\n' + ''.join(f'{v} = {n}({k});\n' for k, v in nomi.items()), 1)
def riga(t): # la riga della persona calcolata una volta sola
    a = 'int_ctor((_uvChi.y + 0.5))'; assert a in t; t = t.replace(a, 'rigaMia'); m = T.search(t); t = t[:m.start()] + 'static int rigaMia = 0;\n' + t[m.start():]; return t.replace('@@ MAIN PROLOGUE @@\n', '@@ MAIN PROLOGUE @@\nrigaMia = ' + a + ';\n', 1)
G1 = una_volta(s, 'f_grezza', 'gz'); T1 = una_volta(s, 'f_tinta', 'tz')
V = [('finta grezza', finte('f_grezza')), ('finta tinta', finte('f_tinta')), ('finte tutte e due', finte('f_grezza', 'f_tinta')), ('grezza una volta', G1), ('tinta una volta', T1), ('tutte e due una volta', una_volta(G1, 'f_tinta', 'tz')), ('una volta solo chi si ripete', una_volta(una_volta(s, 'f_grezza', 'gz', 2), 'f_tinta', 'tz', 2)), ('riga una volta', riga(s))]
if parte == 0: print('più uscite:', *piu)
def giro(b):
    for n, t in (('a', s), ('b', b)): open(f'pezzi/{n}-fs.hlsl', 'w', encoding='utf8').write(t)
    P = [subprocess.Popen([sys.executable, '-I', crono, '--uno', f'pezzi/{n}-fs.hlsl'], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True) for n in 'ab']; O = [p.communicate()[0].strip().replace('\n', ' ')[-300:] for p in P]; return [(lambda m: float(m.group(1)) if m else None)(re.match(r'([\d.]+) s', o)) for o in O], O
for n, t in V[parte::8]:
    if crono == 'x': print(n, len(s), len(t), t == s); continue
    R = []
    for _ in range(4):
        (a, b), O = giro(t)
        if a and b: R.append((b / a, a, b, O[1].split(',')[-1]))
        else: print('NO', n, O, flush=True); break
    if R: R.sort(); q = R[len(R) // 2]; print(f'RAPPORTO {q[0]:5.2f} [{R[0][0]:.2f} {R[-1][0]:.2f}] {n}: {q[2]} s contro {q[1]} ·{q[3]}', flush=True)
