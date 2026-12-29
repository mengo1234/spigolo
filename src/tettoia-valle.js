// La grande tettoia piana davanti alla cabinovia di valle, col vano a vetri della scala mobile: è il tetto bianco con l'occhio ovale che
// dall'alto sta fra il padiglione dello Stub'n e la stazione. Pianta ricavata dalla veduta aerea 42 del panorama del comprensorio, forme dalle
// vedute 38, 39 e 40 (nessuna immagine copiata). Coordinate della stazione: +z verso la strada, +x verso lo Stub'n, y = 0 alla neve.
// Le masse che si vedono da lontano le monta stazioni.js, i particolari il lavoratore degli edifici (officina-case.js).
import * as THREE from 'three'
import { H } from './scala-mobile.js'
import { vanoScale, SBARCO, TAGLIO } from './vano-scale.js'
import { materiali, rastrelliera } from './edile.js'

const PI = Math.PI
/** Il filo del tetto, l'occhio (centro e raggi), il soffitto, il colmo e il piano di calpestio. */
export const TETTO = { filo: [[22.6, 17.2], [23.2, -8.8], [11.8, -10.6], [8.7, 5.5], [8.2, 13.9], [-10.2, 13.9], [-10.2, 17.2]], occhio: [16.5, 10.6, 3, 2.5], sotto: 3.76, sopra: 4.72, piano: 0.14 }
const PILASTRO = [23.1, -5.1, 2.5, 3.6], GIALLE = [[14.9, -8.9], [11.4, -8.2], [9.9, -0.6], [9.1, 6.4]], GRIGIE = [[8.9, 13], [22, 8.4], [22, 15.6], [12.4, 15.6], [2.6, 15.6], [-3.4, 15.6], [-9.6, 15.6]]
/** Dove va la scala: il riferimento di vano-scale.js riportato in quello della stazione. */
export const SCALA = { x: 24.85, y: TETTO.piano - H, z: 0.9 }
const VANO = { x0: -10.4, xs: -3.1, fondo: 8 }
const BUCA = { x0: VANO.x0 + SCALA.x, x1: VANO.xs + SCALA.x, z0: SBARCO + SCALA.z, z1: VANO.fondo + SCALA.z }

/** Il terreno disegnato, nel vano, scende sotto i gradini; quello su cui si cammina resta il piano (lì ci sono i vetri). */
export function vanoValle(imp) {
  const [px, pz] = imp.valle, c = -imp.uz, s = -imp.ux, m = 2.9
  return (x, z, h) => {
    const dx = x - px, dz = z - pz; if (dx > 34 || dx < -34 || dz > 34 || dz < -34) return h
    const u = dx * c - dz * s, v = dx * s + dz * c
    return u > BUCA.x0 - m && u < BUCA.x1 + m && v > BUCA.z0 - 0.4 && v < BUCA.z1 + m ? h - H - 0.8 : h
  }
}
/** Il filo spostato in dentro (d < 0) o in fuori. */
function sposta(P, d) {
  const n = P.length; let area = 0; P.forEach(([x, z], k) => { const [a, b] = P[(k + 1) % n]; area += x * b - a * z }); const verso = Math.sign(area)
  const lati = P.map(([x, z], k) => { const [a, b] = P[(k + 1) % n], L = Math.hypot(a - x, b - z), nx = verso * (b - z) / L, nz = -verso * (a - x) / L; return [x + nx * d, z + nz * d, (a - x) / L, (b - z) / L] })
  return lati.map(([x, z, tx, tz], k) => { const [a, b, sx, sz] = lati[(k + n - 1) % n], D = sx * tz - sz * tx, t = ((x - a) * tz - (z - b) * tx) / D; return [a + sx * t, b + sz * t] })
}
/** Una lastra col filo dato, dalla quota y0 alla y1, bucata dall'occhio. */
function lastra(d, y0, y1, occhio = 0) {
  const s = new THREE.Shape(sposta(TETTO.filo, d).map(([x, z]) => new THREE.Vector2(x, -z))), [cx, cz, rx, rz] = TETTO.occhio
  s.holes.push(new THREE.Path().absellipse(cx, -cz, rx + occhio, rz + occhio, 0, 2 * PI, false))
  return new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false, curveSegments: 20 }).rotateX(-PI / 2).translate(0, y0, 0)
}

