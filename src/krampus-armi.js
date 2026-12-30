// Le cose che i Krampus si trovano in mano quando la lite va avanti: campanaccio su manico, verghe, forcone, catena, pala, slittino, fionda, vecchio fucile,
// corno e palla di ghiaccio. Roba di casa, usata e riparata; niente punte in vista (il forcone è tutto di legno coi denti tondi).
//   const o = oggetto('mazza', 0); mano.add(o)      → Group. o.livello(0 vicino | 1 lontano)
//   o.userData: { misura, peso, prese: { destra, sinistra? }, punti }     (gli stessi di CARTA[id], in metri)
// Sistema: l'origine è il centro del pugno destro. Armi col manico: +y verso il pollice e verso la testa dell'arma, +z la faccia che colpisce.
// Fucile: la canna va verso −z, y in su. Corno: la bocca di chi suona è in punti.bocca. Slittino: +z guarda chi attacca, il pugno sta sulla traversa di sotto.
// Presa: { dove: [x, y, z], asse: [x, y, z] verso il pollice, r: raggio di quello che si stringe }.
//   catena:  o.stendi(punti)   punti nel sistema dell'oggetto, dal pugno all'anello: gli anelli si mettono in fila lungo la curva
//   fionda:  o.tendi([x, y, z])   dove le dita tengono la toppa; o.tendi() la lascia andare
//   fucile:  o.apri(0…1)   la canna si spezza in avanti per ricaricare
import * as THREE from 'three'
import { caso, nuvole, velo, tornio, pallina, pezzo, filo, materia as materiaPiena, fondiMaterie, poni, ricco } from './scultura.js'

const PI = Math.PI, TAU = PI * 2, V = (a) => new THREE.Vector3(...a), UNO = new THREE.Vector3(1, 1, 1)
/** Sulle aste di legno la venatura gira attorno e si specchia dietro: nessuna cucitura. */
const materia = (g, c, o = {}) => { const q = g.userData.giro; g = materiaPiena(g, Array.isArray(c) ? () => c : c, o); if (q && o.tipo === 'legno') { const G = g.attributes.grana, [riga, largo, lungo] = q, s = caso((o.seme ?? 0) + largo * 900) * 5; for (let i = 0; i < G.count; i++) { const u = (i % riga) / (riga - 1), v = Math.floor(i / riga) / (G.count / riga - 1); G.setX(i, s + Math.abs(u - 0.5) * 2 * largo * 2.6); G.setY(i, s + v * lungo * 0.6) } } return g }
const lin = (c) => { const q = new THREE.Color(c); return [q.r, q.g, q.b] }, misto = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), sale = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const P = (dove, asse, r) => ({ dove, asse, r })

/** Misure in metri, peso in chili, prese e punti utili. Lo leggono i gesti e le prove: le forme qui sotto rispettano questi numeri. */
export const CARTA = {
  mazza: { nome: 'campanaccio su manico', varianti: 2, misura: [0.15, 0.78, 0.12], peso: 1.9, prese: { destra: P([0, 0, 0], [0, 1, 0], 0.0185), sinistra: P([0, 0.2, 0], [0, 1, 0], 0.017) }, punti: { colpo: [0, 0.6, 0.05], appeso: [0, 0.44, 0] } },
  verghe: { nome: 'fascio di verghe', varianti: 2, misura: [0.17, 0.97, 0.18], peso: 0.6, prese: { destra: P([0, 0, 0], [0, 1, 0], 0.021) }, punti: { colpo: [0, 0.62, 0], appeso: [0, 0.1, 0] } },
  forcone: { nome: 'forcone di legno', varianti: 1, misura: [0.28, 1.72, 0.17], peso: 1.6, prese: { destra: P([0, 0, 0], [0, 1, 0], 0.0175), sinistra: P([0, 0.52, 0], [0, 1, 0], 0.017) }, punti: { colpo: [0, 1.05, 0.03], piede: [0, -0.58, 0] } },
  catena: { nome: 'catena da traino', varianti: 2, misura: [0.13, 1.45, 0.03], peso: 2.4, prese: { destra: P([0, 0, 0], [1, 0, 0], 0.014) }, punti: { colpo: [0, -1.2, 0] } },
  pala: { nome: 'pala da pane, pala da neve', varianti: 2, misure: [[0.32, 1.42, 0.034], [0.34, 1.43, 0.07]], peso: 1.7, prese: { destra: P([0, 0, 0], [0, 1, 0], 0.0175), sinistra: P([0, 0.42, 0], [0, 1, 0], 0.017) }, punti: { colpo: [0, 0.78, 0.02], piede: [0, -0.42, 0] } },
  slittino: { nome: 'slittino', varianti: 2, misura: [0.36, 0.86, 0.24], peso: 3.2, prese: { destra: P([0, 0, 0], [1, 0, 0], 0.0145), sinistra: P([0, -0.36, 0], [1, 0, 0], 0.0145) }, punti: { colpo: [0, 0.1, 0.09], scudo: [0, -0.12, 0.09], appeso: [0, 0.2, 0] } },
  fionda: { nome: 'fionda', varianti: 3, misura: [0.12, 0.25, 0.05], peso: 0.12, prese: { sinistra: P([0, 0, 0], [0, 1, 0], 0.0155) }, punti: { forca: [[-0.047, 0.126, 0.0095], [0.047, 0.126, 0.0095]], toppa: [0, 0.03, 0.03], mira: [0, 0.13, -0.3] } },
  fucile: { nome: 'vecchio fucile da caccia', varianti: 2, misura: [0.065, 0.2, 1.14], peso: 2.8, prese: { destra: P([0, 0, 0], [0, 0.35, -0.94], 0.0185), sinistra: P([0, -0.005, -0.3], [0, 0, -1], 0.022) }, punti: { bocca: [0, 0.032, -0.8], calcio: [0, -0.055, 0.34], perno: [0, -0.004, -0.17], colpo: [0, 0.032, -0.1], occhio: [0, 0.075, 0.1] } },
  corno: { nome: 'corno', varianti: 1, misura: [0.1, 0.37, 0.43], peso: 0.5, prese: { destra: P([0, 0, 0], [0, 0.3, -0.95], 0.0182) }, punti: { bocca: [0, -0.008, 0.172], campana: [0, 0.165, -0.215] } },
  palla: { nome: 'palla di ghiaccio', varianti: 3, misura: [0.066, 0.064, 0.066], peso: 0.13, prese: { destra: P([0, 0, 0], [0, 1, 0], 0.032) }, punti: {} },
}
export const QUANTI = { mazza: 2, verghe: 2, forcone: 1, catena: 2, pala: 2, slittino: 2, fionda: 3, fucile: 2, corno: 1, palla: 6 }

