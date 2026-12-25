# Le teste: dai due visi Rocketbox (MIT) alla pelle senza capelli, alle maschere (capelli, barba, baffi, rughe) e alle ossa del viso.
import base, numpy as np, cv2, os
from PIL import Image
OSSA_VISO = {  # osso: (padre, punto attorno a cui gira)
    'Mandibola': ('Head', (0, 1.652, .022)), 'OcchioS': ('Head', (.0325, 1.686, .0945)), 'OcchioD': ('Head', (-.0325, 1.686, .0945)), 'PalpebraS': ('Head', (.0325, 1.686, .0945)), 'PalpebraD': ('Head', (-.0325, 1.686, .0945)),
    'Labbro': ('Head', (0, 1.622, .131)), 'SopraS': ('Head', (.036, 1.703, .115)), 'SopraD': ('Head', (-.036, 1.703, .115)), 'AngoloS': ('Head', (.0245, 1.619, .119)), 'AngoloD': ('Head', (-.0245, 1.619, .119)),
}
def liscio(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def pesi_viso(t, nomi):
    """Aggiunge ai pesi del modello quelli delle ossa del viso: mandibola, occhi, palpebre, sopracciglia, angoli della bocca."""
    P, U, V = t['P'], t['UV'][:, 0] * 1024, t['UV'][:, 1] * 1024; tutti = nomi + list(OSSA_VISO); W = np.zeros((len(P), len(tutti))); W[:, :len(nomi)] = t['W']; k = {n: i for i, n in enumerate(tutti)}
    occhio = (U > 205) & (V > 890); dentro = (V > 620) & ~occhio & (P[:, 1] > 1.55); viso = ~occhio & ~dentro; H = W[:, k['Head']].copy()
    def dai(osso, w):
        w = np.clip(w, 0, 1); W[:] *= (1 - w)[:, None]; W[:, k[osso]] += w
    # la bocca è chiusa e la fessura è di un decimo di millimetro: labbro di sopra e di sotto si distinguono da dove stanno le facce attorno
    I = np.asarray(t['I']).reshape(-1, 3); salda = np.unique(np.round(P, 5), axis=0, return_inverse=True)[1].ravel(); largo = np.abs(U - 512); orlo = np.where(viso & np.isin(salda, salda[dentro]) & (np.abs(V - 410) < 15) & (largo < 70))[0]
    giu = np.array([V[I[(I == i).any(1)]].mean() > V[i] + (.05 if largo[i] < 43 else 0) for i in orlo]); ordine = np.argsort(U[orlo]); riga = np.interp(U, U[orlo][ordine], cv2.blur(V[orlo][ordine].astype(np.float32).reshape(-1, 1), (1, 3), borderType=cv2.BORDER_REPLICATE).ravel())
    dy = V - riga; sotto = dy > 0; sotto[orlo] = giu; ang = liscio(24, 45, largo); fuori = liscio(45, 62, largo); labbro = np.where(sotto, 1 - .56 * ang * np.exp(-(dy / 30) ** 2), .44 * ang * np.exp(-(dy / 22) ** 2)); m = labbro * (1 - fuori) + liscio(-30, 46, dy) * fuori
    m = viso * m * (1 - liscio(95, 215, largo)) * (1 - liscio(505, 585, V)) * liscio(-.03, .05, P[:, 2])
    # dentro: denti di sopra fermi, denti di sotto e lingua con la mandibola, la pelle interna fa da ponte (media dei vicini)
    n = salda.max() + 1; v = np.full(n, .5); fisso = np.zeros(n, bool)
    def ferma(q, x): v[salda[q]] = x; fisso[salda[q]] = True
    ferma(dentro & (P[:, 1] > 1.621), 0); ferma(dentro & (P[:, 1] < 1.606), 1); ferma(dentro & (U > 70) & (U < 145) & (V > 748) & (V < 916), 0); ferma(dentro & (U < 66) & (V > 748) & (V < 916), 1); ferma(dentro & (U > 38) & (U < 101) & (V > 800) & (V < 863) & (P[:, 1] < 1.6145), 1)
    v[salda[orlo]] = m[orlo]; fisso[salda[orlo]] = True; J = salda[I]; aa = np.r_[J[:, 0], J[:, 1], J[:, 2], J[:, 1], J[:, 2], J[:, 0]]; bb = np.r_[J[:, 1], J[:, 2], J[:, 0], J[:, 0], J[:, 1], J[:, 2]]; gr = np.maximum(np.bincount(aa, minlength=n), 1)
    for _ in range(60): v = np.where(fisso, v, np.bincount(aa, v[bb], n) / gr)
    m = np.where(dentro, v[salda], m); dai('Mandibola', m); dai('Labbro', viso * ~sotto * np.exp(-(largo / 38) ** 4 - ((V - 404) / 15) ** 2) * .95)
    for s, o in ((1, 'S'), (-1, 'D')):
        W[occhio & (P[:, 0] * s > 0)] = 0; W[occhio & (P[:, 0] * s > 0), k['Occhio' + o]] = 1
        du, dv = U - (512 + s * 71), V - 291
        pal = viso * liscio(-30, -8, dv) * (dv < 2.5) * (1 - liscio(27, 40, np.abs(du))); dai('Palpebra' + o, pal)
        so = viso * np.exp(-(du / 44) ** 2 - ((V - 256) / 20) ** 2) * (dv < -14); dai('Sopra' + o, so * .9)
        an = np.exp(-(((U - (512 + s * 49)) / 26) ** 2 + ((V - 404) / 24) ** 2)) + .42 * np.exp(-(((U - (512 + s * 86)) / 38) ** 2 + ((V - 372) / 40) ** 2)); dai('Angolo' + o, viso * an * .92)
    return tutti, W
def sfoca(a, s): return cv2.GaussianBlur(a, (0, 0), s)
def riempi(img, buono):
    """Riempie dove `buono` è 0 con i colori vicini, dal grosso al fino."""
    a = np.dstack([img * buono[..., None], buono]); liv = [a]
    while min(liv[-1].shape[:2]) > 2: liv.append(cv2.resize(liv[-1], None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA))
    q = liv[-1]
    for b in liv[-2::-1]:
        su = cv2.resize(q, (b.shape[1], b.shape[0]), interpolation=cv2.INTER_LINEAR); q = b + su * (1 - np.clip(b[..., 3:], 0, 1))
    return q[..., :3] / np.maximum(q[..., 3:], 1e-4)
Y, X = np.mgrid[0:1024, 0:1024].astype(np.float32); R = np.random.default_rng(4)
def rumore(s, seme=0): n = np.random.default_rng(seme).normal(size=(1024, 1024)).astype(np.float32); n = sfoca(n, s); return n / n.std()
def linea(p, largo):
    """Distanza morbida da una linea spezzata (0..1)."""
    m = np.zeros((1024, 1024), np.uint8); cv2.polylines(m, [np.round(np.array(p) * 8).astype(np.int32)], False, 255, 1, cv2.LINE_AA, 3); return np.exp(-(cv2.distanceTransform(255 - (m > 60).astype(np.uint8) * 255, cv2.DIST_L2, 5) / largo) ** 2)
def cuoci(uscita):
    pelli, capo = {}, None
    for n in ('tu', 'maestro'):
        c = np.asarray(Image.open(f'{base.ATLETI}/{n}_tc.jpg').convert('RGB')).astype(np.float32) / 255; lum = c @ np.array([.3, .59, .11], np.float32); sat = c.max(2) - c.min(2)
        # la calotta: dove ci sono capelli (scuri) fuori dal viso; tutto quello che è sopra la fronte e dietro le orecchie
        fronte = 150 if n == 'tu' else 142; faccia = ((X - 512) / 168) ** 2 + ((Y - 330) / 215) ** 2 < 1
        lato = np.abs(X - 512); orecchio = ((lato - (261 if n == 'tu' else 247)) / 43) ** 2 + ((Y - 365) / 68) ** 2 < 1; zona = (Y < np.where(lato > 190, 530, 470)) & ~((lato < 128) & (Y > fronte + 45)) & ~orecchio
        cap = sfoca((1 - liscio(.34, .5, lum)) * zona, 1.6); nero = (c.sum(2) < .06) & (Y < 780); cap[(Y < 190) & (np.abs(X - 512) > 150)] = 1
        chiuso = cv2.dilate((cap > .12).astype(np.uint8), np.ones((19, 19))); chiuso[orecchio] = 0; buono = ((1 - chiuso) * (~nero)).astype(np.float32); buono[(Y > 480) & (c.sum(2) < .1)] = 0
        # la pelle del cranio: colore basso dai vicini, grana presa dalla fronte
        guarda = sfoca(buono, .8); piena = riempi(c, (guarda > .95).astype(np.float32)); grana = (rumore(1.1, 1) * .012 + rumore(5, 2) * .01 + rumore(22, 3) * .012)[..., None]
        k = np.maximum(sfoca(1 - (guarda > .95).astype(np.float32), 12), sfoca((cap > .1).astype(np.float32), 2).clip(0, 1))[..., None]; pelle = np.where(Y[..., None] < 620, c * (1 - k) + (piena + grana) * k, c)
        pelli[n] = pelle.clip(0, 1); capo = np.maximum(capo, cap) if capo is not None else cap
        if n == 'tu': ciocche = lum
    # la pelle di donna: niente ombra di barba, sopracciglia più sottili e alte, ciglia, labbra piene
    f = pelli['maestro'].copy(); lab = cv2.cvtColor(f, cv2.COLOR_RGB2Lab); guancia = lab[360:400, 380:430].reshape(-1, 3).mean(0)
    barba = np.exp(-(((X - 512) / 165) ** 4 + ((Y - 468) / 88) ** 4)) * (1 - np.exp(-(((X - 512) / 58) ** 4 + ((Y - 409) / 17) ** 4))); basso = sfoca(lab, 9); lab2 = lab + (guancia - basso) * (barba * .85)[..., None]; lab2[..., 0] = np.where(barba > .3, sfoca(lab2[..., 0], 1.2), lab2[..., 0]); f = cv2.cvtColor(lab2.astype(np.float32), cv2.COLOR_Lab2RGB)
    for s in (-1, 1):
        soc = np.exp(-(((X - 512 - s * 72) / 62) ** 6 + ((Y - 258) / 22) ** 6)); liscia_ = riempi(f, 1 - (soc > .25).astype(np.float32)) + (rumore(1.2, 8) * .008)[..., None]; f = f * (1 - soc[..., None]) + liscia_ * soc[..., None]
        arco = linea([(512 + s * a, b) for a, b in ((35, 263), (52, 257), (72, 251), (92, 250), (110, 256), (120, 263))], 4.4); pelo = .82 + .16 * cv2.GaussianBlur(rumore(.8, 9), (0, 0), sigmaX=2.4, sigmaY=.6) * 2; f = f * (1 - (arco * .8 * pelo.clip(.3, 1))[..., None]) + np.array([.27, .175, .12]) * (arco * .8 * pelo.clip(.3, 1))[..., None]
        cig = linea([(512 + s * a, b) for a, b in ((44, 292), (55, 283), (71, 279), (86, 282), (98, 291), (106, 287))], 2.6); f = f * (1 - cig[..., None] * .85) + np.array([.06, .035, .03]) * cig[..., None] * .85
        ombr = np.exp(-(((X - 512 - s * 74) / 36) ** 2 + ((Y - 272) / 11) ** 2)); f = f * (1 - ombr[..., None] * np.array([.1, .2, .2]))
        guan = np.exp(-(((X - 512 - s * 104) / 48) ** 2 + ((Y - 366) / 36) ** 2)); f = f * (1 - guan[..., None] * np.array([-.01, .055, .045]))
    lb = np.exp(-(((X - 512) / 47) ** 4 + ((Y - 409) / 13.5) ** 4)); f = f * (1 - lb[..., None] * np.array([.05, .34, .27])); pelli['donna'] = f.clip(0, 1)
    for n, p in pelli.items(): Image.fromarray((p * 255).astype(np.uint8)).save(f'{uscita}/pelle_{n}.png')
    # maschere: R capelli rasati, G barba (corta, con i peli), B baffi e pizzetto, A ciocche dei capelli corti
    strappo = (.62 + .38 * rumore(.8, 11).clip(-1.3, 1.3)).clip(0, 1); b0 = np.exp(-(((X - 512) / 190) ** 6 + ((Y - 470) / 92) ** 6)); collo = 1 - liscio(505, 560, Y + .0009 * (X - 512) ** 2)
    guance = liscio(345, 430, Y - 60 * (1 - liscio(95, 175, np.abs(X - 512))) + 58); labbra = 1 - np.exp(-(((X - 512) / 56) ** 4 + ((Y - 410) / 15) ** 4)); naso = 1 - np.exp(-(((X - 512) / 44) ** 4 + ((Y - 352) / 30) ** 4))
    bas = 1 - np.exp(-((np.abs(X - 512) - 247) / 52) ** 4 - ((Y - 360) / 80) ** 4); barba = b0 * collo * guance * labbra * naso * bas; fav = np.exp(-((np.abs(X - 512) - 178) / 24) ** 4) * liscio(280, 330, Y) * (1 - liscio(430, 470, Y)); barba = np.maximum(barba, fav * .9)
    baffi = np.maximum(np.exp(-(((X - 512) / 58) ** 4 + ((Y - 388 - .0035 * (X - 512) ** 2) / 11.5) ** 4)), np.exp(-(((X - 512) / 34) ** 4 + ((Y - 462) / 30) ** 4)) * .95)
    M = np.dstack([capo, barba * strappo, baffi * strappo, (ciocche * 1.9).clip(0, 1)]); Image.fromarray((M.clip(0, 1) * 255).astype(np.uint8), 'RGBA').save(f'{uscita}/maschere.png')
    # rughe: un'altezza che diventa rilievo (fronte, zampe di gallina, solchi della bocca, borse)
    h = np.zeros_like(X)
    for i, y in enumerate((178, 196, 214, 231)): h -= linea([(512 + a, y + 7 * np.sin(a / 60 + i) - .0011 * a * a + i) for a in range(-105 + 8 * i, 106 - 6 * i, 15)], 2.6) * (.9 - .1 * i)
    for s in (-1, 1):
        h -= linea([(512 + s * a, b) for a, b in ((48, 358), (62, 378), (72, 402), (76, 428))], 4) * 1.5; h -= linea([(512 + s * a, b) for a, b in ((60, 440), (66, 462))], 3.4) * .6; h -= linea([(512 + s * a, b) for a, b in ((36, 306), (56, 318), (78, 318), (96, 308))], 3) * .9
        for q in (-1, 0, 1): h -= linea([(512 + s * a, 294 + q * b) for a, b in ((112, 3), (126, 9), (140, 17))], 2.1) * .7
        h -= linea([(512 + s * 9, 240), (512 + s * 11, 262)], 2.4) * .9; h += np.exp(-(((X - 512 - s * 74) / 34) ** 2 + ((Y - 309) / 8) ** 2)) * .8
    h = sfoca(h, 1.1) * 2.4; gx, gy = np.gradient(h, axis=1), np.gradient(h, axis=0); n = np.dstack([-gx, gy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True); Image.fromarray(((n * .5 + .5) * 255).astype(np.uint8)).save(f'{uscita}/rughe_n.png')
if __name__ == '__main__':
    import sys; os.makedirs(sys.argv[1], exist_ok=True); cuoci(sys.argv[1])
