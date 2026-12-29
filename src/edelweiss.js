// L'Edelweisshütte al Passo Giovo: il ponte di larice a ventaglio sopra la sala a vetri, la terrazza bassa verso valle e il portale nel prato.
// Pianta riportata dal satellite (errore di mezzo metro circa); vetrate e materiali guardando le vedute dal parcheggio e dalla sala.
// Stimati: i sostegni d'acciaio, il muro sotto la punta e il posto esatto del portale. Nessuna immagine copiata.
// +z guarda la valle, −x il parcheggio. Pavimento a 0,57, tavolato del ponte a 4,55.
import * as THREE from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { Cantiere, bandiera, camino, caso, coltre, corpo, faccia, inPiedi, lavagna, ombrellone, parapetto, rami, rastrelliera, tavolo } from './edile.js'
import { bordo, portaleBelvedere } from './malghe-belvedere.js'
import { insegnaEdelweiss } from './insegna-edelweiss.js'

const PI = Math.PI, SU = 4.55, GIU = 0.57
/** Il ponte: dallo spigolo verso il prato, poi il lato del parcheggio, il ciglio verso valle e la punta. */
export const PONTE = [[-10.9, -8.3], [-13.54, -4.42], [-14.75, 0.08], [-7.87, 3.23], [0.2, -3.54], [7.55, -4.88], [11.88, -5.49], [13.03, -8.26]]
/** I muri della sala, rientrati sotto il ponte: due campate di vetro appena piegate verso valle. */
const SALA = [[-10.6, -8.1], [-12.95, -4.5], [-13.94, -0.65], [-8.53, 1.83], [-4.36, -1.09], [-0.76, -4.69], [2, -5.6], [7.3, -6.35], [7.3, -8.1], [-10.6, -8.1]]
/** Il ciglio della terrazza bassa. */
export const CIGLIO_BASSO = [[-8.25, 3], [-1.05, 3.3], [6.12, 0.26], [9.7, -1.23], [11.88, -5.49], [12.6, -8.1]]

/** Un piano orizzontale a più angoli, sempre rivolto in su (o in giù). */
function piano(C, m, p, y, su = true) {
  let a = 0; for (let i = 0; i < p.length; i++) { const [x, z] = p[i], [u, v] = p[(i + 1) % p.length]; a += x * v - u * z }
  const q = (a < 0) === su ? p : [...p].reverse()
  C.quad(m, ...q.map(([x, z]) => [x, y, z]))
}
const piega = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/** Lavora sul lato a → b: x corre lungo il lato dal suo mezzo, z in fuori. */
const lato = (C, [a, b], [u, v], fai) => C.entro((a + u) / 2, 0, (b + v) / 2, Math.atan2(b - v, u - a), () => fai(Math.hypot(u - a, v - b)))