// ───────── Attrezzi. `k` è la finezza: 1 in mano, 0,4 da lontano
let k = 1
const n = (x, min) => Math.max(min, Math.round(x * k))
/** Un'asta piena lungo dei punti, coi capi chiusi e smussati. r(t, a) raggio o [largo, alto]; `su`: da che parte guarda il primo dei due. */
function asta(punti, r, { lati = 16, giri = 20, su = [1, 0, 0] } = {}) {
  lati = n(lati, 6); giri = n(giri, Math.min(giri, 5)); const c = new THREE.CatmullRomCurve3(punti.map(V)), A = [], N = V(su)
  for (let j = 0; j <= giri; j++) { const t = j / giri, d = c.getTangentAt(t); N.addScaledVector(d, -N.dot(d)).normalize(); A.push([c.getPointAt(t), N.clone(), d.clone().cross(N)]) }
  const nv = giri + 4, g = velo((u, v) => { const j = Math.round(v * nv), i = Math.min(giri, Math.max(0, j - 2)), f = j === 0 || j === nv ? 0 : j === 1 || j === nv - 1 ? 0.86 : 1, a = -u * TAU, q = r(i / giri, a), [x, y] = Array.isArray(q) ? q : [q, q], [o, e, b] = A[i]; return [0, 1, 2].map((m) => o.getComponent(m) + (Math.cos(a) * x * e.getComponent(m) + Math.sin(a) * y * b.getComponent(m)) * f) }, lati, nv); const m = r(0.5, 0.8); g.userData.giro = [lati + 1, PI * (Array.isArray(m) ? m[0] + m[1] : m * 2), c.getLength()]; return g
}
const UNTO = lin('#3a2a1e')
/** Spago girato attorno a un manico, da y0 a y1. */
const spago = (y0, y1, r, passo = 0.0036, colore = '#a08558', dove = [0, 0]) => { const g = Math.round((y1 - y0) / passo), c = lin(colore); return materia(velo((u, v) => { const a = -u * TAU, q = v * g + u, b = v <= 0 || v >= 1 ? r * 0.97 : r + passo * (0.46 + 0.18 * caso(Math.floor(q) + 7)) * Math.abs(Math.sin(PI * q)) ** 0.6; return [dove[0] + Math.cos(a) * b, y0 + (y1 - y0) * v, dove[1] + Math.sin(a) * b] }, n(18, 7), Math.max(4, Math.round(g * (k > 0.7 ? 6 : 1)))), (x, y, z) => { const s = Math.abs(Math.sin(PI * ((y - y0) / passo - Math.atan2(z - dove[1], x - dove[0]) / TAU))), w = 0.35 + 0.65 * s + 0.45 * (nuvole(x * 400, y * 400, z * 400, 2) - 0.5); return misto(c, UNTO, 0.15 + 0.6 * sale(0.35, 0.75, nuvole(x * 55 + 3, y * 70, z * 55, 3))).map((q) => q * w) }, { ruvido: 0.95 }) }
/** Legno usato: più scuro e lucido dove si tiene, sporco nei bassi, graffi chiari. mani: [[y, quanto è lunga], …] sull'asse dato. */
const usato = (colore, mani = [], asse = 1, s = 1) => { const c = lin(colore), sc = lin('#33241a'); return (x, y, z) => { const q = [x, y, z][asse], m = nuvole(x * 16 + s, y * 16, z * 16, 3); let w = 0.35 * sale(0.55, 0.8, m); for (const [d, l] of mani) w = Math.max(w, 0.5 * (1 - sale(l * 0.35, l * 0.75, Math.abs(q - d)))); const g = nuvole(x * 140, y * 9 + s, z * 140, 2) > 0.72 ? 1.25 : 1; return misto(c, sc, w).map((v) => v * (0.8 + 0.4 * m) * g) } }
/** Ferro vecchio: scuro, ruggine nelle macchie, spigoli e colpi lucidi. */
const ferro = (s = 1, base = '#77736e', ruggine = 0.5) => { const b = lin(base), r = lin('#6b3a1e'); return (x, y, z) => { const a = nuvole(x * 38 + s, y * 38, z * 38, 4), f = nuvole(x * 170, y * 170 + s, z * 170, 2); return misto(b.map((v) => v * (0.65 + 0.8 * f)), r.map((v) => v * (0.6 + 0.7 * f)), ruggine * sale(0.5, 0.68, a)) } }
const FE = { metallo: 1, ruvido: 0.56 }, LEGNO = { tipo: 'legno', ruvido: 0.62 }, CUOIO = { ruvido: 0.66 }
const cuoio = (c = '#4e2d18', s = 1) => { const b = lin(c); return (x, y, z) => { const a = nuvole(x * 60 + s, y * 60, z * 60, 3), f = nuvole(x * 300, y * 300, z * 300, 2); return b.map((v) => v * (0.55 + 0.6 * a + 0.3 * f)) } }
/** Una striscia piatta di cuoio o tela lungo dei punti; `largo` è la direzione della larghezza. */
const striscia = (punti, l, spesso, largo, colore, passi = 24) => { const c = new THREE.CatmullRomCurve3(punti.map(V)), w = V(largo); return materia(velo((u, v) => { const p = c.getPoint(v), d = c.getTangent(v), e = w.clone().addScaledVector(d, -w.dot(d)).normalize(), b = d.cross(e), a = -u * TAU, C = Math.cos(a), S = Math.sin(a), m = Math.max(Math.abs(C), Math.abs(S)) ** 0.8; return p.addScaledVector(e, C / m * l / 2).addScaledVector(b, S / m * spesso / 2).toArray() }, 12, n(passi, 6)), colore, CUOIO) }
const borchia = (p, r, gira = [0, 0, 0], c = '#8d8272') => poni(materia(tornio([[r, 0], [r * 0.92, r * 0.3], [r * 0.55, r * 0.6], [0.0002, r * 0.7]], { lati: n(12, 6), giri: n(6, 3) }), c, { metallo: 1, ruvido: 0.35 }), p, gira)

