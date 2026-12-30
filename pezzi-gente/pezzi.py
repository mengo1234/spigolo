# Svuota un pezzo alla volta del programma della gente e cronometra il compilatore di Windows: quanto tempo RESTA senza quel pezzo.
import re, sys, os, subprocess, concurrent.futures as C, collections
sys.stdout.reconfigure(encoding='utf8')
src, crono = sys.argv[1:3]; solo_conta = len(sys.argv) > 3; s = open(src, encoding='utf8').read()
def chiude(i):
    k = 0
    for j in range(i, len(s)):
        if s[j] == '{': k += 1
        elif s[j] == '}':
            k -= 1
            if not k: return j
P = []
for m in re.finditer(r'^(\w+) (\w+)\(([^;{}]*)\)\s*\{', s, re.M):
    a = m.end() - 1; P.append((m.group(2), m.group(1), m.group(3), a, chiude(a)))
corpi = {n: s[a:b] for n, _, _, a, b in P}
uso = {n: collections.Counter(x for x in re.findall(r'\b(\w+)\(', t) if x in corpi and x != n) for n, t in corpi.items()}
def peso(n, m={}):
    if n not in m: m[n] = len(corpi[n]) + sum(k * peso(x) for x, k in uso[n].items())
    return m[n]
V = [('tutto', s)]; conto = collections.Counter()
def conta(n, k):
    conto[n] += k
    for x, q in uso[n].items(): conta(x, k * q)
conta('main', 1)
for n, tipo, par, a, b in P:
    if n == 'main' or not conto[n] or conto[n] * peso(n) < 3500: continue
    fuori = ''.join(f' {q} = ({t})0;' for t, q in re.findall(r'\bout (\w+) (\w+)', par))
    V.append((f'senza {n} (x{conto[n]}, {conto[n]*peso(n)//1000} mila)', s[:a] + '{' + fuori + (f' return ({tipo})0;' if tipo != 'void' else '') + s[b:]))
A, B = next((a, b) for n, _, _, a, b in P if n == 'main'); pila = []
for j in range(A, B + 1):
    if s[j] == '{': pila.append(j)
    elif s[j] == '}':
        i = pila.pop()
        if 1 <= len(pila) <= 16 and j - i > 2500:
            capo = ' '.join(s[s.rfind('\n', 0, s.rfind('\n', 0, i) - 1):i].split())[-90:]
            V.append((f'main, blocco prof. {len(pila)} di {(j-i)//1000} mila, riga {s.count(chr(10),0,i)}: {capo}', s[:i] + '{' + s[j:]))
print(len(V), 'varianti'); 
if solo_conta: print('\n'.join(n for n, _ in V)); sys.exit()
os.makedirs('pezzi', exist_ok=True)
def fa(q):
    i, (n, t) = q; f = f'pezzi/{i}.hlsl'; open(f, 'w', encoding='utf8').write(t); r = subprocess.run([sys.executable, '-I', crono, '--uno', f], capture_output=True, text=True); o = (r.stdout + r.stderr).strip().replace('\n', ' ')[-170:]; os.remove(f); m = re.search(r'processore ([\d.]+)', o); print(m and m.group(1), n, '' if m else o, flush=True); return (float(m.group(1)) if m else 999, n)
with C.ThreadPoolExecutor(2) as E: R = list(E.map(fa, enumerate(V + [V[0]])))
print('\nCLASSIFICA, secondi che restano'); [print(f'{t:7.2f}  {n}') for t, n in sorted(R)]
