// Bicchieri, tazze, piatti e merende: i modelli veri che lo sciatore tiene in mano, e le loro fotografie per il menu.
// Misure vere, forme tornite e scolpite (scultura.js), una maglia sola più il vetro quando c'è. Nessuna etichetta, nessun marchio.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { boccaleAlBanco, borracciaDaZaino } from './bevute.js'
import { caso, rumore, nuvole, velo, tornio, pallina, pezzo, filo, materia as materiaPiena, fondiMaterie, poni, ricco, cristallo } from './scultura.js'
/** Un colore scritto come tre numeri vale per tutto il pezzo: scultura.js accetta solo nomi e funzioni, e senza questo il pezzo resta bianco. */
const materia = (g, colore, o) => materiaPiena(g, Array.isArray(colore) ? () => colore : colore, o)

let _pieno = null, _vetro = null
const pieno = () => (_pieno ??= ricco()), vetro = () => (_vetro ??= cristallo())
const PI = Math.PI, TAU = PI * 2, lin = (c) => { const q = new THREE.Color(c); return [q.r, q.g, q.b] }, mescola = (a, b, k) => { k = Math.min(1, Math.max(0, k)); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k] }
const liscia = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const CERAMICA = { ruvido: 0.16 }, panno = lin('#fff6e6')

/** La panna dal sac à poche: un ricciolo a stella che si avvita e finisce a punta. */
function panna(r, y, alto = 1.25) {
  return materia(velo((u, v) => { const a = -u * TAU, giri = v * 2.5, gonfio = Math.abs(Math.sin(giri * PI)) ** 0.5, R = r * (1 - v) ** 0.62 * (0.8 + 0.2 * gonfio) * (1 + 0.1 * Math.cos(a * 7 + v * 13)) * (v < 0.04 ? 0.86 + v * 3.5 : 1), s = 0.05 * r * Math.sin(v * 9); return [Math.cos(a) * R + s, y + r * alto * v * (1 + 0.05 * Math.cos(a - v * 15)), Math.sin(a) * R + s * 0.6] }, 72, 60), (x, h, z, nx, ny) => mescola(lin('#efd9b4'), panno, 0.55 + 0.5 * ny), { ruvido: 0.42 })
}
/** Polvere di cacao o zucchero: granelli veri appoggiati alla forma. sopra(x, z) → altezza. */
const polvere = (n, r, sopra, colore, dim = 0.0011, seme = 0) => Array.from({ length: n }, (_, i) => { const a = caso(i + seme) * TAU, q = Math.sqrt(caso(i * 3 + seme)) * r, x = Math.cos(a) * q, z = Math.sin(a) * q, s = dim * (0.6 + 0.9 * caso(i * 7)); return poni(materia(new THREE.IcosahedronGeometry(s, 0), colore, { ruvido: 0.9 }), [x, sopra(x, z), z], [i, i * 2, 0], [1.2, 0.7, 1]) })
/** Il manico: un nastro che si stringe al centro. */
const manico = (x0, y0, y1, sporge, g, colore, o) => { const c = new THREE.CatmullRomCurve3([[x0 - 0.004, y0], [x0 + sporge * 0.7, y0 + (y1 - y0) * 0.02], [x0 + sporge, y0 + (y1 - y0) * 0.36], [x0 + sporge * 0.86, y0 + (y1 - y0) * 0.74], [x0 - 0.004, y1]].map(([x, y]) => new THREE.Vector3(x, y, 0))), p = new THREE.Vector3(), t = new THREE.Vector3(); const f = velo((u, v) => { c.getPoint(v, p); c.getTangent(v, t); const a = u * TAU, w = 1 + 0.45 * Math.abs(v * 2 - 1) ** 3, n = Math.cos(a) * g * 0.72 * w; return [p.x + t.y * n, p.y - t.x * n, Math.sin(a) * g * 1.15 * w] }, 18, 36); return colore ? materia(f, colore, o) : f }
/** Una fetta d'agrume: la buccia, l'albedo, gli spicchi. */
const agrume = (R, buccia, polpa, dove, gira) => poni(materia(velo((u, v) => { const a = -u * TAU, q = v < 0.12 ? [1, -0.5 + v / 0.12] : v < 0.8 ? [1 - (v - 0.12) / 0.68, 0.5] : [(v - 0.8) / 0.2 * 0.98, -0.5]; return [Math.cos(a) * R * q[0], q[1] * R * 0.16, Math.sin(a) * R * q[0]] }, 72, 40), (x, y, z) => { const r = Math.hypot(x, z) / R, a = Math.atan2(z, x), s = Math.abs(((a / TAU * 9) % 1 + 1) % 1 - 0.5) * 2; return r > 0.93 ? lin(buccia) : r > 0.84 || r < 0.09 || s > 0.93 - 0.02 / r ? lin('#fff2c9') : mescola(lin(polpa), lin('#fff0b0'), 0.35 * rumore(x * 900, z * 900, 1) + 0.12) }, { ruvido: 0.28 }), dove, gira)
const PIATTO = [[0.001, 0.0035], [0.045, 0.0035], [0.05, 0.0012], [0.054, 0.004], [0.078, 0.0085], [0.108, 0.0188], [0.1115, 0.0205], [0.1125, 0.0225], [0.109, 0.0228], [0.08, 0.0135], [0.06, 0.0092], [0.001, 0.0086]]
const piatto = (k = 1, filetto = '#24598f') => materia(tornio(PIATTO.map(([r, y]) => [r * k, y]), { lati: 72, giri: 54 }), (x, y, z) => { const r = Math.hypot(x, z) / k; return r > 0.1045 && r < 0.1085 && y > 0.017 ? lin(filetto) : r > 0.099 && r < 0.1005 && y > 0.015 ? lin(filetto) : lin('#fbf8f0') }, CERAMICA)
const ciotola = () => materia(tornio([[0.001, 0.006], [0.03, 0.006], [0.0325, 0], [0.036, 0.003], [0.037, 0.009], [0.055, 0.019], [0.071, 0.038], [0.0795, 0.06], [0.0805, 0.064], [0.0775, 0.0635], [0.069, 0.041], [0.052, 0.022], [0.001, 0.0125]], { lati: 72, giri: 66 }), (x, y, z) => { const r = Math.hypot(x, z), a = Math.atan2(z, x); return y > 0.0595 ? lin('#24598f') : r > 0.066 && y > 0.044 && y < 0.054 && Math.abs(Math.sin(a * 12)) > 0.55 ? lin('#c33126') : lin('#fbf6ea') }, CERAMICA)
const foglia = (l, w, colore, dove, gira) => poni(materia(velo((u, v) => { const t = v, q = (u - 0.5) * 2, larga = w * Math.sin(PI * Math.min(1, t * 0.96 + 0.04)) ** 0.8; return [q * larga, 0.004 * Math.sin(t * 5) + Math.abs(q) * larga * 0.35 - l * 0.25 * t * t, t * l] }, 12, 18, false), (x, y, z) => (Math.abs(x) < 0.0009 ? lin('#a9cf7c') : mescola(lin(colore), lin('#8fc052'), 0.4 * rumore(x * 400, z * 300, 2))), { ruvido: 0.5, doppio: true }), dove, gira)
const tagliereLegno = (r = 0.008) => [materia(pezzo(0.25, 0.018, 0.15, r), '#c78a4c', { tipo: 'legno', ruvido: 0.62, seme: 3, scala: 1.6 }), poni(materia(pezzo(0.07, 0.0175, 0.042, r), '#c78a4c', { tipo: 'legno', ruvido: 0.62, seme: 3, scala: 1.6, lungo: 0 }), [0.152, 0, 0])].map((g) => g.translate(0, 0.009, 0))