// ───────── I pezzi. Tornano una lista di geometrie, oppure { nome: lista } se qualcosa si muove
const FAI = {
  mazza(q) {
    const c = lin(q ? '#7d6248' : '#8a6544'), v = lin('#4a5148'), h = q ? 0.17 : 0.185, y0 = 0.475, L = []
    // il frassino, storto quanto basta, con il pomo in fondo perché non scappi
    L.push(materia(asta([[0, -0.115, 0], [0.002, 0.1, 0], [-0.002, 0.3, 0.002], [0, 0.5, 0], [0, 0.676, 0]], (t) => 0.0158 + 0.007 * Math.exp(-(((t - 0.02) / 0.03) ** 2)) + 0.0025 * sale(0.6, 1, t) + 0.0008 * Math.sin(t * 40), { lati: 18, giri: 54 }), usato('#a58a63', [[0, 0.2]], 1, 3 + q), LEGNO))
    L.push(materia(asta([[0, -0.058, 0], [0, 0.058, 0]], (t, a) => 0.0186 + 0.0009 * Math.abs(Math.sin(t * 24 + a / 2)), { lati: 18, giri: 48 }), cuoio('#43271a', q), CUOIO))
    L.push(materia(filo([[0.012, -0.1, 0], [0.03, -0.14, 0.012], [0.022, -0.2, 0.02], [-0.006, -0.215, 0.014], [-0.026, -0.17, 0.004], [-0.012, -0.1, 0]], 0.0028, n(8, 5), n(40, 10)), cuoio('#5a3620', 2), CUOIO))
    // la campana: lamiera piegata a sezione quasi quadra, bocca svasata, ammaccature, orlo ribattuto
    const D = [], VOLTA = [[0, 2 * y0 + h, 0], [0, 0, PI]]
    const lam = (dentro) => velo((u, w) => { const a = -u * TAU, sp = Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, w / 0.16)) ** 2)), R = (0.043 + 0.024 * w ** 1.4) * (0.1 + 0.9 * sp) - (dentro ? 0.0032 : 0) + (w > 0.93 && !dentro ? 0.0028 * Math.sin((w - 0.93) / 0.07 * PI) : 0), C = Math.cos(a), S = Math.sin(a), m = (Math.abs(C) ** 3.4 + Math.abs(S) ** 3.4) ** (-1 / 3.4), am = 1 - 0.1 * Math.exp(-(((a + 1.2 + q) / 0.5) ** 2) - (((w - 0.72) / 0.16) ** 2)) - 0.05 * Math.exp(-(((a + 4.3) / 0.35) ** 2) - (((w - 0.45) / 0.12) ** 2)); return [C * m * R * am * 1.12, y0 + h * w, S * m * R * am * 0.86] }, n(56, 16), n(34, 8))
    const tinta = (x, y, z) => { const a = nuvole(x * 34 + q * 7, y * 34, z * 34, 4), f = nuvole(x * 190, y * 190, z * 190, 2), w = (y - y0) / h; return misto(misto(c.map((e) => e * (0.55 + 0.75 * f)), v.map((e) => e * (0.6 + 0.5 * f)), 0.55 * sale(0.55, 0.72, a)), lin('#c8a466'), 0.6 * sale(0.94, 0.99, w) * f) }
    D.push(materia(lam(false), tinta, { metallo: 1, ruvido: 0.44 })); { const g = lam(true), I = g.index.array; for (let i = 0; i < I.length; i += 3) { const s = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = s } const N = g.attributes.normal; for (let i = 0; i < N.array.length; i++) N.array[i] *= -1; D.push(materia(g, (x, y) => { const w = (y - y0) / h; return c.map((e) => e * (0.08 + 0.4 * w * w)) }, { metallo: 1, ruvido: 0.7 })) }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) D.push(borchia([s * (0.0475 + 0.0245 * ((i + 1) / 5) ** 1.4), y0 + h * (0.22 + 0.2 * i), 0], 0.0042, [0, 0, -s * PI / 2]))
    // il collare che la tiene al manico, e il batacchio
    D.push(materia(tornio([[0.0185, y0 - 0.022], [0.0262, y0 - 0.02], [0.0262, y0 - 0.006], [0.034, y0 + 0.002], [0.034, y0 + 0.007], [0.014, y0 + 0.01]], { lati: n(26, 8), duro: true }), ferro(4), FE), borchia([0, y0 - 0.013, 0.0258], 0.0045, [PI / 2, 0, 0]), borchia([0, y0 - 0.013, -0.0258], 0.0045, [-PI / 2, 0, 0]))
    D.push(materia(asta([[0.03, y0 + 0.03, 0.004], [0.034, y0 + 0.1, 0.006], [0.036, y0 + h * 0.93, 0.008]], (t) => 0.0035 + 0.0085 * sale(0.72, 0.9, t), { lati: 14, giri: 20 }), ferro(9), FE)); L.push(...D.map((g) => poni(g, ...VOLTA)))
    for (const s of [-1, 1]) L.push(poni(materia(pezzo(0.0035, 0.09, 0.02, 0.0015), ferro(12 + s), FE), [s * 0.0185, y0 - 0.02, 0])) // due piastre che la tengono al legno
    return L
  },
  verghe(q) {
    const L = [], N = Math.max(12, Math.round((q ? 26 : 32) * (0.35 + 0.65 * k)))
    for (let i = 0; i < N; i++) {
      const s = i + q * 50, a = i * 2.39996, r0 = 0.0175 * Math.sqrt((i + 0.4) / N), ap = (0.35 + 0.65 * caso(s)) * 0.09 * (r0 / 0.0175), l = 0.62 + 0.2 * caso(s + 9), r = 0.0026 + 0.0012 * caso(s + 4), g = 0.03 * (caso(s + 2) - 0.5), b = [Math.cos(a), Math.sin(a)], at = (t) => { const e = Math.max(0, t) ** 1.7; return [b[0] * (r0 + ap * e) + g * e, t * l, b[1] * (r0 + ap * e) + 0.035 * e] }
      const col = lin(['#6d4630', '#83563a', '#5a3a2a', '#8d6a4c'][Math.floor(caso(s + 6) * 4)]), pelle = (x, y, z) => { const f = nuvole(x * 90, y * 130 + s, z * 90, 2); return f > 0.7 ? [0.42, 0.37, 0.31] : col.map((c) => c * (0.6 + 0.7 * f)) }
      L.push(materia(asta([[b[0] * r0 * 1.15, -0.13 - 0.02 * caso(s + 1), b[1] * r0 * 1.15], [b[0] * r0, 0, b[1] * r0], at(0.3), at(0.6), at(1)], (t) => r * (1.15 - 0.72 * t) + (Math.sin(t * 47 + s) > 0.93 ? 0.0006 : 0), { lati: 7, giri: 16 }), pelle, { ruvido: 0.7 }))
      if (k > 0.7) for (let j = 0; j < 3; j++) { const t = 0.42 + 0.17 * j + 0.08 * caso(s * 3 + j), p = at(t), w = caso(s * 5 + j) * TAU, m = 0.05 + 0.06 * caso(s + j * 7); L.push(materia(asta([p, [p[0] + Math.cos(w) * m * 0.3, p[1] + m * 0.55, p[2] + Math.sin(w) * m * 0.3], [p[0] + Math.cos(w) * m * 0.42, p[1] + m * 1.15, p[2] + Math.sin(w) * m * 0.42]], (z) => 0.0015 - 0.0007 * z, { lati: 5, giri: 6 }), pelle, { ruvido: 0.7 })) }
    }
    L.push(spago(-0.05, 0.05, 0.0195, 0.0038, '#7a3a30'), spago(-0.102, -0.088, 0.0205, 0.0036), spago(0.088, 0.104, 0.0215, 0.0036))
    L.push(materia(filo([[0.018, 0.096, 0.012], [0.032, 0.1, 0.02], [0.034, 0.074, 0.024], [0.029, 0.05, 0.022]], 0.0017, n(7, 4), n(20, 6)), '#a08558', { ruvido: 0.95 })); return L
  },
  forcone() {
    const L = [], c = usato('#a98a5e', [[0, 0.22], [0.52, 0.24]], 1, 5)
    L.push(materia(asta([[0.004, -0.58, 0], [-0.005, -0.2, 0], [0.004, 0.25, 0.002], [0, 0.6, 0], [0, 0.8, 0]], (t) => 0.0175 + 0.0012 * Math.sin(t * 23) - 0.001 * t, { lati: 18, giri: 50 }), c, LEGNO))
    // i tre denti di legno, aperti a vapore, col capo tondo
    for (const s of [-1, 0, 1]) L.push(materia(asta([[s * 0.008, 0.7, s ? 0 : 0.012], [s * 0.028, 0.8, 0.004], [s * 0.1, 0.92, 0.004], [s * 0.122, 1.03, 0.04], [s * 0.118, 1.13, 0.115]], (t) => [0.0135 - 0.004 * t, (0.0115 - 0.0025 * t) * (t > 0.96 ? 0.85 : 1)], { lati: 14, giri: 34 }), usato('#b39565', [[1.13, 0.1]], 1, 7 + s), LEGNO), materia(pallina(0.0096, n(14, 6), n(8, 4)).translate(s * 0.118, 1.131, 0.116), '#8b6e46', { ruvido: 0.5 }))
    L.push(materia(asta([[-0.112, 0.925, 0.003], [0, 0.93, 0.006], [0.112, 0.925, 0.003]], () => 0.0088, { lati: 12, giri: 12 }), usato('#93734a', [], 0, 9), LEGNO))
    L.push(spago(0.7, 0.765, 0.0225, 0.0046, '#b7a27a')); for (const s of [-1, 0, 1]) L.push(poni(spago(-0.011, 0.011, 0.0145, 0.0037, '#b7a27a'), [s * 0.1, 0.922, 0.004], [0, 0, s * -0.55]))
    L.push(materia(tornio([[0.0165, -0.592], [0.0205, -0.59], [0.0205, -0.555], [0.0185, -0.553]], { lati: n(22, 8), duro: true }), ferro(2, '#6a655f'), FE)); L.push(poni(spago(-0.03, 0.03, 0.0185, 0.004, '#6f5c40'), [0.003, 0.24, 0.002])); return L // dove si era crepato
  },
  /** Un solo anello: gli altri sono copie (o.stendi). Più la maniglia di legno e l'anello grosso in fondo. */
  catena(q) {
    const a = 0.0118, b = 0.0115, giro = Array.from({ length: 20 }, (_, i) => { const t = (i + 0.5) / 20 * TAU, s = Math.sin(t); return [Math.cos(t) * a, Math.sign(s) * b * Math.min(1, Math.abs(s) * 3) + s * a, 0] })
    const tondo = (P, r, l, g, m) => materia(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(V), true), n(g, 12), r, n(l, 5), true), m, FE)
    return { anello: [tondo(giro, 0.0038, 9, 40, ferro(q * 5 + 1, q ? '#625c55' : '#6d6a67', 0.7))], corpo: [materia(asta([[-0.055, 0, 0], [0, 0.002, 0], [0.055, 0, 0]], (t) => 0.0128 + 0.0022 * Math.sin(t * PI) + 0.002 * (sale(0.9, 1, t) + sale(0.1, 0, t)), { lati: 18, giri: 26, su: [0, 1, 0] }), usato(q ? '#8f5f38' : '#a77c4a', [[0, 0.1]], 0, 3), LEGNO), materia(filo([[-0.061, 0.004, 0], [-0.061, -0.024, 0], [-0.02, -0.05, 0], [0, -0.056, 0], [0.02, -0.05, 0], [0.061, -0.024, 0], [0.061, 0.004, 0]], 0.0038, n(9, 5), n(36, 12)), ferro(7), FE), borchia([-0.0545, 0, 0], 0.0128, [0, 0, PI / 2], '#5d5852'), borchia([0.0545, 0, 0], 0.0128, [0, 0, -PI / 2], '#5d5852')], fondo: [tondo(Array.from({ length: 16 }, (_, i) => [Math.cos(i / 16 * TAU) * 0.031, Math.sin(i / 16 * TAU) * 0.031 - 0.031, 0]), 0.0056, 12, 40, ferro(11, '#5a5652', 0.6))] }
  },
  pala(q) {
    const L = [], c = usato(q ? '#9a7a50' : '#b08a58', [[0, 0.22], [0.42, 0.24]], 1, 12 + q), y1 = q ? 0.66 : 0.6
    L.push(materia(asta([[0, -0.42, 0], [0.003, 0, 0], [-0.003, 0.35, 0], [0, y1, 0], [0, y1 + 0.06, 0]], (t) => [0.0172, 0.0172 - 0.007 * sale(0.93, 1, t)], { lati: 18, giri: 40 }), c, LEGNO))
    if (!q) { // da pane: una tavola sola che si assottiglia, bruciata in punta, farina nelle venature
      const mezza = (t) => 0.018 + 0.142 * sale(0, 0.3, t) * Math.sqrt(Math.max(0, 1 - (Math.max(0, t - 0.72) / 0.28) ** 2 * 0.72)), sp = (t) => 0.0105 - 0.0055 * t
      L.push(materia(velo((u, v) => { const a = -u * TAU, t = Math.min(1, Math.max(0, (v - 0.03) / 0.94)), f = v <= 0 || v >= 1 ? 0 : 1, C = Math.cos(a), S = Math.sin(a), m = (Math.abs(C) ** 8 + Math.abs(S) ** 8) ** (-1 / 8); return [C * m * mezza(t) * f, 0.57 + 0.43 * t, S * m * sp(t) * f - 0.004 * Math.sin(t * PI)] }, n(72, 24), n(60, 14)), (x, y, z) => { const t = (y - 0.57) / 0.43, w = nuvole(x * 24, y * 24, 3, 4), b = lin('#a88d66').map((e) => e * (0.75 + 0.4 * w)), o = Math.max(sale(0.74, 1, t + 0.25 * (w - 0.5)), 0.8 * sale(0.88, 1, Math.abs(x) / mezza(Math.max(0, t)) + 0.2 * (w - 0.5)) * sale(0.4, 0.7, t)), fa = 0.3 * sale(0.45, 0.85, nuvole(x * 34 + 5, y * 12, 1, 2)) * (1 - o); return misto(misto(b, lin('#1c110a'), 0.88 * o), [0.78, 0.74, 0.66], fa) }, LEGNO))
      for (const [x, y] of [[-0.075, 0.71], [0.075, 0.71]]) L.push(borchia([x, y, 0.0075], 0.0035, [PI / 2, 0, 0]))
    } else { // da neve: tre assi incurvate, orlo di lamiera, squadrette
      const cur = (x) => 0.055 * (x / 0.165) ** 2
      for (const s of [-1, 0, 1]) L.push(materia(velo((u, v) => { const a = -u * TAU, C = Math.cos(a), S = Math.sin(a), m = (Math.abs(C) ** 8 + Math.abs(S) ** 8) ** (-1 / 8), f = v <= 0 || v >= 1 ? 0 : 1, nr = n(26, 6), X = s * 0.109 + C * m * 0.0535 * f; return [X, 0.62 + 0.36 * Math.min(1, Math.max(0, (v * nr - 1) / (nr - 2))), cur(X) + S * m * 0.0055 * f - 0.008] }, n(40, 16), n(26, 6)), usato(['#7a3d34', '#814437', '#713931'][s + 1], [[0.98, 0.25]], 1, 20 + s), { ...LEGNO, seme: s + 3, lungo: 1 }))
      L.push(materia(velo((u, v) => { const x = (u - 0.5) * 0.335, y = 0.945 + 0.055 * v; return [x, y + 0.003 * nuvole(x * 40, 2, 1, 2), cur(x) - 0.0015 + 0.004 * (v > 0.9 ? -1 : 0)] }, n(40, 10), 10, false), ferro(14, '#8b8d8e', 0.45), { ...FE, ruvido: 0.42, doppio: true }), materia(velo((u, v) => { const x = (u - 0.5) * 0.335, y = 0.945 + 0.055 * v; return [x, y, cur(x) - 0.0148] }, n(40, 10), 6, false), ferro(15, '#8b8d8e', 0.5), { ...FE, doppio: true }))
      for (const y of [0.68, 0.86]) L.push(materia(velo((u, v) => { const x = (u - 0.5) * 0.3; return [x, y + (v - 0.5) * 0.026, cur(x) - 0.0155] }, n(30, 10), 2, false), ferro(17 + y, '#4f4b47', 0.7), { ...FE, doppio: true }), ...[-0.12, -0.06, 0.06, 0.12].map((x) => borchia([x, y, cur(x) - 0.0012], 0.0042, [PI / 2, 0, 0])))
      L.push(materia(asta([[-0.06, -0.42, 0], [0, -0.418, 0], [0.06, -0.42, 0]], () => 0.0155, { lati: 16, giri: 14, su: [0, 1, 0] }), usato('#8a693f', [[0, 0.1]], 0, 8), LEGNO))
    } return L
  },
  slittino(q) {
    const L = [], T = q ? ['#8a3f35', '#a08a67'] : ['#a08a67', '#8f7857'], zs = 0.085, zp = -0.125
    for (const s of [-1, 1]) {
      const X = s * 0.15, via = [[X * 1.1, -0.42, zp + 0.004], [X * 1.1, -0.1, zp], [X * 1.1, 0.2, zp], [X * 1.08, 0.34, zp + 0.03], [X * 1.04, 0.42, zp + 0.105], [X, 0.4, zp + 0.19], [X, 0.33, zs - 0.02]]
      L.push(materia(asta(via, () => [0.0115, 0.0135], { lati: 14, giri: 60 }), usato(T[1], [], 1, 30 + s), LEGNO)) // il pattino piegato a vapore
      L.push(materia(asta(via.slice(0, 5).map(([x, y, z], i) => [x, y + (i === 4 ? 0.012 : 0), z - (i < 3 ? 0.0145 : 0.012)]), () => [0.0095, 0.0022], { lati: 10, giri: 44 }), ferro(33 + s, '#9a9c9e', 0.5), { ...FE, ruvido: 0.3 }))
      for (const y of [-0.36, 0]) L.push(materia(asta([[X * 1.1, y, zp], [X * 1.02, y, -0.02], [X * 0.96, y, zs - 0.012]], () => [0.012, 0.0105], { lati: 12, giri: 8 }), usato(T[1], [], 2, 36 + y * 10), LEGNO), materia(filo([[X * 1.08, y + 0.02, zp + 0.012], [X * 1.02, y + 0.05, -0.03], [X * 0.97, y + 0.1, zs - 0.016]], 0.0032, n(8, 5), n(18, 6)), ferro(39), FE), borchia([X * 1.1 + s * 0.012, y, zp], 0.0055, [0, 0, -s * PI / 2]))
    }
    for (const y of [-0.36, 0]) L.push(materia(asta([[-0.158, y, 0], [0, y, 0.001], [0.158, y, 0]], () => 0.0145, { lati: 16, giri: 16, su: [0, 1, 0] }), usato(T[1], [[0, 0.13]], 0, 41 + y), LEGNO)) // le due traverse: qui si stringe
    L.push(spago(-0.034, 0.034, 0.0152, 0.0044, '#6f5c40').rotateZ(-PI / 2))
    for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.062, rotta = i === 3 && !q; L.push(poni(materia(pezzo(0.05, rotta ? 0.5 : 0.72, 0.014, 0.005), usato(i % 2 ? T[1] : T[0], [], 1, 50 + i), { ...LEGNO, seme: i + 9 * q, lungo: 1 }), [x, (rotta ? -0.14 : -0.03) + 0.006 * (caso(i) - 0.5), zs])); for (const y of rotta ? [-0.36, 0] : [-0.36, 0, 0.3]) L.push(borchia([x, y, zs + 0.0065], 0.0042, [PI / 2, 0, 0])) }
    if (!q) L.push(poni(materia(pezzo(0.052, 0.25, 0.015, 0.004), usato('#bda682', [], 1, 61), { ...LEGNO, seme: 23, lungo: 1 }), [0.062, 0.212, zs + 0.001], [0, 0, 0.02]), poni(materia(pezzo(0.07, 0.05, 0.0025, 0.001), ferro(62, '#7d7f80', 0.4), FE), [0.062, 0.1, zs + 0.0095]), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => borchia([0.062 + a * 0.026, 0.1 + b * 0.017, zs + 0.0105], 0.0032, [PI / 2, 0, 0]))) // l'asse rotta e aggiuntata di Gidi
    for (const y of [-0.33, 0.27]) L.push(materia(asta([[-0.15, y, zs - 0.015], [0.15, y, zs - 0.015]], () => [0.009, 0.014], { lati: 12, giri: 4, su: [0, 0, 1] }), usato(T[1], [], 0, 70 + y), LEGNO))
    L.push(materia(asta([[-0.15, 0.37, zs - 0.012], [0, 0.375, zs - 0.01], [0.15, 0.37, zs - 0.012]], () => 0.0115, { lati: 14, giri: 12, su: [0, 1, 0] }), usato(T[1], [[0, 0.1]], 0, 73), LEGNO), materia(filo([[-0.11, 0.37, zs - 0.01], [-0.1, 0.27, zs - 0.09], [0, 0.17, zs - 0.125], [0.1, 0.27, zs - 0.09], [0.11, 0.37, zs - 0.01]], 0.0042, n(8, 5), n(44, 12)), (x, y, z) => lin('#9c8256').map((c) => c * (0.6 + 0.6 * nuvole(x * 260, y * 260, z * 260, 2))), { ruvido: 0.95 })); return L
  },
  fionda(q) {
    const L = [], c = ['#8a5f3a', '#74553c', '#9a7448'][q], pelle = usato(c, [[0, 0.1]], 1, 80 + q), sb = [0.004, -0.005, 0][q]
    L.push(materia(asta([[sb, -0.105, 0], [0, -0.04, 0], [0, 0.03, 0], [0, 0.046, 0]], (t) => 0.0135 + 0.002 * t + 0.0025 * Math.exp(-(((t - 0.03) / 0.05) ** 2)) + 0.0007 * Math.sin(t * 30 + q), { lati: 16, giri: 28 }), pelle, LEGNO))
    for (const s of [-1, 1]) { L.push(materia(asta([[0, 0.02, 0], [s * 0.006, 0.052, 0], [s * 0.023, 0.078, 0], [s * 0.043, 0.1, 0], [s * 0.047, 0.14, 0]], (t) => 0.0142 - 0.0052 * t - (Math.abs(t - 0.895) < 0.035 ? 0.0012 : 0), { lati: 18, giri: 36 }), pelle, LEGNO), poni(spago(-0.006, 0.006, 0.0092, 0.0024, '#d8d0be'), [s * 0.047, 0.126, 0])) }
    if (q !== 1) L.push(spago(-0.042, 0.03, 0.0152, 0.0042, q ? '#3f5a78' : '#5b4630')); else for (let i = 0; i < 3; i++) L.push(materia(new THREE.TorusGeometry(0.0152, 0.0012, 6, n(24, 8)).rotateX(PI / 2).translate(0, -0.05 + i * 0.012, 0), '#1f140c', { ruvido: 0.9 }))
    const el = materia(new THREE.CylinderGeometry(1, 1, 1, n(8, 5), 1, true).translate(0, 0.5, 0), ['#2a2624', '#7c2f28', '#2a2624'][q], { ruvido: 0.7 })
    return { corpo: L, elastico: [el], toppa: [materia(velo((u, v) => { const a = -u * TAU, C = Math.cos(a), S = Math.sin(a), w = 1 - Math.abs(2 * v - 1), x = Math.sign(C) * Math.abs(C) ** 0.55 * w * 0.028, y = Math.sign(S) * Math.abs(S) ** 0.6 * w * (0.0135 - 0.003 * (x / 0.028) ** 2); return [x, y, 0.006 - 9 * x * x - 22 * y * y + (v < 0.5 ? -1 : 1) * 0.0011 * Math.min(1, (1 - w) * 5)] }, n(48, 12), n(16, 6)), cuoio('#5e3a22', q), { ...CUOIO, doppio: true }), ...[-1, 1].map((s) => materia(pallina(0.0038, n(12, 6), n(8, 4)).scale(1, 1.15, 0.9).translate(s * 0.0245, 0, 0.0012), ['#2a2624', '#7c2f28', '#2a2624'][q], { ruvido: 0.8 }))] }
  },
  fucile(q) {
    const nx = usato(q ? '#5f4430' : '#6f4e36', [[0.02, 0.16]], 2, 90 + q), fe = ferro(91 + q, '#66625f', 0.5), L = [], C = []
    // il calcio: dal pugno alla guancia, sezione a uovo; riparato col filo dove si era spaccato
    L.push(materia(asta([[0, 0.01, -0.09], [0, 0.006, -0.05], [0, -0.004, 0.02], [0, -0.022, 0.1], [0, -0.043, 0.21], [0, -0.055, 0.335]], (t) => [0.0195 - 0.004 * Math.exp(-(((t - 0.28) / 0.12) ** 2)) + 0.002 * sale(0.6, 1, t), 0.024 - 0.0045 * Math.exp(-(((t - 0.24) / 0.12) ** 2)) + 0.037 * sale(0.36, 1, t)], { lati: 26, giri: 52 }), nx, { ...LEGNO, lungo: 2, ruvido: 0.5 }))
    L.push(materia(asta([[0, -0.0548, 0.333], [0, -0.0555, 0.342]], () => [0.0212, 0.0605], { lati: 24, giri: 2 }), fe, FE)); if (!q) L.push(poni(spago(-0.018, 0.018, 0.0187, 0.0024, '#8a7a56'), [0, -0.011, 0.055], [PI / 2 + 0.2, 0, 0], [1, 1, 1.06]))
    // la bascula coi fianchi incisi, il cane, la chiave, il grilletto col suo ponticello
    L.push(materia(velo((u, v) => { const nr = n(44, 8), t = Math.min(1, Math.max(0, (v * nr - 2) / (nr - 4))), j = Math.round(v * nr), f = j === 0 || j === nr ? 0 : j === 1 || j === nr - 1 ? 0.93 : 1, a = -u * TAU, C = Math.cos(a), S = Math.sin(a), m = (Math.abs(C) ** 7 + Math.abs(S) ** 7) ** (-1 / 7); return [C * m * 0.0215 * f, 0.012 + S * m * 0.0268 * f, -0.17 + 0.09 * t] }, n(96, 16), n(44, 8)), (x, y, z) => { const w = nuvole(x * 60, y * 60, z * 60, 3); return misto(lin('#7f7a74'), lin('#5d4433'), 0.6 * sale(0.55, 0.75, w)).map((c) => c * (0.65 + 0.5 * w)) }, { metallo: 1, ruvido: 0.46 }))
    if (k > 0.7) for (const s of [-1, 1]) { // stella alpina fra due riccioli, col filetto attorno: bulino vero, non colore
      const segno = (P, g = 0.00042, m = 28) => L.push(materia(filo(P.map(([a, b]) => [s * (0.0215 * (1 - Math.min(0.9, Math.abs(b) / 0.0268) ** 7) ** (1 / 7) + 0.00005), 0.012 + b, -0.137 + a]), g, 4, m), '#1d1815', { metallo: 1, ruvido: 0.7 }))
      segno(Array.from({ length: 25 }, (_, i) => { const a = i / 24 * TAU, f = (x) => Math.sign(x) * Math.abs(x) ** 0.45; return [f(Math.cos(a)) * 0.0275, f(Math.sin(a)) * 0.0172] }), 0.00045, 70)
      for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.2, l = i & 1 ? 0.0078 : 0.0092, c = (d, r2) => [Math.cos(a + d) * r2, Math.sin(a + d) * r2]; segno([c(0, 0.002), c(0.34, l * 0.55), c(0, l), c(-0.34, l * 0.55), c(0, 0.002)], 0.00036, 18) }
      for (const d of [-1, 1]) for (const e of [-1, 1]) segno(Array.from({ length: 13 }, (_, i) => { const u = i / 12, a = 2.6 - u * 7.4, r2 = 0.0062 * (1 - 0.82 * u); return [d * (0.0188 - Math.cos(a) * r2), e * (0.0072 + Math.sin(a) * r2)] }), 0.00042, 34)
    }
    L.push(materia(asta([[0.0235, 0.012, -0.095], [0.0235, 0.036, -0.082], [0.02, 0.055, -0.078], [0.014, 0.06, -0.086], [0.008, 0.053, -0.092]], (t) => [0.0045, 0.0105 - 0.004 * t], { lati: 12, giri: 20 }), fe, FE), materia(asta([[0.018, 0.056, -0.077], [0.019, 0.068, -0.064], [0.019, 0.07, -0.054]], (t) => 0.0046 - 0.001 * t, { lati: 10, giri: 8 }), fe, FE), materia(pallina(0.0042, n(12, 6), n(8, 4)).translate(0.019, 0.07, -0.0535), fe, FE), borchia([0.0262, 0.012, -0.096], 0.0085, [0, 0, -PI / 2], '#5b5854'))
    L.push(materia(asta([[0, 0.034, -0.1], [0, 0.0385, -0.08], [0.004, 0.036, -0.055]], (t) => [0.0058 - 0.001 * t, 0.0028], { lati: 12, giri: 10 }), fe, FE))
    L.push(materia(filo([[0, -0.016, -0.108], [0, -0.041, -0.1], [0, -0.05, -0.076], [0, -0.045, -0.052], [0, -0.024, -0.036], [0, -0.0175, -0.02], [0, -0.0185, 0.01]], 0.0032, n(8, 5), n(34, 12)), fe, FE), materia(filo([[0, -0.012, -0.076], [0, -0.026, -0.079], [0, -0.038, -0.071]], 0.0025, n(8, 5), n(12, 5)), fe, FE))
    // la canna: brunitura consumata alla bocca e dove si porta in spalla; dentro è vuota
    C.push(materia(tornio([[0.0004, -0.62], [0.0082, -0.62], [0.0082, 0], [0.0118, 0.0005], [0.0121, -0.002], [0.0118, -0.3], [0.0148, -0.56], [0.0158, -0.635], [0.0004, -0.6355]].map(([r, y]) => [r, y + 0]), { lati: n(34, 12), duro: true }).rotateX(-PI / 2).translate(0, 0.032, -0.8), (x, y, z) => { const f = nuvole(x * 90, y * 90, z * 14 + q, 3), w = Math.max(sale(-0.76, -0.8, z), 0.6 * sale(0.56, 0.74, f)); return Math.hypot(x, y - 0.032) < 0.0086 ? [0.012, 0.011, 0.01] : misto(misto(lin('#2b2a2f'), lin('#8d8a88'), 0.7 * w), lin('#5f3820'), 0.5 * sale(0.6, 0.75, nuvole(x * 50, y * 50, z * 22 + 4, 3))) }, { metallo: 1, ruvido: 0.38 }))
    C.push(materia(pallina(0.0026, n(12, 6), n(8, 4)).translate(0, 0.0455, -0.79), '#c9a04e', { metallo: 1, ruvido: 0.25 }))
    C.push(materia(asta([[0, 0.006, -0.176], [0, 0.007, -0.28], [0, 0.0125, -0.41]], (t) => [0.0215 - 0.005 * t, 0.0195 - 0.0062 * t], { lati: 22, giri: 22 }), nx, { ...LEGNO, lungo: 2, ruvido: 0.5 }), materia(new THREE.TorusGeometry(0.0132, 0.0022, n(8, 5), n(28, 10)).translate(0, 0.032, -0.5), fe, FE))
    // la cinghia molla sotto
    const ci = striscia([[0, -0.108, 0.26], [0.006, -0.17, 0.12], [0.008, -0.182, -0.08], [0.004, -0.118, -0.33], [0, 0.012, -0.5]], 0.028, 0.0032, [1, 0, 0], cuoio('#4a2c1a', q), 40)
    L.push(materia(new THREE.TorusGeometry(0.012, 0.002, n(8, 5), n(22, 8)).rotateY(PI / 2).translate(0, -0.102, 0.262), fe, FE)); return { corpo: L, canna: C, cinghia: [ci] }
  },
  corno() {
    const via = [[0, -0.005, 0.15], [0, -0.012, 0.09], [0, 0, 0], [0, 0.035, -0.09], [0, 0.1, -0.168], [0, 0.165, -0.215]], cv = new THREE.CatmullRomCurve3(via.map(V)), rag = (t) => 0.0088 + 0.037 * t ** 1.25 + 0.0006 * Math.sin(t * 60) * t, L = []
    const guscio = (dentro) => { const giri = n(56, 14), A = [], N = V([1, 0, 0]); for (let j = 0; j <= giri; j++) { const d = cv.getTangentAt(j / giri); A.push([cv.getPointAt(j / giri), d.clone().cross(N)]) } const g = velo((u, v) => { const j = Math.round(v * giri), [o, b] = A[j], a = -u * TAU, r = rag(v) - (dentro ? 0.0022 : 0); return [o.x + Math.cos(a) * r, o.y + Math.sin(a) * r * b.y, o.z + Math.sin(a) * r * b.z] }, n(36, 12), giri); return g }
    const corno = (x, y, z) => { const t = sale(0.15, -0.2, z), f = nuvole(x * 40, y * 40, z * 22, 3), s = nuvole(x * 260, y * 34, z * 34, 2); return misto(misto(lin('#241a14'), lin('#c9ad7c'), sale(0.25, 0.8, t + 0.5 * (f - 0.5))), lin('#5b3f26'), 0.4 * sale(0.55, 0.7, s)) }
    L.push(materia(guscio(false), corno, { ruvido: 0.3 })); { const g = guscio(true), I = g.index.array, N = g.attributes.normal.array; for (let i = 0; i < I.length; i += 3) { const s = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = s } for (let i = 0; i < N.length; i++) N[i] *= -1; L.push(materia(g, (x, y, z) => lin('#a88a5c').map((c) => c * (0.05 + 0.75 * sale(-0.13, -0.215, z))), { ruvido: 0.7 })) }
    // orlo e bocchino d'ottone battuto a mano, due fasce di cuoio, il cordone
    const d1 = cv.getTangentAt(1), q1 = new THREE.Quaternion().setFromUnitVectors(V([0, 0, 1]), d1), orlo = (t, r2) => { const p = cv.getPointAt(t), q = new THREE.Quaternion().setFromUnitVectors(V([0, 0, 1]), cv.getTangentAt(t)); return new THREE.TorusGeometry(rag(t), r2, n(9, 5), n(38, 12)).applyMatrix4(new THREE.Matrix4().compose(p, q, UNO)) }, ot = (x, y, z) => lin('#a57f3d').map((c) => c * (0.5 + 0.8 * nuvole(x * 70, y * 70, z * 70, 3)))
    L.push(materia(orlo(1, 0.0026), ot, { metallo: 1, ruvido: 0.35 }), materia(orlo(0.93, 0.0016), ot, { metallo: 1, ruvido: 0.35 }), materia(tornio([[0.0045, 0.0], [0.0125, -0.001], [0.0135, 0.003], [0.0085, 0.009], [0.0088, 0.028], [0.0098, 0.03]], { lati: n(26, 8), giri: n(22, 8) }).rotateX(-PI / 2).translate(0, -0.0065, 0.172), ot, { metallo: 1, ruvido: 0.3 }))
    for (const t of [0.24, 0.74]) { const p = cv.getPointAt(t), q = new THREE.Quaternion().setFromUnitVectors(V([0, 1, 0]), cv.getTangentAt(t)), r = rag(t); L.push(materia(tornio([[r - 0.001, -0.011], [r + 0.0024, -0.01], [r + 0.0034, 0], [r + 0.0034, 0.009], [r, 0.011]], { lati: n(30, 10), giri: n(12, 5) }), cuoio('#5a3320', t * 9), CUOIO).applyMatrix4(new THREE.Matrix4().compose(p, q, UNO))) }
    const [c0, c1] = [0.24, 0.74].map((t) => { const p = cv.getPointAt(t), b = cv.getTangentAt(t).cross(V([1, 0, 0])), giu = (d) => p.clone().addScaledVector(b, rag(t) + d); L.push(materia(new THREE.TorusGeometry(0.0062, 0.0013, n(8, 5), n(22, 8)).applyMatrix4(new THREE.Matrix4().compose(giu(0.0078), new THREE.Quaternion(), UNO)), ot, { metallo: 1, ruvido: 0.35 }), materia(pallina(0.0043, n(12, 6), n(8, 4)).translate(...giu(0.0158).toArray()), '#6f2a22', { ruvido: 0.95 })); return giu(0.0158).toArray() })
    L.push(materia(filo([c0, [0.02, -0.11, 0.06], [0.03, -0.17, -0.02], [0.02, -0.1, -0.09], c1], 0.0026, n(8, 5), n(44, 12)), (x, y, z) => misto(lin('#7a332b'), UNTO, 0.5 * nuvole(x * 40, y * 40, z * 40, 2)).map((c) => c * (0.6 + 0.6 * nuvole(x * 300, y * 300, z * 300, 2))), { ruvido: 0.95 })); return L
  },
  palla(q) {
    const c = [lin('#a9c6d8'), lin('#6fa6c8'), lin('#bcd0da')][q]; return [materia(pallina((x, y, z) => 0.0318 + 0.0034 * (nuvole(x * 2.2 + q * 5, y * 2.2, z * 2.2, 3) - 0.5) + 0.0016 * (nuvole(x * 9 + q, y * 9, z * 9, 2) - 0.5) - 0.0014 * sale(0.62, 0.7, nuvole(x * 5, y * 5 + q, z * 5, 2)), n(56, 12), n(38, 8)), (x, y, z) => { const f = nuvole(x * 55 + q, y * 55, z * 55, 4), g = nuvole(x * 160, y * 160, z * 160, 2); return misto(c.map((e) => e * (0.55 + 0.5 * g)), [0.84, 0.88, 0.92], 0.35 + 0.6 * sale(0.38, 0.7, f)) }, { ruvido: 0.48 })]
  },
}

