# Varianti del programma della gente contro l'originale, a coppie e insieme sulla stessa macchina: conta il rapporto, perché i computer in prestito cambiano passo di continuo.
import re, sys, os, subprocess
sys.stdout.reconfigure(encoding='utf8'); src, crono = sys.argv[1:3]; s = open(src, encoding='utf8').read(); os.makedirs('pezzi', exist_ok=True)
i = s.index('\n', s.index('main(')) # solo per controllo
testa = '#define fwidth(x) ((x) * 0.001)\n#define ddx(x) ((x) * 0.001)\n#define ddy(x) ((x) * 0.0011)\n'
finti = testa + s
tutti = finti.replace('.Sample(samplers2DArray[samplerArrayIndex], float3(t.x, t.y, t.z))', '.SampleLevel(samplers2DArray[samplerArrayIndex], float3(t.x, t.y, t.z), 0)')
V = {'uguale': s, 'derivate finte': finti, 'derivate e letture finte': tutti}
riga = s.replace('int_ctor((_uvChi.y + 0.5))', 'riga_').replace('float4 f_grezza(', 'static int riga_ = 0;\nfloat4 f_grezza(', 1); a = riga.index('static int riga_')
primo = min(x for x in (riga.find('riga_)'),) if x > 0); riga = riga.replace('static int riga_ = 0;\n', '', 1); g = re.search(r'^static ', riga, re.M).start(); riga = riga[:g] + 'static int riga_ = 0;\n' + riga[g:]
m = re.search(r'@@ MAIN PROLOGUE @@', riga); riga = riga[:m.end()] + '\nriga_ = int((_uvChi.y + 0.5));' + riga[m.end():]; V['riga una volta sola'] = riga
q = s.index('@@ MAIN PROLOGUE @@'); V['rami veri, derivate finte'] = tutti[:q + len(testa)] + re.sub(r'^if \(', '[branch] if (', tutti[q + len(testa):], flags=re.M)
def giro(a, b):
    for n, t in (('a', a), ('b', b)): open(f'pezzi/{n}.hlsl', 'w', encoding='utf8').write(t)
    P = [subprocess.Popen([sys.executable, '-I', crono, '--uno', f'pezzi/{n}.hlsl'], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True) for n in 'ab']; O = [p.communicate()[0].strip().replace('\n', ' ')[-300:] for p in P]; T = [re.search(r'processore ([\d.]+)', o) for o in O]; return [float(t.group(1)) if t else None for t in T], O
for n, t in V.items():
    for k in range(3):
        (a, b), O = giro(s, t)
        if a and b: print(f'{b/a:5.2f}  {n}: {b} s contro {a} · {O[1].split(",")[-1]} contro {O[0].split(",")[-1]}', flush=True)
        else: print('NO', n, O, flush=True); break