/** Il canederlo: pane, speck e prezzemolo, tondo ma fatto a mano. */
const canederlo = (R, dove, seme) => poni(materia(pallina((x, y, z) => R * (1 + 0.07 * (nuvole(x * 2.2 + seme, y * 2.2, z * 2.2, 2) - 0.5) + 0.085 * (nuvole(x * 7 + seme, y * 7, z * 7, 3) - 0.5)), 84, 54), (x, y, z) => { const a = rumore(x * 260 + seme * 9, y * 260, z * 260), b = rumore(x * 330 + 40, y * 330 + seme * 5, z * 330), c = nuvole(x * 120, y * 120 + seme, z * 120, 3); let q = mescola(lin('#c9934c'), lin('#f3d9a4'), c * 1.25); q = mescola(q, lin('#9c3a2c'), liscia(0.74, 0.82, a)); return mescola(q, lin('#4f8a2c'), liscia(0.78, 0.84, b)) }, { tipo: 'pasta', ruvido: 0.36, seme }), dove)
/** Una fetta di speck arricciata: bordo scuro di fumo, magro rosso e vene bianche. */
const speck = (dove, gira, seme) => poni(materia(velo((u, v) => { const x = (u - 0.5) * 0.088, z = (v - 0.5) * 0.034; return [x * (0.86 + 0.05 * Math.sin(v * 7 + seme)), 0.0065 * Math.sin(u * 13 + seme) * (0.6 + 0.5 * v) + 0.004 * Math.sin(u * 27 + v * 4 + seme) + 0.007, z + 0.005 * Math.sin(u * 6.5 + seme)] }, 64, 18, false), (x, y, z) => { const v = z / 0.034 + 0.5, m = nuvole(x * 45 + seme * 3, z * 150, seme, 3); if (v > 0.9) return lin('#4c2016'); let q = mescola(lin('#8e1a22'), lin('#c2453f'), m); q = mescola(q, lin('#f6e1d2'), liscia(0.57, 0.66, nuvole(x * 30 + 9, z * 190, seme * 2, 2))); return mescola(q, lin('#f8e7d8'), liscia(0.62, 0.76, v)) }, { ruvido: 0.3, doppio: true }), dove, gira)
const paneNero = (dove, gira, seme) => poni(materia(tornio([[0.0005, -0.0055], [0.027, -0.0055], [0.0305, -0.002], [0.0305, 0.002], [0.027, 0.0055], [0.0005, 0.0055]], { lati: 56, giri: 40, storto: (a, v, r) => r * (1 + 0.05 * Math.sin(a * 2 + seme) + 0.02 * Math.sin(a * 5)) }), (x, y, z) => { const r = Math.hypot(x, z); return r > 0.0268 ? mescola(lin('#4a260f'), lin('#83502a'), rumore(x * 300, y * 300, z * 300)) : mescola(lin('#8d5c30'), lin('#c79a64'), nuvole(x * 170, seme, z * 170, 3)) }, { tipo: 'pasta', ruvido: 0.85, scala: 1.6 }), dove, gira)

/** La frolla sul piattino, con la marmellata. */
const FROLLA = () => poni(materia(tornio([[0.0005, 0], [0.0125, 0], [0.0145, 0.0035], [0.0125, 0.0072], [0.007, 0.0078], [0.0062, 0.0062], [0.0005, 0.0062]], { lati: 60, giri: 34, storto: (a, v, r) => r * (1 + 0.07 * Math.cos(a * 9)) }), (x, y, z) => (Math.hypot(x, z) < 0.0066 && y > 0.004 ? lin('#a80f1c') : mescola(lin('#d99a48'), lin('#f0c77d'), rumore(x * 500, y * 500, z * 500))), { tipo: 'pasta', ruvido: 0.62 }), [-0.054, 0.0125, 0.022], [0.1, 0, 0.14])

