# Le montagne oltre il quadrato di 25,6 km, fino a 60 km tutt'attorno, dalle quote vere di Copernicus (30 m).
# Uso: python -I orizzonte.py cartella_dati [--rete] [--vedi file.png]   (servono copernicus/N46_00_E010.tif… e lavoro/riquadri.json; va fatto dopo paesaggio.py)
# --rete rifà solo la rete e lascia la carta com'è.
# Esce una rete a raggi (giro × distanza) senza i pezzi che non si vedono da nessun punto del comprensorio, e una carta con pendenze e creste.
import sys, os, json, gzip
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
DATI = sys.argv[1]; QUI = os.path.dirname(os.path.abspath(__file__)); USCITA = os.path.join(QUI, '..', 'public', 'racines')
x1, y1, x2, y2 = json.load(open(os.path.join(DATI, 'lavoro', 'riquadri.json')))['area']; CE, CN = round((x1 + x2) / 2), round((y1 + y2) / 2)

def geo(E, N):
    """UTM 32 → gradi."""
    a, f = 6378137.0, 1 / 298.257223563; e2 = f * (2 - f); ep = e2 / (1 - e2); k = .9996; x = E - 500000; M = N / k
    mu = M / (a * (1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256)); e1 = (1 - np.sqrt(1 - e2)) / (1 + np.sqrt(1 - e2))
    p = mu + (3 * e1 / 2 - 27 * e1 ** 3 / 32) * np.sin(2 * mu) + (21 * e1 ** 2 / 16 - 55 * e1 ** 4 / 32) * np.sin(4 * mu) + 151 * e1 ** 3 / 96 * np.sin(6 * mu)
    C = ep * np.cos(p) ** 2; T = np.tan(p) ** 2; s = 1 - e2 * np.sin(p) ** 2; n = a / np.sqrt(s); R = a * (1 - e2) / s ** 1.5; D = x / (n * k)
    la = p - n * np.tan(p) / R * (D * D / 2 - (5 + 3 * T + 10 * C - 4 * C * C - 9 * ep) * D ** 4 / 24 + (61 + 90 * T + 298 * C + 45 * T * T - 252 * ep - 3 * C * C) * D ** 6 / 720)
    lo = (D - (1 + 2 * T + C) * D ** 3 / 6 + (5 - 2 * C + 28 * T - 3 * C * C + 8 * ep + 24 * T * T) * D ** 5 / 120) / np.cos(p)
    return np.degrees(la), 9 + np.degrees(lo)

# i fogli in un mosaico solo: da 10° a 13° est, da 48° a 46° nord; dove il foglio non c'è resta NaN
MOS = np.full((7200, 10800), np.nan, np.float32)
for la in (46, 47):
    for lo in (10, 11, 12):
        p = os.path.join(DATI, 'copernicus', f'N{la}_00_E0{lo}.tif')
        if os.path.exists(p): r = (47 - la) * 3600; c = (lo - 10) * 3600; MOS[r:r + 3600, c:c + 3600] = np.array(Image.open(p), np.float32)
def quota(x, z):
    """Quota vera (metri sul mare) nelle coordinate del gioco: x = est, z = sud."""
    la, lo = geo(CE + np.asarray(x, np.float64), CN - np.asarray(z, np.float64)); j = (48 - la) * 3600; i = (lo - 10) * 3600
    j = np.clip(j, 0, 7198.999); i = np.clip(i, 0, 10798.999); J = j.astype(int); I = i.astype(int); v = j - J; u = i - I
    return MOS[J, I] * (1 - u) * (1 - v) + MOS[J, I + 1] * u * (1 - v) + MOS[J + 1, I] * (1 - u) * v + MOS[J + 1, I + 1] * u * v

