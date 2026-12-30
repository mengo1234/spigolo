# Le funzioni con tante uscite in mezzo (return dentro un if) riscritte con un'uscita sola, contro l'originale, a coppie sulla stessa macchina. Uso: uscite.py testo cronometra|x parte
import re, sys, os, subprocess
sys.stdout.reconfigure(encoding='utf8'); src, crono, parte = sys.argv[1], sys.argv[2], int(sys.argv[3]); s = open(src, encoding='utf8').read().replace('\r', ''); os.makedirs('pezzi', exist_ok=True); s = re.sub(r'^\}(?=.)', '}\n', s, flags=re.M)
def chiude(L, i): # L[i] == '{'
    d = 0
    for j in range(i, len(L)):
        if L[j].startswith('{') and not L[j].rstrip().endswith('}'): d += 1
        elif L[j].startswith('}'): d -= 1
        if d == 0: return j
    raise SystemExit('graffe')
RE = re.compile(r'^return\b(.*);$')
def una(L, tipo):
    """Torna le righe con un'uscita sola e se il blocco esce sempre."""
    O = []; i = 0
    while i < len(L):
        m = RE.match(L[i])
        if m: return O + ([f'(esce_ = {m.group(1).strip()});'] if tipo != 'void' else []), True
        if re.match(r'^(if|for|while|do|switch)\b', L[i]) and i + 1 < len(L) and L[i + 1].startswith('{'):
            j = chiude(L, i + 1); dentro = L[i + 2:j]; altro = None; k = j + 1
            if k < len(L) and L[k] == 'else' and L[k + 1].startswith('{'): z = chiude(L, k + 1); altro = L[k + 2:z]; k = z + 1
            ha = lambda B: any(RE.match(x) for x in B or [])
            if ha(dentro) or ha(altro):
                if not L[i].startswith('if'): raise ValueError('return in un ciclo')
                A, a = una(dentro, tipo); B, b = una(altro or [], tipo); resto, r = una(L[k:], tipo)
                if a and b: return O + [L[i], '{', *A, '}', 'else', '{', *B, '}'], True
                if a: return O + [L[i], '{', *A, '}', 'else', '{', *B, *resto, '}'], r
                if b: return O + [L[i], '{', *A, *resto, '}', 'else', '{', *B, '}'], r
                A, a = una(dentro + L[k:], tipo); B, b = una((altro or []) + L[k:], tipo); return O + [L[i], '{', *A, '}', 'else', '{', *B, '}'], a and b # chi prosegue si porta dietro il resto, scritto due volte
            O += L[i:k]; i = k; continue
        O.append(L[i]); i += 1
    return O, False
def cambia(t, nome):
    m = re.search(r'^(\w+) ' + nome + r'\([^\n]*\)\n\{\n', t, re.M)
    if not m: print('NO non trovo', nome); return t
    L = t[m.end() - 2:].split('\n'); j = chiude(L, 0); tipo = m.group(1)
    try: C, _ = una(L[1:j], tipo)
    except ValueError as e: print('saltata', nome, e); return t
    C = ([f'{tipo} esce_ = ({tipo})0;'] if tipo != 'void' else []) + C + (['return esce_;'] if tipo != 'void' else [])
    return t[:m.end()] + '\n'.join(C) + '\n' + '\n'.join(L[j:])
def tutte(*n):
    t = s
    for x in n: t = cambia(t, x)
    return t
D, R = 'f_davantiPista_int', 'f_rifinituraTuta'; NOMI = re.findall(r'^(?:\w+) (f_\w+)\(', s, re.M); R = next(x for x in NOMI if x.startswith(R))
piu = [x for x in dict.fromkeys(NOMI) if len(re.findall(r'^return\b', (lambda k: '\n'.join(k[:chiude(k, 0)]))(s[re.search(r'^\w+ ' + x + r'\([^\n]*\)\n\{', s, re.M).end() - 1:].split('\n')), re.M)) > 1]
TAB = 'float3 f_davantiPista_int(in float y, in int k, in float3 a, in float3 b, in float3 c)\n{\n(k += 1);\nif ((k > 7))\n{\n(k -= 7);\n}\nbool g = ((k == 3) || (k == 5) || (k == 6));\nint z = (((y > (g ? 1.304 : ((k == 0) ? 1.318 : 1.383))) ? 401 : ((y > (g ? 1.178 : 1.353)) ? 42080 : 5120)) >> (k * 2)) & 3;\nreturn (z == 0) ? a : ((z == 1) ? b : c);\n}\n'
def tabella(t): m = re.search(r'^float3 f_davantiPista_int\([^\n]*\)\n', t, re.M); L = t[m.end():].split('\n'); j = chiude(L, 0); return t[:m.start()] + TAB + '\n'.join(L[j + 1:])
V = [{'davantiPista a tabella': tabella(s), 'rifinituraTuta a uscita sola': tutte(R)}, {'tutte a uscita sola': tutte(*piu), 'tutte, e davantiPista a tabella': tabella(tutte(*[x for x in piu if x != D]))}, {'coperto, attaccatura, taglio': tutte(*[x for x in piu if x.startswith(('f_coperto', 'f_attaccatura', 'f_taglio'))]), 'luce: insieme, aria, toni': tutte(*[x for x in piu if x.startswith(('f_insieme', 'f_aria', 'f_Neutral', 'f_Custom'))])}][parte]
print('funzioni con più uscite:', ' '.join(piu))
def giro(b):
    for n, t in (('a', s), ('b', b)): open(f'pezzi/{n}.hlsl', 'w', encoding='utf8').write(t)
    P = [subprocess.Popen([sys.executable, '-I', crono, '--uno', f'pezzi/{n}.hlsl'], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True) for n in 'ab']; O = [p.communicate()[0].strip().replace('\n', ' ')[-300:] for p in P]; return [(lambda m: float(m.group(1)) if m else None)(re.search(r'processore ([\d.]+)', o)) for o in O], O
for n, t in V.items():
    if crono == 'x': print(n, len(s), len(t), t == s); continue
    for _ in range(3):
        (a, b), O = giro(t); print(f'RAPPORTO {b/a:5.2f}  {n}: {b} s contro {a} · {O[1].split(",")[-1]}' if a and b else f'NO {n} {O}', flush=True)
