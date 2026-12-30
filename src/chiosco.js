// Il chiosco del bar, da un metro di distanza: assi una per una con chiodi, nodi e testate segate, bottiglie di vetro vero col livello e l'etichetta, spina,
// macchina del caffè, paiolo che fuma, speck, pane, cassa, lavagna; tetto a scandole con la neve. Gli arredi e la merce di ogni rifugio stanno in src/gazebi.js.
//   for (const _ of costruisci(n, U)) …   → riempie U a fettine: { casa, dentro, vetri, carte, luci, neve } (geometrie) e U.stile
// Sistema del banco: +z verso chi ordina, il piano a 1,052. `casa` e `neve` si vedono da lontano, il resto solo da vicino.
import * as THREE from 'three'
import { caso, nuvole, F, scolpisci, scolpisciPiano, velo as veloPieno, tornio as tornioPieno, pallina as pallinaPiena, pezzo, filo as filoPieno, materia as materiaPiena, fondiMaterie, poni, ricco } from './scultura.js'
import { FORME, VETRO, DENTRO } from './profili-bar.js'
import { CIBI, carta as cartaDi } from './dispensa.js'
import { caffeChiosco } from './caffe-chiosco.js'
import { cassaChiosco } from './cassa-chiosco.js'
import { spinaChiosco } from './spina-chiosco.js'
import { NUOVI, MERCE, CARTELLINI, FRONTI, vociLavagna } from './gazebi.js'
import { SEDILI } from './gazebi-pezzi.js'
export { SPINA, leva } from './spina-chiosco.js'
/** Un colore scritto come tre numeri vale per tutto il pezzo: scultura.js accetta solo nomi e funzioni, e senza questo il pezzo resta bianco. */
const materia = (g, colore, o) => materiaPiena(g, Array.isArray(colore) ? () => colore : colore, o)

// quanto fitte sono le forme tonde: 1 = da studio, 0,5 = telefono. Lo decide chi chiama costruisci()
let K0 = 0.55
const fit = (n, min, k = K0) => Math.max(min, Math.round(n * k)), velo = (f, a, b, c) => veloPieno(f, a > 6 ? fit(a, 6) : a, b > 4 ? fit(b, 4) : b, c), pallina = (r, a = 16, b = 10) => pallinaPiena(r, fit(a, 6), fit(b, 4))
const tornio = (R, o = {}) => tornioPieno(R, { ...o, lati: fit(o.lati ?? 32, 8), ...(o.giri ? { giri: fit(o.giri, Math.min(o.giri, 6)) } : {}) }), filo = (P, r, lati = 12, passi = 0) => filoPieno(P, r, fit(lati, 5), fit(passi || P.length * 8, Math.min(6, P.length * 2)))
const PI = Math.PI, TAU = PI * 2, L = 1.45, V = (x, y, z) => new THREE.Vector3(x, y, z)
const lin = (c) => { const q = new THREE.Color(c); return [q.r, q.g, q.b] }, misto = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)
/** Dove stanno le mensole e il ripiano dietro a chi serve. */
export const MENSOLE = [1.4, 1.78], RIPIANO = 0.93

/** Gli arredi: legni, metalli, stoffe, luci e che cosa c'è sul banco. */
export const STILI = [
  { nome: 'larice', assi: ['#b07a48', '#a06a3b', '#bb8550', '#955f33'], scuro: '#6d4324', trave: '#7d4f2b', piano: '#c9925a', tazze: ['#b3161d', '#f4efe2', '#24598f'], stoffa: '#a3201f', luce: [1.9, 1.2, 0.5], lucine: [[1.9, 1.25, 0.55]], cose: ['spina', 'cassa', 'pane', 'speck', 'fiori'], tetto: 'falde', fronte: 'cuori', dietro: 'finestra' },
  { nome: 'baita', assi: ['#5e3c22', '#4d2f1a', '#6b4629', '#55361f'], scuro: '#2e1c10', trave: '#3d2616', piano: '#9a6638', tazze: ['#d8cfb8', '#3c4a3a', '#8a2a22'], stoffa: '#2f5a3c', luce: [2.1, 1.05, 0.34], lucine: [[2, 1.1, 0.4]], cose: ['salumi', 'pane', 'cassa', 'botte'], fronte: 'tronchi', dietro: 'legna' },
  { nome: 'malga', assi: ['#a79a87', '#978a78', '#b3a793', '#8c8070'], scuro: '#5d5447', trave: '#7b6f60', piano: '#b99a72', tazze: ['#24598f', '#f4f2ea', '#5f8fb8'], stoffa: '#2f5f96', luce: [1.8, 1.3, 0.72], lucine: [[1.8, 1.4, 0.9]], cose: ['caffe', 'fiori', 'pane', 'cassa'], tetto: 'tenda', fronte: 'cassette', dietro: 'finestra' },
  { nome: 'stube', assi: ['#a8683c', '#99592f', '#b57747', '#8c4f29'], scuro: '#5a2f18', trave: '#6d3b1f', piano: '#bf7f49', tazze: ['#e9e2d0', '#a3201f', '#e9e2d0'], stoffa: '#8c2020', luce: [2, 1.15, 0.42], lucine: [[1.9, 0.35, 0.16], [1.7, 1.2, 0.35], [0.3, 1.2, 0.3], [0.35, 0.6, 1.8]], cose: ['spina', 'salumi', 'cassa', 'pane'], fronte: 'losanghe', dietro: 'legna' },
  { nome: 'abete', assi: ['#cda573', '#c39a67', '#d6b080', '#b98f5d'], scuro: '#33302c', trave: '#a97f50', piano: '#8d6a44', tazze: ['#22262b', '#e8e4da', '#c76a24'], stoffa: '#4a5158', luce: [1.8, 1.25, 0.62], lucine: [[1.8, 1.3, 0.7]], cose: ['caffe', 'spina', 'fiori', 'pane'], fronte: 'tondelli', dietro: 'finestra' },
  ...NUOVI, // uno per rifugio: src/gazebi.js
]
/** Tutte le luci calde che schiariscono il legno: le due lanterne, il centro del gazebo e le due lampade sopra le mensole. */
export const chiarori = () => [...LAMPADE.map((l) => [...l, 0.13]), [0, 2.1, -0.55, 0.36], [-0.75, 1.98, -0.98, 0.4], [0.75, 1.98, -0.98, 0.4]]
export const LAMPADE = [[-1.18, 2.03, 0.62], [1.18, 2.03, 0.62]], LUCINE = Array.from({ length: 15 }, (_, i) => { const u = i / 14; return [-1.86 + 3.72 * u, 2.215 - 0.075 * Math.sin((u * 4 % 1) * PI), 0.86] })
/** Dove la luce non arriva: sotto il tetto, verso il fondo, vicino a terra. */
const ombra = (x, y, z) => { const dentro = Math.min(1, Math.max(0, (0.35 - z) / 1.7)), sotto = Math.min(1, Math.max(0, (y - 1.7) / 0.9)) * (z < 0.6 ? 1 : 0.4), basso = Math.max(0, 1 - Math.max(0, y) / 0.16) * 0.35; return (1 - 0.24 * dentro) * (1 - 0.3 * sotto) * (1 - basso) }
const spegne = (g, t = 1) => { const c = g.attributes.color, p = g.attributes.position; for (let i = 0; i < c.count; i++) { const k = t * ombra(p.getX(i), p.getY(i), p.getZ(i)); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k) } return g }
const metallo = (r = 0.3) => ({ metallo: 1, ruvido: r }), FERRO = '#2b2d31', OTTONE = '#c79a45', INOX = '#c9ced4'

// ───────── Pezzi di legno
function legno(w, h, d, colore, dove, gira = [0, 0, 0], { tondo = 0.01, seme = 1, lungo = null, scala = 1, luce = true } = {}) {
  const g = poni(materia(pezzo(w, h, d, tondo), colore, { tipo: 'legno', ruvido: 0.68, seme, lungo, scala }), dove, gira), t = 0.84 + 0.3 * caso(seme * 1.7); return luce ? spegne(g, t) : g
}
/** Un disco segato: gli anelli del legno, il cuore, le spaccature. */
const testata = (r, dove, gira, seme = 1, chiaro = '#c79460', sx = 1, sy = 1, bordo = 0.004) => { const a = lin(chiaro), s = seme * 3.1; return spegne(poni(materia(velo((u, v) => { const q = -u * TAU, k = r * v * (1 + 0.04 * Math.sin(q * 3 + s)); return [Math.cos(q) * k * sx, bordo * Math.sqrt(Math.max(0, 1 - v ** 8)), Math.sin(q) * k * sy] }, ...(r < 0.02 ? [16, 6] : r < 0.05 ? [28, 15] : [40, 22])), (x, y, z) => { const q = Math.atan2(z / sy, x / sx), fc = 0.12 * r, k0 = Math.hypot(x / sx, z / sy) / r, k = k0 + (1 - k0) * Math.hypot(x / sx - fc * Math.cos(s), z / sy - fc * Math.sin(s)) / r * 0.6, w = 0.68 + 0.3 * Math.sin(k * (r < 0.05 ? 21 : 46) + 3 * nuvole(x * 30 + s, 2, z * 30, 2)), sp = Math.max(0, 1 - Math.abs(Math.sin((q + s) * 0.5)) * (5 + 34 * k)) * (k < 0.9 ? 1 : 0); return a.map((c) => c * w * (1 - 0.75 * sp) * (k < 0.08 ? 0.6 : 1)) }, { ruvido: 0.8 }), dove, gira)) }
const chiodo = (x, y, z, gira = [0, 0, 0], r = 0.0055) => poni(materia(tornio([[r * 1.5, -0.0006], [r * 1.35, 0.0002], [r, 0.0006], [r * 0.9, 0.002], [r * 0.4, 0.0028], [0.0002, 0.003]], { lati: 10, giri: 7 }), (a, b, c) => { const k = Math.hypot(a, c) / r; return k > 1.05 ? [0.03, 0.02, 0.014] : [0.09, 0.085, 0.085] }, { metallo: 0, ruvido: 0.45 }), [x, y, z], [PI / 2 + gira[0], gira[1], gira[2]])
/** Un nodo nell'asse, o una fessura lunga l. */
const nodo = (x, y, z, r, seme) => poni(materia(velo((u, v) => { const q = -u * TAU, k = r * v * (1 + 0.15 * Math.sin(q * 2 + seme)); return [Math.cos(q) * k * 1.5, 0.0005 * (1 - v ** 4), Math.sin(q) * k] }, 22, 9), (a, b, c) => { const k = Math.hypot(a / 1.5, c) / r, w = 0.6 + 0.4 * Math.sin(k * 16 + seme); return k > 0.9 ? [0.05, 0.026, 0.012] : [0.17 * w + 0.03, 0.082 * w + 0.014, 0.036 * w + 0.006] }, { ruvido: 0.55 }), [x, y, z], [PI / 2, 0, 0])
const fessura = (x, y, z, l, seme, gira = 0) => poni(materia(velo((u, v) => { const q = (u - 0.5) * l, h = 0.0016 * Math.sin(PI * u) * (v - 0.5) * 2; return [q, h + 0.003 * Math.sin(q * 30 + seme), 0] }, 16, 1, false), '#150b05', { ruvido: 0.95 }), [x, y, z], [0, 0, gira])

/** Quello che src/gazebi.js usa per fare la merce, alla finezza scelta qui. */
const ATTREZZI = { legno, testata, materia, velo, tornio, filo, pallina, pezzo, tinta, spegne, carta, ombra, lin, misto, bottiglia }