if __name__ == '__main__':
    M = json.load(open(os.path.join(USCITA, 'mappa.json'), encoding='utf8'))
    LM, FUORI, NA, NR = 12800., 60000., 3072, 97            # lato interno, raggio esterno, raggi del giro, distanze
    CA = 4096; CR = 512                                      # la carta: giro × distanza
    curva = lambda r: np.maximum(0, r * r - LM * LM) * .87 / (2 * 6371000)   # la terra è tonda, l'aria piega un po' la luce
    def punto(an, t):
        """an: angolo da est verso sud; t: 0 sul bordo del quadrato, 1 a 60 km."""
        c, s = np.cos(an), np.sin(an); d = LM / np.maximum(abs(c), abs(s)); r = d * (FUORI / d) ** t; return r * c, r * s, r
    if '--rete' not in sys.argv:
     # la carta fine, che fa anche da base alla rete (si prende un po' più la cresta della media, se no le cime si abbassano)
     AN = (np.arange(CA) + .5) / CA * 2 * np.pi; TT = (np.arange(CR * 3) + .5) / (CR * 3)
     A, T = np.meshgrid(AN, TT); X, Z, R = punto(A, T); H = quota(X, Z); print('buchi nei dati: %.1f%%' % (np.isnan(H).mean() * 100), 'min', np.nanmin(H), 'max', np.nanmax(H))
     buchi = np.isnan(H); H = np.where(buchi, 900, H)
     # pendenze vere, a differenze di 60 m
     e = 45.; hx = quota(X + e, Z) - quota(X - e, Z); hz = quota(X, Z + e) - quota(X, Z - e); hx = np.where(np.isnan(hx), 0, hx); hz = np.where(np.isnan(hz), 0, hz)
     nx, nz = -hx, -hz; l = np.sqrt(nx ** 2 + nz ** 2 + (2 * e) ** 2); nx /= l; nz /= l
     giro = sum(np.nan_to_num(quota(X + 260 * np.cos(k), Z + 260 * np.sin(k)), nan=900) for k in np.arange(8) * np.pi / 4) / 8; cresta = np.where(buchi, 0, H - giro)
     tre = lambda a: a.reshape(CR, 3, CA).mean(1)
     carta = np.stack([tre(nx) * .5 + .5, tre(nz) * .5 + .5, np.clip(.5 + tre(cresta) * 2.2 / 255, 0, 1)], -1)
     Image.fromarray(np.round(carta * 255).astype(np.uint8)).save(os.path.join(USCITA, 'orizzonte.webp'), quality=88, method=6)

    # la rete
    an = np.arange(NA) / NA * 2 * np.pi; t = np.arange(NR) / (NR - 1); q = np.zeros((NR, NA)); s = 5; cel = 1 / (NR - 1)
    for j in range(NR):
        v = [np.nan_to_num(quota(*punto(an, np.clip(t[j] + k * cel / s, 0, 1))[:2]), nan=900) for k in ((0,) if j == 0 else range(-2, 3))]
        q[j] = .55 * np.max(v, 0) + .45 * np.mean(v, 0) if j else v[0]
    raggi = np.stack([punto(an, a)[2] for a in t]); alto = q - curva(raggi)
    # che cosa si vede: da molti punti delle piste, 25 m sopra la neve (le seggiovie), e dalle cime vicine
    gx, gz = np.meshgrid(np.linspace(M['x0'] + 300, M['x0'] + (M['w'] - 1) * M['passo'] - 300, 9), np.linspace(M['z0'] + 300, M['z0'] + (M['h'] - 1) * M['passo'] - 300, 7)); punti = np.stack([gx.ravel(), gz.ravel()], 1)
    fx, fz = np.meshgrid(np.arange(M['x0'], M['x0'] + M['w'] * M['passo'], 40), np.arange(M['z0'], M['z0'] + M['h'] * M['passo'], 40)); fq = quota(fx, fz); B = 18; cime = []   # le cime: il punto più alto di ogni riquadro di 720 m
    for j in range(0, fq.shape[0], B):
        for i in range(0, fq.shape[1], B): k = np.unravel_index(np.argmax(fq[j:j + B, i:i + B]), fq[j:j + B, i:i + B].shape); cime.append((fx[j + k[0], i + k[1]], fz[j + k[0], i + k[1]]))
    punti = np.concatenate([punti, cime])
    vede = np.zeros((NR, NA), bool); mx = np.array([punto(an, a)[0] for a in t]); mz = np.array([punto(an, a)[1] for a in t])
    for px, pz in punti:
        occhio = float(quota(px, pz)) + 60; D = np.hypot(mx - px, mz - pz); alzo = (alto - occhio) / D
        # davanti: il rilievo fra l'occhio e il bordo, lungo lo stesso raggio
        davanti = np.full(NA, -9.); 
        for f in np.linspace(.03, .985, 90): d = D[0] * f; davanti = np.maximum(davanti, (np.nan_to_num(quota(px + (mx[0] - px) * f, pz + (mz[0] - pz) * f), nan=0) - 12 - occhio) / d)
        tetto = np.maximum.accumulate(np.concatenate([davanti[None], alzo[:-1]]), 0); vede |= alzo > tetto - .003
    for _ in range(2): vede = vede | np.roll(vede, 1, 1) | np.roll(vede, -1, 1) | np.pad(vede, ((1, 0), (0, 0)))[:-1] | np.pad(vede, ((0, 1), (0, 0)))[1:]
    print('visibili %.1f%% · triangoli %d' % (vede.mean() * 100, 2 * (vede[:-1] & np.roll(vede, -1, 1)[1:]).sum()))
    q16 = np.clip(np.round(alto - 0) + 200, 0, 65535).astype(np.int64); d2 = (np.diff(np.diff(np.pad(q16, ((1, 0), (1, 0))), axis=0), axis=1) % 65536).astype('<u2')
    grezzo = np.array([NA, NR, LM, FUORI], '<f4').tobytes() + d2.tobytes() + np.packbits(vede).tobytes()
    open(os.path.join(USCITA, 'orizzonte.dat'), 'wb').write(gzip.compress(grezzo, 9, mtime=0))
    for n in ('orizzonte.dat', 'orizzonte.webp'): print(n, os.path.getsize(os.path.join(USCITA, n)) // 1000, 'kB')
    if '--vedi' in sys.argv and '--rete' not in sys.argv:   # il giro d'orizzonte visto dal centro, in chiaroscuro
        o = float(quota(0, 0)) + 300; W, Hh = 3072, 420; im = np.zeros((Hh, W)); su = np.full(W, -9.); ny = np.sqrt(np.clip(1 - nx ** 2 - nz ** 2, 0, 1)); luce = np.clip(.15 - .56 * nx * .8 + .47 * ny * .8 + .68 * nz * .8, 0, 1); I = np.arange(W) * CA // W
        for j in range(CR * 3):
            a = (H[j, I] - curva(R[j, I]) - o) / R[j, I]; r0 = np.round((.16 - su) * 1700).clip(0, Hh).astype(int); r1 = np.round((.16 - a) * 1700).clip(0, Hh).astype(int)
            for k in np.nonzero(r1 < r0)[0]: im[r1[k]:r0[k], k] = .25 + .75 * luce[j, I[k]] * np.exp(-R[j, I[k]] / 90000)
            su = np.maximum(su, a)
        Image.fromarray((im * 255).clip(0, 255).astype(np.uint8)).save(sys.argv[sys.argv.index('--vedi') + 1])
