"""python strumenti/cronometra-hlsl.py file.hlsl [altri]   Quanto ci mette Windows a compilare un programma della scheda, senza browser.
Usa la d3dcompiler_47.dll di Chrome con le stesse scelte di ANGLE. I file li scrive prove/prima-persona.mjs. TEMPO=120 è il massimo in secondi. UNO=1: uno per volta.
I tempi valgono solo a computer scarico: col PC pieno di altri lavori lo stesso programma ci mette otto volte di più."""
import ctypes, glob, os, re, subprocess, sys, time

def pronto(s, vs):
    """ANGLE riempie i segnaposto @@ quando lega il programma: qui si mettono ingressi e uscite equivalenti, così niente diventa costante e sparisce."""
    if '@@' not in s: return s
    if vs:
        blocco = re.search(r'// Attributes\n(.*?)(?=\n\n|\n(?!static))', s, re.S)
        dentro = re.findall(r'^static\s+(\w+) (_u\w+) = ', blocco.group(1), re.M) if blocco else re.findall(r'^static (float\d?) (_u(?:position|normal|chi|uvp|ossa4|pesi4|uv|tangent|color)) = ', s, re.M)
        fuori = re.findall(r'^static\s+(?:nointerpolation )?\s*(\w+) (_uv\w+)((?:\[\d+\])?) = ', s[s.index('// Varyings'):], re.M)
        s = s.replace('@@ VERTEX ATTRIBUTES @@', 'struct VS_INPUT {' + ''.join(f'{t} {n} : TEXCOORD{i};' for i, (t, n) in enumerate(dentro)) + ' uint iId : SV_InstanceID; };')
        s = s.replace('@@ VERTEX OUTPUT @@', 'struct VS_OUTPUT { float4 p : SV_Position;' + ''.join(f'{t} {n}{q} : A{i}_;' for i, (t, n, q) in enumerate(fuori)) + ' };\nVS_OUTPUT generateOutput(VS_INPUT input) { VS_OUTPUT o; o.p = gl_Position;' + ''.join(f'o.{n} = {n};' for _, n, _ in fuori) + ' return o; }')
        return s.replace('@@ MAIN PROLOGUE @@', ''.join(f'{n} = input.{n};' for _, n in dentro))
    v = re.findall(r'^static\s+(nointerpolation )?\s*(\w+) (_uv\w+)((?:\[\d+\])?) = ', s[s.index('// Varyings'):], re.M)
    s = s.replace('@@ PIXEL OUTPUT @@', 'struct PS_OUTPUT { float4 c : SV_TARGET0; };\nPS_OUTPUT generateOutput() { PS_OUTPUT o; o.c = ' + ('out_pc_fragColor' if 'out_pc_fragColor' in s else 'gl_Color[0]') + '; return o; }')
    s = s.replace('@@ PIXEL MAIN PARAMETERS @@', 'float4 dove : SV_Position, ' + ''.join(f'{q}{t} i{n}{l} : A{i}_, ' for i, (q, t, n, l) in enumerate(v)) + 'bool davanti : SV_IsFrontFace')
    return s.replace('@@ MAIN PROLOGUE @@', ('gl_FragCoord = dove; ' if re.search(r'^static .*\bgl_FragCoord\b', s, re.M) else '') + ('gl_FrontFacing = davanti; ' if re.search(r'^static .*\bgl_FrontFacing\b', s, re.M) else '') + ''.join(f'{n} = i{n}; ' for _, _, n, _ in v))

def compila(f):
    d = ctypes.WinDLL(sorted(glob.glob(r'C:\Program Files\Google\Chrome\Application\*\d3dcompiler_47.dll'))[-1])
    vs = '-vs' in os.path.basename(f); b = pronto(open(f, encoding='utf8').read(), vs).replace('\r', ''); b = ('#define ANGLE_ENABLE_LOOP_FLATTEN 1\n' + b).encode() if os.environ.get('PIATTI', '1') == '1' else b.encode(); out, err = ctypes.c_void_p(), ctypes.c_void_p()
    prof = b'vs_5_0' if vs else b'ps_5_0'
    t, c = time.perf_counter(), time.process_time()
    r = d.D3DCompile(b, ctypes.c_size_t(len(b)), b'p', None, None, b'main', prof, int(os.environ.get('SCELTE', str(1 << 14 | 1 << 15))), 0, ctypes.byref(out), ctypes.byref(err))
    dt, dc = time.perf_counter() - t, time.process_time() - c
    def testo(p, i):
        v = ctypes.cast(ctypes.cast(p, ctypes.POINTER(ctypes.c_void_p))[0], ctypes.POINTER(ctypes.c_void_p)); return ctypes.WINFUNCTYPE(ctypes.c_size_t, ctypes.c_void_p)(v[i])(p)
    if r < 0:
        m = ctypes.string_at(testo(err, 3), testo(err, 4)).decode('latin1') if err else ''
        e = [q for q in m.splitlines() if 'error' in q][:4]; return f'NON COMPILA {r & 0xffffffff:x} in {dt:.1f} s ' + ' | '.join(e)[:600]
    return f'{dt:.2f} s (processore {dc:.2f}), {testo(out, 4)} byte'

if __name__ == '__main__':
    if len(sys.argv) == 3 and sys.argv[1] == '--uno': print(compila(sys.argv[2])); sys.exit()
    if os.environ.get('UNO'): # uno per volta: tempi puliti
        for f in sys.argv[1:]: print(os.path.basename(f), subprocess.run([sys.executable, __file__, '--uno', f], stdout=subprocess.PIPE, text=True).stdout.strip(), flush=True)
        sys.exit()
    P = [(f, subprocess.Popen([sys.executable, __file__, '--uno', f], stdout=subprocess.PIPE, text=True), time.time()) for f in sys.argv[1:]]
    for f, p, t in P:
        try: print(os.path.basename(f), p.communicate(timeout=max(1, float(os.environ.get('TEMPO', 120)) - (time.time() - t)))[0].strip(), flush=True)
        except subprocess.TimeoutExpired: p.kill(); print(os.path.basename(f), 'oltre il tempo massimo', flush=True)