// ───────── Il lavoro grosso, a fettine
export function* costruisci(n, U, fine = 0.55) {
  K0 = fine
  const S = (U.stile = STILI[n % STILI.length]), C = [], D = [], G = [], K = [], luci = []; let m = n * 100
  const assi = (x0, x1, y0, y1, z, sp, q = 0.155, verso = 1, B = C) => { const k = Math.max(1, Math.round((y1 - y0) / q)); for (let i = 0; i < k; i++) { const h = (y1 - y0) / k, y = y0 + (i + 0.5) * h, s = ++m, f = z + verso * (sp + 0.008 * caso(s)) / 2; B.push(legno(x1 - x0 - 0.006 * caso(s * 3), h - 0.005, sp + 0.008 * caso(s), S.assi[(i * 5 + s) & 3], [(x0 + x1) / 2, y, z], [0, 0, 0.002 * (caso(s * 3) - 0.5)], { seme: s, lungo: 0, tondo: 0.008 }))
    if (verso > 0) { for (const x of [x0 + 0.05, (x0 + x1) / 2 + 0.72, (x0 + x1) / 2 - 0.72, x1 - 0.05]) if (x > x0 && x < x1) for (const e of [-0.27, 0.27]) D.push(chiodo(x + 0.008 * (caso(s + x) - 0.5), y + e * h, f)); if (caso(s * 7) > 0.35) D.push(nodo(x0 + (x1 - x0) * (0.1 + 0.8 * caso(s * 11)), y + h * 0.2 * (caso(s * 13) - 0.5), f + 0.0002, 0.007 + 0.009 * caso(s * 17), s)); if (caso(s * 19) > 0.55) D.push(fessura(caso(s) > 0.5 ? x0 + 0.13 : x1 - 0.13, y + h * 0.2 * (caso(s * 23) - 0.5), f + 0.0006, 0.2, s)) } } }

  // il fronte e il piano
  assi(-L + 0.02, L - 0.02, 0.04, 0.97, 0.235, 0.045); fronte(S, C, D, () => ++m, G); yield
  C.push(legno(2 * L + 0.1, 0.8, 0.07, S.scuro, [0, -0.36, 0.2], [0, 0, 0], { seme: 2 }), legno(2 * L - 0.1, 0.95, 0.015, S.scuro, [0, 0.5, 0.205], [0, 0, 0], { seme: 72 }))
  { const chiaro = lin(S.piano); for (const [z, w, s, dz] of [[0.262, 0.205, 4, 0.0], [0.055, 0.2, 9, 0.001], [-0.153, 0.205, 13, 0.0005]]) C.push(legno(2 * L + 0.26 - 0.01 * caso(s), 0.036, w, S.piano, [0, 1.034 - dz, z], [0, 0, 0], { seme: s + n, tondo: 0.011 }))
    for (const l of [-1, 1]) for (const [z, s] of [[0.262, 1], [0.055, 2], [-0.153, 3]]) D.push(poni(materia(velo((u, v) => [0, (v - 0.5) * 0.022, (u - 0.5) * 0.18], 40, 6, false), (x, y, z2) => { const k = 0.55 + 0.45 * Math.sin(Math.hypot(z2 * 0.55 + 0.02 * s, y + 0.03) * 900); return chiaro.map((c) => c * k * 0.8) }, { ruvido: 0.85, doppio: true }), [l * (L + 0.1302), 1.034, z]))
    // cerchi di bicchiere, macchie di vino, tagli di coltello
    // l'alone è largo quattro millimetri, più scuro in mezzo e consumato a tratti: ai bordi torna il colore dell'asse
    const tondo = (x, z, r, c, da = 0, a = TAU, sp = 0.0042) => D.push(poni(materia(velo((u, v) => { const q = -(da + (a - da) * u), k = r + (v - 0.5) * sp * (0.6 + 0.8 * nuvole(Math.cos(q) * 3 + x * 9, Math.sin(q) * 3, z * 9, 2)); return [Math.cos(q) * k, 0, Math.sin(q) * k] }, 60, 8, false), (X, Y, Z) => { const q = Math.abs(Math.hypot(X, Z) - r) / (sp * 0.5), t = Math.max(0, 1 - q * q) * (0.15 + 0.85 * nuvole(X * 60 + x * 40, 3, Z * 60 + z * 40, 2)); return c.map((v, i) => chiaro[i] * 0.86 * (1 - t) + v * t) }, { tipo: 'legno', ruvido: 0.5, seme: 4 + n }), [x, 1.0525, z]))
    const scuro = chiaro.map((c) => c * 0.4), vino = misto(chiaro.map((c) => c * 0.4), [0.12, 0.012, 0.03], 0.6); for (let i = 0; i < 13; i++) { const s = n * 31 + i, a = caso(s) * TAU; tondo(-1.3 + 2.6 * caso(s * 3), -0.16 + 0.46 * caso(s * 5), 0.03 + 0.008 * caso(s * 7), i % 3 ? scuro : vino, a, a + 2.4 + 3.8 * caso(s * 9)) }
    for (let i = 0; i < 12; i++) { const s = n * 17 + i; D.push(poni(fessura(0, 0, 0, 0.03 + 0.06 * caso(s), s, 0), [-0.55 + 0.9 * caso(s * 3), 1.0523, -0.2 + 0.2 * caso(s * 5)], [-PI / 2, 0, 1.2 * (caso(s * 7) - 0.5)])) } }
  C.push(legno(2 * L + 0.24, 0.05, 0.045, S.scuro, [0, 0.993, 0.33], [0, 0, 0], { seme: 6 }), materia(filo([[-L + 0.05, 0.2, 0.42], [0, 0.2, 0.42], [L - 0.05, 0.2, 0.42]], 0.017, 18, 20), (x) => { const k = 0.7 + 0.3 * nuvole(x * 9, 1, 2, 3); return [0.42 * k, 0.4 * k, 0.38 * k] }, metallo(0.3)), ...[-L + 0.12, 0, L - 0.12].map((x) => materia(filo([[x, 0.2, 0.42], [x, 0.17, 0.34], [x, 0.2, 0.26]], 0.011, 10, 10), FERRO, metallo(0.45)))); yield
  // l'ossatura: pali, saette, architrave, con le testate in vista
  for (const l of [-1, 1]) {
    C.push(legno(0.05, 0.96, 0.42, S.scuro, [l * (L - 0.03), 0.5, 0.02], [0, 0, 0], { seme: ++m, lungo: 1 })); for (const [z, h] of [[0.24, 2.72], [-1.5, 3.1]]) C.push(legno(0.135, h, 0.135, S.trave, [l * (L + 0.03), h / 2 - 0.42, z], [0, 0, 0], { seme: ++m, tondo: 0.018, lungo: 1 }))
    C.push(poni(materia(filo([[0, 0, 0], [0.02, 0.17, 0], [0.13, 0.32, 0], [0.34, 0.4, 0]].map(([x, y, z]) => [-l * x, y, z]), 0.042, 14, 26), S.trave, { tipo: 'legno', ruvido: 0.68, seme: ++m, lungo: 1 }), [l * (L - 0.02), 1.88, 0.24]))
    for (const [y, z] of [[2.2, 0.312], [1.95, 0.312], [0.7, 0.312]]) D.push(testata(0.0105, [l * (L + 0.03), y, z - 0.003], [PI / 2, 0, 0], y, '#8a5d36', 1, 1, 0.006))
    // il fianco, fino a mezza altezza, col corrimano
    for (let i = 0; i < 6; i++) C.push(legno(0.028, 0.15, 1.6, S.assi[(i + (l > 0 ? 1 : 0)) & 3], [l * (L + 0.02), 0.1 + i * 0.156, -0.63], [0, 0, 0], { seme: ++m, lungo: 2, tondo: 0.008 })); C.push(legno(0.1, 0.035, 1.66, S.piano, [l * (L + 0.02), 1.03, -0.64], [0, 0, 0], { seme: ++m, lungo: 2 }))
    C.push(testata(0.078, [l * (L + 0.451), 2.33, 0.24], [0, 0, -l * PI / 2], 5 + l, '#b98452', 0.88, 0.7)) }
  C.push(legno(2 * L + 0.9, 0.14, 0.11, S.trave, [0, 2.33, 0.24], [0, 0, 0], { seme: ++m, tondo: 0.016 })); yield
  // dietro: parete, ripiano di lavoro, due mensole
  C.push(legno(2 * L, 2.6, 0.02, S.scuro, [0, 1.3, -1.565], [0, 0, 0], { seme: 71 })); retro(S, C, D, G, n); yield; assi(-L, L, 0, 2.55, -1.53, 0.04, 0.17); C.push(legno(2 * L + 0.1, 0.07, 1.75, S.scuro, [0, -0.02, -0.64], [0, 0, 0], { seme: 11 }), legno(2 * L + 0.1, 0.8, 1.7, S.scuro, [0, -0.45, -0.64], [0, 0, 0], { seme: 12 })); yield
  C.push(legno(2 * L - 0.1, 0.04, 0.4, S.piano, [0, RIPIANO - 0.02, -1.31], [0, 0, 0], { seme: ++m, lungo: 0 })); for (let i = 0; i < 6; i++) { const x = -1.17 + i * 0.468; C.push(legno(0.455, 0.84, 0.024, S.assi[i & 3], [x, 0.47, -1.15], [0, 0, 0], { seme: ++m, lungo: 1, tondo: 0.006 }), legno(0.31, 0.6, 0.016, S.scuro, [x, 0.46, -1.142], [0, 0, 0], { seme: ++m, lungo: 1, tondo: 0.007 })); D.push(spegne(poni(materia(pallina(0.014, 16, 10), OTTONE, metallo(0.3)), [x + (i & 1 ? -0.19 : 0.19), 0.6, -1.126]))) }
  for (const y of S.terza ? [...MENSOLE, 2.16] : MENSOLE) { C.push(legno(2 * L - 0.24, 0.034, 0.23, S.piano, [0, y, -1.385], [0, 0, 0], { seme: ++m, tondo: 0.008 })); D.push(spegne(materia(filo([[-L + 0.13, y + 0.05, -1.28], [0, y + 0.05, -1.28], [L - 0.13, y + 0.05, -1.28]], 0.0045, 8, 12), OTTONE, metallo(0.32)))); for (const x of [-1.15, 0, 1.15]) C.push(legno(0.03, 0.2, 0.022, S.scuro, [x, y - 0.117, -1.498], [0, 0, 0], { seme: ++m, lungo: 1, tondo: 0.005 }), legno(0.03, 0.024, 0.2, S.scuro, [x, y - 0.029, -1.4], [0, 0, 0], { seme: ++m, lungo: 2, tondo: 0.005 }), legno(0.024, 0.024, 0.22, S.scuro, [x, y - 0.108, -1.415], [-0.8, 0, 0], { seme: ++m, lungo: 2, tondo: 0.005 }), poni(materia(filo([[x, y + 0.05, -1.28], [x, y + 0.016, -1.28]], 0.0035, 8, 2), OTTONE, metallo(0.32)))) }
  U.casa = null; yield
  // ───────── le cose
  let b = 0; for (const [r, y] of MENSOLE.entries()) { const p = 21; for (let i = 0; i < p; i++) { const s = n * 53 + r * 29 + i, x = -L + 0.21 + i * (2 * L - 0.42) / (p - 1) + 0.012 * (caso(s) - 0.5); if (S.bott && (x < S.bott[r][0] || x > S.bott[r][1])) continue; if (S.dietro === 'finestra' && Math.abs(x + 0.62) < 0.27 && r === 1) continue; if (caso(s * 7.3) < 0.06) continue; bottiglia(s, x, y + 0.017, -1.39 + 0.03 * (caso(s * 9) - 0.5), D, G, K); if (++b % 7 === 0) yield } }
  if (S.dietro === 'finestra') finestra(S, D, G, luci); else if (S.dietro === 'legna') catasta(D); yield
  bicchieri(D, G, S.appese !== false); if (S.appese !== false) tazze(S, D); yield
  if (S.paiolo !== false) { paiolo(D); yield }
  if (S.merce) { yield* MERCE[S.merce](ATTREZZI, S, D, G, K, luci); yield }
  for (const c of S.cose) { const r = COSE[c](D, G, K, S, luci); if (r?.next) yield* r; yield } // le più lunghe si fermano anche a metà
  piccole(S, D, K); lavagna(S, D, K, n); yield
  // ───────── il tetto
  if (S.tetto === 'falde' || S.tetto === 'erba') yield* dueFalde(S, C, D, G, U, n); else if (S.tetto === 'telo') yield* telo(S, C, D, G, U, n); else if (S.tetto === 'piatto') yield* piatto(S, C, D, G, U, n); else yield* spiovente(S, C, G, U, n); if (S.tetto === 'tenda') tendone(S, C, D)
  // la tavola dell'insegna, incorniciata e appesa con due catene
  C.push(legno(2.82, 0.55, 0.03, S.scuro, [0, 2.47, 0.908], [0, 0, 0], { seme: 61 })); for (const y of [-0.255, 0.255]) C.push(legno(2.86, 0.05, 0.045, S.trave, [0, 2.47 + y, 0.918], [0, 0, 0], { seme: 62 + y, tondo: 0.01 })); for (const x of [-1.385, 1.385]) C.push(legno(0.05, 0.56, 0.045, S.trave, [x, 2.47, 0.918], [0, 0, 0], { seme: 63 + x, lungo: 1, tondo: 0.01 }))
  yield; sedili(C, S); yield; lanterne(D, G, S); yield
  D.push(materia(filo(LUCINE.map(([x, y, z]) => [x, y + 0.028, z]), 0.004, 6, 90), '#17251c', { ruvido: 0.7 })); for (const q of LUCINE) D.push(poni(materia(tornio([[0.009, 0], [0.01, 0.018], [0.0005, 0.022]], { lati: 10, duro: true }), '#17251c', { ruvido: 0.6 }), [q[0], q[1] + 0.01, q[2]]))
  // quello che brucia: lampadine e fiamme, senza luce addosso
  LUCINE.forEach((q, i) => luci.push([poni(pallina((x, y) => 0.0165 * (1 - 0.15 * y), 14, 10), [q[0], q[1] - 0.004, q[2]]), S.lucine[i % S.lucine.length]])); for (const q of LAMPADE) luci.push([poni(tornio([[0.0005, -0.002], [0.007, 0.004], [0.0125, 0.018], [0.0085, 0.04], [0.003, 0.058], [0.0004, 0.068]], { lati: 14, giri: 18, storto: (a, v, k) => k * (1 + 0.12 * Math.sin(a * 2 + v * 7)) }), [q[0], q[1] - 0.045, q[2]]), S.luce.map((c) => c * 1.9)])
  yield; U.casa = fondiMaterie(C); yield; U.dentro = fondiMaterie(D); yield; U.vetri = fondiMaterie(G); yield; U.carte = K.length ? fondiMaterie(K) : null
  U.luci = fondiMaterie(luci.map(([q, c]) => { for (const a of Object.keys(q.attributes)) if (a !== 'position' && a !== 'normal') q.deleteAttribute(a); const k = q.attributes.position.count, X = new Float32Array(k * 3); for (let i = 0; i < k; i++) X.set(c, i * 3); q.setAttribute('color', new THREE.BufferAttribute(X, 3)); return q })); U.pronto = true
}
/** I due mucchi di neve ai lati. */
function* cumuli(N, n) {
  for (const l of [-1, 1]) { N.push(poni(materia(scolpisci((x, y, z) => Math.sqrt((x / 0.62) ** 2 + (y / 0.36) ** 2 + (z / 1.15) ** 2) * 0.4 - 0.4 + 0.16 * (nuvole(x * 2.4 + l * 9 + n, y * 2.4, z * 2.4, 3) - 0.5), [-0.85, -0.3, -1.4], [0.85, 0.5, 1.4], 0.07), bianco, { tipo: 'pasta', ruvido: 0.82, scala: 0.35 }), [l * 1.98, -0.04, -0.55])); yield }
}
/** Il tetto a uno spiovente, più alto dietro. */
function* spiovente(S, C, G, U, n) {
  const f = -0.17; C.push(legno(2 * L + 0.95, 0.045, 2.8, S.trave, [0, 2.54, -0.58], [f, 0, 0], { seme: 21 })); for (let i = 0; i < 8; i++) { const x = -1.75 + i * 0.5; C.push(legno(0.085, 0.12, 2.74, S.trave, [x, 2.46, -0.56], [f, 0, 0], { seme: 30 + i, tondo: 0.014, lungo: 2 })); C.push(testata(0.05, [x, 2.2275, 0.791], [PI / 2 + f, 0, 0], i, '#c0905c', 0.8, 1.12, 0.002)) }
  C.push(legno(2 * L + 0.98, 0.11, 0.03, S.assi[1], [0, 2.335, 0.79], [f, 0, 0], { seme: 41 })); scandole(S, C); yield
  const letto = F.cassa([0, 0.15, 0], [1.97, 0.155, 1.36], 0.15), g = scolpisciPiano((x, y, z) => letto(x, y + 0.05 * Math.max(0, Math.abs(z) - 1.05) + 0.07 * (nuvole(x * 0.9 + 3 + n, 1, z * 0.9, 2) - 0.5), z + 0.05 * (nuvole(x * 1.7, 4 + n, 1, 2) - 0.5)) + 0.05 * (nuvole(x * 2.1 + n, y * 2.1, z * 2.1, 3) - 0.5), [-2.1, -0.1, -1.6], [2.1, 0.45, 1.6], 0.055); let r = g.next(); while (!r.done) { yield; r = g.next() }
  const N = [poni(materia(r.value, bianco, { tipo: 'pasta', ruvido: 0.82, scala: 0.35 }), [0, 2.585, -0.6], [f, 0, 0])]
  yield* cumuli(N, n); U.neve = fondiMaterie(N)
  for (let i = 0; i < 26; i++) { const s = i + n * 40, l = 0.04 + 0.22 * caso(s * 7) ** 2, w = 0.006 + 0.03 * l, x = -1.9 + i * 0.152 + 0.05 * caso(s); G.push(tinta(poni(tornio([[0.0004, -l], [w * 0.35, -l * 0.82], [w * 0.6, -l * 0.5], [w * 1.15, -l * 0.12], [w * 1.9, 0.02]], { lati: 12, giri: 22, storto: (a, v, q) => q * (1 + 0.16 * Math.sin(v * 24 + s)) }), [x, 2.3, 0.865]), [0.8, 0.9, 1], 0.5)); if (caso(s * 3) > 0.5) G.push(tinta(poni(pallina((a, y) => 0.0035 * (y > 0 ? 1 + 0.8 * y : 1), 10, 8), [x, 2.3 - l - 0.003, 0.865]), [0.85, 0.93, 1], 0.4)) }
}
/** Un ghiacciolo con la sua goccia. */
const ghiacciolo = (G, s, x, y, z) => { const l = 0.04 + 0.22 * caso(s * 7) ** 2, w = 0.006 + 0.03 * l; G.push(tinta(poni(tornio([[0.0004, -l], [w * 0.35, -l * 0.82], [w * 0.6, -l * 0.5], [w * 1.15, -l * 0.12], [w * 1.9, 0.02]], { lati: 12, giri: 22, storto: (a, v, q) => q * (1 + 0.16 * Math.sin(v * 24 + s)) }), [x, y, z]), [0.8, 0.9, 1], 0.5)) }
/** Il tetto a due falde col colmo verso chi arriva: timpano di assi dritte col cuore intagliato, mantovane incrociate in cima, neve spessa sulle due parti. */
function* dueFalde(S, C, D, G, U, n) {
  const a = 0.34, colmo = 3.08, X = 2.06, y = (x) => colmo - Math.abs(x) * Math.tan(a), lunga = X / Math.cos(a) + 0.02; let m = n * 70 + 5
  for (const l of [-1, 1]) {
    C.push(legno(lunga, 0.045, 2.8, S.trave, [l * X / 2, y(X / 2), -0.58], [0, 0, -l * a], { seme: ++m, lungo: 2 })); for (const x of [0.75, 1.4]) C.push(legno(0.1, 0.13, 2.74, S.trave, [l * x, y(x) - 0.095, -0.56], [0, 0, -l * a], { seme: ++m, tondo: 0.014, lungo: 2 }), testata(0.06, [l * x, y(x) - 0.095, 0.812], [PI / 2, 0, 0], ++m, '#c0905c', 0.8, 1.05, 0.002))
    for (const z of [0.86, -2.0]) C.push(legno(lunga + 0.2, 0.17, 0.032, S.assi[1], [l * (X / 2 - 0.09), y(X / 2 - 0.09) - 0.02, z], [0, 0, -l * a], { seme: ++m, tondo: 0.01, lungo: 0 }))
    const base = lin(S.scuro).map((c) => c * 1.6 + 0.02); for (let i = 0; i < 17; i++) C.push(poni(materia(pezzo(0.15, 0.014, 0.156, 0.004), base.map((c) => c * (0.7 + 0.5 * caso(++m))), { tipo: 'legno', ruvido: 0.85, seme: m, lungo: 0, scala: 1.5 }), [l * (X + 0.02), y(X) + 0.03, 0.7 - i * 0.162], [0, 0, -l * (a + 0.06 * caso(m))])); yield
  }
  C.push(legno(0.12, 0.16, 2.78, S.trave, [0, colmo - 0.13, -0.57], [0, 0, 0], { seme: ++m, lungo: 2, tondo: 0.016 }))
  for (const z of [0.8, -1.9]) for (let i = 0; i < 25; i++) { const x = -1.8 + i * 0.15, su = y(x) - 0.03, giu = z > 0 ? 2.28 : 2.36; if (su - giu > 0.04) C.push(legno(0.146, su - giu, 0.024, S.assi[(i * 3 + 1) & 3], [x, (su + giu) / 2, z], [0, 0, 0], { seme: ++m, lungo: 1, tondo: 0.006 })) } yield
  { const f = new THREE.Shape(), r = 0.062; f.moveTo(0, -r); f.bezierCurveTo(-r * 0.2, -r * 0.7, -r * 1.25, -r * 0.1, -r * 1.05, r * 0.45); f.bezierCurveTo(-r * 0.85, r, -r * 0.15, r * 0.95, 0, r * 0.45); f.bezierCurveTo(r * 0.15, r * 0.95, r * 0.85, r, r * 1.05, r * 0.45); f.bezierCurveTo(r * 1.25, -r * 0.1, r * 0.2, -r * 0.7, 0, -r); D.push(poni(materia(new THREE.ShapeGeometry(f, 12), '#0d0704', { ruvido: 0.95 }), [0, 2.845, 0.8135])) }
  const letto = F.cassa([0, 0.12, 0], [1.08, 0.13, 1.37], 0.12), g = scolpisciPiano((x, y1, z) => letto(x, y1 + 0.06 * (nuvole(x * 1.1 + 3 + n, 1, z * 0.9, 2) - 0.5), z + 0.05 * (nuvole(x * 1.7, 4 + n, 1, 2) - 0.5)) + 0.05 * (nuvole(x * 2.1 + n, y1 * 2.1, z * 2.1, 3) - 0.5), [-1.2, -0.1, -1.55], [1.2, 0.4, 1.55], 0.055); let r = g.next(); while (!r.done) { yield; r = g.next() }
  if (S.tetto === 'erba') erba(D, (x) => y(x) + 0.02, X)
  const N = []; for (const l of [-1, 1]) N.push(poni(materia(r.value.clone(), bianco, { tipo: 'pasta', ruvido: 0.82, scala: 0.35 }), [l * 1.0, y(1.0) + 0.02, -0.58], [0, l > 0 ? 0 : PI, -a])); yield* cumuli(N, n); U.neve = fondiMaterie(N)
  for (const l of [-1, 1]) for (let i = 0; i < 13; i++) { const s = i + n * 40 + l * 7; ghiacciolo(G, s, l * (X + 0.075), y(X) - 0.01, 0.72 - i * 0.2 + 0.06 * caso(s)) }
}
/** Il tetto piatto: solaio sottile, fascia liscia tutto attorno col filo di metallo, neve tagliata dritta. */
function* piatto(S, C, D, G, U, n) {
  let m = n * 80; C.push(legno(3.96, 0.05, 2.9, S.trave, [0, 2.6, -0.58], [0, 0, 0], { seme: ++m, lungo: 0 })); for (let i = 0; i < 9; i++) C.push(legno(0.06, 0.14, 2.74, S.trave, [-1.76 + i * 0.44, 2.505, -0.56], [0, 0, 0], { seme: ++m, tondo: 0.008, lungo: 2 })); yield
  for (const z of [0.87, -2.03]) C.push(legno(4.02, 0.3, 0.035, S.scuro, [0, 2.6, z], [0, 0, 0], { seme: ++m, tondo: 0.006 })); for (const l of [-1, 1]) C.push(legno(0.035, 0.3, 2.9, S.scuro, [l * 1.995, 2.6, -0.58], [0, 0, 0], { seme: ++m, lungo: 2, tondo: 0.006 }))
  for (const y of [2.455, 2.752]) { for (const z of [0.89, -2.05]) C.push(poni(materia(pezzo(4.06, 0.014, 0.012, 0.004), S.filo ?? INOX, metallo(0.3)), [0, y, z])); for (const l of [-1, 1]) C.push(poni(materia(pezzo(0.012, 0.014, 2.95, 0.004), S.filo ?? INOX, metallo(0.3)), [l * 2.016, y, -0.58])) } yield
  const letto = F.cassa([0, 0.1, 0], [1.96, 0.16, 1.42], 0.1), g = scolpisciPiano((x, y, z) => letto(x, y + 0.06 * (nuvole(x * 0.9 + 3 + n, 1, z * 0.9, 2) - 0.5), z) + 0.035 * (nuvole(x * 2.1 + n, y * 2.1, z * 2.1, 3) - 0.5), [-2.1, -0.15, -1.6], [2.1, 0.4, 1.6], 0.055); let r = g.next(); while (!r.done) { yield; r = g.next() }
  const N = [poni(materia(r.value, bianco, { tipo: 'pasta', ruvido: 0.82, scala: 0.35 }), [0, 2.74, -0.58])]; yield* cumuli(N, n); U.neve = fondiMaterie(N); for (let i = 0; i < 14; i++) ghiacciolo(G, i * 3 + n * 40, -1.9 + i * 0.29 + 0.1 * caso(i + n), 2.45, 0.888)
}
/** Il tetto di telo: una tenda cerata a due punte tesa sui pali, che si insella sotto la neve, coi bordi a festone e i tiranti. */
function* telo(S, C, D, G, U, n) {
  const st = lin(S.stoffa), bi = [0.8, 0.75, 0.64], alt = (x, z) => 2.5 + 0.62 * (1 - Math.min(1, Math.abs(x) / 2.06)) ** 1.35 - 0.06 * Math.sin(Math.min(1, Math.abs(x) / 2.06) * PI) * (0.6 + 0.4 * Math.cos(z * 4.4)) - 0.1 * Math.min(1, Math.abs(x) / 2.06) ** 3
  C.push(materia(velo((u, v) => { const x = (u - 0.5) * 4.12, z = 0.86 - v * 2.9; return [x, alt(x, z), z] }, 120, 70, false), (x, y, z) => { const k = Math.floor((x + 9) / 0.257) & 1, o = 0.85 + 0.25 * nuvole(x * 12, z * 12, 3, 3); return (k ? st : bi).map((c) => c * o) }, { ruvido: 0.86, doppio: true })); yield
  for (const z of [0.86, -2.04]) D.push(materia(velo((u, v) => { const x = (u - 0.5) * 4.12, f = Math.abs(Math.sin(u * 16 * PI)); return [x, alt(x, z) - v * (0.07 + 0.06 * f), z + 0.01 * v * Math.sin(u * 50)] }, 220, 6, false), (x, y) => { const k = Math.floor((x + 9) / 0.257) & 1; return k ? st : bi }, { ruvido: 0.86, doppio: true })); for (const l of [-1, 1]) D.push(materia(velo((u, v) => { const z = 0.86 - u * 2.9, f = Math.abs(Math.sin(u * 11 * PI)); return [l * (2.06 + 0.01 * v), alt(2.06, z) - v * (0.07 + 0.06 * f), z] }, 150, 6, false), st, { ruvido: 0.86, doppio: true })); yield
  C.push(legno(0.1, 0.1, 2.86, S.trave, [0, 3.05, -0.58], [0, 0, 0], { seme: 5 + n, lungo: 2, tondo: 0.03 })); for (const z of [0.24, -1.5]) C.push(legno(0.09, 0.78, 0.09, S.trave, [0, 2.7, z], [0, 0, 0], { seme: 6 + n, lungo: 1, tondo: 0.025 })); for (const l of [-1, 1]) for (const z of [0.8, -1.95]) D.push(materia(filo([[l * 2.05, alt(2.05, z), z], [l * 2.09, 1.4, z + 0.02], [l * 2.13, 0.02, z + 0.04]], 0.006, 6, 10), '#c9b48a', { ruvido: 0.9 }))
  const N = []; for (const l of [-1, 1]) { const g = scolpisciPiano((x, y, z) => { const X = x + l * 1.12, h = y - alt(X, z - 0.58), q = 0.13 * Math.max(0, 1 - ((x / 0.92) ** 4 + (z / 1.32) ** 4)) * (0.5 + nuvole(x * 2.2 + n, z * 2.2, l + 3, 3)); return Math.max(h - q - 0.03, 0.035 - h) * 0.8 }, [-1.0, 2.3, -1.45], [1.0, 3.3, 1.45], 0.055); let r = g.next(); while (!r.done) { yield; r = g.next() } N.push(poni(materia(r.value, bianco, { tipo: 'pasta', ruvido: 0.82, scala: 0.35 }), [l * 1.12, 0, -0.58])) }
  yield* cumuli(N, n); U.neve = fondiMaterie(N)
}
/** L'erba secca che spunta dal tetto sotto la neve, a ciuffi lungo i bordi. */
function erba(D, y, X) { for (let i = 0; i < 150; i++) { const l = i & 1 ? 1 : -1, davanti = i % 3 === 0, x = davanti ? l * X * caso(i * 3) : l * (X + 0.05 * caso(i)), z = davanti ? 0.84 + 0.05 * caso(i * 5) : 0.8 - 2.7 * caso(i * 7), h = 0.08 + 0.1 * caso(i * 9), k = 0.7 + 0.6 * caso(i * 11), a = caso(i * 13) * TAU; D.push(materia(filo([[x, y(x) + 0.0, z], [x + 0.02 * Math.cos(a), y(x) + h * 0.7, z + 0.02 * Math.sin(a)], [x + 0.08 * Math.cos(a), y(x) + h, z + 0.08 * Math.sin(a)]], 0.0032, 5, 5), [0.34 * k, 0.27 * k, 0.1 * k], { ruvido: 0.95 })) } }
/** Il tendone a righe davanti, teso su due bracci di ferro, col bordo a festoni che si muove di stoffa vera. */
function tendone(S, C, D) {
  const st = lin(S.stoffa), bi = [0.86, 0.83, 0.75], W = 1.54, righe = 14, z0 = 0.93, z1 = 1.5, y0 = 2.19, y1 = 1.99
  D.push(materia(velo((u, v) => { const x = (u - 0.5) * 2 * W, giu = Math.max(0, v - 0.72) / 0.28, t = Math.min(1, v / 0.72), f = Math.abs(Math.sin(u * righe * PI)); return [x, y0 + (y1 - y0) * t - 0.022 * Math.sin(t * PI) * (0.7 + 0.3 * f) - giu * (0.055 + 0.055 * f), z0 + (z1 - z0) * t + 0.012 * giu + 0.007 * Math.sin(u * 61) * giu] }, 230, 24, false), (x, y, z) => { const k = Math.floor((x / (2 * W) + 0.5) * righe) & 1, o = 0.9 + 0.14 * nuvole(x * 30, y * 30, z * 30, 3); return (y < y1 - 0.045 && y > y1 - 0.052 ? st.map((c) => c * 0.6) : k ? st : bi).map((c) => c * o) }, { ruvido: 0.9, doppio: true }))
  C.push(materia(filo([[-W + 0.01, y1 - 0.02, z1 - 0.022], [0, y1 - 0.024, z1 - 0.022], [W - 0.01, y1 - 0.02, z1 - 0.022]], 0.011, 10, 12), FERRO, metallo(0.4))); for (const x of [-1.46, 1.46]) C.push(materia(filo([[x, 1.78, 0.31], [x, 1.86, 0.9], [x, y1 - 0.024, z1 - 0.03]], 0.011, 10, 14), FERRO, metallo(0.4)))
}
const bianco = (x, y, z, a, b) => { const k = 0.86 + 0.14 * Math.max(0, b); return [0.9 * k, 0.94 * k, Math.min(1, k + 0.02)] }
/** Un vetro: colore e quanto è pieno. */
function tinta(g, c, a) { const k = g.attributes.position.count, X = new Float32Array(k * 4); for (let i = 0; i < k; i++) { X.set(c, i * 4); X[i * 4 + 3] = a } g.setAttribute('color', new THREE.BufferAttribute(X, 4)); for (const q of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(q)) g.deleteAttribute(q); return g }