const FATTI = {
  bombardino: () => ({
    l: [materia(tornio([[0.001, 0.0135], [0.0265, 0.0135], [0.0285, 0.017], [0.0302, 0.055], [0.0315, 0.1], [0.0317, 0.108], [0.001, 0.108]], { lati: 56, giri: 44 }), (x, y) => mescola(lin('#e06c00'), lin('#ffac0a'), liscia(0.015, 0.1, y)), { ruvido: 0.3 })], liquido: { y0: 0.0135, y1: 0.103, r: 0.0315, sopra: '#ffcf52', scende: 0.07 },
    g: [panna(0.031, 0.1), ...polvere(150, 0.024, (x, z) => 0.1 + 0.031 * 1.25 * (1 - (Math.hypot(x, z) / 0.0315) ** 1.6) + 0.0008, '#6b330e'), poni(materia(tornio([[0.0025, 0], [0.0042, 0.002], [0.0042, 0.123], [0.0025, 0.125]], { lati: 18, duro: true }), (x, y) => (Math.sin(y * 300 + Math.atan2(x, 1) * 40) > 0 ? lin('#c97b2d') : lin('#a75c1c')), { tipo: 'pasta', ruvido: 0.7 }), [0.001, 0.039, 0.014], [-0.6, 0, -0.12])] /* la cannuccia pende dalla parte opposta alle labbra: bevendo toccava la maschera */,
    v: [tornio([[0.001, 0.002], [0.027, 0.002], [0.031, 0.004], [0.0318, 0.012], [0.0335, 0.06], [0.0352, 0.12], [0.0358, 0.1235], [0.035, 0.1235], [0.0322, 0.06], [0.0302, 0.0135], [0.001, 0.012]], { lati: 56, giri: 50 }), manico(0.033, 0.022, 0.1, 0.037, 0.0054)],
  }),
  grappa: () => ({
    // il calice da grappa, e accanto un fiore di genziana
    l: [materia(tornio([[0.0005, 0.0555], [0.01, 0.058], [0.0157, 0.0655], [0.0205, 0.079], [0.0202, 0.09], [0.0005, 0.09]], { lati: 48, giri: 30 }), (x, y) => mescola(lin('#c98f12'), lin('#f2cd52'), liscia(0.055, 0.084, y)), { tipo: 'vetro', ruvido: 0.05 })], liquido: { y0: 0.0555, y1: 0.0835, r: 0.02, sopra: '#f0cf62' },
    a: [poni(materia(velo((u, v) => { const a = -u * TAU, petalo = Math.abs(Math.cos(a * 2.5)) ** 0.7, apre = liscia(0.42, 1, v), r = 0.0045 + 0.005 * v + apre * (0.008 + 0.0125 * petalo); return [Math.cos(a) * r, 0.03 * v - apre * apre * 0.007 * (1 - 0.4 * petalo), Math.sin(a) * r] }, 90, 40), (x, y, z) => { const r = Math.hypot(x, z); return mescola(lin('#dfe6ff'), mescola(lin('#1c2fc4'), lin('#4f6bff'), rumore(x * 500, y * 200, z * 500)), liscia(0.004, 0.0105, r + y * 0.12)) }, { ruvido: 0.5, doppio: true }), [0.043, 0.004, 0.024], [0.55, 0, -0.5]),
      foglia(0.045, 0.0085, '#3f7d2c', [0.036, 0.009, 0.026], [0, 1.9, 0]), foglia(0.04, 0.008, '#4c8c34', [0.04, 0.008, 0.026], [0, -0.35, 0])],
    v: [tornio([[0.0005, 0.0025], [0.021, 0.0008], [0.0225, 0.002], [0.019, 0.004], [0.006, 0.0075], [0.0032, 0.014], [0.0028, 0.03], [0.0034, 0.044], [0.0085, 0.0525], [0.017, 0.062], [0.0222, 0.079], [0.0212, 0.098], [0.0196, 0.115], [0.0199, 0.1165], [0.0204, 0.098], [0.0212, 0.079], [0.016, 0.063], [0.0005, 0.0545]], { lati: 56, giri: 84 })],
  }),
  brule: () => ({
    p: [materia(tornio([[0.001, 0.002], [0.029, 0.002], [0.0335, 0.004], [0.0355, 0.011], [0.0372, 0.045], [0.0392, 0.0885], [0.0386, 0.0915], [0.0368, 0.0895], [0.0352, 0.045], [0.033, 0.013], [0.001, 0.011]], { lati: 72, giri: 90 }), (x, y, z, nx, ny, nz) => { const r = Math.hypot(x, z); if (y > 0.0875 || (r < 0.0372 && y > 0.02 && nx * x + nz * z < 0)) return lin('#fbf3e4'); return (y > 0.0085 && y < 0.011) || (y > 0.079 && y < 0.0815) ? lin('#fff6ec') : lin('#b5121b') }, { ruvido: 0.13 }),
      ...Array.from({ length: 36 }, (_, i) => { const riga = Math.floor(i / 12), a = ((i % 12) + (riga % 2) * 0.5) / 12 * TAU, y = 0.025 + riga * 0.0205, r = 0.0361 + 0.0353 * (y - 0.011) / 0.9; return poni(materia(pallina(1, 22, 12), '#fff6ec', { ruvido: 0.13 }), [Math.cos(a) * r, y, Math.sin(a) * r], [0, -a, 0], [0.0007, 0.0046, 0.0046]) }),
      manico(0.037, 0.013, 0.082, 0.037, 0.0062, '#b5121b', { ruvido: 0.13 })],
    l: [materia(tornio([[0.0005, 0.0112], [0.0325, 0.0132], [0.0347, 0.045], [0.0365, 0.087], [0.0005, 0.087]], { lati: 56, giri: 30 }), '#3d0510', { ruvido: 0.06 })], liquido: { y0: 0.0112, y1: 0.0798, r: 0.0357, sopra: '#560a18', scende: 0.05 },
    g: [agrume(0.0215, '#ee7d12', '#ff9f2a', [0.01, 0.0835, 0.012], [0.16, 0.4, 0.1]),
      poni(materia(velo((u, v) => { const a = u * TAU * 1.45, r = 0.0052 - 0.0016 * a / 9; return [Math.cos(a) * r, (v - 0.5) * 0.09, Math.sin(a) * r] }, 44, 14, false), (x, y, z) => mescola(lin('#5e2c12'), lin('#a3602f'), nuvole(x * 260, y * 60, z * 260, 3)), { tipo: 'legno', ruvido: 0.75, scala: 5, doppio: true }), [-0.013, 0.105, -0.007], [0.2, 0, 0.38]),
      ...[0, 1, 2].map((i) => { const a = i * 2.2 + 1; return poni(materia(velo((u, v) => { const w = -u * TAU, r = 0.0068 * (0.42 + 0.58 * Math.abs(Math.cos(w * 4)) ** 1.4), b = (v - 0.5) * PI; return [Math.cos(w) * r * Math.cos(b), Math.sin(b) * 0.0017, Math.sin(w) * r * Math.cos(b)] }, 64, 10), '#5b2a10', { ruvido: 0.6 }), [Math.cos(a) * 0.021 - 0.004, 0.081, Math.sin(a) * 0.019 - 0.008], [0, i, 0]) })],
  }),
  cioccolata: () => ({
    a: [materia(tornio([[0.001, 0.004], [0.028, 0.0035], [0.031, 0], [0.034, 0.003], [0.058, 0.0082], [0.073, 0.0145], [0.0755, 0.0162], [0.0735, 0.0172], [0.056, 0.0115], [0.032, 0.0082], [0.029, 0.0088], [0.001, 0.0082]], { lati: 72, giri: 60 }), (x, y, z) => { const r = Math.hypot(x, z); return r > 0.0705 && r < 0.0735 && y > 0.013 ? lin('#b3241d') : lin('#fbf7ee') }, CERAMICA), FROLLA()],
    p: [materia(tornio([[0.001, 0.0085], [0.02, 0.0085], [0.0225, 0.0095], [0.024, 0.014], [0.034, 0.025], [0.0425, 0.044], [0.0462, 0.0685], [0.047, 0.0712], [0.0452, 0.0712], [0.0408, 0.046], [0.032, 0.028], [0.001, 0.0165]], { lati: 72, giri: 72 }), (x, y) => (y > 0.0655 && y < 0.0695 ? lin('#b3241d') : lin('#fbf7ee')), CERAMICA), manico(0.041, 0.022, 0.063, 0.028, 0.0042, '#fbf7ee', CERAMICA)],
    l: [materia(tornio([[0.0005, 0.0168], [0.031, 0.0285], [0.0402, 0.046], [0.0446, 0.069], [0.0005, 0.069]], { lati: 56, giri: 30 }), '#35160a', { ruvido: 0.14 })], liquido: { y0: 0.0168, y1: 0.0637, r: 0.043, sopra: '#47200f', scende: 0.03 },
    g: [panna(0.0295, 0.0615, 1.2), ...polvere(170, 0.023, (x, z) => 0.0615 + 0.0295 * 1.2 * (1 - (Math.hypot(x, z) / 0.03) ** 1.6) + 0.0008, '#4d210c', 0.001, 5)],
  }),
  te: () => ({
    l: [materia(tornio([[0.001, 0.0095], [0.026, 0.0095], [0.028, 0.0125], [0.0295, 0.045], [0.031, 0.0795], [0.0318, 0.09], [0.001, 0.09]], { lati: 56, giri: 44 }), (x, y) => mescola(lin('#9a3502'), lin('#ef8412'), liscia(0.01, 0.08, y)), { tipo: 'vetro', ruvido: 0.08 })], liquido: { y0: 0.0095, y1: 0.0808, r: 0.0308, sopra: '#d97a1a', scende: 0.06 },
    g: [agrume(0.0195, '#f5c81e', '#ffe36a', [0.006, 0.0845, 0.004], [0.14, 0, 0.1])],
    p: [
      materia(filo([[0.012, 0.07, 0.02], [0.026, 0.093, 0.021], [0.0315, 0.0985, 0.0215], [0.0345, 0.085, 0.022], [0.0352, 0.058, 0.0225]], 0.0005, 6, 40), '#f5f1e6', { ruvido: 0.9 }), poni(materia(pezzo(0.017, 0.021, 0.0011, 0.0005), (x, y) => (Math.hypot(x, (y + 0.001) * 0.8) < 0.0045 ? lin('#fff8e6') : lin('#25874a')), { ruvido: 0.85 }), [0.0362, 0.048, 0.0226], [0, PI / 2 - 0.55, 0.03])],
    v: [tornio([[0.001, 0.001], [0.026, 0.001], [0.0295, 0.003], [0.0305, 0.01], [0.032, 0.05], [0.034, 0.099], [0.0346, 0.102], [0.0336, 0.1022], [0.0312, 0.05], [0.0292, 0.01], [0.001, 0.0085]], { lati: 56, giri: 50 }), manico(0.0315, 0.018, 0.088, 0.036, 0.0046)],
  }),
  strudel: () => {
    // la fetta: sfoglie una sull'altra, tostate dove il forno ha preso, aperte ai lati sul ripieno
    const forma = (u, v, k = 1) => { const a = u * TAU, z = (v - 0.5) * 0.094, X = 0.034 * k, Y = 0.0235 * k, e = 2 / 2.7, c = Math.cos(a), s = Math.sin(a), piega = 1 + 0.018 * Math.sin(z * 150 + a * 2) + 0.03 * (nuvole(c * 2 + 5, z * 30, s * 2, 3) - 0.5); return [Math.sign(c) * Math.abs(c) ** e * X * piega, Math.max(-0.0205, Math.sign(s) * Math.abs(s) ** e * Y * piega + 0.0022 * Math.sin(z * 70)), z] }
    const pasta = (k, lungo) => materia(velo((u, v) => { const q = forma(u, v, k); q[2] *= lungo; return q }, 88, 60), (x, y, z) => { const m = nuvole(x * 60, y * 60, z * 60, 3), t = liscia(-0.012, 0.022, y); let q = mescola(lin('#e2b069'), lin('#a9591a'), t * 0.5 + m * 0.7 - 0.12); return mescola(q, lin('#fffdf8'), liscia(0.017, 0.0225, y) * liscia(0.3, 0.52, nuvole(x * 190 + 3, z * 190, 2, 3)) * 0.96) }, { tipo: 'pasta', ruvido: 0.5, scala: 0.7 })
    const testa = (l) => materia(velo((u, v) => { const q = forma(u, 0.5, 0.985 * v), g = (nuvole(q[0] * 130 + 9 * l, q[1] * 130, l, 3) - 0.5) * 0.009; return [q[0], q[1], l * (0.0452 + g)] }, 72, 26), (x, y) => { const giro = Math.sin(Math.hypot(x, y * 1.4) * 900 + Math.atan2(y, x)), m = nuvole(x * 150 + 4 * l, y * 150, 3, 3); return m > 0.63 ? lin('#3d1a0e') : mescola(giro > 0.86 ? lin('#c68439') : lin('#e9b851'), lin('#f9e4a4'), m * 1.1) }, { tipo: 'pasta', ruvido: 0.28, doppio: true })
    const mela = Array.from({ length: 16 }, (_, i) => { const l = i % 2 ? 1 : -1, a = caso(i) * TAU, r = Math.sqrt(caso(i * 3)) * 0.0165; return i % 5 === 0 ? materia(pallina((x, y, z) => 0.0042 * (1 + 0.25 * (nuvole(x * 4 + i, y * 4, z * 4, 2) - 0.5)), 20, 14), '#2c1109', { ruvido: 0.35 }).translate(Math.cos(a) * r * 1.4, Math.sin(a) * r * 0.75, l * 0.0475) : poni(materia(pezzo(0.013, 0.0085, 0.008, 0.0028), (x, y) => mescola(lin('#dfa53c'), lin('#fff0ba'), 0.5 + 60 * y), { tipo: 'pasta', ruvido: 0.24 }), [Math.cos(a) * r * 1.4, Math.sin(a) * r * 0.75, l * 0.0465], [caso(i) * 3, i, caso(i * 5)]) })
    const fetta = fondiMaterie([pasta(1, 1), testa(1), testa(-1), mela]); poni(fetta, [-0.006, 0.0322, -0.008], [0, 1.15, 0])
    return { t: [{ g: fetta, asse: [Math.sin(1.15), 0, Math.cos(1.15)], da: 0.036, a: -0.06, che: 2, dentro: '#e9b851' }], p: [piatto(), panna(0.0195, 0.0115, 1.15).translate(0.052, 0, 0.044), ...Array.from({ length: 6 }, (_, i) => materia(pallina((x, y) => 0.0058 * (1 - 0.12 * liscia(0.75, 1, y)), 26, 18), (x, y) => mescola(lin('#8f0a1f'), lin('#d92338'), 0.5 + y * 70), { ruvido: 0.12 }).translate(-0.036 + (i % 3) * 0.0128 + 0.004 * caso(i), 0.0152 + (i === 4 ? 0.008 : 0), 0.05 + Math.floor(i / 3) * 0.0115)), foglia(0.02, 0.0065, '#3f8d3a', [-0.02, 0.021, 0.062], [0.2, 2.2, 0]), foglia(0.018, 0.006, '#4f9c42', [-0.018, 0.021, 0.061], [0.2, 0.9, 0]), ...polvere(240, 0.092, (x, z) => 0.0092 + Math.max(0, Math.hypot(x, z) - 0.06) * 0.2 + 0.0006, '#ffffff', 0.0008, 9)] }
  },
  canederli: () => ({
    t: [[0.027, [0.028, 0.0545, 0.013], 4], [0.0275, [-0.026, 0.0545, 0.01], 1], [0.0265, [0.0015, 0.055, -0.0325], 7]].map(([R, c, s]) => ({ g: canederlo(R, c, s), asse: [0.86, 0.34, 0.38], da: c[0] * 0.86 + c[1] * 0.34 + c[2] * 0.38 + 0.031, a: c[0] * 0.86 + c[1] * 0.34 + c[2] * 0.38 - 0.032, che: 5, dentro: '#ecca8c' })),
    p: [ciotola(), materia(tornio([[0.0725, 0.0468], [0.0715, 0.0458], [0.0005, 0.0455]], { lati: 56, duro: true }), '#b56a12', { ruvido: 0.05 }), 
      // gli occhi di brodo e l'erba cipollina
      ...Array.from({ length: 22 }, (_, i) => { const a = caso(i * 3) * TAU, r = 0.03 + 0.038 * Math.sqrt(caso(i * 7)); return materia(new THREE.CircleGeometry(0.0014 + 0.0032 * caso(i), 18).rotateX(-PI / 2), '#e9a93c', { ruvido: 0.03 }).translate(Math.cos(a) * r, 0.0459, Math.sin(a) * r) }),
      ...Array.from({ length: 34 }, (_, i) => { const a = caso(i) * TAU, r = 0.068 * Math.sqrt(caso(i * 5)), x = Math.cos(a) * r, z = Math.sin(a) * r; let y = 0.0465; for (const [u, w] of [[-0.026, 0.01], [0.028, 0.013], [0.0015, -0.0325]]) { const q = 0.0275 ** 2 - (x - u) ** 2 - (z - w) ** 2; if (q > 0) y = Math.max(y, 0.0552 + Math.sqrt(q)) } return poni(materia(tornio([[0.0011, -0.0022], [0.0014, -0.0022], [0.0014, 0.0022], [0.0011, 0.0022]], { lati: 12, duro: true }), '#3f9a2d', { ruvido: 0.4 }), [x, y, z], [1.4, i, 0.3]) })],
  }),
  // tre pezzi grossi di carne nel sugo scuro, polenta, ginepro e timo
  selvaggina: () => ({
    t: [[0.0245, [0.028, 0.0515, 0.013], 4], [0.0255, [-0.026, 0.0515, 0.01], 1], [0.024, [0.0015, 0.052, -0.0325], 7]].map(([R, c, s]) => ({ g: poni(materia(pallina((x, y, z) => R * (1 / Math.max(Math.abs(x) * 0.98, Math.abs(y) * 1.16, Math.abs(z)) ** 0.55) * (0.93 + 0.2 * (nuvole(x * 2.4 + s, y * 2.4, z * 2.4, 3) - 0.5)), 72, 46), (x, y, z) => { const f = nuvole(x * 60 + s, y * 420, z * 60, 3), m = nuvole(x * 90, y * 90 + s, z * 90, 3); return mescola(mescola(lin('#2f150c'), lin('#6e3820'), f * 1.1), lin('#93562f'), liscia(0.56, 0.78, m) * 0.6) }, { ruvido: 0.26 }), c, [0.2 * s, s, 0.1]), asse: [0.86, 0.34, 0.38], da: c[0] * 0.86 + c[1] * 0.34 + c[2] * 0.38 + 0.034, a: c[0] * 0.86 + c[1] * 0.34 + c[2] * 0.38 - 0.035, che: 5, dentro: '#7a4030' })),
    p: [ciotola(), materia(tornio([[0.0725, 0.0468], [0.0715, 0.0458], [0.0005, 0.0455]], { lati: 56, duro: true }), '#3a180b', { ruvido: 0.09 }),
      poni(materia(pallina((x, y, z) => 0.024 * (1 + 0.14 * (nuvole(x * 4, y * 4, z * 4, 3) - 0.5)), 50, 30), (x, y, z) => mescola(lin('#dfa52c'), lin('#f7d368'), nuvole(x * 210, y * 210, z * 210, 3) * 1.2), { ruvido: 0.5 }), [-0.043, 0.0475, -0.032], [0, 0.6, 0], [1, 0.5, 0.86]),
      ...Array.from({ length: 9 }, (_, i) => { const a = caso(i * 3) * TAU, r = 0.045 + 0.02 * caso(i * 7); return materia(pallina(0.0032 + 0.0006 * caso(i), 16, 10), '#231a2c', { ruvido: 0.35 }).translate(Math.cos(a) * r, 0.0472, Math.sin(a) * r) }),
      foglia(0.026, 0.0045, '#48692c', [0.02, 0.079, -0.012], [0.1, 0.9, 0]), foglia(0.022, 0.004, '#5b7c36', [0.018, 0.08, -0.01], [0.05, 2.0, 0])],
  }),
  /** Il pacco della macelleria: carta spessa piegata, spago in croce e fiocco. Largo ventisei centimetri: chi pesa meno si rimpicciolisce. */
  pacco: function* () {
    const H = [0.13, 0.05, 0.086], R = 0.009, Y = H[1], lim = (x, a, b) => Math.min(b, Math.max(a, x))
    // la carta stropicciata è fatta di faccette piane con le pieghe nette: un reticolo storto di altezze a caso, unite da piani
    const alto = (i, j, l, k) => caso(i * 12.7 + j * 31.3 + l * 7.9 + k), faccette = (x, y, z, f, k) => {
      const a = (x * 0.86 + y * 0.37 - z * 0.35) * f + k, b = (-x * 0.21 + y * 0.88 + z * 0.43) * f + 40, c = (x * 0.47 - y * 0.3 + z * 0.83) * f + 80, i = Math.floor(a), j = Math.floor(b), l = Math.floor(c), A = a - i, B = b - j, C = c - l
      // dal più grande al più piccolo; a pari merito prima a, poi b, poi c
      const p = A >= B ? (A >= C ? 0 : 2) : B >= C ? 1 : 2, u = p === 0 ? (B >= C ? 2 : 1) : p === 1 ? (A >= C ? 2 : 0) : A >= B ? 1 : 0, m = 3 - p - u, P = p === 0 ? A : p === 1 ? B : C, M = m === 0 ? A : m === 1 ? B : C, U = u === 0 ? A : u === 1 ? B : C
      return alto(i, j, l, k) * (1 - P) + alto(i + (p === 0), j + (p === 1), l + (p === 2), k) * (P - M) + alto(i + (u !== 0), j + (u !== 1), l + (u !== 2), k) * (M - U) + alto(i + 1, j + 1, l + 1, k) * U - 0.5
    }
    const piega = (x, y, z) => faccette(x, y, z, 24, 3) * 0.0075 + faccette(x, y, z, 62, 9) * 0.0034
    /** Il punto della carta sopra p (un cubo di lato 2), staccato di su metri: tutto quello che ci sta sopra lo segue. */
    const pelle = (px, py, pz, su = 0) => { const q = [px * H[0], py * H[1], pz * H[2]], b = q.map((v, n) => lim(v, R - H[n], H[n] - R)), n = q.map((v, k) => v - b[k]), l = Math.hypot(...n) || 1, morbido = 0.005 * (1 - px * px) * (1 - pz * pz) * Math.max(0, py), stringe = 0.0028 * (Math.exp(-((q[0] / 0.007) ** 2)) + Math.exp(-((q[2] / 0.007) ** 2))), e = R + su + morbido - stringe + piega(...q); return [b[0] + n[0] / l * e, Y + b[1] + n[1] / l * e, b[2] + n[2] / l * e] }
    const tinta = (x, y, z) => mescola(lin('#8f6a3b'), lin('#cda571'), 0.5 + 62 * piega(x, y - Y, z) + 0.3 * (caso(x * 5e4 + z * 3e4 + y * 7e4) - 0.5))
    // sotto i lembi la carta è in ombra, il lembo è un filo più chiaro e il taglio più chiaro ancora
    const ombra = (x, y, z) => { const k = y > Y * 1.7 ? (z / H[2] - 0.35) / 0.16 : Math.abs(x) > H[0] * 0.97 ? (Math.abs(z) / H[2] - 0.95 * (1 - 0.86 * lim((0.93 - (y - Y) / Y) / 1.18, 0, 1))) / 0.22 : 9; return k > -0.6 && k < 1 ? 0.52 + 0.48 * Math.max(0, k) : 1 }
    const lembo = (g) => materia(g, (x, y, z) => tinta(x, y, z).map((v) => v * 1.1), { ruvido: 0.88, doppio: true })
    // la scatola coi vertici saldati, la pelle, le normali e le tinte: tutto a fettine, perché si fa mentre si gioca
    const S = new THREE.BoxGeometry(2, 2, 2, 72, 28, 48), sp = S.attributes.position.array, si = S.index.array, I = [], X = [], visti = new Map(); yield
    for (let i = 0; i < si.length; i++) { const o = si[i] * 3, k = (Math.round(sp[o] * 1e4) + 3e4) * 1e10 + (Math.round(sp[o + 1] * 1e4) + 3e4) * 1e5 + Math.round(sp[o + 2] * 1e4) + 3e4; let v = visti.get(k); if (v === undefined) { visti.set(k, (v = X.length / 3)); X.push(sp[o], sp[o + 1], sp[o + 2]) } I.push(v); if (i % 6000 === 5999) yield }
    const N = X.length / 3, po = new Float32Array(N * 3), no = new Float32Array(N * 3), tinte = []; for (let i = 0; i < N; i++) { po.set(pelle(X[i * 3], X[i * 3 + 1], X[i * 3 + 2]), i * 3); if (i % 600 === 599) yield } yield
    for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, x = po[c] - po[b], y = po[c + 1] - po[b + 1], z = po[c + 2] - po[b + 2], u = po[a] - po[b], v = po[a + 1] - po[b + 1], w = po[a + 2] - po[b + 2], n = [y * w - z * v, z * u - x * w, x * v - y * u]; for (const o of [a, b, c]) for (let k = 0; k < 3; k++) no[o + k] += n[k]; if (i % 9000 === 8997) yield }
    for (let i = 0; i < N; i++) { const o = i * 3, l = Math.hypot(no[o], no[o + 1], no[o + 2]) || 1; no[o] /= l; no[o + 1] /= l; no[o + 2] /= l } yield
    for (let i = 0; i < N; i++) { const x = po[i * 3], y = po[i * 3 + 1], z = po[i * 3 + 2], k = ombra(x, y, z); tinte.push(tinta(x, y, z).map((v) => v * k)); if (i % 700 === 699) yield } yield
    const g = new THREE.BufferGeometry(); g.setIndex(I); g.setAttribute('position', new THREE.BufferAttribute(po, 3)); g.setAttribute('normal', new THREE.BufferAttribute(no, 3)); let quale = 0; const L = [materia(g, () => tinte[quale++], { ruvido: 0.88 })]; yield
    // il lembo lungo che chiude sopra, e sulle due testate le punte ripiegate: una scende, una sale
    const carta = new Map(), chiave = (u, v) => Math.round(u * 1e4) * 1e5 + Math.round(v * 1e4), lunga = (u, v) => { const k = chiave(u, v); let q = carta.get(k); if (!q) carta.set(k, (q = pelle((u * 2 - 1) * 0.985, 1, -0.97 + 1.32 * v, 0.0012 + 0.0032 * v ** 6 * (0.6 + 0.8 * caso(Math.floor(u * 9)))))); return q }
    for (let v = 0; v <= 26; v++) { for (let u = 0; u <= 60; u++) lunga(u / 60, v / 26); if (v % 7 === 6) yield } const stesa = velo((u, v) => lunga(u, v).slice(), 60, 26, false); yield; L.push(lembo(stesa)); yield
    for (const s of [-1, 1]) for (const w of [-1, 1]) { L.push(lembo(velo((u, v) => { const l = (u * 2 - 1) * 0.95 * (1 - 0.86 * v); return pelle(s, w * (0.93 - 1.18 * v), l, w > 0 ? 0.0024 + 0.002 * v : 0.0011) }, 24, 18, false))); yield }
    /** Lo spago: due capi attorcigliati. */
    const L0 = L, spago = (L, r = 0.0021) => { const c = new THREE.CatmullRomCurve3(L.map((q) => new THREE.Vector3(...q))), lungo = c.getLength(), N = Math.ceil(lungo / 0.0026), t = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), rif = new THREE.Vector3(0.31, 0.2, 0.93); const capo = function* (f) { const Q = []; for (let i = 0; i <= N; i++) { const p = c.getPointAt(i / N); c.getTangentAt(i / N, t); a.crossVectors(t, rif).normalize(); b.crossVectors(t, a); const k = f + i / N * lungo / 0.0115 * TAU; Q.push(p.addScaledVector(a, Math.cos(k) * r * 0.5).addScaledVector(b, Math.sin(k) * r * 0.5).toArray()); if (i % 60 === 59) yield } yield; const g = filo(Q, r * 0.62, 5, N); yield; L0.push(materia(g, (x, y, z) => mescola(lin('#b9955f'), lin('#ead3a4'), nuvole(x * 900, y * 900, z * 900, 2)), { ruvido: 0.95 })); yield }; return (function* () { yield* capo(0); yield* capo(PI) })() }
    const giro = (f) => Array.from({ length: 73 }, (_, i) => { const a = i / 72 * TAU, c = Math.cos(a), s = Math.sin(a), m = Math.max(Math.abs(c), Math.abs(s)); return f(c / m, s / m) }), su = pelle(0, 1, 0)[1] + 0.005, posa = (x, z, h) => [x, pelle(x / H[0], 1, z / H[2])[1] + h, z]
    for (const [c, r] of [[giro((c, s) => pelle(c, s, 0, 0.0036))], [giro((c, s) => pelle(0, s, c, 0.0036))], [[[-0.005, su, -0.003], [0.001, su + 0.004, -0.005], [0.005, su + 0.002, 0.002], [-0.001, su + 0.005, 0.005], [-0.005, su + 0.001, 0.001]], 0.0024],
      ...[-1, 1].map((s) => [[[0, su + 0.001, 0], posa(s * 0.02, 0.012, 0.009), posa(s * 0.046, 0.024, 0.007), posa(s * 0.06, 0.018, 0.004), posa(s * 0.052, 0.007, 0.004), posa(s * 0.025, 0.003, 0.007), [0, su + 0.001, 0]]]), ...[-1, 1].map((s) => [[[0, su, 0], posa(s * 0.008, -0.016, 0.005), posa(s * 0.02, -0.034, 0.0035), posa(s * 0.024, -0.052, 0.0035)]])]) { yield* spago(c, r) }
    return { p: L }
  },
  tagliere: () => ({
    f: Array.from({ length: 7 }, (_, i) => speck([-0.068 + (i % 2) * 0.012 + 0.004 * caso(i), 0.018 + 0.0025 * i, -0.05 + i * 0.0152], [0.24, 0.12 * Math.sin(i * 2), 0], i * 1.7)),
    p: [tagliereLegno(),
      // il formaggio di malga con la crosta e gli occhi
      ...[0, 1, 2, 3].map((i) => poni(materia(pezzo(0.0115, 0.034, 0.048, 0.0022), (x, y, z) => (z < -0.0195 ? lin('#b77a2c') : mescola(lin('#efc24a'), lin('#ffe79a'), 0.4 + 0.5 * rumore(y * 90, z * 90, i))), { ruvido: 0.38 }), [0.01 + i * 0.0142, 0.0348 - 0.0012 * i, -0.04], [0, 0.08, -0.16 - 0.07 * i])),
      ...[0, 1, 2, 3].map((i) => paneNero([0.026 + i * 0.0235, 0.0265 + i * 0.0038, 0.034 + 0.002 * i], [0.18, 0.4 * i, 0.27], i)),
      ...[0, 1, 2].map((i) => poni(materia(velo((u, v) => { const a = -u * TAU, r = 0.0062 * Math.sin(PI * (0.06 + 0.88 * v)) ** 0.55 * (1 + 0.1 * rumore(Math.cos(a) * 5 + i, v * 20, Math.sin(a) * 5)); return [Math.cos(a) * r + 0.004 * Math.sin(v * 3), Math.sin(a) * r, (v - 0.5) * 0.043] }, 28, 40), (x, y, z) => mescola(lin('#4c6f1c'), lin('#9ab53e'), nuvole(x * 300 + i, y * 300, z * 160, 3)), { ruvido: 0.22 }), [0.088 + i * 0.0125, 0.0242, -0.036 + i * 0.003], [0, 0.16 * i - 0.2, 0])),
      // il ricciolo di burro e il rafano
      materia(velo((u, v) => { const a = u * TAU * 1.2, r = 0.0095 - 0.0035 * u; return [Math.cos(a) * r, 0.0285 + Math.sin(a) * r, (v - 0.5) * 0.022] }, 48, 10, false), '#ffe58f', { ruvido: 0.35 }).translate(0.072, 0, -0.012), foglia(0.026, 0.008, '#3f8d3a', [0.075, 0.02, 0.06], [0.1, 2.1, 0])],
  }),
  // quello che resta dopo
  piatto: () => ({ p: [piatto()] }),
  ciotola: () => ({ p: [ciotola(), materia(tornio([[0.0485, 0.0232], [0.047, 0.0226], [0.0005, 0.0222]], { lati: 48, duro: true }), '#b56a12', { ruvido: 0.05 }), poni(cucchiaio(), [0.028, 0.056, 0.012], [0.62, -1.9, 0])] }),
  asse: () => ({ p: [tagliereLegno(), ...Array.from({ length: 26 }, (_, i) => materia(pallina((x, y, z) => 0.0022 * (0.6 + 0.8 * caso(i)) * (1 + 0.5 * (rumore(x * 3 + i, y * 3, z * 3) - 0.5)), 8, 6), i % 3 ? '#9a6431' : '#6b3c18', { ruvido: 0.9 }).translate((caso(i) - 0.5) * 0.19, 0.0195, (caso(i * 3) - 0.5) * 0.11))] }),
  boccone: () => ({ p: [cucchiaio()], b: [materia(pallina((x, y, z) => 0.0145 * (1 + 0.2 * (nuvole(x * 3, y * 3, z * 3, 3) - 0.5)), 36, 24), (x, y, z) => mescola(lin('#b87a34'), lin('#f1d08f'), nuvole(x * 160, y * 160, z * 160, 3) * 1.2), { tipo: 'pasta', ruvido: 0.45 }).translate(0, 0.009, 0.062)] }),
  forchetta: () => ({ p: [forchetta()], b: [materia(pallina((x, y, z) => 0.0125 * (1 + 0.3 * (nuvole(x * 3 + 4, y * 3, z * 3, 3) - 0.5)) * (Math.abs(y) > 0.6 ? 0.82 : 1), 32, 22), (x, y, z) => (nuvole(x * 200, y * 200, z * 200, 3) > 0.64 ? lin('#4a2412') : mescola(lin('#c98a3c'), lin('#f6dd9c'), nuvole(x * 130, y * 130, z * 130, 3) * 1.25)), { tipo: 'pasta', ruvido: 0.34 }).translate(0, 0.0065, 0.071)] }),
  /** Una fetta di speck da sola, con l'origine nel mezzo: quella che si prende con le dita. */
  fetta: () => ({ t: [{ g: speck([0, 0, 0], [0, 0, 0], 3.4), asse: [1, 0, 0], da: 0.05, a: -0.03, morso: 0.003, che: 6, dentro: '#a8323a' }] }),
  stecca: () => {
    // la carta strappata sulla stagnola, e i quadretti
    const carta = (x, y, z) => (z < 0.0035 + 0.003 * Math.sin(x * 400) ? lin('#efe5d2') : z > 0.02 && z < 0.043 ? (z < 0.0215 || z > 0.0415 ? lin('#e6b84e') : lin('#5a1118')) : lin('#8f1822'))
    const q = Array.from({ length: 12 }, (_, i) => { const x = (i % 3 - 1) * 0.0186, z = -0.012 - Math.floor(i / 3) * 0.0186; return i === 11 ? null : poni(materia(velo((u, v) => { const X = (u - 0.5) * 2, Z = (v - 0.5) * 2, b = Math.max(Math.abs(X), Math.abs(Z)), h = 0.0062 * (1 - liscia(0.74, 1, b)) + 0.0007 * (1 - liscia(0.45, 0.6, b)) * -1; return [X * 0.0091, 0.0052 + h, -Z * 0.0091] }, 26, 26, false), (a, y) => mescola(lin('#32130a'), lin('#5d2c17'), liscia(0.005, 0.011, y)), { ruvido: 0.26 }), [x, 0, z]) }).filter(Boolean)
    return { t: [{ asse: [0, 0, -1], da: 0.09, a: -0.004, morso: 0.004, che: 3, dentro: '#4a2213' }], p: [materia(velo((u, v) => { const a = u * TAU, c = Math.cos(a), s = Math.sin(a), e = 0.16, r = nuvole(c * 2, v * 9, s * 2, 3) - 0.5; return [Math.sign(c) * Math.abs(c) ** e * (0.031 + 0.0012 * r), 0.0065 + Math.sign(s) * Math.abs(s) ** e * (0.0062 + 0.0014 * r), 0.002 + v * 0.072 + (v < 0.01 ? 0.003 * Math.sin(u * 60) : 0)] }, 80, 40), carta, { ruvido: 0.42 }), poni(materia(pezzo(0.0615, 0.0125, 0.003, 0.0014), '#8f1822', { ruvido: 0.42 }), [0, 0.0065, 0.074]),
      materia(velo((u, v) => { const a = u * TAU, c = Math.cos(a), s = Math.sin(a), r = nuvole(c * 6 + 3, v * 7, s * 6, 3) - 0.5, ap = 1 + 0.16 * v; return [Math.sign(c) * Math.abs(c) ** 0.18 * (0.0295 + 0.0035 * r) * ap, 0.0062 + Math.sign(s) * Math.abs(s) ** 0.18 * (0.0052 + 0.0045 * r * v) * ap, 0.004 - v * (0.012 + 0.006 * nuvole(c * 5, s * 5, 7, 2))] }, 110, 14), '#d9dee6', { ruvido: 0.28, metallo: 1 }), materia(pezzo(0.0565, 0.0085, 0.076, 0.0015), '#3a180c', { ruvido: 0.32 }).translate(0, 0.0045, -0.034 + 0.0015), ...q.filter((_, i) => i < 11)] }
  },
  barretta: () => {
    const involto = (colore, z0, z1, apre) => materia(velo((u, v) => { const a = u * TAU, c = Math.cos(a), s = Math.sin(a), b = Math.min(1, v * 6) * (apre ? 1 : Math.min(1, (1 - v) * 6)), r = nuvole(c * 4 + 2, v * 16, s * 4, 3) - 0.5; return [Math.sign(c) * Math.abs(c) ** 0.42 * (0.0205 + 0.003 * r), 0.0098 + Math.sign(s) * Math.abs(s) ** 0.55 * (0.0015 + 0.0085 * (apre ? Math.min(1, (1 - v) * 7) : b)) * (1 + 0.24 * r), z0 + (z1 - z0) * v + (v < 0.01 ? 0.0025 * Math.sin(u * 70) : 0)] }, 84, 60), colore, { ruvido: 0.24, metallo: 0 })
    return { t: [{ asse: [0, 0, -1], da: 0.062, a: -0.004, morso: 0.004, che: 1, dentro: '#d9a45c' }], p: [involto((x, y, z) => { const t = z + 0.25 * x; return t > 0.02 && t < 0.036 ? lin('#ffc926') : t > 0.0385 && t < 0.0415 ? lin('#ffffff') : z < -0.0005 ? lin('#d9e6dc') : lin('#0f8f45') }, -0.003, 0.07, true), materia(velo((u, v) => [(u - 0.5) * 0.043, 0.0098 + 0.0008 * Math.sin(u * 90), 0.069 + v * 0.011 + (v > 0.9 ? 0.0012 * (Math.floor(u * 24) % 2) : 0)], 48, 8, false), '#0c7a3a', { ruvido: 0.24 }),
      materia(velo((u, v) => { const a = u * TAU, c = Math.cos(a), s = Math.sin(a), k = Math.sin(PI * Math.min(1, Math.max(0.0, 0.06 + v * 1.1))) ** 0.25, r = 1 + 0.16 * (nuvole(c * 5, v * 14, s * 5, 3) - 0.5); return [Math.sign(c) * Math.abs(c) ** 0.45 * 0.0165 * k * r, 0.0095 + Math.sign(s) * Math.abs(s) ** 0.5 * 0.0078 * k * r, 0.006 - v * 0.058] }, 70, 60), (x, y, z) => mescola(lin('#a8652a'), lin('#e7bb74'), nuvole(x * 260, y * 260, z * 260, 3) * 1.2), { tipo: 'pasta', ruvido: 0.42 }),
      ...Array.from({ length: 54 }, (_, i) => { const x = (caso(i) - 0.5) * 0.026, z = -0.003 - caso(i * 3) * 0.045, t = i % 5; return poni(materia(pallina((a, b, c) => 0.0036 * (1 + 0.2 * (rumore(a * 3 + i, b * 3, c * 3) - 0.5)), 16, 10), ['#f3dfae', '#8b4d1c', '#a3141f', '#ecc985', '#3f1c0d'][t], { ruvido: t === 2 ? 0.15 : 0.5 }), [x, 0.0165 - Math.abs(x) * 0.12, z], [caso(i) * 3, i, 0.3], t === 0 || t === 3 ? [1.5, 0.42, 0.85] : [1, 0.75, 0.85]) })] }
  },
  panino: () => ({
    t: [{ asse: [-1, 0, 0], da: 0.068, a: -0.05, morso: 0.006, che: 4, dentro: '#f3dfb2' }],
    p: [materia(velo((u, v) => { const a = -u * TAU, b = v * PI / 2, r = Math.cos(b) ** 0.62, x = Math.cos(a) * r, z = Math.sin(a) * r, taglio = Math.max(0, 1 - Math.abs(((x * 2.1 + z * 0.8) % 0.62 + 0.62) % 0.62 - 0.31) * 13) * (1 - r ** 6); return [x * 0.064, 0.036 + Math.sin(b) * 0.036 * (1 - 0.12 * taglio) + 0.0012 * (nuvole(x * 4, z * 4, 1, 3) - 0.5), z * 0.0435] }, 96, 44), (x, y, z) => { const u = x / 0.064, w = z / 0.0435, r = Math.hypot(u, w), t = Math.max(0, 1 - Math.abs(((u * 2.1 + w * 0.8) % 0.62 + 0.62) % 0.62 - 0.31) * 11) * (1 - r ** 6); let q = mescola(lin('#8a4512'), lin('#d9944a'), 0.28 + 0.6 * nuvole(x * 60, y * 60, z * 60, 3) - 0.25 * liscia(0.05, 0.072, y)); return mescola(q, lin('#f6dcab'), t) }, { tipo: 'pasta', ruvido: 0.46, scala: 0.6 }),
      materia(tornio([[0.0005, 0.0005], [0.041, 0.0005], [0.0465, 0.004], [0.049, 0.012], [0.049, 0.017], [0.047, 0.018], [0.0005, 0.018]], { lati: 72, giri: 40 }), (x, y) => (y > 0.0165 ? lin('#f3dfb2') : lin('#c07c36')), { tipo: 'pasta', ruvido: 0.55 }).scale(1.3, 1, 0.885),
      // dentro: insalata, speck, formaggio che sporge
      ...[['#6fa832', '#9acb52', 0.0205, 0.0655, 0.0032, 17], ['#f0c348', '#ffe28a', 0.0265, 0.0628, 0.0009, 4], ['#8e1a22', '#e58a7c', 0.0305, 0.066, 0.0024, 11]].map(([a, b, y, r, onda, n], i) => materia(tornio([[0.0005, -0.001], [0.7, -0.0012], [1, 0], [0.7, 0.0012], [0.0005, 0.001]].map(([q, h]) => [q * r, h]), { lati: 120, giri: 22, storto: (w, v, q) => q * (1 + 0.035 * Math.sin(w * n) + 0.03 * Math.sin(w * n * 0.37 + i)) }), (x, h, z) => mescola(lin(a), lin(b), nuvole(x * 110 + i * 5, 1, z * 110, 3) * 1.2 - 0.1 + (i === 2 ? 0.5 * liscia(0.6, 0.66, nuvole(x * 60, 3, z * 200, 2)) : 0)), { ruvido: 0.32 })).map((g, i) => { const p = g.attributes.position, A = [[0.0028, 17, 0.0215], [0.0006, 4, 0.0272], [0.0022, 11, 0.0318]][i]; for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k), r = Math.hypot(x, z) / 0.066; p.setY(k, A[2] + p.getY(k) + A[0] * r ** 4 * Math.sin(Math.atan2(z, x) * A[1] + i) - 0.002 * r ** 8); p.setZ(k, z * 0.69) } g.computeVertexNormals(); return g })],
  }),
}
function forchetta() { // manico piatto, collo stretto, quattro rebbi che curvano
  const nastro = (x0, z0, z1, w0, w1, giu) => materia(velo((u, v) => { const a = u * TAU, z = z0 + (z1 - z0) * v, w = w0 + (w1 - w0) * v, c = Math.cos(a), s = Math.sin(a), e = v > 0.93 ? 1 - ((v - 0.93) / 0.07) ** 2 * 0.8 : 1; return [x0 + c * w * e, s * 0.0011 * e + giu(z), z] }, 18, 26), '#ffdcb0', { ruvido: 0.3, metallo: 1 }), curva = (z) => 0.004 * (z / 0.085) ** 2 - 0.0052 * Math.sin(PI * liscia(0.036, 0.1, z))
  return [nastro(0, -0.088, 0.036, 0.0058, 0.0026, curva), nastro(0, 0.034, 0.055, 0.0028, 0.0108, curva), ...[-1.5, -0.5, 0.5, 1.5].map((k) => nastro(k * 0.0058, 0.052, 0.09, 0.0017, 0.0011, curva))]
}
function cucchiaio() { return materia(velo((u, v) => { const a = u * TAU, z = -0.085 + v * 0.17, k = liscia(0.044, 0.056, z), w = (0.0042 + 0.0016 * liscia(-0.03, -0.085, z)) * (1 - k) + k * 0.0165 * Math.sqrt(Math.max(0, 1 - ((z - 0.063) / 0.0235) ** 2)) + 0.0004, c = Math.cos(a), s = Math.sin(a); return [c * w, s * 0.0011 - k * 0.005 * (1 - c * c) + 0.004 * (z / 0.085) ** 2, z] }, 32, 70), '#ffdcb0', { ruvido: 0.3, metallo: 1 }) }