export function* edelweiss(M) {
  const C = new Cantiere(), larice = M.T('legno', 0xc08d68, { neve: 0.32 }), soffitto = { ...M.cemento, neve: 0 }, scuro = M.telaioScuro
  yield
  // l'ombra a terra, la neve e gli urti: la sala a pezzi dritti, la striscia sotto la passerella, la terrazza
  C.impronta(-6.7, -6.35, 11.8, 3.5); C.impronta(-5.7, -2.95, 10.1, 4.4, 0.698); C.impronta(-10.4, -1.23, 5.9, 4, -0.43); C.impronta(3.25, -7.1, 8.1, 2.1)
  C.impronta(-2.2, 0.9, 9, 4.6); C.impronta(5.1, -2.9, 8.2, 6.2, 0.395); C.impronta(10, -6.1, 4.8, 4); C.impronta(1.6, -3.4, 5.4, 4.6); C.impronta(-2.2, -2.2, 3.4, 3.4)
  // il ponte: soletta, soffitto e tavolato di larice, posato tutto nello stesso verso
  const [p0, p1, p2, p3, p4, p5, p6, p7] = PONTE
  for (const q of [[p1, p2, p3, p4], [p0, p1, p4, [0.2, -8.29]], [[0.2, -8.29], p4, p5, [7.55, -8.28]], [[7.55, -8.28], p5, p6, p7]]) { piano(C, larice, q, SU); piano(C, soffitto, q, SU - 0.5, false) }
  for (let k = 0; k < PONTE.length; k++) lato(C, PONTE[k], PONTE[(k + 1) % PONTE.length], (L) => {
    C.quad(M.cemento, [-L / 2, SU - 0.5, 0], [L / 2, SU - 0.5, 0], [L / 2, SU, 0], [-L / 2, SU, 0])
    bordo(C, M, -L / 2, L / 2, 0, SU - 0.01, 0.51, Math.max(2, Math.round(L / 2)))
  })
  yield
  // la ringhiera di vetro tutto attorno, aperta verso il prato dove si entra dalla neve
  const dentro = (p, r) => p.map(([x, z]) => { const a = -2 - x, b = -4.6 - z, l = Math.hypot(a, b); return [x + a / l * r, z + b / l * r] })
  parapetto(C, M, dentro([p0, p1, p2, p3, p4, p5, p6, p7], 0.1), SU, { tipo: 'vetro', alto: 1.08 })
  parapetto(C, M, [[12.9, -8.18], [-2.6, -8.2]], SU, { tipo: 'vetro', alto: 1.08 }); parapetto(C, M, [[-4.2, -8.2], [-8.6, -8.2]], SU, { tipo: 'vetro', alto: 1.08 })
  // la passerella zincata che dal ponte scavalca il fosso e arriva sul prato
  for (const l of [-1, 1]) { C.smussa([-3.4 + l * 0.76, SU - 0.1, -8.25], [-3.4 + l * 0.76, SU - 0.24, -13.2], 0.08, 0.2, M.zinco, 0.01); parapetto(C, M, [[-3.4 + l * 0.76, -8.35], [-3.4 + l * 0.76, -13]], SU - 0.09, { tipo: 'ferro', alto: 1.0 }) }
  C.quad(M.ferroA, [-4.13, SU - 0.24, -13.2], [-4.13, SU - 0.1, -8.25], [-2.67, SU - 0.1, -8.25], [-2.67, SU - 0.24, -13.2]); C.quad(M.ferroA, [-2.67, SU - 0.24, -13.2], [-2.67, SU - 0.1, -8.25], [-4.13, SU - 0.1, -8.25], [-4.13, SU - 0.24, -13.2])
  C.in(1, () => { for (let k = 0; k < 38; k++) C.scatola(1.46, 0.05, 0.022, M.zinco, -3.4, SU - 0.075 - 0.14 * k / 38, -8.3 - k * 0.13) })
  yield
  // la sala: montanti neri a tutta altezza, vetro fino a terra, muro di cemento dove il prato la copre
  const vetri = (n, L, sala) => { const w = L - 0.5, o = []; for (let k = 0; k < n; k++) o.push({ x: -w / 2 + (k + 0.5) * w / n, y: GIU + 0.06, w: w / n - 0.16, h: 3.18, tipo: 'vetrata', croce: [2, 1], telaio: scuro, p: 0.16, terra: false, sala: [sala[0], sala[1] + (sala[2] - sala[1]) * k / n, sala[1] + (sala[2] - sala[1]) * (k + 1) / n, sala[3]] }); return o }
  const APERTURE = { 2: (L) => [{ x: -L / 2 + 1.75, y: GIU + 0.03, w: 2.7, h: 2.3, tipo: 'vetrata', croce: [4, 1], telaio: scuro, p: 0.3, terra: true, sala: [2, 0, 0.6, true] }, { x: L / 2 - 1.55, y: GIU + 0.06, w: 2.5, h: 3.18, tipo: 'vetrata', croce: [2, 1], telaio: scuro, p: 0.16, terra: false, sala: [5, 0, 1, true] }], 3: (L) => vetri(2, L, [4, 0, 0.5, true]), 4: (L) => vetri(2, L, [4, 0.5, 1, true]) }
  for (let k = 0; k + 1 < SALA.length; k++) {
    lato(C, SALA[k], SALA[k + 1], (L) => {
      const vetrata = k > 1 && k < 5
      faccia(C, M, { w: L, y0: GIU, cima: [[-L / 2, SU - 0.5], [L / 2, SU - 0.5]], fasce: [{ m: vetrata ? M.antracite : k > 4 ? M.pietraChiara : M.cemento }], ap: APERTURE[k]?.(L) ?? [] })
      C.quad(M.pietraScura, [-L / 2, -4, 0.03], [L / 2, -4, 0.03], [L / 2, GIU, 0.03], [-L / 2, GIU, 0.03])
      if (!vetrata) return
      C.scatola(L, 0.14, 0.16, M.lamiera, 0, SU - 0.57, 0.06); C.scatola(L, 0.07, 0.14, M.lamiera, 0, GIU + 0.035, 0.07)
      for (const l of [-1, 1]) C.smussa([l * (L / 2 - 0.06), GIU, 0.05], [l * (L / 2 - 0.06), SU - 0.5, 0.05], 0.17, 0.16, M.lamiera, 0.012, [0, 0, 1])
      for (let x = -L / 2 + 1.6; x < L / 2 - 0.5; x += 2.9) C.lume(x, SU - 0.6, 0.9, 1.7, '#ffdcb0', { giu: 1, forza: 1.2 })
      C.in(1, () => { // i faretti incassati sotto il ponte, sopra i vetri
        for (let x = -L / 2 + 0.9; x < L / 2 - 0.5; x += 1.45) { C.tondo([x, SU - 0.515, 0.72], [x, SU - 0.498, 0.72], 0.075, M.zinco, 12); C.tondo([x, SU - 0.52, 0.72], [x, SU - 0.514, 0.72], 0.052, M.luce, 12) }
      })
    })
    if (k % 3 === 2) yield
  }
  // i sostegni: colonne tonde sotto il ciglio, due puntoni che reggono la punta
  const colonna = (x, z) => {
    C.tondo([x, GIU, z], [x, SU - 0.5, z], 0.14, M.ferro, 16); C.tondo([x, GIU, z], [x, GIU + 0.03, z], 0.25, M.ferroA, 16); C.tondo([x, SU - 0.55, z], [x, SU - 0.5, z], 0.22, M.ferroA, 16); C.tocca(x, z, 0.2, 0.2, { y: GIU, sfuma: 0.16 })
    C.in(1, () => { for (let k = 0; k < 6; k++) { const a = k * PI / 3; C.tondo([x + Math.cos(a) * 0.2, GIU + 0.03, z + Math.sin(a) * 0.2], [x + Math.cos(a) * 0.2, GIU + 0.06, z + Math.sin(a) * 0.2], 0.02, M.zinco, 6) } })
  }
  for (const [x, z] of [[-7.75, 2.35], [-3.85, -0.75], [0.1, -4.05], [4.1, -4.85]]) colonna(x, z)
  for (const z of [-6.1, -7.7]) for (const x of [10, 12.2]) {
    const A = [8, GIU, z], B = [x, SU - 0.5, z], t = (k) => A.map((v, i) => v + (B[i] - v) * k)
    C.tondo(A, B, 0.12, M.ferro, 14); C.scatola(0.62, 0.05, 0.4, M.ferroA, x - 0.12, SU - 0.525, z)
    C.in(1, () => { C.tondo(t(0.9), t(0.985), 0.145, M.zinco, 12, 0.155, false); C.tondo(t(0.01), t(0.07), 0.155, M.ferroA, 12, 0.145, false) })
  }
  for (const z of [-6.1, -7.7]) C.scatola(0.7, 0.05, 0.46, M.ferroA, 8.05, GIU + 0.025, z)
  yield
  // la terrazza bassa: lastre chiare, muro di pietra che scende col pendio, copertina e vetro
  const [q0, q1, q2, q3, q4, q5] = CIGLIO_BASSO, S = SALA
  for (const q of [[S[3], q0, q1, S[4]], [S[4], q1, q2, S[5]], [S[5], q2, q3, S[6]], [S[6], q3, q4, S[7]], [S[7], q4, q5, S[8]], [q0, S[3], S[2], [-13.6, 0.9]]]) piano(C, M.lastre, q, GIU)
  const orlo = [[-13.6, 0.9], ...CIGLIO_BASSO, [7.3, -8.1]]
  for (let k = 0; k + 1 < orlo.length; k++) lato(C, orlo[k], orlo[k + 1], (L) => {
    C.quad(M.pietra, [-L / 2, -6.5, 0], [L / 2, -6.5, 0], [L / 2, GIU - 0.1, 0], [-L / 2, GIU - 0.1, 0], null, undefined, { sx: 1, dx: 1, par: k % 2, alto: 1.3 })
    C.scatola(L + 0.1, 0.12, 0.34, M.conci, 0, GIU - 0.055, -0.1)
    if (!k) C.scatola(3.2, 0.2, 0.42, M.conci, 0, 0.27, 0.24) // il gradino dell'ingresso
  })
  C.soglia(-10.9, 0.3, 2, 3.2)
  parapetto(C, M, dentro(CIGLIO_BASSO, 0.16), GIU, { tipo: 'vetro', alto: 1.0 })
  C.spiazzi = [{ x0: -8, x1: 9, z0: -5, z1: 3, y: GIU }]
  yield
  // sul ponte: due file di tavoli per traverso, verso il ciglio i tavolini con le sedie, sulla striscia le panche al sole
  const v = -0.872; let n = 3
  for (const [x, z] of [[-10.3, 0.75], [-9.55, -1.2], [-8.75, -3.15], [-7.9, -5.1]]) tavolo(C, M, { x, z, y: SU, giro: v, seme: n++, gente: 0.42, m: M.rovere })
  for (const [x, z] of [[-13.1, -0.7], [-12.35, -2.75], [-11.55, -4.8], [-6.4, -6.9]]) tavolo(C, M, { x, z, y: SU, giro: v, seme: n++, gente: 0.3, m: M.rovere })
  yield
  for (const [x, z] of [[-7.55, 1.35], [-5.4, -0.45], [-3.2, -2.3]]) tavolo(C, M, { x, z, y: SU, tipo: 'tondo', giro: x, seme: n++, gente: 0.45 })
  for (const x of [2.4, 5.2, 8]) tavolo(C, M, { x, z: -6.1 - 0.06 * x, y: SU, giro: 0.12, seme: n++, gente: 0.4, m: M.rovere })
  ombrellone(C, M, -4.3, -5.9, { y: SU, m: M.telaCrema }); ombrellone(C, M, -10.6, -3.6, { y: SU, m: M.telaCrema })
  yield
  for (const [x, z] of [[-4.6, 1.75], [-1.3, 1.5], [2.2, 0.15], [5.4, -1.2], [8, -3]]) tavolo(C, M, { x, z, giro: x < -2 ? 0 : 0.395, seme: n++, gente: 0.3, m: M.rovere })
  camino(C, M, -14, -7.3, 2, 6.6, { lato: 1.1, m: M.antracite })
  yield
  // il portale nero nel prato, la tavola col nome e i massi che tengono la scarpata
  C.entro(-19.7, 1.65, -0.35, -0.376, () => { // più su della sala: è la quota del parcheggio
    corpo(C, M, { x: 0, z: -3.5, w: 7.4, d: 7, h: 3.9, pend: 0, copri: null, base: M.cemento, fasce: [{ m: M.antracite }], ap: { f: [{ x: 0, y: 0, w: 3.6, h: 2.75, tipo: 'vetrata', croce: [3, 1], telaio: scuro, p: 0.9, luce: true }] } })
    C.asta([-3.4, 4.05, 0.2], [3.4, 4.05, 0.2], 0.5, 0.62, M.vecchio); insegnaEdelweiss(C, M); for (const l of [-2.6, 2.6]) C.scatola(0.5, 3.2, 0.5, M.antracite, l, 2.1, 0.25)
    portaleBelvedere(C, M)
    C.entro(0, 0, -7.1, 0, () => coltre(C, M, { a0: -4.2, a1: 3.85, b0: -7, b1: 6.6, base: (a, b) => 4.35 + 0.06 * Math.sin(a) - 0.4 * piega(-3.4, -4.2, a) - 2.6 * piega(-0.5, -6.5, b), sp: 0.6, seme: 6 }))
    massi(C, M, -9.6, -4.1, -0.5, 3.7, 1);  C.impronta(-6.9, -1.6, 6, 3.4)
    C.scatola(2.1, 4.9, 0.4, M.cemento, 4.7, 0.3, -0.75); C.scatola(2.16, 0.12, 0.5, M.lamiera, 4.7, 2.8, -0.75) // l'ala di cemento fra il portale e la sala
    for (const x of [-2.4, 2.4]) { C.scatola(0.7, 0.75, 0.7, M.antracite, x, 0.45, 1.45); rami(C, M, x - 0.45, x + 0.45, 0.9, 1.45) }
    lavagna(C, M, 3.4, 1.6, -0.3, 0.4); rastrelliera(C, M, -6.6, 2.6, 5, 6); inPiedi(C, [[2.2, 3.4, 2.6, 0.1], [-1.8, 4.2, 0.8, 0.1]], 9); bandiera(C, M, 4.8, 4.4, 8)
  })
  C.sentiero([[-19.3, 1.4], [-17.5, 5.2], [-13.4, 4.6], [-11.2, 2.8]], 2.4); C.sentiero([[-17.5, 5.2], [-22, 9]], 2.4)
  return C.chiudi({ suolo: -5 })
}