/** Le scandole: due file che spuntano sotto la neve, davanti e sui fianchi, storte e consumate. */
function scandole(S, C) {
  const base = lin(S.nome === 'malga' ? '#7f7a72' : '#7b5a3c'); let s = 900
  for (const [z, y, dentro] of [[0.795, 2.352, 0], [0.7, 2.383, 1]]) for (let i = 0, x = -1.95; x < 1.93; i++) { const w = 0.085 + 0.05 * caso(++s), h = 0.17, q = 0.7 + 0.5 * caso(s * 3), d = 0.018 * (caso(s * 5) - 0.5); C.push(poni(materia(pezzo(w - 0.004, 0.011 + 0.005 * caso(s * 7), h, 0.0035), base.map((c) => c * q), { tipo: 'legno', ruvido: 0.85, seme: s, lungo: 2, scala: 1.5 }), [x + w / 2, y + 0.003 * (i & 1), z + d], [-0.17 + 0.05 * (caso(s * 9) - 0.5), 0.03 * (caso(s * 11) - 0.5), 0.03 * (caso(s * 13) - 0.5)])); x += w }
  for (const l of [-1, 1]) for (let i = 0; i < 17; i++) { const z = 0.68 - i * 0.162; C.push(poni(materia(pezzo(0.13, 0.014, 0.156, 0.004), base.map((c) => c * (0.7 + 0.5 * caso(++s))), { tipo: 'legno', ruvido: 0.85, seme: s, lungo: 0, scala: 1.5 }), [l * 1.93, 2.385 + (0.7 - z) * 0.1716, z], [-0.17, 0, -l * 0.06])) }
}
/** Il retro, dalla parte della neve: assi una per una stinte dal tempo, cantonali, zoccolo, lo scuro chiuso, il quadro della corrente col suo tubo, il gancio con la pala. */
function retro(S, C, D, G, n) {
  const Z = -1.576, q = 15, alto = 2.58 / q, grigio = lin('#8b8478'), X = L + 0.02
  for (let i = 0; i < q; i++) { const s = 7000 + n * 90 + i, y = -0.02 + (i + 0.5) * alto, vive = lin(S.assi[(i * 3 + n) & 3]), sp = 0.024 + 0.006 * caso(s), stinto = 0.30 + 0.35 * caso(s * 3), tag = caso(s * 5) > 0.5 ? (caso(s * 7) - 0.5) * 1.5 : null, f = Z - sp
    const col = (x, h) => { const u = Math.max(0, 1 - (y + h) / 0.55), t = 0.78 + 0.30 * nuvole(x * 1.7 + i * 5, h * 22, n, 3), cola = 1 - 0.30 * Math.max(0, nuvole(x * 9 + 3, y * 0.7, n + 5, 2) - 0.45) * 2; return vive.map((c, k) => (c * (1 - stinto) + grigio[k] * stinto) * t * cola * (1 - 0.42 * u)) }
    for (const [a, b] of tag === null ? [[-X, X]] : [[-X, tag - 0.0015], [tag + 0.0015, X]]) C.push(poni(materia(ondula(b - a, alto + 0.012, sp, s), (x, h) => col(x + (a + b) / 2, h), { tipo: 'legno', ruvido: 0.86, seme: s + a }), [(a + b) / 2, y, Z - sp / 2 + 0.004 * (i & 1)], [0.05, 0, 0.0025 * (caso(s * 9) - 0.5)]))
    for (const x of [-X + 0.17, -0.72, 0, 0.72, X - 0.17, ...(tag === null ? [] : [tag - 0.03, tag + 0.03])]) for (const e of [-0.045, 0.045]) D.push(chiodo(x + 0.008 * (caso(s + x + e) - 0.5), y + e, f - 0.0002 - e * 0.05, [PI, 0, 0]))
    if (caso(s * 11) > 0.45) D.push(poni(nodo(0, 0, 0, 0.008 + 0.011 * caso(s * 13), s), [(caso(s * 17) - 0.5) * 2.4, y + 0.02 * (caso(s * 19) - 0.5), f - 0.0016], [0, PI, 0])) }
  for (const l of [-1, 1]) { C.push(legno(0.13, 2.6, 0.028, S.trave, [l * (L + 0.03), 1.29, Z - 0.046], [0, 0, 0], { seme: 7100 + l, lungo: 1, tondo: 0.008, luce: false })); for (let i = 0; i < 6; i++) for (const e of [-0.035, 0.035]) D.push(chiodo(l * (L + 0.03) + e, 0.18 + i * 0.45, Z - 0.0605, [PI, 0, 0], 0.0065)) }
  C.push(legno(2 * L - 0.08, 0.17, 0.03, S.scuro, [0, 0.075, Z - 0.048], [0, 0, 0], { seme: 7110, tondo: 0.008, luce: false }), legno(2 * L - 0.08, 0.026, 0.055, S.scuro, [0, 0.172, Z - 0.05], [-0.25, 0, 0], { seme: 7111, tondo: 0.006, luce: false }))
  // lo scuro a due ante, con le bandelle di ferro e il paletto
  const sx = 0.62, sy = 1.72; for (const l of [-1, 1]) { for (let k = 0; k < 3; k++) C.push(legno(0.098, 0.62, 0.022, S.assi[(k + (l > 0 ? 1 : 0)) & 3], [sx + l * (0.054 + k * 0.1), sy, Z - 0.052], [0, 0, 0.002 * (caso(k + l * 5) - 0.5)], { seme: 7120 + k + l * 4, lungo: 1, tondo: 0.005, luce: false }))
    for (const h of [-0.22, 0.22]) { C.push(legno(0.29, 0.06, 0.018, S.scuro, [sx + l * 0.155, sy + h, Z - 0.071], [0, 0, 0], { seme: 7130 + h * 9 + l, tondo: 0.005, luce: false }), poni(materia(pezzo(0.21, 0.026, 0.005, 0.002), FERRO, metallo(0.55)), [sx + l * 0.225, sy + h, Z - 0.083]), poni(materia(tornio([[0.0095, -0.022], [0.0095, 0.022], [0.0005, 0.024]], { lati: 12, duro: true }), FERRO, metallo(0.5)), [sx + l * 0.333, sy + h, Z - 0.08])); for (const u of [0.15, 0.2, 0.27]) D.push(chiodo(sx + l * u, sy + h, Z - 0.0856, [PI, 0, 0], 0.005)) } }
  for (const [w, h, x, y] of [[0.78, 0.055, 0, 0.345], [0.82, 0.05, 0, -0.35], [0.055, 0.66, -0.37, 0], [0.055, 0.66, 0.37, 0]]) C.push(legno(w, h, y < 0 ? 0.075 : 0.034, S.trave, [sx + x, sy + y, Z - (y < 0 ? 0.066 : 0.05)], [0, 0, 0], { seme: 7140 + x * 9 + y, tondo: 0.007, luce: false }))
  D.push(poni(materia(filo([[-0.07, 0, 0], [0, 0, 0], [0.07, 0, 0]], 0.0065, 10, 6), FERRO, metallo(0.45)), [sx, sy + 0.02, Z - 0.079]), ...[-0.045, 0.045].map((x) => poni(materia(pezzo(0.014, 0.034, 0.02, 0.003), FERRO, metallo(0.5)), [sx + x, sy + 0.02, Z - 0.073])))
  // il quadro stagno, il tubo che scende nella neve e le sue graffette
  const e = -0.86; D.push(poni(materia(pezzo(0.2, 0.27, 0.095, 0.014), '#a9adac', { ruvido: 0.55 }), [e, 1.32, Z - 0.082]), poni(materia(pezzo(0.186, 0.205, 0.022, 0.009), '#b9bdbb', { ruvido: 0.4 }), [e, 1.343, Z - 0.134]), poni(materia(pezzo(0.03, 0.012, 0.012, 0.003), '#3b3e40', { ruvido: 0.5 }), [e + 0.07, 1.27, Z - 0.147]))
  for (const x of [-0.045, 0.02]) D.push(poni(materia(tornio([[0.027, 0], [0.027, 0.02], [0.022, 0.026], [0.0005, 0.027]], { lati: 20, duro: true }), '#2f62a8', { ruvido: 0.45 }), [e + x, 1.196, Z - 0.112], [-PI / 2 - 0.5, 0, 0]))
  C.push(materia(filo([[e, 1.19, Z - 0.075], [e, 0.8, Z - 0.062], [e + 0.004, 0.3, Z - 0.072], [e, -0.35, Z - 0.075]], 0.0115, 12, 14), '#6f7374', { ruvido: 0.6 })); for (const y of [1.05, 0.66, 0.34]) D.push(poni(materia(pezzo(0.05, 0.016, 0.03, 0.004), '#54585a', { ruvido: 0.6 }), [e, y, Z - 0.063]))
  // la pala da neve appesa al suo gancio
  const p = -0.2, P = -1.655; C.push(poni(materia(tornio([[0.0145, -0.55], [0.0155, 0], [0.014, 0.5]], { lati: 14, giri: 8 }), '#b08a5c', { tipo: 'legno', ruvido: 0.6, seme: 7160, lungo: 1 }), [p, 1.42, P]), materia(filo([[p - 0.055, 1.985, P], [p - 0.05, 1.93, P], [p, 1.905, P], [p + 0.05, 1.93, P], [p + 0.055, 1.985, P]], 0.009, 10, 18), '#22262a', { ruvido: 0.6 }), materia(filo([[p - 0.055, 1.985, P], [p, 1.99, P], [p + 0.055, 1.985, P]], 0.0125, 12, 8), '#22262a', { ruvido: 0.55 }))
  const lama = velo((u, v) => { const x = (u - 0.5) * 0.36, k = 1 - 0.25 * Math.max(0, v - 0.7) / 0.3; return [x * k, 0.92 - v * 0.05 - (1 - v) * 0.44, -0.05 * (1 - (2 * u - 1) ** 2) + 0.03 * (1 - v) ** 2] }, 18, 12, false)
  C.push(poni(materia(lama, (x, y) => { const g = nuvole(x * 40, y * 9, 4, 3), k = y < 0.53 ? 0.55 : 0; return [0.42 * (1 - k) + 0.32 * k * g * 2, 0.045 + 0.30 * k * g, 0.03 + 0.30 * k * g] }, { ruvido: 0.42, doppio: true }), [p, 0, P + 0.015]), poni(materia(filo([[-0.05, 1.99, 0.075], [-0.05, 1.955, 0.0], [-0.05, 1.975, -0.03]], 0.006, 10, 12), FERRO, metallo(0.5)), [p + 0.05, -0.02, P]))
}
/** Un'asse segata a mano: il filo di sotto e quello di sopra non sono dritti, la faccia ha i segni della sega. */
function ondula(w, h, d, seme) {
  const N = Math.max(8, Math.round(w * 9)), T = [[-0.5, 0.5], [-0.5, -0.42], [-0.42, -0.5], [0.42, -0.5], [0.5, -0.42], [0.5, 0.5], [-0.5, 0.5]], bordo = (x, l) => 0.0035 * Math.sin(x * 5.1 + seme * l) + 0.0022 * Math.sin(x * 13.7 + seme * 2 * l)
  const P = [], I = []; for (let j = 0; j < T.length - 1; j++) for (let i = 0; i <= N; i++) for (const k of [0, 1]) { const [a, b] = T[j + k], x = (i / N - 0.5) * w; P.push(x, a * h + bordo(x, a < 0 ? 1 : 2), b * d + (b < 0 ? 0.0012 * Math.sin(x * 21 + seme) : 0)) }
  for (let j = 0; j < T.length - 1; j++) for (let i = 0; i < N; i++) { const o = j * (N + 1) * 2 + i * 2; I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2) }
  for (const l of [0, 1]) { const o = P.length / 3; for (const [a, b] of T.slice(0, 6)) P.push((l - 0.5) * w, a * h + bordo((l - 0.5) * w, a < 0 ? 1 : 2), b * d); for (let k = 1; k < 5; k++) I.push(...(l ? [o, o + k + 1, o + k] : [o, o + k, o + k + 1])) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g
}
/** Il fronte del banco, diverso per ogni rifugio. */
function fronte(S, C, D, s, G) {
  if (FRONTI[S.fronte]) return FRONTI[S.fronte](ATTREZZI, S, C, D, G)
  if (S.fronte === 'tronchi') { for (let i = 0; i < 17; i++) { const x = -1.36 + i * 0.17; C.push(poni(materia(tornio([[0.062, 0], [0.066, 0.02], [0.064, 0.45], [0.06, 0.9]], { lati: 22, giri: 14, storto: (a, v, r) => r * (1 + 0.035 * Math.sin(a * 5 + i + v * 3)) }), (x1, y, z) => { const k = 0.55 + 0.6 * nuvole(x1 * 50 + i, y * 6, z * 50, 3); return [0.2 * k, 0.115 * k, 0.062 * k] }, { tipo: 'legno', ruvido: 0.85, seme: s(), lungo: 1, scala: 1.6 }), [x, 0.05, 0.262], [0, i, 0], [1, 1, 0.55])) } return }
  for (const x of [-0.95, 0, 0.95]) {
    C.push(...[-0.42, 0.42].map((q) => legno(0.07, 0.78, 0.022, S.scuro, [x + q, 0.52, 0.27], [0, 0, 0], { seme: s(), lungo: 1, tondo: 0.007 })), ...[-0.355, 0.355].map((q) => legno(0.77, 0.07, 0.022, S.scuro, [x, 0.52 + q, 0.27], [0, 0, 0], { seme: s(), tondo: 0.007 })))
    if (S.fronte === 'cuori') { const f = new THREE.Shape(), r = 0.1; f.moveTo(0, -r); f.bezierCurveTo(-r * 0.2, -r * 0.7, -r * 1.25, -r * 0.1, -r * 1.05, r * 0.45); f.bezierCurveTo(-r * 0.85, r * 1.0, -r * 0.15, r * 0.95, 0, r * 0.45); f.bezierCurveTo(r * 0.15, r * 0.95, r * 0.85, r, r * 1.05, r * 0.45); f.bezierCurveTo(r * 1.25, -r * 0.1, r * 0.2, -r * 0.7, 0, -r); D.push(poni(materia(new THREE.ExtrudeGeometry(f, { depth: 0.008, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.007, bevelSegments: 4, curveSegments: 14 }), '#8c1f1c', { tipo: 'legno', ruvido: 0.5, seme: 3 }), [x, 0.52, 0.262])) }
    else if (S.fronte === 'losanghe') { for (const [w, c, z] of [[0.36, '#7c1a18', 0.262], [0.25, '#e2d6bb', 0.272], [0.14, '#7c1a18', 0.282]]) D.push(poni(materia(pezzo(w, w, 0.02, 0.006), c, { tipo: 'legno', ruvido: 0.5, seme: s() }), [x, 0.52, z], [0, 0, PI / 4])) }
    else if (S.fronte === 'cassette') { for (const y of [0.35, 0.69]) { C.push(legno(0.74, 0.31, 0.02, S.stoffa, [x, y, 0.268], [0, 0, 0], { seme: s(), tondo: 0.012 })); D.push(poni(materia(filo([[-0.05, 0, 0], [-0.045, -0.012, 0.022], [0.045, -0.012, 0.022], [0.05, 0, 0]], 0.0055, 10, 20), FERRO, metallo(0.4)), [x, y + 0.03, 0.279])) } }
    else for (let i = 0; i < 38; i++) { const q = i * 2.4, r = 0.026 + 0.021 * caso(i * 3 + x); D.push(testata(r, [x + 0.3 * Math.sqrt(i / 38) * Math.cos(q) * 1.12, 0.52 + 0.3 * Math.sqrt(i / 38) * Math.sin(q), 0.262], [PI / 2, 0, 0], i + x, i % 3 ? '#cfa06a' : '#b67f4a', 1, 1, 0.01)) }
  }
}

