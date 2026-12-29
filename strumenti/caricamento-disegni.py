# I disegni del caricamento, dalle nostre foto: la figura resa a pennellate con l'inchiostro, il luogo in poche tinte della sera.
#   python -I strumenti/caricamento-disegni.py figura entra.png esce.webp [alta] [apre: meno di 0,82 schiarisce i mezzi toni]
#   python -I strumenti/caricamento-disegni.py luogo entra.jpg esce.webp tinte [largo] [specchia]
# Le foto si fanno con prove/spigolo-pose.mjs e prove/spigolo-luoghi.mjs. Serve solo numpy, scipy e Pillow.
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as sfuma, uniform_filter as media, median_filter as mediana

# Dal buio alla luce. Ogni luogo ha la sua ora.
TINTE = {
    'tramonto': ['#5b2a6e', '#8f4a96', '#c76aa4', '#ee8d8f', '#ffb074', '#ffd07c', '#ffe9b0'],
    'rosa':     ['#43337f', '#6f55ad', '#a175c9', '#d894cf', '#f7b1bf', '#ffd0b4', '#fff0cf'],
    'mattino':  ['#38508c', '#5a7fb8', '#7fa9cf', '#9fd0d3', '#c6e6cd', '#f1efc2', '#fffbe6'],
    'malva':    ['#3b2f74', '#5b4fa8', '#7f7ad0', '#97a9dd', '#a9d6d4', '#d5e9c6', '#fdf3cf'],
    'brace':    ['#4a2160', '#82356f', '#bd4f6f', '#e97661', '#ffa05a', '#ffc76e', '#ffeaa8'],
}
esa = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float) / 255
luce = lambda a: a @ np.array([.299, .587, .114])

def pennello(a, r):
    """Kuwahara: in ogni punto vince il quadrante più uniforme. Le macchie si spianano, i bordi restano netti."""
    n = r + 1; L = luce(a); m = [media(a[..., k], n, mode='nearest') for k in range(3)]; v = media(L * L, n, mode='nearest') - media(L, n, mode='nearest') ** 2
    esce, meglio = np.zeros_like(a), np.full(L.shape, 9.); s = r // 2; H, W = L.shape
    for dy in (-s, s):
        for dx in (-s, s):
            y, x = np.clip(np.arange(H) + dy, 0, H - 1), np.clip(np.arange(W) + dx, 0, W - 1); q = v[np.ix_(y, x)]; su = q < meglio; meglio[su] = q[su]
            for k in range(3): esce[..., k][su] = m[k][np.ix_(y, x)][su]
    return esce

def gradini(L, n, morbido):
    """Luce a gradini con lo scalino appena sfumato, come una campitura."""
    x = np.clip(L, 0, 1) * n; b = np.floor(x); f = np.clip((x - b - .5) / morbido + .5, 0, 1); return np.clip((b + f) / n, 0, 1)

def inchiostro(L, s, forza, soglia):
    """Dove la luce cambia di colpo passa una linea scura, più spessa dove cambia di più."""
    d = sfuma(L, s) - .985 * sfuma(L, s * 1.7); return np.clip((soglia - d) * forza, 0, 1)

def figura(entra, esce, alta=1500, apre=.82):
    im = Image.open(entra).convert('RGBA'); A = np.asarray(im, float) / 255; a, al = A[..., :3], A[..., 3]; k = im.height / 2000
    # il fondo prende il colore del bordo, così il pennello non ci porta dentro il nero
    p = sfuma(al, 6 * k) + 1e-4; fuori = np.stack([sfuma(a[..., c] * al, 6 * k) / p for c in range(3)], -1); a = np.where(al[..., None] > .98, a, fuori)
    b = pennello(pennello(a, int(9 * k) | 1), int(7 * k) | 1); L = luce(b); dentro = al > .5
    lo, hi = np.percentile(L[dentro], [1.5, 98.5]); hi = max(hi, .74) # chi è vestito di scuro resta scuro: se no la pelle si brucia
   ; T = np.clip((L - lo) / (hi - lo), 0, 1) ** apre; G = gradini(T, 6, .3)
    c = b / np.maximum(L, .03)[..., None]; c = 1 + (c - 1) * .9; T2 = (.04 + .96 * (.72 * G + .28 * T))
    o = np.clip(c, .1, 3.2) * T2[..., None]
    ombra, chiaro = np.clip(1 - G * 2.3, 0, 1)[..., None], np.clip(G * 2.2 - 1.2, 0, 1)[..., None]
    o = o * (1 - .42 * ombra) + esa('#38215e') * .42 * ombra * (.45 + G[..., None]); o = o * (1 - .16 * chiaro) + esa('#ffe7b8') * .16 * chiaro
    N = inchiostro(luce(pennello(a, int(5 * k) | 1)), 2.2 * k, 26, -.004) * .8; bordo = np.clip((sfuma(al, 5 * k) < .93) * al, 0, 1) * .8; N = np.maximum(N, sfuma(bordo, 1.2 * k)); o = o * (1 - N[..., None]) + esa('#1d1230') * N[..., None]
    R = Image.fromarray((np.dstack([np.clip(o, 0, 1), al]) * 255).astype('uint8'), 'RGBA'); R.resize((round(R.width * alta / R.height), alta), Image.LANCZOS).save(esce, quality=84, method=6, alpha_quality=92)

def luogo(entra, esce, tinte, largo=1920, specchia=False):
    im = Image.open(entra).convert('RGB'); a = np.asarray(im, float) / 255; k = im.width / 1920
    if specchia: a = a[:, ::-1]
    b = pennello(pennello(sfuma(a, (1.2 * k, 1.2 * k, 0)), int(9 * k) | 1), int(7 * k) | 1); L = luce(b); lo, hi = np.percentile(L, [1, 99]); T = np.clip((L - lo) / (hi - lo), 0, 1)
    q = np.quantile(T, np.linspace(0, 1, 65)); T = T * .72 + .28 * np.interp(T, q + np.arange(65) * 1e-9, np.linspace(0, 1, 65)); T = sfuma(T, 2.6 * k) # un po' di uguaglianza: ogni tinta ha il suo posto
    n = len(TINTE[tinte]) - 1; G = gradini(mediana(T, int(5 * k) | 1), n, .16); P = np.stack([esa(h) for h in TINTE[tinte]]); x = G * n; i = np.clip(x.astype(int), 0, n - 1); f = (x - i)[..., None]; o = P[i] * (1 - f) + P[i + 1] * f
    vivo = b / np.maximum(L, .05)[..., None]; o = np.clip(o * (1 + (np.clip(vivo, .5, 1.6) - 1) * .22), 0, 1) # resta un'ombra del colore vero: il legno è più caldo della neve
    N = inchiostro(L, 1.6 * k, 16, -.012) * .34; o = o * (1 - N[..., None]) + P[0] * N[..., None]
    R = Image.fromarray((np.clip(o, 0, 1) * 255).astype('uint8')); R.resize((largo, round(R.height * largo / R.width)), Image.LANCZOS).save(esce, quality=80, method=6)

if __name__ == '__main__':
    che, entra, esce, *q = sys.argv[1:]
    if che == 'figura': figura(entra, esce, *([int(q[0])] if q else []), *(float(x) for x in q[1:2]))
    else: luogo(entra, esce, q[0], int(q[1]) if len(q) > 1 else 1920, 'specchia' in q)