const forme = new Map(), INTERI = { birra: boccaleAlBanco, thermos: borracciaDaZaino } // fatti in bevute.js, gli stessi dei personaggi
const soloForma = (g) => { for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a); return g }
/** Chi si costruisce a passi (function*) si può preparare prima, un passo per fotogramma: prepara(id).next(). Chi lo vuole subito finisce quello che manca. */
const inCorso = new Map(), pronti = new Map(), avanza = (id) => { if (!inCorso.has(id)) inCorso.set(id, FATTI[id]()); const r = inCorso.get(id).next(); if (r.done) { inCorso.delete(id); pronti.set(id, r.value) } return r.done }
const fatto = (id) => { if (pronti.has(id)) { const q = pronti.get(id); pronti.delete(id); return q } const q = inCorso.has(id) ? null : FATTI[id](); if (q && !q.next) return q; if (q) inCorso.set(id, q); while (!avanza(id)); return fatto(id) }
export function* prepara(id) { if (forme.has(id)) return; while (!forme.has(id) && !pronti.has(id) && !avanza(id)) yield; yield; if (!forme.has(id)) modello(id) }
/** Un modello pronto da mettere in scena; la geometria è condivisa. Base a y = 0, misure vere in metri. */
export function modello(id) {
  if (INTERI[id]) { const G = INTERI[id](); G.userData.id = id; return G }
  let f = forme.get(id); if (!f) { const q = fatto(id), una = (L) => (L?.length ? fondiMaterie(L) : null), tutto = q.t && !q.t[0].g; forme.set(id, (f = { p: tutto ? null : una(q.p), v: q.v ? fondiMaterie(q.v.map(soloForma)) : null, l: una(q.l), g: una(q.g), a: una(q.a), b: una(q.b), f: q.f, liquido: q.liquido, t: q.t?.map((k) => ({ ...k, g: k.g ? fondiMaterie([k.g]) : una(q.p) })) })) }
  const G = new THREE.Group(), U = G.userData, metti = (g, m = pieno(), dove = G) => { if (!g) return null; const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; if (m.userData.occhio) o.onBeforeRender = occhio; dove.add(o); return o }
  U.id = id; U.corpo = metti(f.p); U.boccone = metti(f.b); U.accanto = metti(f.a); U.fette = f.f?.map((g) => metti(g)); U.tagli = f.t?.map((k) => { const o = metti(k.g, consumabile(k)); o.userData.taglio = k; return o })
  if (f.l) { U.liquido = metti(f.l, consumabile({ che: 0, dentro: f.liquido.sopra, r: f.liquido.r })); U.liquido.userData.liquido = { ...f.liquido, h: f.liquido.y1 }; if (f.g) { U.galla = new THREE.Group(); G.add(U.galla); metti(f.g, pieno(), U.galla) } riempi(G, 1) }
  if (f.v) { const g = new THREE.Mesh(f.v, vetro()); g.renderOrder = 3; G.add(g) } return G
}
/** Quanto è pieno un bicchiere, 0..1. Il pelo resta orizzontale da solo, comunque lo si pieghi; quello che galleggia scende con lui. */
export function riempi(G, v) {
  if (G.userData.riempi) return G.userData.riempi(v)
  const o = G.userData.liquido; if (!o) return; const L = o.userData.liquido; L.v = v; L.h = L.y0 + (L.y1 - L.y0) * v; o.visible = v > 0.015; const g = G.userData.galla
  if (g) { g.position.y = Math.max(-(L.scende ?? 0.05), L.h - L.y1); g.scale.setScalar(0.55 + 0.45 * liscia(0, 0.5, v)); g.visible = v > 0.08 }
}
/** Di quanto bisogna piegare il bicchiere (radianti) perché quello che resta arrivi all'orlo. orlo: [altezza, raggio]. */
export const versaDi = (G, [H, R]) => { const L = G.userData.liquido?.userData.liquido; return L ? Math.min(1.42, Math.atan2(H - L.h, R)) : 0 }
/** Quanto si è mangiato, 0..1: una cosa sola o più pezzi, uno dopo l'altro. */
export function morsicato(G, k) { const T = G.userData.tagli; if (!T) return; T.forEach((o, i) => { const q = Math.min(1, Math.max(0, k * T.length - i)), c = o.userData.taglio; o.material.userData.piano.value.set(...c.asse, q > 0 ? c.da + (c.a - c.da) * q : 9); o.visible = q < 0.999 }) }