function bottiglia(s, x, y, z, D, G, K) {
  const T = FORME[(s * 7 + Math.floor(caso(s * 2.3) * 11)) % 11], h = 0.235 + 0.075 * caso(s * 3), r = h * 0.29, R = T.map(([a, b]) => [a * r * 0.72, b * h]), [vc, va] = VETRO[Math.floor(caso(s * 13 + 2) * 8)], v = lin(vc), scuro = va > 0.5, pieno = 0.25 + 0.6 * caso(s * 17), quota = pieno * h * 0.72, om = ombra(x, y, z)
  G.push(tinta(poni(tornio([[0.0005, 0.006], ...R, [R.at(-1)[0] * 0.75, h], [R.at(-1)[0] * 0.72, h - 0.012]], { lati: 28, giri: 40 }), [x, y, z]), v.map((c) => c * om), va))
  const dentro = [[0.0005, 0.008]]; for (const [a, b] of R) if (b + 0.006 < quota) dentro.push([a - 0.0026, b + 0.006]); const ra = R.findIndex(([, b]) => b >= quota), [a0, b0] = R[ra - 1], [a1, b1] = R[ra], ro = a0 + (a1 - a0) * (quota - b0) / (b1 - b0) - 0.0026; dentro.push([ro, quota - 0.001], [ro * 0.98, quota], [0.0005, quota])
  const cc = lin(DENTRO[Math.floor(caso(s * 23) * 8)]).map((c) => c * om * (scuro ? 0.35 : 1)); D.push(poni(materia(tornio(dentro, { lati: 22, duro: true }), (a, b) => (b > quota - 0.0015 ? cc.map((c) => Math.min(1, c * 1.5 + 0.03)) : cc), { tipo: 'vetro', ruvido: 0.06 }), [x, y, z]))
  const col = R.at(-1)[0]; if (s % 3) D.push(poni(materia(tornio([[col * 0.72, h - 0.012], [col * 0.76, h], [col * 0.98, h + 0.002], [col, h + 0.014], [col * 0.86, h + 0.018], [0.0005, h + 0.0185]], { lati: 18, giri: 18 }), (a, b, c) => { const k = (0.6 + 0.6 * nuvole(a * 500 + s, b * 500, c * 500, 2)) * om; return [0.56 * k, 0.36 * k, 0.18 * k] }, { ruvido: 0.85 }), [x, y, z])); else D.push(poni(materia(tornio([[col * 1.06, h * 0.9], [col * 1.1, h * 0.91], [col * 1.1, h + 0.001], [col * 0.95, h + 0.004], [0.0005, h + 0.0045]], { lati: 24, giri: 20 }), lin(['#7c1518', '#b58a35', '#1d2530'][s % 9 / 3 | 0]).map((c) => c * om), { ruvido: 0.35, metallo: s % 2 }), [x, y, z]))
  // l'etichetta: un foglio della carta stampata, avvolto
  const i = R.findIndex(([, b]) => b > h * 0.2), e = Math.min(R[1][0], R[i][0]) + 0.0009, alta = Math.min(h * 0.36, (R[i][1] - 0.03) || 0.06), k = Math.floor(caso(s * 31) * 12), dritto = Math.abs(R[1][0] - R[i][0]) < 0.004; if (dritto) K.push(carta(velo((u, w) => { const a = PI / 2 + (0.5 - u) * 1.9; return [Math.cos(a) * e, 0.022 + w * alta, Math.sin(a) * e] }, 14, 1, false), [x, y, z], (caso(s * 37) - 0.5) * 0.7, [(k % 4) / 8, Math.floor(k / 4) / 6, 1 / 8, 1 / 6], om))
}
/** Un pezzo di carta: uv nel foglio stampato, riquadro [u, v, largo, alto] dal basso. */
function carta(g, dove, giro, [u, v, w, h], luce = 1) { const T = g.attributes.uv; for (let i = 0; i < T.count; i++) T.setXY(i, u + T.getX(i) * w, v + T.getY(i) * h); poni(g, dove, [0, giro, 0]); const k = T.count, X = new Float32Array(k * 3).fill(luce); g.setAttribute('color', new THREE.BufferAttribute(X, 3)); return g }
/** Il foglio stampato: dodici etichette inventate a sinistra in basso, la lavagna col menù a destra. */
export function foglio(n, nome) {
  const c = document.createElement('canvas'), W = (c.width = c.height = 1536), x = c.getContext('2d'), w = W / 8, h = W / 6, NOMI = ['Genziana', 'Cirmolo', 'Mirtillo', 'Erbe', 'Sambuco', 'Miele', 'Pino mugo', 'Lagrein', 'Pera', 'Ginepro', 'Amaro', 'Kümmel'], CARTA = ['#efe6cf', '#f4f0e4', '#dfd0a8', '#1f2a24', '#f1ead8', '#7c1a1c'], SEGNO = ['#7c1a1c', '#2c4a34', '#23365a', '#e8d9a8', '#4a2a16', '#f0dfae']
  NOMI.forEach((q, i) => { const X = (i % 4) * w, Y = W - (Math.floor(i / 4) + 1) * h, a = CARTA[(i + n) % 6], b = SEGNO[(i + n) % 6]; x.fillStyle = a; x.fillRect(X, Y, w, h); for (let k = 0; k < 160; k++) { x.fillStyle = `rgba(90,60,20,${0.05 * caso(k + i)})`; x.fillRect(X + caso(k * 3 + i) * w, Y + caso(k * 5 + i) * h, 8 * caso(k), 5 * caso(k * 7)) } x.strokeStyle = b; x.lineWidth = 4; x.strokeRect(X + 9, Y + 9, w - 18, h - 18); x.lineWidth = 1.5; x.strokeRect(X + 16, Y + 16, w - 32, h - 32); x.fillStyle = b
    x.beginPath(); const mx = X + w / 2, my = Y + h * 0.36; if (i % 3 === 0) { x.moveTo(mx - 52, my + 28); x.lineTo(mx - 14, my - 34); x.lineTo(mx + 4, my - 6); x.lineTo(mx + 20, my - 24); x.lineTo(mx + 52, my + 28) } else if (i % 3 === 1) for (let k = 0; k < 6; k++) { const q1 = k * PI / 3; x.moveTo(mx, my); x.ellipse(mx + 19 * Math.cos(q1), my + 19 * Math.sin(q1), 18, 8, q1, 0, TAU) } else for (let k = 0; k < 4; k++) { x.moveTo(mx, my - 38 + k * 14); x.lineTo(mx - 14 - k * 9, my - 12 + k * 14); x.lineTo(mx + 14 + k * 9, my - 12 + k * 14) } x.fill()
    x.textAlign = 'center'; x.font = `italic 700 ${q.length > 7 ? 32 : 39}px Georgia, serif`; x.fillText(q, mx, Y + h * 0.72, w - 40); x.font = '600 15px Georgia, serif'; x.fillText('FATTO IN CASA', mx, Y + h * 0.84) })
  // sopra, i cartellini della merce: carta chiara, cornice, il nome scritto a mano
  CARTELLINI.forEach((q, i) => { const H = h / 2, X = (i % 4) * w, Y = W / 2 - (Math.floor(i / 4) + 1) * H; x.fillStyle = ['#f3ead2', '#efe2c4', '#f6f0e0'][i % 3]; x.fillRect(X, Y, w, H); for (let k = 0; k < 60; k++) { x.fillStyle = `rgba(110,75,30,${0.05 * caso(k + i * 7)})`; x.fillRect(X + caso(k * 3 + i) * w, Y + caso(k * 5 + i) * H, 9 * caso(k), 5 * caso(k * 7)) } x.strokeStyle = '#7c2a1c'; x.lineWidth = 4; x.strokeRect(X + 8, Y + 8, w - 16, H - 16); x.fillStyle = '#2e2018'; x.textAlign = 'center'; x.font = `italic 700 ${q.length > 8 ? 33 : 42}px Georgia, serif`; x.fillText(q, X + w / 2, Y + H * 0.5, w - 28); x.font = '700 34px Georgia, serif'; x.fillStyle = '#8c1f1c'; x.fillText(`${4 + (i * 7) % 13}`, X + w / 2, Y + H * 0.82) })
  dipingiLavagna(c, nome, false, n)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}