// ───────── Mettere insieme
const fatte = new Map(); let MAT = null
/** Un materiale solo per tutto: lo stesso programma, nessuna luce in più. */
export const materiale = () => (MAT ??= ricco())
const nome = (id, variante, fine) => `${id}${variante % CARTA[id].varianti}/${fine}`
/** Le geometrie di un oggetto, condivise fra tutti quelli uguali: { corpo, … }. fine: 1 da vicino, 0,4 da lontano. */
export function forme(id, variante = 0, fine = 1) {
  const q = variante % CARTA[id].varianti, chiave = nome(id, variante, fine); let r = fatte.get(chiave); if (r) return r
  k = fine; const L = FAI[id](q); k = 1; r = {}; for (const [nome, l] of Object.entries(Array.isArray(L) ? { corpo: L } : L)) r[nome] = fondiMaterie(l); fatte.set(chiave, r); return r
}
/** Le geometrie in numeri sciolti, da passare fra il lavoratore e la pagina senza copiarle: [dati, cosa si trasferisce]. */
export function imballa(F) {
  const dati = {}, via = new Set(); for (const [n, g] of Object.entries(F)) {
    if (!g.boundingSphere) g.computeBoundingSphere(); const { center: c, radius } = g.boundingSphere, a = (q) => { via.add(q.array.buffer); return [q.array, q.itemSize, q.normalized] }
    dati[n] = { attributi: Object.fromEntries(Object.entries(g.attributes).map(([k, q]) => [k, a(q)])), indice: g.index && a(g.index), sfera: [c.x, c.y, c.z, radius] }
  } return [dati, [...via]]
}
/** Il contrario di imballa: nessun conto, solo gli stessi numeri rimessi in una geometria. */
export function sballa(dati) {
  const F = {}, a = ([v, passo, norma]) => new THREE.BufferAttribute(v, passo, norma); for (const [n, { attributi, indice, sfera: [x, y, z, r] }] of Object.entries(dati)) { const g = F[n] = new THREE.BufferGeometry(); for (const k in attributi) g.setAttribute(k, a(attributi[k])); if (indice) g.setIndex(a(indice)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(x, y, z), r) } return F
}
let operaio, arrivate = []; const chieste = new Set()
function chiudi(perche) { if (perche) console.warn('[armi dei Krampus] le finisce la pagina:', perche); operaio?.terminate(); operaio = perche ? null : undefined; chieste.clear() }
function chiedi(L) {
  if (operaio === null || typeof Worker === 'undefined') return false
  try {
    if (!operaio) { operaio = new Worker(new URL('./krampus-armi.worker.js', import.meta.url), { type: 'module' }); operaio.onmessage = ({ data }) => { if (data.errore) chiudi(data.errore); else arrivate.push(data) }; operaio.onerror = (e) => chiudi(e.message || 'lavoratore fermo') }
    const nuove = L.filter((q) => !chieste.has(nome(...q))); for (const q of nuove) chieste.add(nome(...q)); if (nuove.length) operaio.postMessage(nuove); return true
  } catch (e) { chiudi(e.message); return false }
}
/** Vero se quell'arma si può prendere in mano senza calcolare niente. oggetto() funziona anche prima, ma la modella lì per lì. */
export const pronta = (id, variante = 0) => fatte.has(nome(id, variante, 1)) && fatte.has(nome(id, variante, 0.4))
/**
 * Prepara le forme, da vicino e da lontano. Le modella un lavoratore: qui, a ogni passo, se ne mette via al massimo una già fatta.
 * Il passo rende true se ne è arrivata una e false se c'è solo da aspettare: a quel punto basta riprovare al fotogramma dopo. Finisce quando ci sono tutte.
 * Senza lavoratori, o se si rompe, le modella la pagina come prima, una per passo.
 */