/** Una materia che si consuma: sparisce oltre un piano, e sul taglio si vede il dentro (o il pelo del liquido), con la profondità giusta. Nessun triangolo in più. */
function consumabile({ che = 0, dentro = '#ffffff', morso = 0, r = 0.03 }) {
  const m = ricco(), prima = m.onBeforeCompile, U = { uPiano: (m.userData.piano = { value: new THREE.Vector4(0, 1, 0, 9) }), uOcchio: { value: new THREE.Vector3() }, uMVP: { value: new THREE.Matrix4() }, uNv: { value: new THREE.Vector3() }, uDentro: { value: new THREE.Color(dentro) }, uMorso: { value: morso }, uRaggio: { value: r } }; m.userData.occhio = U; m.side = THREE.DoubleSide
  m.onBeforeCompile = (s) => {
    prima(s); Object.assign(s.uniforms, U); const metti = (a, b) => { if (!s.fragmentShader.includes(a)) console.warn('[cibi]', a); s.fragmentShader = s.fragmentShader.replace(a, b) }
    metti('#include <common>', `#include <common>
      uniform vec4 uPiano; uniform vec3 uOcchio,uNv,uDentro; uniform mat4 uMVP; uniform float uMorso,uRaggio;
      float denti(vec3 p){ vec3 l=abs(uPiano.x)>.5?p.zyx:p.xyz; return uMorso*(2.2*abs(sin(l.x*95.+1.))+.8*abs(sin(l.x*310.))+1.2*abs(sin(l.y*120.))-1.6); }`)
    metti('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      if(dot(vQui,uPiano.xyz)+denti(vQui)>uPiano.w) discard;
      bool dentroT=${che === 6 ? 'false' : '!gl_FrontFacing'}; vec3 pT=vQui; if(dentroT){ vec3 dT=vQui-uOcchio; float den=dot(uPiano.xyz,dT); if(abs(den)>1e-6){ float tT=(uPiano.w-dot(uPiano.xyz,uOcchio))/den; pT=uOcchio+dT*tT; tT=(uPiano.w-denti(pT)-dot(uPiano.xyz,uOcchio))/den; pT=uOcchio+dT*(tT>0.&&tT<1.?tT:1.); } }`)
    metti('gVetro=max(0.,vGr.z-2.);', 'gVetro=dentroT?0.:max(0.,vGr.z-2.); if(dentroT){ gLegno=0.; gPasta=0.; }')
    metti('#include <alphamap_fragment>', `#include <alphamap_fragment>
      float lucT=.5; if(dentroT){ vec3 a=pT*9.; vec4 g1=texture2D(tGrana,a.xy+a.zz*.7), g2=texture2D(tGrana,a.zy*2.3+.3); vec3 c=uDentro;
        ${[`float rT=length(pT.xz)/uRaggio; c*=1.+.35*smoothstep(.82,.97,rT)-.25*smoothstep(.97,1.05,rT); float bo=smoothstep(.62,.7,g1.a*.6+g2.b*.4+.25*smoothstep(.7,1.,rT)-.12); c=mix(c,c*1.5+.03,bo*.35); lucT=.2+.3*bo;`,
    `c*=.55+.9*g1.b*.6+.5*g2.a; c=mix(c,c*.5,smoothstep(.6,.72,g2.b)); lucT=.6;`,
    `vec2 e=pT.xy+pT.zz; float st=abs(fract(length(vec2(e.x,(pT.y-.032)*1.4))*150.+g1.b*1.5)-.5); c=mix(vec3(.62,.29,.07),vec3(.93,.72,.33),smoothstep(.05,.3,g1.b*.7+g2.b*.5-.2)); c=mix(c,vec3(.98,.86,.55),smoothstep(.55,.75,g2.b)); c=mix(c,vec3(.06,.018,.01),smoothstep(.6,.66,g1.a*.5+g2.b*.55)); c=mix(c,vec3(.80,.52,.2),smoothstep(.42,.5,st)*.6); lucT=.35;`,
    `c*=.8+.5*g1.a; lucT=.42;`,
    `float y=pT.y+.0016*sin(pT.z*160.)+.001*(g1.b-.5); vec3 mol=c*(.72+.42*g1.a+.2*g2.b); mol=mix(mol,mol*.62,smoothstep(.62,.74,g2.a)); c=mol; if(y>.0185&&y<.0235) c=mix(vec3(.12,.3,.03),vec3(.42,.62,.12),g2.b); else if(y>=.0235&&y<.0288) c=vec3(.93,.6,.16); else if(y>=.0288&&y<.036) c=mix(vec3(.36,.03,.04),vec3(.75,.36,.3),smoothstep(.45,.6,g2.a)); lucT=.6;`,
    `c*=.62+.55*g1.b+.35*g2.a; c=mix(c,vec3(.36,.05,.04),smoothstep(.62,.68,g2.b)); c=mix(c,vec3(.1,.3,.04),smoothstep(.64,.7,g1.a)); lucT=.5;`, ''][che]}
        diffuseColor.rgb=c; }`)
    metti('float metalnessFactor=step(1.,vGr.w);', 'float metalnessFactor=step(1.,vGr.w); if(dentroT){ roughnessFactor=lucT; metalnessFactor=0.; }')
    metti('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n if(dentroT) normal=normalize(uNv+vec3(0.));')
    metti('#include <opaque_fragment>', `#include <opaque_fragment>
 gl_FragDepth=gl_FragCoord.z; if(dentroT${che ? '&&false' : '&&length(pT.xz)<uRaggio*.995'}){ vec4 cT=uMVP*vec4(pT,1.); gl_FragDepth=clamp(cT.z/cT.w*.5+.5,0.,1.); }`)
  }
  m.customProgramCacheKey = () => `consumabile${che}`; return m
}
const N1 = new THREE.Vector3(), I1 = new THREE.Matrix4(), M3 = new THREE.Matrix3()
/** Prima di disegnare: dov'è l'occhio visto dalla cosa, e per i liquidi dov'è il pelo. */
function occhio(r, s, c) {
  const U = this.material.userData.occhio, L = this.userData.liquido; if (!U) return; I1.copy(this.matrixWorld).invert(); U.uOcchio.value.setFromMatrixPosition(c.matrixWorld).applyMatrix4(I1)
  if (L) { N1.set(0, 1, 0).transformDirection(I1); if (N1.y < 0.05) N1.y = 0.05; N1.normalize(); U.uPiano.value.set(N1.x, N1.y, N1.z, N1.y * L.h) }
  I1.multiplyMatrices(c.matrixWorldInverse, this.matrixWorld); U.uNv.value.copy(U.uPiano.value).applyMatrix3(M3.getNormalMatrix(I1)).normalize(); U.uMVP.value.multiplyMatrices(c.projectionMatrix, I1)
}

// ───────── Le fotografie: la scheda grafica del gioco ritrae ogni piatto una volta sola, su fondo trasparente
const foto = new Map()
let studio = null
function monta(r) {
  const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(24, 1, 0.02, 5), L = 400, g = new THREE.PMREMGenerator(r), stanza = new RoomEnvironment(); s.environment = g.fromScene(stanza, 0.03).texture; s.environmentIntensity = 0.62; g.dispose()
  const sole = new THREE.DirectionalLight(0xffe9c8, 2.7); sole.position.set(-1.4, 2.2, 1.5); const di = new THREE.DirectionalLight(0xbcd6ff, 1.3); di.position.set(2, 0.8, -1.6)
  s.add(sole, di); return { s, c, L, t: new THREE.WebGLRenderTarget(L, L, { type: THREE.HalfFloatType, samples: 4 }) }
}
/** I riflessi dello studio, per chi mette in scena i modelli dal vivo (sacca.js). */
export const riflessi = (r) => (studio ??= monta(r)).s.environment
/** L'immagine di `id` (una tela). r: il disegnatore del gioco. */
export function fotografa(r, id) {
  let k = foto.get(id); if (k) return k
  const { s, c, L, t } = (studio ??= monta(r)), o = modello(id), B = new THREE.Box3().setFromObject(o), m = B.getCenter(new THREE.Vector3()), q = B.getSize(new THREE.Vector3()), basso = q.y < q.x * 0.6, R = basso ? Math.hypot(q.x, q.z) * 0.44 : Math.max(q.y * 0.6, Math.hypot(q.x, q.z) * 0.5)
  const D = R / Math.sin(12 * PI / 180) * 0.98; c.position.set(m.x + D * 0.34, m.y + D * (basso ? 0.62 : 0.3), m.z + D * (basso ? 0.7 : 0.88)); c.lookAt(m); s.add(o); c.updateMatrixWorld()
  const prima = r.getRenderTarget(), colore = r.getClearColor(new THREE.Color()), alfa = r.getClearAlpha(), ombre = r.shadowMap.autoUpdate
  r.shadowMap.autoUpdate = false; r.setRenderTarget(t); r.setClearColor(0, 0); r.clear(); r.render(s, c)
  const d = new Uint16Array(L * L * 4); r.readRenderTargetPixels(t, 0, 0, L, L, d)
  r.setRenderTarget(prima); r.setClearColor(colore, alfa); r.shadowMap.autoUpdate = ombre; s.remove(o)
  k = document.createElement('canvas'); k.width = k.height = L; const x = k.getContext('2d'), img = x.createImageData(L, L), da = THREE.DataUtils.fromHalfFloat
  for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) {
    const n = ((L - 1 - j) * L + i) * 4, u = (j * L + i) * 4, a = Math.min(1, da(d[n + 3])); if (a <= 0) continue
    for (let e = 0; e < 3; e++) { const v = Math.max(0, da(d[n + e])) / a, w = v * (1 + v * 0.12) / (1 + v * 0.62) * 1.12; img.data[u + e] = 255 * Math.min(1, w <= 0.0031308 ? w * 12.92 : 1.055 * w ** (1 / 2.4) - 0.055) }
    img.data[u + 3] = 255 * a
  }
  x.putImageData(img, 0, 0); foto.set(id, k); return k
}