/** Il menù e le etichette sono già dipinti. Al cambio di nome si rifà solo
 * la testata, con lo stesso fondo di gesso, sulla tela già in uso. */
export function rinominaLavagna(mappa, nome) {
  dipingiLavagna(mappa.image, nome, true)
  mappa.needsUpdate = true
}

function dipingiLavagna(c, nome, soloTitolo, n) {
  const x = c.getContext('2d'), W = c.width, X = W / 2, V0 = 0, H = W
  if (soloTitolo) {
    x.save(); x.beginPath(); x.rect(X, 0, X, 232); x.clip()
  }
  x.fillStyle = '#20282a'; x.fillRect(X, V0, X, H); for (let k = 0; k < 420; k++) { x.strokeStyle = `rgba(225,232,228,${0.035 * caso(k)})`; x.lineWidth = 14 * caso(k * 3); x.beginPath(); const a = X + caso(k * 5) * X, b = caso(k * 7) * H; x.moveTo(a, b); x.lineTo(a + 170 * (caso(k * 9) - 0.5), b + 60 * (caso(k * 11) - 0.5)); x.stroke() }
  const gesso = (t, a, b, f, col, al = 'left', largo = 620) => { x.textAlign = al; x.font = f; x.fillStyle = col; x.globalAlpha = 0.86; x.fillText(t, a, b, largo); x.globalAlpha = 0.25; x.fillText(t, a + 1.5, b + 1, largo); x.globalAlpha = 1 }
  gesso(nome, X * 1.5, 150, 'italic 700 96px Georgia, serif', '#f5e7c0', 'center', 690); x.strokeStyle = '#d9c890'; x.lineWidth = 5; x.beginPath(); x.moveTo(X + 120, 196); x.quadraticCurveTo(X * 1.5, 222, W - 120, 192); x.stroke()
  if (soloTitolo) { x.restore(); return }
  // prima la cucina della casa, in giallo; sotto la riga quello che si ordina, col suo prezzo vero
  const voci = vociLavagna(n, CIBI, cartaDi), casa = voci.filter((q) => q[2]).length, passo = Math.min(128, (H - 480) / (voci.length - 1 + (casa ? 0.5 : 0))), corpo = Math.min(62, passo * 0.56)
  voci.forEach(([q, prezzo, sua], i) => { const y = 306 + (i + (casa && !sua ? 0.5 : 0)) * passo; gesso(q, X + 62, y, `600 ${corpo}px Georgia, serif`, sua ? '#f2d08a' : ['#f3f1e6', '#e8efe9'][i % 2], 'left', 520); gesso(`${prezzo}`, W - 62, y, `700 ${corpo + 4}px Georgia, serif`, '#f2c25e', 'right'); x.fillStyle = 'rgba(240,240,230,.4)'; for (let d = 0; d < 4; d++) x.fillRect(W - 180 + d * 17, y - 8, 6, 6) })
  if (casa) { const y = 306 + (casa - 0.35) * passo; x.strokeStyle = 'rgba(217,200,144,.55)'; x.lineWidth = 3; x.beginPath(); x.moveTo(X + 62, y); x.quadraticCurveTo(X * 1.5, y + 7, W - 62, y - 3); x.stroke() }
  gesso('Prosit!', X * 1.5, H - 70, 'italic 700 82px Georgia, serif', '#e98b7a', 'center')
}