/** Le masse, col cantiere di stazioni.js. */
export function massaTettoia(C, scatola, cil) {
  const { sotto, sopra, piano, occhio: [cx, cz, rx, rz] } = TETTO, lamiera = C.dentro({ k: 'metallo', c: 0xb09c8f }), filo = { k: 'metallo', c: 0x6f665f }, bianco = { k: 'intonaco', c: 0xf1f0ec }
  // la fascia di lamiera ossidata: tre corsi, ognuno un poco più in fuori di quello sotto, con la goccia scura fra l'uno e l'altro
  C.add([[lastra(-0.12, sotto, sotto + 0.4)], [lastra(-0.05, sotto + 0.42, sotto + 0.6)], [lastra(0.03, sotto + 0.62, sopra - 0.04)]], lamiera)
  C.add([[lastra(-0.16, sotto + 0.38, sotto + 0.44)], [lastra(-0.1, sotto + 0.58, sotto + 0.64)], [lastra(0.07, sopra - 0.05, sopra)]], filo, false)
  const giunti = [], bordo = sposta(TETTO.filo, 0.03); bordo.forEach(([a, b], k) => { const [c, d] = bordo[(k + 1) % bordo.length], L = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(L / 3.1)); for (let j = 1; j < n; j++) giunti.push([scatola(0.035, 0.9, 0.03, 0.005), a + (c - a) * j / n, (sopra + sotto) / 2, b + (d - b) * j / n, 0, Math.atan2(c - a, d - b) + PI / 2]) })
  C.minuto(giunti, filo)
  C.add([[lastra(-0.3, sopra - 0.02, sopra + 0.07, 0.16)], [lastra(-0.5, sopra + 0.05, sopra + 0.14, 0.3)]], C.neve)
  C.add([[lastra(-0.22, sotto - 0.02, sotto + 0.02, 0.05)]], { k: 'asse', c: 0xb98450 }, false)
  C.add([[new THREE.CylinderGeometry(1, 1, sopra + 0.12 - sotto, 64, 5, true).scale(-rx, 1, rz), cx, (sopra + sotto) / 2 + 0.05, cz]], { k: 'lucido', c: 0xe6e5e0 }, false)
  // il pilastro bianco dell'ascensore, che passa il tetto e finisce con la griglia
  const [x, z, w, d] = PILASTRO
  C.add([[scatola(w, sotto + 0.6, d, 0.03), x, (sotto + 0.6) / 2 - 0.5, z], [scatola(w - 0.5, 2.1, d - 0.5, 0.03), x, sopra + 0.95, z]], bianco)
  C.add([[scatola(w + 0.06, 0.3, d + 0.06, 0.02), x, piano + 0.1, z]], C.cemento)
  C.add([[scatola(w - 0.3, 0.12, d - 0.3, 0.03), x, sopra + 2.04, z]], filo); C.add([[scatola(w - 0.45, 0.14, d - 0.45, 0.05), x, sopra + 2.15, z]], C.neve)
  C.add([...GIALLE, ...GRIGIE].map(([a, b]) => [cil(0.13, 0.13, sotto + 0.6, 16), a, sotto / 2 - 0.3, b]), C.grigio)
  C.add(GIALLE.map(([a, b]) => [cil(0.25, 0.25, 2.1, 18), a, 1.12, b]), C.giallo)
  C.minuto(GIALLE.flatMap(([a, b]) => [0.12, 2.12].map((y) => [cil(0.262, 0.262, 0.05, 18), a, y, b])), C.nero)
  // il vano e il pilastro fermano chi ci arriva sopra
  const muro = (x0, z0, x1, z1, tipo) => C.G.userData.muri.push({ p: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], tipo, alto: 2.6, chiuso: true })
  muro(BUCA.x0, BUCA.z0 + 0.3, BUCA.x1, TAGLIO + SCALA.z, 'ferro'); muro(x - w / 2, z - d / 2, x + w / 2, z + d / 2, 'muro')
}
/** Il tappeto di gomma, attorno al vano: [x0, x1, z0, z1]. */
export const TAPPETI = [[8.8, BUCA.x0, -8.2, 16.9], [BUCA.x0, BUCA.x1, -8.2, BUCA.z0], [BUCA.x0, BUCA.x1, TAGLIO + SCALA.z, 16.9], [BUCA.x1, 24.4, -3.3, 16.9], [-9.6, 8.8, 13.16, 16.9]]