export function* prepara(quali = Object.keys(CARTA)) {
  const L = []; for (const id of quali) for (let v = 0; v < Math.min(CARTA[id].varianti, QUANTI[id]); v++) for (const f of [0.4, 1]) L.push([id, v, f])
  for (;;) {
    const mancano = L.filter((q) => !fatte.has(nome(...q))); if (!mancano.length) break
    const d = arrivate.shift(); if (d) { const n = nome(...d.q); chieste.delete(n); if (!fatte.has(n)) fatte.set(n, sballa(d.dati)); if (!chieste.size && !arrivate.length) chiudi(); yield true; continue }
    if (chiedi(mancano)) { yield false; continue }
    forme(...mancano[0]); yield true
  }
  if (operaio) { arrivate = []; chiudi() } // finite prima dalla pagina: quelle ancora in lavorazione non servono
}

const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), GIU = new THREE.Vector3(0, -1, 0), SU = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3()
export const ANELLI = 37, PASSO = 0.0355
/** L'oggetto pronto da mettere in mano. Le geometrie sono condivise: quando se ne va basta toglierlo dalla scena. */
export function oggetto(id, variante = 0) {
  const o = new THREE.Group(), F = [forme(id, variante, 1), forme(id, variante, 0.4)], C = CARTA[id], pezzi = {}; o.name = `krampus-${id}`; Object.assign(o.userData, { id, misura: C.misure?.[variante % C.varianti] ?? C.misura, peso: C.peso, prese: C.prese, punti: C.punti })
  const aggiungi = (nome, m = new THREE.Mesh(F[0][nome], materiale()), dove = o) => { m.castShadow = m.receiveShadow = true; m.userData.condivisa = true; dove.add(m); (pezzi[nome] ??= []).push(m); return m }
  o.livello = (l) => { for (const [nome, L] of Object.entries(pezzi)) for (const m of L) m.geometry = F[l ? 1 : 0][nome] }
  aggiungi('corpo')
  if (id === 'catena') {
    const I = aggiungi('anello', new THREE.InstancedMesh(F[0].anello, materiale(), ANELLI)), f = aggiungi('fondo'), P = Array.from({ length: ANELLI + 1 }, () => new THREE.Vector3()); I.frustumCulled = false
    o.stendi = (punti = [[0, -0.056, 0], [0, -0.056 - ANELLI * PASSO, 0]]) => { // gli anelli restano lunghi uguali: se la curva è più corta gli ultimi pendono, se è più lunga si fermano prima
      let j = 0, resto = 0; P[0].fromArray(punti[0]); for (let i = 1; i <= ANELLI; i++) { let manca = PASSO; P[i].copy(P[i - 1]); while (manca > 1e-7) { if (j >= punti.length - 1) { P[i].y -= manca; break } A.fromArray(punti[j]); B.fromArray(punti[j + 1]); const l = A.distanceTo(B), va = Math.min(manca, l - resto); resto += va; manca -= va; P[i].copy(A).lerp(B, l ? resto / l : 1); if (resto >= l - 1e-9) { j++; resto = 0 } } }
      for (let i = 0; i < ANELLI; i++) { D.subVectors(P[i + 1], P[i]).normalize(); Q.setFromUnitVectors(GIU, D).multiply(Q2.setFromAxisAngle(SU, i % 2 ? PI / 2 : 0)); I.setMatrixAt(i, M4.compose(A.copy(P[i]).add(P[i + 1]).multiplyScalar(0.5), Q, UNO)) } I.instanceMatrix.needsUpdate = true
      f.position.copy(P[ANELLI]).addScaledVector(D, -0.004); f.quaternion.setFromUnitVectors(GIU, D) }
    o.stendi()
  }
  if (id === 'fionda') {
    const t = aggiungi('toppa'), E = C.punti.forca.map(() => aggiungi('elastico'))
    o.tendi = (p = C.punti.toppa) => { t.position.fromArray(p); D.fromArray(p).sub(A.set(0, 0.126, 0)); const tira = D.length() > 0.13; t.quaternion.setFromUnitVectors(B.set(0, 0, 1), tira ? D.normalize() : D.set(0, 0, 1)); E.forEach((m, i) => { m.position.fromArray(C.punti.forca[i]); A.set(i ? 0.025 : -0.025, 0, 0).applyQuaternion(t.quaternion).add(t.position); D.subVectors(A, m.position); const l = D.length(); m.quaternion.setFromUnitVectors(SU, D.normalize()); const r = 0.0026 * Math.sqrt(Math.min(1, 0.1 / l)); m.scale.set(r, l, r) }) }
    o.tendi()
  }
  if (id === 'fucile') { const g = new THREE.Group(), p = C.punti.perno; g.position.fromArray(p); o.add(g); aggiungi('canna', undefined, g).position.set(-p[0], -p[1], -p[2]); const s = aggiungi('cinghia'), dietro = V([0, -0.108, 0.26]), davanti = V([0, 0.012, -0.5]), corda = davanti.clone().sub(dietro), pr = V(p)
    o.apri = (a) => { g.rotation.x = -0.62 * a; D.copy(davanti).sub(pr).applyQuaternion(g.quaternion).add(pr).sub(dietro); const l = D.length() / corda.length(); s.quaternion.setFromUnitVectors(A.copy(corda).normalize(), D.normalize()); s.scale.setScalar(l); s.position.copy(dietro).sub(A.copy(dietro).multiplyScalar(l).applyQuaternion(s.quaternion)) } }
  o.traverse((m) => { if (m.isMesh) m.name = o.name }); return o
}