// ───────── Quello che sta attorno a chi serve
/** Una finestrella con le tendine a quadri e la neve sul davanzale. */
function finestra(S, D, G, luci) {
  const x = -0.62, y = 2.08, z = -1.5, w = 0.42, h = 0.46; luci.push([poni(new THREE.PlaneGeometry(w - 0.03, h - 0.03).toNonIndexed(), [x, y, z + 0.012]), [0.62, 0.78, 1]]); { const g = luci.at(-1)[0]; g.setIndex([0, 1, 2, 3, 4, 5]) }
  for (const [a, b, c, d] of [[0, h / 2, w + 0.07, 0.05], [0, -h / 2, w + 0.07, 0.05], [0, 0, w, 0.018]]) D.push(legno(c, d, 0.04, S.trave, [x + a, y + b, z + 0.02], [0, 0, 0], { seme: 3 + b * 9, tondo: 0.006 })); for (const a of [-w / 2, w / 2, 0]) D.push(legno(a ? 0.05 : 0.018, h, 0.04, S.trave, [x + a, y, z + 0.02], [0, 0, 0], { seme: 5 + a * 9, tondo: 0.006 }))
  const st = lin(S.stoffa); for (const l of [-1, 1]) D.push(spegne(poni(materia(velo((u, v) => [l * (0.04 + 0.17 * u * (0.45 + 0.55 * v ** 0.6)) + l * 0.02, (v - 0.5) * 0.42, 0.012 * Math.sin(u * 32) * (0.5 + 0.5 * v)], 60, 24, false), (a, b) => { const q = (Math.sin(a * 330) > 0 ? 1 : 0) + (Math.sin(b * 200) > 0 ? 1 : 0); return q === 2 ? st : q ? misto(st, [0.8, 0.77, 0.7], 0.55) : [0.8, 0.77, 0.7] }, { ruvido: 0.95, doppio: true }), [x, y + 0.02, z + 0.062]), 1.2)); D.push(materia(filo([[x - 0.26, y + 0.24, z + 0.062], [x, y + 0.238, z + 0.062], [x + 0.26, y + 0.24, z + 0.062]], 0.006, 10, 8), OTTONE, metallo(0.3)))
}
/** La legna per la stufa, sotto il ripiano e di lato. */
function catasta(D) { let s = 40; for (let j = 0; j < 5; j++) for (let i = 0; i < 5 - (j >> 1); i++) { const r = 0.036 + 0.012 * caso(++s), x = 0.86 + i * 0.096 + (j & 1) * 0.045, y = RIPIANO + 0.045 + j * 0.077; D.push(spegne(poni(materia(tornio([[r, -0.12], [r, 0.12]], { lati: 18, duro: true, storto: (a, v, q) => q * (1 + 0.1 * Math.sin(a * 3 + s)) }), (a, b, c) => { const k = 0.4 + 0.8 * nuvole(a * 60 + s, b * 14, c * 60, 3); return [0.19 * k, 0.12 * k, 0.075 * k] }, { tipo: 'legno', ruvido: 0.9, seme: s, lungo: 1 }), [x, y, -1.38], [PI / 2, 0, 0])), testata(r, [x, y, -1.26], [PI / 2, 0, 0], s, '#d0a068')) } }
/** I bicchieri a testa in giù sotto l'architrave, e il ripiano di quelli puliti. */
function bicchieri(D, G, appesi = true) {
  if (appesi) { const calice = [[0.032, 0], [0.033, 0.0015], [0.006, 0.006], [0.0038, 0.02], [0.0038, 0.062], [0.012, 0.07], [0.033, 0.092], [0.036, 0.115], [0.0315, 0.15], [0.0305, 0.15], [0.035, 0.115], [0.031, 0.093], [0.001, 0.074]]; for (let i = 0; i < 9; i++) G.push(tinta(poni(tornio(calice, { lati: 28, giri: 40 }), [0.52 + i * 0.088, 2.232, -0.1 - 0.09 * (i & 1)], [PI, 0, 0]), [0.93, 0.97, 1], 0.05)); for (const z of [-0.075, -0.125, -0.165, -0.215]) D.push(materia(filo([[0.46, 2.236, z], [0.87, 2.236, z], [1.28, 2.236, z]], 0.004, 8, 6), OTTONE, metallo(0.3))) }
  const tumbler = [[0.027, 0], [0.029, 0.002], [0.034, 0.09], [0.0325, 0.09], [0.0275, 0.008], [0.001, 0.007]]; for (let i = 0; i < 12; i++) G.push(tinta(poni(tornio(tumbler, { lati: 26, giri: 26 }), [-0.42 + (i % 6) * 0.078, RIPIANO + 0.001, -1.3 - 0.085 * Math.floor(i / 6)]), [0.93, 0.97, 1], 0.06))
}
function tazze(S, D) {
  D.push(materia(filo([[-1.33, 2.2, 0.06], [-0.4, 2.196, 0.06], [0.4, 2.196, 0.06]], 0.009, 10, 16), FERRO, metallo(0.35)))
  for (let i = 0; i < 7; i++) { const x = -1.2 + i * 0.245, c = lin(S.tazze[i % 3]), g = 0.5 * (caso(i + 3) - 0.5), r = [0, g, -0.5 + 0.1 * caso(i)], o = lin('#1d1f24')
    D.push(poni(materia(tornio([[0.001, 0.002], [0.032, 0.001], [0.036, 0.006], [0.039, 0.078], [0.041, 0.083], [0.0385, 0.083], [0.036, 0.074], [0.0335, 0.008], [0.001, 0.006]], { lati: 40, giri: 56 }), (a, b, z) => { const k = nuvole(a * 70 + i, b * 70, z * 70, 3); return b > 0.0775 || k > 0.8 || b < 0.004 && k > 0.6 ? o : c }, { ruvido: 0.16 }), [x, 2.075, 0.06], r), poni(materia(filo([[0.036, 0.064, 0], [0.062, 0.062, 0], [0.066, 0.036, 0], [0.037, 0.018, 0]], 0.0045, 10, 26), c, { ruvido: 0.16 }), [x, 2.075, 0.06], r), poni(materia(filo([[0, 0.11, 0], [0.012, 0.128, 0], [0.004, 0.14, 0], [-0.004, 0.125, 0]], 0.0025, 8, 16), FERRO, metallo(0.4)), [x + 0.045, 2.045, 0.06])) }
}
/** Il paiolo di rame martellato col vin brulé: arance, cannella, anice, chiodi di garofano, e il mestolo. */
function paiolo(D) {
  const p = [-1.04, 1.05, -0.03], rame = (a, b, c) => { const m = nuvole(a * 14, b * 14, c * 14, 3), f = Math.max(0, 1 - (b - 0.01) * 14) * 0.6; return [0.86 * (0.72 + 0.4 * m) * (1 - f), 0.36 * (0.7 + 0.45 * m) * (1 - f), 0.17 * (0.7 + 0.4 * m) * (1 - f)] }
  D.push(poni(materia(tornioPieno([[0.001, 0.004], [0.09, 0.006], [0.145, 0.045], [0.168, 0.11], [0.162, 0.19], [0.17, 0.222], [0.182, 0.228], [0.18, 0.236], [0.165, 0.23], [0.155, 0.19], [0.16, 0.11], [0.12, 0.05], [0.001, 0.03]], { lati: 144, giri: 74, storto: (a, v, r) => r * (1 + (v > 0.05 && v < 0.36 ? 0.0055 * Math.sin(a * 24 + Math.floor(v * 58 / PI) * PI) * Math.abs(Math.sin(v * 58)) : 0)) }), rame, metallo(0.22)), p))
  D.push(poni(materia(velo((u, v) => { const a = -u * TAU, r = 0.157 * v; return [Math.cos(a) * r, 0.183 + 0.0012 * Math.sin(r * 160 + a) + (v > 0.97 ? 0.002 : 0), Math.sin(a) * r] }, 60, 26), (a, b, c) => { const k = Math.hypot(a, c) / 0.157; return k > 0.94 ? [0.3, 0.05, 0.09] : [0.075, 0.004, 0.014] }, { ruvido: 0.05 }), p))
  D.push(poni(poni(materia(filoPieno([[-0.186, -0.012, 0], [-0.178, 0.05, 0], [-0.12, 0.14, 0], [0, 0.178, 0], [0.12, 0.14, 0], [0.178, 0.05, 0], [0.186, -0.012, 0]], 0.0062, 9, 40), FERRO, metallo(0.4)), [0, 0, 0], [-0.95, 0, 0]), [p[0], p[1] + 0.228, p[2]], [0, 0.3, 0]), ...[-1, 1].map((l) => poni(materia(filoPieno([[l * 0.17, -0.03, 0], [l * 0.19, -0.022, 0], [l * 0.192, 0.004, 0], [l * 0.18, 0.016, 0], [l * 0.17, 0.006, 0]], 0.006, 8, 16), FERRO, metallo(0.4)), [p[0], p[1] + 0.225, p[2]], [0, 0.3, 0])), poni(materia(filoPieno([[0.03, 0.12, 0.02], [0.075, 0.24, 0.04], [0.112, 0.34, 0.057], [0.128, 0.382, 0.065], [0.145, 0.396, 0.073], [0.16, 0.388, 0.08], [0.164, 0.37, 0.082]], 0.0052, 10, 44), INOX, metallo(0.2)), p))
  for (let i = 0; i < 5; i++) { const a = i * 1.7, r = 0.085 + 0.03 * caso(i); D.push(poni(materia(tornio([[0.001, -0.003], [0.036, -0.003], [0.04, 0], [0.036, 0.003], [0.001, 0.003]], { lati: 48, giri: 26 }), (x, y, z) => { const k = Math.hypot(x, z), q = Math.atan2(z, x); return k > 0.0365 ? lin('#d9660a') : k > 0.033 ? lin('#f7dfa6') : Math.abs(Math.sin(q * 4.5)) < 0.13 || k < 0.003 ? lin('#f9dc98') : misto(lin('#e8860f'), lin('#ffb22e'), nuvole(x * 200, 1, z * 200, 2)) }, { ruvido: 0.2 }), [p[0] + r * Math.cos(a), 1.2365, p[2] + r * Math.sin(a)], [0.08, i, 0.07])) }
  for (let i = 0; i < 4; i++) D.push(poni(materia(velo((u, v) => { const a = u * TAU * 1.35, r = 0.0055 - 0.0024 * u; return [Math.cos(a) * r, Math.sin(a) * r, (v - 0.5) * 0.085] }, 26, 8, false), (x, y, z) => { const k = 0.7 + 0.5 * nuvole(x * 300, y * 300, z * 40, 2); return [0.3 * k, 0.125 * k, 0.045 * k] }, { ruvido: 0.8, doppio: true }), [p[0] + 0.05 * Math.cos(i * 1.9 + 1), 1.238, p[2] + 0.06 * Math.sin(i * 1.9 + 1)], [0.03, i * 1.1, 0]))
  for (let i = 0; i < 3; i++) for (let k = 0; k < 8; k++) { const a = k * PI / 4; D.push(poni(materia(pallina((x) => 0.0035 * (1 + 1.6 * Math.max(0, x)), 10, 8), '#4a2410', { ruvido: 0.6 }), [p[0] + 0.1 * Math.cos(i * 2.2 + 0.7) + 0.0075 * Math.cos(a), 1.237, p[2] + 0.1 * Math.sin(i * 2.2 + 0.7) + 0.0075 * Math.sin(a)], [0, -a, 0])) }
}
const COSE = {
  /** Le tre spine. La leva di sinistra rimane una maglia a parte per l'oste. */
  spina(D, G, K, S) { spinaChiosco(D,S,K0) },
  /** La macchina del caffè sul ripiano dietro, coi gruppi, la lancia del vapore e le tazzine in cima. */
  caffe(D, G, K, S) { caffeChiosco(D, S, { velo, filo, tornio }, [0.95, RIPIANO, -1.33]) },
  /** La vecchia cassa coi tasti tondi. */
  cassa(D, G, K, S) { cassaChiosco(D, S, { velo, filo, tornio }, [1.27, 1.052, -0.13], [0, 0.18 + PI, 0]) },
  /** Il cestino di vimini col pane. */
  *pane(D, G, K, S) {
    const p = [-0.66, 1.052, -0.2]; for (let j = 0; j < 9; j++) { const y = 0.006 + j * 0.0095, r = 0.1 + 0.0036 * j; D.push(poni(materia(filo(Array.from({ length: 40 }, (_, i) => { const a = i / 39 * TAU; return [Math.cos(a) * (r + 0.0045 * Math.sin(a * 14 + (j & 1) * PI)) * 1.18, y, Math.sin(a) * (r + 0.0045 * Math.sin(a * 14 + (j & 1) * PI)) * 0.86] }), 0.0046, 7, 110), (x, y2, z) => { const k = 0.65 + 0.5 * nuvole(x * 40, y2 * 90 + j, z * 40, 2); return [0.52 * k, 0.31 * k, 0.13 * k] }, { ruvido: 0.7 }), p)) } for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; D.push(poni(materia(filo([[Math.cos(a) * 0.118, 0, Math.sin(a) * 0.086], [Math.cos(a) * 0.16, 0.093, Math.sin(a) * 0.117]], 0.0034, 6, 4), '#a8743a', { ruvido: 0.7 }), p)) }
    const st = lin(S.stoffa); D.push(poni(materia(velo((u, v) => { const a = -u * TAU, r = 0.03 + 0.15 * v + 0.012 * Math.sin(a * 7) * v; return [Math.cos(a) * r * 1.1, 0.03 + 0.075 * v ** 2 + (v > 0.85 ? -0.12 * (v - 0.85) : 0) + 0.008 * Math.sin(a * 11), Math.sin(a) * r * 0.82] }, 90, 26), (x, y, z) => { const q = (Math.sin(x * 260) > 0.3 ? 1 : 0) + (Math.sin(z * 260) > 0.3 ? 1 : 0); return q === 2 ? st : q ? misto(st, [0.82, 0.79, 0.71], 0.5) : [0.82, 0.79, 0.71] }, { ruvido: 0.95, doppio: true }), p))
    for (const [i, [x, y, z, s, t]] of [[-0.05, 0.095, 0.02, 1, 0], [0.055, 0.1, 0.015, 0.95, 1], [0, 0.115, -0.04, 1.05, 0], [0.005, 0.15, 0.01, 0.9, 1]].entries()) { yield; D.push(poni(materia(scolpisci((a, b, c) => { const e = Math.sqrt((a / 0.062) ** 2 + (b / 0.034) ** 2 + (c / 0.044) ** 2) * 0.034 - 0.034, tagli = b > 0 ? 0.0045 * Math.exp(-90 * ((((a + 0.2 * c) * 1000 / 26 + 0.5) % 1 + 1) % 1 - 0.5) ** 2) : 0; return e + tagli + 0.004 * (nuvole(a * 60 + i, b * 60, c * 60, 3) - 0.5) }, [-0.075, -0.045, -0.055], [0.075, 0.045, 0.055], 0.0042), (a, b, c) => { const k = nuvole(a * 90 + i, b * 90, c * 90, 3), q = Math.max(0, Math.min(1, b * 26 + 0.45)), f = nuvole(a * 240, b * 240 + i, c * 240, 2) > 0.66 ? 1 : 0; return misto(misto([0.48, 0.24, 0.085], t ? [0.15, 0.065, 0.025] : [0.34, 0.135, 0.035], q * (0.5 + 0.6 * k)), [0.78, 0.7, 0.58], f * 0.5) }, { tipo: 'pasta', ruvido: 0.68 }), [p[0] + x, p[1] + y, p[2] + z], [0.1 * i, i * 0.8, 0.12], [s, s, s])) }
  },
  /** Lo speck appeso: la baffa scura con lo spago, e una già tagliata. */
  *speck(D) {
    for (const [i, [x, z, s, taglio]] of [[1.32, -0.42, 1, 0], [1.14, -0.5, 0.86, 1]].entries()) { yield; D.push(poni(materia(scolpisci((a, b, c) => { const e = F.cassa([0, 0, 0], [0.075 * (1 + 0.5 * b), 0.17, 0.024], 0.03)(a, b, c) + 0.012 * (nuvole(a * 14 + i, b * 14, c * 14, 3) - 0.5); return taglio ? Math.max(e, -b - 0.09) : e }, [-0.12, -0.21, -0.06], [0.12, 0.21, 0.06], 0.0085), (a, b, c, u, v) => { if (taglio && v < -0.8) { const g = nuvole(a * 60, 1, c * 160, 3); return g > 0.55 ? [0.8, 0.66, 0.53] : [0.42, 0.075, 0.06] } const k = nuvole(a * 40 + i, b * 40, c * 40, 4), r = nuvole(a * 130, b * 130, c * 130 + i, 2); return r > 0.7 ? [0.26, 0.16, 0.08] : [0.13 * k + 0.045, 0.055 * k + 0.018, 0.03 * k + 0.01] }, { tipo: 'pasta', ruvido: 0.62 }), [x, 1.93, z], [0.05, 0.35 + i, 0.03], [s, s, s]), materia(filo([[x, 2.08, z], [x + 0.008, 2.16, z], [x, 2.24, z + 0.02], [x - 0.008, 2.16, z], [x, 2.08, z]], 0.0022, 6, 30), '#d8c79c', { ruvido: 0.95 })) }
  },
  /** Una fila di salamini e lo speck. */
  *salumi(D, ...q) {
    yield* COSE.speck(D, ...q); yield; for (let k = 0; k < 2; k++) for (let i = 0; i < 6; i++) { const x = 0.76 + k * 0.14, y = 2.12 - i * 0.075, l = i & 1 ? 1 : -1; D.push(poni(materia(tornio([[0.0008, -0.052], [0.006, -0.048], [0.0145, -0.036], [0.016, 0], [0.0145, 0.036], [0.006, 0.048], [0.0008, 0.052]], { lati: 24, giri: 34, storto: (a, v, r) => r * (1 + 0.05 * Math.sin(a * 3 + v * 9 + i)) }), (a, b, c) => { const g = nuvole(a * 180 + i, b * 180, c * 180, 2); return g > 0.62 ? [0.52, 0.26, 0.2] : [0.26 * (0.7 + 0.5 * g), 0.045, 0.03] }, { ruvido: 0.42 }), [x + l * 0.018, y, -0.5], [0.1, i, l * 0.55]), materia(filo([[x - l * 0.012, y + 0.036, -0.5], [x, y + 0.045, -0.5], [x + l * 0.012, y + 0.036, -0.5]], 0.0018, 5, 6), '#d8c79c', { ruvido: 0.95 })) }
  },
  /** Il mazzo di fiori secchi, e uno nel vaso smaltato. */
  fiori(D, G, K, S) {
    const mazzo = (x, y, z, giu, s0) => { for (let i = 0; i < 26; i++) { const s = s0 + i, a = caso(s) * TAU, r = 0.05 * Math.sqrt(caso(s * 3)) + 0.012, l = 0.17 + 0.06 * caso(s * 5), q = giu ? -1 : 1, P = [x + Math.cos(a) * r, y + q * l, z + Math.sin(a) * r]; D.push(materia(filo([[x, y, z], [x + Math.cos(a) * r * 0.35, y + q * l * 0.5, z + Math.sin(a) * r * 0.35], P], 0.0013, 5, 8), '#8a7a3c', { ruvido: 0.9 })); const c = ['#6f4f9c', '#d9b23c', '#b8483e', '#e6dcc0', '#8a5f9c'][s % 5]; if (s % 3) for (let k = 0; k < 7; k++) D.push(poni(materia(pallina(0.0042, 8, 6), c, { ruvido: 0.9 }), [P[0] + 0.004 * Math.cos(k * 2.4), P[1] + q * (k - 3) * 0.0055, P[2] + 0.004 * Math.sin(k * 2.4)])); else D.push(poni(materia(tornio([[0.0006, 0], [0.008, 0.002], [0.0125, 0.009], [0.009, 0.011], [0.0006, 0.012]], { lati: 18, giri: 16, storto: (b, v, w) => w * (1 + 0.25 * Math.sin(b * 9)) }), c, { ruvido: 0.9 }), P, [giu ? PI : 0.2, 0, 0.3 * Math.cos(a)])) } }
    mazzo(-1.36, 2.24, -0.3, true, 10); D.push(materia(filo([[-1.374, 2.21, -0.3], [-1.36, 2.208, -0.286], [-1.346, 2.21, -0.3], [-1.36, 2.212, -0.314], [-1.374, 2.21, -0.3]], 0.0028, 6, 20), S.stoffa, { ruvido: 0.9 })); const v = [0.36, RIPIANO, -1.36]; mazzo(v[0], v[1] + 0.09, v[2], false, 60); D.push(poni(materia(tornio([[0.001, 0.002], [0.036, 0.001], [0.046, 0.03], [0.04, 0.075], [0.03, 0.095], [0.035, 0.11], [0.032, 0.11], [0.026, 0.095], [0.001, 0.09]], { lati: 40, giri: 50 }), (a, b, c) => (b > 0.1 ? [0.03, 0.05, 0.12] : nuvole(a * 90, b * 90, c * 90, 2) > 0.8 ? [0.1, 0.11, 0.12] : lin(S.tazze[1])), { ruvido: 0.18 }), v))
  },
  /** La botticella col rubinetto, sul ripiano. */
  botte(D, G, K, S) {
    const p = [0.42, RIPIANO + 0.15, -1.33]; D.push(poni(materia(tornio([[0.105, -0.16], [0.112, -0.15], [0.137, 0], [0.112, 0.15], [0.105, 0.16]], { lati: 72, giri: 40, storto: (a, v, r) => r * (1 - 0.012 * Math.exp(-900 * (((a * 16 / TAU) % 1 + 1) % 1 - 0.5) ** 2)) }), S.piano, { tipo: 'legno', ruvido: 0.55, seme: 4, lungo: 1 }), p, [PI / 2, 0, 0])); for (const l of [-0.13, -0.065, 0.065, 0.13]) { const r = 0.1375 - 1.4 * l * l; D.push(poni(materia(tornio([[r - 0.001, -0.011], [r + 0.0025, -0.0105], [r + 0.0025, 0.0105], [r - 0.001, 0.011]], { lati: 56, duro: true }), '#4a4c50', metallo(0.42)), [p[0], p[1], p[2] + l], [PI / 2, 0, 0])) } D.push(poni(testata(0.103, [0, 0, 0], [0, 0, 0], 7, '#a87444', 1, 1, 0.002), [p[0], p[1], p[2] + 0.152], [PI / 2, 0, 0]), poni(materia(tornio([[0.011, 0], [0.013, 0.01], [0.009, 0.02], [0.009, 0.05], [0.0005, 0.052]], { lati: 20, giri: 20 }), OTTONE, metallo(0.2)), [p[0], p[1] - 0.06, p[2] + 0.152], [PI / 2, 0, 0]), poni(materia(filo([[0, 0, 0], [0, 0.02, 0], [0.02, 0.026, 0]], 0.004, 10, 10), OTTONE, metallo(0.2)), [p[0], p[1] - 0.052, p[2] + 0.19])); for (const z of [-0.09, 0.09]) D.push(legno(0.24, 0.05, 0.03, S.scuro, [p[0], RIPIANO + 0.024, p[2] + z], [0, 0, 0], { seme: 90 }))
  },
}
const S_ROSSO = '#8c1a1c'
/** Piatti, tovaglioli, strofinaccio appeso, tagliere col coltello, briciole. */
function piccole(S, D) {
  if (S.piatti !== false) for (let i = 0; i < 9; i++) D.push(poni(materia(tornio([[0.001, 0.004], [0.066, 0.003], [0.105, 0.0165], [0.115, 0.02], [0.112, 0.022], [0.07, 0.01], [0.001, 0.0095]], { lati: 56, giri: 26 }), (x, y, z) => { const r = Math.hypot(x, z); return r > 0.1055 && r < 0.1105 && y > 0.017 ? lin(S.stoffa) : [0.88, 0.86, 0.8] }, { ruvido: 0.15 }), [-0.95 + 0.005 * caso(i), RIPIANO + i * 0.0085, -1.31 + 0.005 * caso(i * 3)]))
  for (let i = 0; i < 14; i++) D.push(poni(materia(pezzo(0.12, 0.0022, 0.12, 0.001), i % 7 === 3 ? S.stoffa : '#ece6d6', { ruvido: 0.95 }), [0.66, 1.0535 + i * 0.0023, -0.21], [0, 0.35 + 0.05 * (caso(i * 7) - 0.5), 0]))
  const st = lin(S.stoffa); D.push(poni(materia(velo((u, v) => { const x = (u - 0.5) * 0.3 * (0.72 + 0.28 * v), w = 0.016 * Math.sin(u * 19) * (1 - 0.35 * v); return v < 0.9 ? [x, -0.42 + 0.42 * v / 0.9, 0.018 + w * 0.7] : [x, 0.012 * Math.sin((v - 0.9) * 10 * PI), 0.018 - 0.036 * (v - 0.9) * 10 + w * 0.5] }, 80, 40, false), (x, y) => { const q = (Math.abs(((x * 22) % 1 + 1) % 1 - 0.5) < 0.09 ? 1 : 0) + (y > -0.37 && y < -0.345 || y > -0.335 && y < -0.325 ? 1 : 0); return q ? st : [0.84, 0.81, 0.73] }, { ruvido: 0.95, doppio: true }), [-1.05, 0.86, 0.295 + 0.13]), materia(filo([[-1.24, 0.86, 0.425], [-1.05, 0.858, 0.425], [-0.86, 0.86, 0.425]], 0.007, 10, 8), FERRO, metallo(0.35)), ...[-1.24, -0.86].map((x) => materia(filo([[x, 0.86, 0.425], [x, 0.86, 0.27]], 0.007, 10, 4), FERRO, metallo(0.35))))
  for (let i = 0; i < 26; i++) D.push(poni(materia(pallina(0.0008 + 0.0014 * caso(i * 3), 7, 5), i % 3 ? '#8a5526' : '#c79a5e', { ruvido: 0.9 }), [-0.5 + 0.28 * (caso(i) - 0.5), 1.0532, -0.12 + 0.16 * (caso(i * 7) - 0.5)]))
}
/** La lavagna col menù, appesa di lato, in cornice. */
function lavagna(S, D, K) {
  const w = 0.42, h = 0.84, p = [L + 0.118, 1.52, 0.33], g = -0.0; K.push(carta(velo((u, v) => [(u - 0.5) * w, (v - 0.5) * h, 0], 2, 2, false), [p[0] + 0.16, p[1], p[2]], g, [0.5, 0, 0.5, 1])); for (const [a, b, c, d] of [[0, h / 2 + 0.018, w + 0.08, 0.04], [0, -h / 2 - 0.018, w + 0.08, 0.04]]) D.push(legno(c, d, 0.03, S.trave, [p[0] + 0.16 + a, p[1] + b, p[2] - 0.004], [0, 0, 0], { seme: 81 + b, tondo: 0.007 })); for (const a of [-1, 1]) D.push(legno(0.04, h + 0.07, 0.028, S.trave, [p[0] + 0.16 + a * (w / 2 + 0.018), p[1], p[2] - 0.004], [0, 0, 0], { seme: 84 + a, tondo: 0.007, lungo: 1 })); D.push(legno(w + 0.02, h + 0.02, 0.012, S.scuro, [p[0] + 0.16, p[1], p[2] - 0.012], [0, 0, 0], { seme: 88 }), poni(materia(filo([[-0.15, 0, 0], [0, 0.16, -0.01], [0.15, 0, 0]], 0.0028, 6, 20), '#c9b98e', { ruvido: 0.95 }), [p[0] + 0.16, p[1] + h / 2 + 0.03, p[2]]))
}
/** I ceppi per sedersi, corteccia sotto e anelli sopra, col vello. */
function sedili(C, S) {
  if (S.sedile) { for (const [i, x] of [-1.02, 1.04].entries()) for (const g of SEDILI[S.sedile](ATTREZZI, S, i)) C.push(poni(g, [x, 0, 0.98], [0, x * 0.3, 0])); return }
  for (const x of [-1.02, 1.04]) {
    const s = x * 3; C.push(poni(materia(velo((u, v) => { const a = -u * TAU, r = 0.185 * (1 + 0.05 * Math.sin(a * 3 + s) + 0.07 * (nuvole(Math.cos(a) * 5 + s, v * 2.2, Math.sin(a) * 5, 3) - 0.5) + 0.12 * Math.max(0, 0.12 - v)) + 0.007 * (nuvole(Math.cos(a) * 16 + s, v * 4, Math.sin(a) * 16, 2) - 0.5); return [Math.cos(a) * r, v * 0.55 - 0.06, Math.sin(a) * r] }, 130, 34), (a, b, c) => { const k = nuvole(a * 26 + s, b * 5, c * 26, 3), l = nuvole(a * 9, b * 9 + s, c * 9, 2) > 0.66 ? 0.05 : 0; return [0.2 * k + 0.05 + l, 0.125 * k + 0.03 + l * 1.1, 0.075 * k + 0.018 + l * 0.7] }, { tipo: 'legno', ruvido: 0.9, seme: 51, lungo: 1, scala: 2 }), [x, 0, 0.98]), testata(0.178, [x, 0.488, 0.98], [0, 0, 0], s, '#c08a52'))
    C.push(poni(materia(scolpisci((a, b, c) => Math.sqrt((a / 0.21) ** 2 + (b / 0.045) ** 2 + (c / 0.19) ** 2) * 0.05 - 0.05 + 0.0055 * (nuvole(a * 60 + s, b * 46, c * 46, 3) - 0.5), [-0.26, -0.09, -0.24], [0.26, 0.09, 0.24], 0.013), (a, b, c, u, v) => { const k = 0.62 + 0.38 * Math.max(0, v) * (0.6 + 0.6 * nuvole(a * 70, b * 70, c * 70, 2)); return [0.86 * k, 0.8 * k, 0.68 * k] }, { tipo: 'pasta', ruvido: 0.95 }), [x, 0.508, 0.98], [0, x, 0]))
  }
}
/** Le lanterne di ferro col vetro e la candela. */
function lanterne(D, G) {
  const Fe = metallo(0.42), N = '#25272c'; for (const [x, y, z] of LAMPADE) {
    D.push(poni(materia(tornio([[0.092, -0.012], [0.094, -0.004], [0.06, 0.03], [0.02, 0.055], [0.012, 0.07], [0.0005, 0.072]], { lati: 32, giri: 30 }), N, Fe), [x, y + 0.125, z]), poni(materia(tornio([[0.0005, -0.02], [0.07, -0.018], [0.086, -0.008], [0.086, 0.004], [0.0005, 0.006]], { lati: 32, giri: 18 }), N, Fe), [x, y - 0.12, z]), poni(materia(filo([[0, 0.19, 0], [0.018, 0.21, 0], [0, 0.23, 0], [0, 0.3, 0]], 0.0045, 8, 18), N, Fe), [x, y, z]))
    D.push(poni(materia(tornio([[0.0265, 0], [0.027, 0.055], [0.024, 0.066], [0.017, 0.063], [0.0005, 0.061]], { lati: 24, giri: 24, storto: (a, v, r) => r * (1 + 0.04 * Math.sin(a * 5) * v) }), (a, b) => misto([0.72, 0.5, 0.26], [1, 0.8, 0.45], Math.min(1, b / 0.06)), { tipo: 'vetro', ruvido: 0.5 }), [x, y - 0.114, z])); for (let i = 0; i < 6; i++) { const a = i * PI / 3; D.push(poni(materia(filo([[Math.cos(a) * 0.076, -0.12, Math.sin(a) * 0.076], [Math.cos(a) * 0.083, 0, Math.sin(a) * 0.083], [Math.cos(a) * 0.076, 0.12, Math.sin(a) * 0.076]], 0.0042, 8, 10), N, Fe), [x, y, z])) }
    G.push(tinta(poni(tornio([[0.07, -0.112], [0.077, 0], [0.07, 0.112]], { lati: 30, giri: 12 }), [x, y, z]), [1, 0.86, 0.62], 0.1))
  }
}
/** Il vetro sottile e tinto: quasi trasparente di fronte, pieno sui bordi e nei riflessi. */
export function vetroTinto() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.05, metalness: 0, transparent: true, depthWrite: false, envMapIntensity: 1.8, side: THREE.DoubleSide })
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float bordo=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.2), luce=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b); diffuseColor.a=clamp(diffuseColor.a+.42*bordo+max(0.,luce-.85)*.8,0.,.97);
#include <opaque_fragment>`) }
  m.customProgramCacheKey = () => 'vetroTinto'; return m
}
/** Il vapore sul paiolo: due fogli incrociati, sfumati, che salgono. */
export function vapore() {
  const g = new THREE.PlaneGeometry(0.34, 0.62, 1, 1).translate(0, 0.31, 0), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, luce: { value: 1 } }, vertexShader: 'varying vec2 q; void main(){ q=uv; vec4 o=modelMatrix*vec4(0.,0.,0.,1.); vec3 d=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0])); gl_Position=projectionMatrix*viewMatrix*vec4(o.xyz+d*position.x+vec3(0.,position.y,0.),1.); }',
    fragmentShader: `varying vec2 q; uniform float t, luce; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p), f=fract(p); f*=f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y); }
void main(){ vec2 p=vec2(q.x*3.,q.y*4.-t*.55); p.x+=.7*n(vec2(q.y*3.-t*.4,t*.13)); float a=n(p)*.6+n(p*2.3+4.)*.3+n(p*5.1)*.1; float larga=mix(.2,.48,q.y), lato=smoothstep(larga,0.,abs(q.x-.5)); a=smoothstep(.36,.85,a)*lato*smoothstep(0.,.12,q.y)*pow(1.-q.y,1.3); gl_FragColor=vec4(vec3(luce),a*.42); #include <colorspace_fragment>
}`.replace(' #include', '\n#include') }); const o = new THREE.Mesh(g, m); o.position.set(-1.04, 1.24, -0.03); o.renderOrder = 4; return o
}
export { ricco }