/** I tratti di z coperti dal tetto alla distanza x, fuori dall'occhio. */
function tratti(P, x) {
  const t = []; P.forEach(([a, b], k) => { const [c, d] = P[(k + 1) % P.length]; if ((a <= x) !== (c <= x)) t.push(b + (d - b) * (x - a) / (c - a)) }); t.sort((a, b) => a - b)
  const [cx, cz, rx, rz] = TETTO.occhio, q = 1 - ((x - cx) / (rx + 0.03)) ** 2, r = []; for (let k = 0; k + 1 < t.length; k += 2) r.push([t[k], t[k + 1]])
  if (q <= 0) return r
  const l = (rz + 0.03) * Math.sqrt(q); return r.flatMap(([a, b]) => (a < cz - l && b > cz + l ? [[a, cz - l], [cz + l, b]] : [[a, b]]))
}
export function* tettoia(C) {
  const M = materiali(), { sotto, piano, occhio: [cx, , rx] } = TETTO, y = sotto - 0.035, ferro = M.T('metallo', 0x74797e, { neve: 0 }), bianco = M.T('intonaco', 0xefeeea, { neve: 0 }), P = sposta(TETTO.filo, -0.16)
  // il soffitto di tavole di larice, una fila per volta: corrono da dietro verso la pista
  const tagli = new Set([...P.map(([x]) => x), ...[-1, -0.94, -0.76, -0.45, 0, 0.45, 0.76, 0.94, 1].map((k) => cx + k * rx)]), X = [...tagli].sort((a, b) => a - b), righe = []
  for (let k = 0; k + 1 < X.length; k++) { const n = Math.max(1, Math.round((X[k + 1] - X[k]) / 0.62)); for (let j = 0; j < n; j++) righe.push([X[k] + (X[k + 1] - X[k]) * j / n, X[k] + (X[k + 1] - X[k]) * (j + 1) / n]) }
  const abete = [0xd9a264, 0xcf955a, 0xe0ac70, 0xc98d52].map((h) => M.T('legno', h, { vert: true, neve: 0, mosso: 0.06 }))
  righe.forEach(([a, b], k) => { if (b - a < 0.01) return; const A = tratti(P, a + 1e-3), B = tratti(P, b - 1e-3); A.forEach(([u, v], i) => { const [s, t] = B[i] ?? [u, v]; C.quad(abete[(k * 7 + (k >> 2)) % 4], [a, y, u], [b, y, s], [b, y, t], [a, y, v]) }) })
  yield
  C.in(1, () => { for (const [x, z] of [[20.4, -6.6], [16.4, -7.2], [12.6, -5.6], [12, -1.4], [11.6, 3], [11.2, 7.4], [10.9, 11.4], [20.9, 7], [21, 11.6], [14, 15.4], [18.6, 15.4], [6, 15.5], [1, 15.5], [-5, 15.5]]) { C.lume(x, y - 0.12, z, 2.4, '#ffe6c8', { giu: 1, forza: 1.25 }); C.tondo([x, y - 0.03, z], [x, y + 0.01, z], 0.15, M.inox, 18); C.tondo([x, y - 0.034, z], [x, y - 0.02, z], 0.115, M.luce, 18) } })
  // la griglia in cima al pilastro
  const [px, pz, pw, pd] = PILASTRO, bruno = M.T('metallo', 0x6e5d55, { neve: 0.25 })
  for (let k = 0; k < 9; k++) { const h = TETTO.sopra + 0.55 + k * 0.155; for (const l of [-1, 1]) { C.scatola(pw - 0.5, 0.1, 0.05, bruno, px, h, pz + l * (pd / 2 - 0.24)); C.scatola(0.05, 0.1, pd - 0.5, bruno, px + l * (pw / 2 - 0.24), h, pz) } }
  yield
  C.entro(SCALA.x, SCALA.y, SCALA.z, 0, () => {
    const { x0, xs, fondo } = VANO, xm = -6.98, marmo = M.T('intonaco', 0xb7b4ac, { neve: 0 }), scuro = M.T('intonaco', 0x4c4f53, { neve: 0 }), z0 = 7.4, fine = SBARCO + 0.9
    vanoScale(C, M, { x0, xs })
    // le pareti del vano, il pianerottolo in fondo e il corridoio illuminato che va alle casse
    const w = [[[x0, SBARCO], [x0, fondo]], [[xs, fondo], [xs, SBARCO]], [[xs, SBARCO], [x0, SBARCO]]]
    for (const [[a, b], [c, d]] of w) { C.quad(bianco, [c, -0.1, d], [a, -0.1, b], [a, H, b], [c, H, d]); C.quad(ferro, [c, -0.1, d], [a, -0.1, b], [a, 0.18, b], [c, 0.18, d]) }
    C.quad(scuro, [x0, 0, fondo], [xs, 0, fondo], [xs, 0, SBARCO], [x0, 0, SBARCO])
    C.scatola(xs - x0, 0.55, 0.3, bianco, (x0 + xs) / 2, H - 0.3, TAGLIO + 0.2); C.quad(scuro, [x0, H - 0.6, TAGLIO], [xs, H - 0.6, TAGLIO], [xs, 2.7, fondo], [x0, 2.7, fondo])
    C.quad(M.T('intonaco', 0x8d8a84, { neve: 0 }), [x0, 0, fondo], [x0, 2.7, fondo], [xs, 2.7, fondo], [xs, 0, fondo]); C.quad(M.luce, [x0 + 1, 2.2, fondo - 0.02], [x0 + 1, 2.4, fondo - 0.02], [xs - 1, 2.4, fondo - 0.02], [xs - 1, 2.2, fondo - 0.02])
    // la scala fissa accanto alle due mobili, col mancorrente in mezzo
    const G = 36, dz = (z0 - fine) / G, dy = H / G, sali = (z) => H * (z0 - z) / (z0 - fine)
    for (let k = 0; k < G; k++) C.scatola(xm - x0 - 0.1, dy + 0.02, dz + 0.03, marmo, (x0 + xm) / 2, dy * (k + 0.5), z0 - dz * (k + 0.5))
    C.scatola(xm - x0, 0.2, fine - SBARCO + 0.1, marmo, (x0 + xm) / 2, H - 0.085, (SBARCO + fine) / 2)
    C.in(1, () => { for (let k = 1; k <= G; k += 1) C.scatola(xm - x0 - 0.14, 0.012, 0.045, scuro, (x0 + xm) / 2, dy * k + 0.006, z0 - dz * (k - 1) - 0.03) })
    for (const x of [x0 + 0.14, (x0 + xm) / 2]) { C.asta([x, sali(z0) + 0.95, z0], [x, H + 0.95, fine], 0.05, 0.05, M.inox); C.asta([x, H + 0.95, fine], [x, H + 0.95, SBARCO], 0.05, 0.05, M.inox); for (let k = 0; k <= 5; k++) { const z = z0 + (fine - z0) * k / 5; C.scatola(0.05, 0.95, 0.05, M.inox, x, sali(z) + 0.47, z) } }
    // le vetrate dal pavimento al soffitto: montanti d'acciaio, un traverso a mezza altezza
    const cima = H + sotto - piano - 0.05, vetro = (a, b, c, d) => { C.quad(M.lastra, [a, H + 0.05, b], [c, H + 0.05, d], [c, cima, d], [a, cima, b]) }
    const lato = (a, b, c, d, n) => { for (let k = 0; k <= n; k++) { const x = a + (c - a) * k / n, z = b + (d - b) * k / n; C.scatola(0.085, cima - H, 0.12, ferro, x, (cima + H) / 2, z); if (k < n) { vetro(x, z, a + (c - a) * (k + 1) / n, b + (d - b) * (k + 1) / n) } } for (const h of [H + 0.04, H + 1.62, cima - 0.04]) C.asta([a, h, b], [c, h, d], 0.06, 0.07, ferro) }
    lato(x0 - 0.08, SBARCO + 0.1, x0 - 0.08, TAGLIO + 0.12, 4); lato(xs + 0.08, SBARCO + 2.2, xs + 0.08, TAGLIO + 0.12, 3); lato(x0 - 0.08, TAGLIO + 0.12, xs + 0.08, TAGLIO + 0.12, 4)
    // il segnale di pericolo appeso sopra i pettini
    C.in(1, () => { C.scatola(1.3, 0.72, 0.04, M.bianco, -5.1, cima - 0.42, SBARCO + 0.3); const z = SBARCO + 0.27, u = -4.78, v = cima - 0.68; C.quad(M.ocra, [u + 0.25, v, z], [u - 0.25, v, z], [u, v + 0.44, z], [u, v + 0.44, z]); for (let k = 0; k < 4; k++) C.quad(M.buio, [-5.12, v + 0.4 - k * 0.12, z], [-5.62, v + 0.4 - k * 0.12, z], [-5.62, v + 0.44 - k * 0.12, z], [-5.12, v + 0.44 - k * 0.12, z]) })
  })
  yield
  // le rastrelliere appoggiate ai vetri, la cartina delle piste e il parapetto verso il cortile dello Stub'n
  C.entro(0, piano, 0, 0, () => {
    rastrelliera(C, M, BUCA.x0 - 0.75, -0.2, 3.2, 5, PI / 2); rastrelliera(C, M, BUCA.x0 - 0.75, 3.3, 3.2, 11, PI / 2); rastrelliera(C, M, 18, TAGLIO + SCALA.z + 0.8, 4, 17, 0)
    const a = 24.2; for (let k = 0; k <= 7; k++) { const z = 3.4 + k * 1.9; C.scatola(0.05, 1.06, 0.05, M.zinco, a, 0.53, z); if (k < 7) for (const h of [0.2, 0.42, 0.64, 0.86]) C.tondo([a, h, z], [a, h, z + 1.9], 0.012, M.zinco, 6) } C.asta([a, 1.08, 3.4], [a, 1.08, 16.7], 0.06, 0.045, M.zinco)
    // la cartina delle piste sul fianco del pilastro: monti, boschi e linee, dipinti a campiture
    C.entro(px - pw / 2 - 0.01, 0, pz, -PI / 2, () => {
      const t = (h) => M.T('tinta', h, { neve: 0 }), q = (m, P, z) => C.quad(t(m), ...P.map(([u, v]) => [-1.15 + 2.3 * u, 1.05 + 1.35 * v, z]))
      C.scatola(2.46, 1.52, 0.06, ferro, 0, 1.725, 0.03); q(0x8fbde0, [[0, 0], [1, 0], [1, 1], [0, 1]], 0.064); q(0xb9d3ea, [[0, 0], [1, 0], [1, 0.62], [0, 0.7]], 0.067)
      for (const [u, l, h, c] of [[0.86, 0.14, 0.7, 0xf2f6fb], [0.16, 0.16, 0.66, 0xe8f0f8], [0.38, 0.32, 0.92, 0xf4f8fc], [0.66, 0.3, 0.8, 0xe4edf6]]) { q(c, [[u - l, 0.06], [u, 0.06], [u, h], [u, h]], 0.07); q(0xb4cbe2, [[u, 0.06], [u + l, 0.06], [u, h], [u, h]], 0.07) }
      q(0x3d6b4c, [[0, 0], [1, 0], [1, 0.2], [0, 0.26]], 0.073); q(0xf4f5f3, [[0.02, 0.9], [0.4, 0.9], [0.4, 0.98], [0.02, 0.98]], 0.073)
      C.in(1, () => { for (const [c, P] of [[0xc4242a, [[0.2, 0.12], [0.3, 0.42], [0.36, 0.8]]], [0x2456a8, [[0.46, 0.1], [0.42, 0.42], [0.39, 0.8]]], [0xc4242a, [[0.58, 0.12], [0.6, 0.44], [0.63, 0.74]]], [0x15181c, [[0.76, 0.1], [0.7, 0.36], [0.65, 0.7]]]]) for (let k = 0; k < 2; k++) { const [a, b] = P[k], [d, e] = P[k + 1]; C.asta([-1.15 + 2.3 * a, 1.05 + 1.35 * b, 0.078], [-1.15 + 2.3 * d, 1.05 + 1.35 * e, 0.078], 0.022, 0.006, t(c), [0, 0, 1]) } })
    })
  })
}
