# Ripulisce e ridipinge la pelle di donna (c12.jpg) partendo da quella già cotta: python3 viso_donna.py entrata.jpg uscita.jpg
# Via la riga nera con la codina, le sopracciglia dipinte (ci sono quelle a peli) e le chiazze; palpebre sfumate, labbra piene al naturale. Il rossetto lo mette il disegno, solo alle adulte.
import sys
import numpy as np, cv2
f = cv2.cvtColor(cv2.imread(sys.argv[1]), cv2.COLOR_BGR2RGB).astype(np.float32) / 255
Y, X = np.mgrid[0:1024, 0:1024].astype(np.float32); D = np.abs(X - 512); R = np.random.default_rng(5)
sfoca = lambda a, s: cv2.GaussianBlur(a, (0, 0), s)
def linea(p, largo):
    m = np.zeros((1024, 1024), np.uint8)
    for s in (-1, 1): cv2.polylines(m, [np.round(np.array([(512 + s * a, b) for a, b in p]) * 8).astype(np.int32)], False, 255, 1, cv2.LINE_AA, 3)
    return np.exp(-(cv2.distanceTransform(255 - (m > 60).astype(np.uint8) * 255, cv2.DIST_L2, 5) / largo) ** 2)
ell = lambda x, y, a, b, k=2: np.exp(-((np.abs(D - x) / a) ** k + (np.abs(Y - y) / b) ** k))
# 1. via il trucco vecchio: la pelle attorno richiude il buco, poi torna la grana
via = np.maximum(linea([(30, 264), (52, 257), (72, 250), (92, 249), (110, 256), (124, 266)], 9), linea([(44, 293), (55, 283), (71, 278), (86, 281), (98, 291), (109, 286)], 5.2)) > .3
g = cv2.inpaint((f * 255).astype(np.uint8), via.astype(np.uint8) * 255, 7, cv2.INPAINT_TELEA).astype(np.float32) / 255
k = sfoca(via.astype(np.float32), 1.6)[..., None]; grana = sfoca(R.normal(size=(1024, 1024)).astype(np.float32), .9); grana = grana / grana.std() * .010
f = f * (1 - k) + (g + grana[..., None]) * k
# 2. la carnagione: via le chiazze larghe, resta la grana fine; occhi, narici e labbra non si toccano
tieni = np.maximum.reduce([ell(72, 297, 40, 17, 4), ell(0, 362, 34, 14, 4), ell(0, 411, 60, 22, 4)]); viso = np.exp(-((D / 185) ** 6 + ((Y - 340) / 170) ** 6)) * (1 - tieni)
largo, medio = sfoca(f, 34), sfoca(f, 6); f = f + (largo - medio) * (.62 * viso)[..., None]; f = f + (sfoca(f, 1.1) - f) * (.35 * viso)[..., None]
f *= 1 - ell(98, 356, 46, 30)[..., None] * np.array([.0, -.045, -.030], np.float32)         # le guance erano troppo rosse
f *= 1 + ell(66, 318, 34, 11)[..., None] * np.array([.05, .07, .08], np.float32)            # sotto gli occhi, più chiaro
# 3. l'occhio: piega della palpebra, ombra morbida, bordo delle ciglia sottile che sfuma verso l'interno
f *= 1 - ell(74, 270, 36, 10)[..., None] * np.array([.10, .17, .17], np.float32)
f *= 1 - (linea([(46, 279), (58, 270), (74, 266), (92, 269), (106, 280)], 2.4) * .17)[..., None] * np.array([.8, 1, 1], np.float32)
b = linea([(47, 291), (56, 284), (71, 280), (86, 282), (97, 289), (102, 291)], 1.7) * np.clip((D - 44) / 26, .25, 1) * .80; f = f * (1 - b[..., None]) + np.array([.085, .050, .042], np.float32) * b[..., None]
s = linea([(62, 307), (76, 309), (90, 304), (99, 296)], 1.8) * .26; f = f * (1 - s[..., None]) + np.array([.24, .13, .10], np.float32) * s[..., None]
# 4. le labbra: arco di cupido in alto, labbro inferiore pieno, linea della bocca a y=413
sopra = np.interp(D, [0, 7, 15, 30, 44, 50], [401.5, 399.0, 395.6, 401.5, 410.0, 413.5]); sotto = np.interp(D, [0, 14, 28, 40, 50], [431.5, 430.6, 426.2, 419.6, 413.5]); w = 1.5
lab = 1 / (1 + np.exp(-(Y - sopra) / w)) / (1 + np.exp((Y - sotto) / w)) * np.clip((51 - D) / 5, 0, 1)
pelle = sfoca(f, 26); righe = sfoca(R.normal(size=(1024, 1024)).astype(np.float32), 1.0); righe = cv2.GaussianBlur(righe, (0, 0), sigmaX=.7, sigmaY=4); righe /= righe.std()
vol = np.where(Y < 413, .84 + .10 * np.clip((413 - Y) / 14, 0, 1), .97 + .12 * np.exp(-((Y - 421) / 5) ** 2 - (D / 22) ** 2)); nuovo = pelle * np.array([.96, .74, .76], np.float32) * (vol + righe * .022)[..., None]
f = f * (1 - .86 * lab[..., None]) + nuovo * .86 * lab[..., None]
bo = np.exp(-((Y - 413 - .0009 * D ** 2 * 0) / 1.5) ** 2) * np.clip((50 - D) / 6, 0, 1) * .62; f = f * (1 - bo[..., None]) + np.array([.24, .085, .080], np.float32) * bo[..., None]
f *= 1 - (np.exp(-((Y - 437) / 5) ** 2 - (D / 24) ** 2) * .10)[..., None]
cv2.imwrite(sys.argv[2], cv2.cvtColor((f.clip(0, 1) * 255).round().astype(np.uint8), cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 90])
