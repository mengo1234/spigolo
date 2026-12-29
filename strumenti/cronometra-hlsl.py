"""python strumenti/cronometra-hlsl.py file.hlsl [altri]   Quanto ci mette Windows a compilare un programma della scheda, senza browser.
Usa la d3dcompiler_47.dll di Chrome con le stesse scelte di ANGLE. I file li scrive prove/prima-persona.mjs. TEMPO=120 è il massimo in secondi."""
import ctypes, glob, os, re, subprocess, sys, time

def pronto(s, vs):
    # ANGLE riempie questi segnaposto quando lega il programma: qui ne basta una forma qualunque
    if '@@ PIXEL OUTPUT @@' in s:
        n = sorted(set(int(k) for k in re.findall(r'\bout_\w*?(\d)\b', s))) or [0]
        s = s.replace('@@ PIXEL OUTPUT @@', 'struct PS_OUTPUT { float4 c : SV_TARGET0; };\nPS_OUTPUT uscita() { PS_OUTPUT o; o.c = COLORE; return o; }\n')
    return s

def compila(f):
    d = ctypes.WinDLL(sorted(glob.glob(r'C:\Program Files\Google\Chrome\Application\*\d3dcompiler_47.dll'))[-1])
    b = open(f, 'rb').read(); out, err = ctypes.c_void_p(), ctypes.c_void_p()
    prof = b'vs_5_0' if '-vs' in os.path.basename(f) else b'ps_5_0'
    t = time.perf_counter()
    r = d.D3DCompile(b, ctypes.c_size_t(len(b)), b'p', None, None, b'main', prof, 1 << 14 | 1 << 15 if os.environ.get('LIVELLO') == '2' else int(os.environ.get('SCELTE', '0')), 0, ctypes.byref(out), ctypes.byref(err))
    dt = time.perf_counter() - t
    def testo(p, i):
        v = ctypes.cast(ctypes.cast(p, ctypes.POINTER(ctypes.c_void_p))[0], ctypes.POINTER(ctypes.c_void_p)); return ctypes.WINFUNCTYPE(ctypes.c_size_t, ctypes.c_void_p)(v[i])(p)
    if r < 0:
        m = ctypes.string_at(testo(err, 3), testo(err, 4)).decode('latin1') if err else ''
        e = [q for q in m.splitlines() if 'error' in q][:4]; return f'NON COMPILA {r & 0xffffffff:x} in {dt:.1f} s ' + ' | '.join(e)[:600]
    return f'{dt:.2f} s, {testo(out, 4)} byte'

if __name__ == '__main__':
    if len(sys.argv) == 3 and sys.argv[1] == '--uno': print(compila(sys.argv[2])); sys.exit()
    P = [(f, subprocess.Popen([sys.executable, __file__, '--uno', f], stdout=subprocess.PIPE, text=True), time.time()) for f in sys.argv[1:]]
    for f, p, t in P:
        try: print(os.path.basename(f), p.communicate(timeout=max(1, float(os.environ.get('TEMPO', 120)) - (time.time() - t)))[0].strip(), flush=True)
        except subprocess.TimeoutExpired: p.kill(); print(os.path.basename(f), 'oltre il tempo massimo', flush=True)