/** Rumore e creste, per la pelle dei massi. */
const rum = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = (t) => t * t * (3 - 2 * t), a = f(x - i), b = f(y - j), c = f(z - k), n = (p, q, r) => caso(p * 1.31 + q * 57.7 + r * 113.9), m = (p, q, t) => p + (q - p) * t; return m(m(m(n(i, j, k), n(i + 1, j, k), a), m(n(i, j + 1, k), n(i + 1, j + 1, k), a), b), m(m(n(i, j, k + 1), n(i + 1, j, k + 1), a), m(n(i, j + 1, k + 1), n(i + 1, j + 1, k + 1), a), b), c) }
const cresta = (x, y, z) => { const t = 1 - Math.abs(rum(x, y, z) * 2 - 1); return t * t }
/** Un masso di cava: facce piane con lo spigolo vivo, gli strati dello gneiss che sporgono, una spaccatura, la pelle ruvida. */
function masso(s, seme) {
  const g = mergeVertices(new THREE.IcosahedronGeometry(1, 9).deleteAttribute('normal').deleteAttribute('uv')), p = g.attributes.position, tagli = [], c = (k) => caso(seme * 2.3 + k * 1.9), S = seme * 7.3, DUR = 46
  for (let k = 0; k < 11; k++) { const y = 1 - 2 * (k + c(k)) / 11, r = Math.sqrt(1 - y * y), a = k * 2.39996 + seme * 3.7 + 0.9 * c(k + 20); tagli.push([Math.cos(a) * r, y, Math.sin(a) * r, 0.62 + 0.3 * c(k + 40)]) }
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i); let t = Math.exp(-DUR)
    for (const [a, b, e, d] of tagli) t += Math.exp(-DUR * Math.min(2, d / Math.max(0.08, x * a + y * b + z * e)))
    const r = -Math.log(t) / DUR, X = x * r, Y = y * r, Z = z * r, strato = (Y + (c(1) - 0.5) * 0.7 * X + (c(2) - 0.5) * 0.5 * Z + 0.08 * rum(X * 2 + S, Y * 2, Z * 2)) * 4.6, u = strato - Math.floor(strato), lato = 1 - y * y
    const passo = lato * (0.075 * (caso(Math.floor(strato) + seme * 3) - 0.5) * Math.min(1, Math.min(u, 1 - u) * 8) - 0.04 * Math.max(0, 1 - Math.min(u, 1 - u) * 11))
    const f = r * s * (1 + passo + 0.10 * (cresta(X * 2.6 + S, Y * 2.6, Z * 2.6) - 0.4) + 0.05 * (cresta(X * 6.5 + S, Y * 6.5, Z * 6.5) - 0.4)); p.setXYZ(i, x * f * 1.26, y * f * 0.92, z * f * 0.95)
  }
  g.computeVertexNormals(); return g
}
/** La neve posata su un masso: la sua stessa pelle, gonfiata dove guarda in su e nascosta dentro la pietra dove no. */
function manto(g, s, alto, seme) {
  const m = g.clone(), p = m.attributes.position, N = m.attributes.normal, n = p.count, w = new Float32Array(n), I = m.index.array, giu = []
  for (let i = 0; i < n; i++) { const t = Math.min(1, Math.max(0, (N.getY(i) + 0.3 * (rum(p.getX(i) * 2.2 / s + seme * 5, p.getY(i) * 2.2 / s, p.getZ(i) * 2.2 / s) - 0.5) - 0.42) / 0.34)); w[i] = p.getY(i) > 0 ? t : 0 }
  for (let k = 0; k < 3; k++) { const q = w.slice(), c = new Float32Array(n).fill(1); for (let i = 0; i < I.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const A = I[i + a], B = I[i + b]; q[A] += w[B]; q[B] += w[A]; c[A]++; c[B]++ } for (let i = 0; i < n; i++) w[i] = q[i] / c[i] } // l'orlo si distende
  for (let i = 0; i < n; i++) { const t = Math.max(0, w[i] - 0.12) / 0.88, q = Math.sqrt(t), d = t > 0 ? 0.02 * s * q : -0.05 * s; p.setXYZ(i, p.getX(i) + N.getX(i) * d, p.getY(i) + N.getY(i) * d + alto * s * q, p.getZ(i) + N.getZ(i) * d) }
  for (let i = 0; i < I.length; i += 3) if (w[I[i]] > 0.1 || w[I[i + 1]] > 0.1 || w[I[i + 2]] > 0.1) giu.push(I[i], I[i + 1], I[i + 2])
  m.setIndex(giu); m.computeVertexNormals(); return m
}
/** Il muro a secco di massi: file sfalsate, ogni sasso diverso, la neve sulle spalle di quelli in cima. */
function massi(C, M, x0, x1, z, h, seme) {
  const TINTE = [0x77777a, 0x606266, 0x85837f, 0x6c6a68]
  C.quad(M.buio, [x0 + 0.3, -0.6, z - 0.55], [x1, -0.6, z - 0.55], [x1, h * 0.86, z - 1.15], [x0 + 0.3, h * 0.86, z - 1.15]) // dietro ai sassi, nelle fessure, è buio
  for (let x = x0, k = 0; x < x1; k++) for (let y = -0.6, j = 0; y < h; j++) {
    const s = 0.66 + 0.5 * caso(k * 7 + j * 3 + seme), X = x + (j % 2) * 0.4, Z = z - y * 0.22; if (j === 0) x += s * 0.8
    const g = masso(s, k * 5 + j + seme), dove = [X, y + s * 0.6, Z, 0, caso(k + j) * 0.6, 0.16 * (caso(k * 3 + j) - 0.5)]; y += s * 1.12
    C.metti(manto(g, s, y >= h ? 0.3 : 0.12, k * 3 + j), M.neve, ...dove); C.metti(g, M.T('intonaco', TINTE[(k * 3 + j) % 4], { neve: 0.45, mosso: 0.06 }), ...dove)
  }
}
