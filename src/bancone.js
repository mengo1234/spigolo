// Il bancone dell'oste: una casetta di legno davanti a ogni rifugio, con le bottiglie, la lanterna e chi serve. È uno solo e si sposta
// al rifugio più vicino: quattro chiamate di disegno in tutto. Il cerchio d'ambra sulla neve dice dove fermarsi.
import * as THREE from 'three'
import { caso, nuvole, F, scolpisci, velo, tornio, pallina, pezzo, filo, materia, fondiMaterie, poni, ricco } from './scultura.js'
import { folla, materialeGente, FESTA } from './folla.js'
import { neveVista } from './festa.js'
import { dalMuro } from './appoggio.js'

const VETRI = ['#24420f', '#a8560a', '#17402c', '#5a0c16', '#c08a18', '#33200e', '#cfc7a6', '#6f3510', '#1e3a18', '#8f4a0c']
/** Dove sta chi ordina, davanti al banco (coordinate del banco: +z verso di te). */
export const TU = 0.86
const LARGO = 2.9

// ───────── Dove: in piano, fuori pista ma a due passi, davanti al rifugio, lontano da tutto il resto
export const cercaPosti = (mondo, regole) => mondo.case.map((c) => cercaPosto(mondo, c, regole)).filter(Boolean)
/** I muri e le terrazze veri si sanno solo a rifugio costruito: il banco, chi ordina e la camera ci stanno? (x, z del banco, rot) */
const PIANTA = [[-2.2, -1.9], [0, -1.9], [2.2, -1.9], [-2.2, 0.4], [2.2, 0.4], [-2.2, 2], [0, 2], [1.8, 2]], OCCHIO = [[-1.6, 3.6], [-0.8, 3.1], [-2.3, 5.4]]
export function ciSta(mondo, { x, z, rot }) {
  const s = Math.sin(rot), k = Math.cos(rot)
  for (const c of mondo.case) {
    if (!c.terra || Math.hypot(c.p[0] - x, c.p[1] - z) > 60) continue; const C = Math.cos(c.rot), S = Math.sin(c.rot)
    for (const [L, agio, piani] of [[PIANTA, 0.7, true], [OCCHIO, 0.6, false]]) for (const [a, b] of L) {
      const dx = x + a * k + b * s - c.p[0], dz = z - a * s + b * k - c.p[1], u = dx * C - dz * S, v = dx * S + dz * C
      for (const r of c.terra.muri) if (dalMuro(r, u, v) < agio) return false; if (piani) for (const r of c.terra.piani) if (dalMuro(r, u, v) < agio) return false
    }
  }
  for (const [a, b] of [...PIANTA, ...OCCHIO]) if (mondo.paese?.urto(x + a * k + b * s, z - a * s + b * k)) return false
  return true
}
export function cercaPosto(mondo, c, { feste = [], sgombro = () => true } = {}) {
    const [mezza, da, a] = c.piazzale ?? [10.5, -5, 11], s = Math.sin(c.rot), k = Math.cos(c.rot), P = {}
    let meglio = null
    const prova = (lx, lz, fatica) => {
      const x = c.p[0] + lx * k + lz * s, z = c.p[1] - lx * s + lz * k, m = mondo.piste.vicina(x, z, P).margine; if (m > -2.6) return
      if (feste.some((q) => Math.hypot(q.x - x, q.z - z) < Math.hypot(q.w, q.d) / 2 + 2.5)) return
      let basso = 1e9, alto = -1e9
      for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
        const u = x + i * 1.1, v = z + j * 1.1, h = mondo.altezza(u, v); basso = Math.min(basso, h); alto = Math.max(alto, h)
        if ((i % 2 === 0 && j % 2 === 0) && (mondo.urto(u, v) || mondo.paese?.occupato(u, v) || !sgombro(u, v))) return
      }
      if (alto - basso > 1.5) return
      if (c.terra && !ciSta(mondo, { x, z, rot: Math.atan2(x - c.p[0], z - c.p[1]) })) return
      const voto = (alto - basso) * 9 + Math.max(0, -m - 9) * 0.6 + fatica
      if (!meglio || voto < meglio.voto) meglio = { voto, x, z, margine: m }
    }
    for (let v = a + 2.2; v <= a + 26; v += 1.6) for (let u = -mezza - 10; u <= mezza + 10; u += 1.7) prova(u, v, (v - a) * 0.12 + Math.abs(u) * 0.08)
    for (let v = da; v <= a + 2; v += 1.8) for (const l of [-1, 1]) for (let u = mezza + 3.5; u <= mezza + 22; u += 1.7) prova(l * u, v, 2 + (u - mezza) * 0.12)
    if (!meglio) for (let r = 20; r < 90 && !meglio; r += 3) for (let i = 0; i < 24; i++) prova(Math.cos(i * 0.2618) * r, Math.sin(i * 0.2618) * r, r * 0.1)
    if (!meglio) return null
    // il banco dà le spalle al rifugio: ordinando lo vedi dietro l'oste
    const { x, z } = meglio, rot = Math.atan2(x - c.p[0], z - c.p[1]), tx = x + Math.sin(rot) * TU, tz = z + Math.cos(rot) * TU
    return { nome: c.n, c, x, z, rot, tu: [tx, tz], rotta: -rot, y: mondo.altezza(x, z), margine: meglio.margine }
}

// ───────── La casetta: larice piallato, spigoli stondati, bottiglie che lasciano passare la luce, neve vera sul tetto
const TINTE = ['#b07a48', '#a06a3b', '#bb8550', '#955f33'], SCURO = '#6d4324', LIN = (c) => { const q = new THREE.Color(c); return [q.r, q.g, q.b] }
/** Dove la luce non arriva: sotto il tetto, verso il fondo e vicino a terra. */
const ombra = (x, y, z) => { const dentro = Math.min(1, Math.max(0, (0.35 - z) / 1.7)), sotto = Math.min(1, Math.max(0, (y - 1.7) / 0.9)) * (z < 0.6 ? 1 : 0.4), basso = Math.max(0, 1 - Math.max(0, y) / 0.16) * 0.35; return (1 - 0.42 * dentro) * (1 - 0.4 * sotto) * (1 - basso) }
function legno(w, h, d, colore, dove, gira = [0, 0, 0], { tondo = 0.01, seme = 1, lungo = null, scala = 1 } = {}) {
  const g = poni(materia(pezzo(w, h, d, tondo), colore, { tipo: 'legno', ruvido: 0.68, seme, lungo, scala }), dove, gira), c = g.attributes.color, p = g.attributes.position, t = 0.86 + 0.28 * caso(seme * 1.7)
  for (let i = 0; i < c.count; i++) { const k = t * ombra(p.getX(i), p.getY(i), p.getZ(i)); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k) } return g
}
const messo = (g, dove, gira, s) => poni(g, dove, gira, s)
const LAMPADE = [[-1.18, 2.03, 0.62], [1.18, 2.03, 0.62]], LUCINE = Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [-1.86 + 3.72 * u, 2.215 - 0.075 * Math.sin((u * 4 % 1) * Math.PI), 0.86] })

function bottiglia(i, x, y, z) {
  const h = 0.2 + 0.05 * caso(i * 3), r = 0.034 + 0.007 * caso(i * 5), c = VETRI[Math.floor(caso(i * 13 + 2) * VETRI.length)], collo = 0.45 + 0.3 * caso(i * 11)
  return [messo(materia(tornio([[0.001, 0.004], [r * 0.85, 0.001], [r, 0.008], [r, h * 0.55], [r * 0.97, h * 0.66], [r * collo, h * 0.82], [0.0125, h * 0.92], [0.0118, h * 1.16], [0.0145, h * 1.18], [0.0145, h * 1.23], [0.001, h * 1.235]], { lati: 22, giri: 34 }), c, { tipo: 'vetro', ruvido: 0.07 }), [x, y, z]), messo(materia(tornio([[0.0095, 0], [0.0108, 0.004], [0.0105, 0.018], [0.001, 0.02]], { lati: 12, giri: 8 }), i % 3 ? '#b98a55' : '#5f1218', { ruvido: 0.8 }), [x, y + h * 1.225, z])]
}
function tazza(x, y, z, colore, gira) { // smaltata, appesa per il manico
  return [messo(materia(tornio([[0.001, 0.002], [0.032, 0.001], [0.036, 0.006], [0.039, 0.078], [0.041, 0.083], [0.0385, 0.083], [0.036, 0.074], [0.0335, 0.008], [0.001, 0.006]], { lati: 28, giri: 40 }), (a, b) => (b > 0.0765 ? LIN('#1d1f24') : LIN(colore)), { ruvido: 0.18 }), [x, y, z], [0, gira, -0.5]), messo(materia(filo([[0.036, 0.064, 0], [0.062, 0.062, 0], [0.066, 0.036, 0], [0.037, 0.018, 0]], 0.0045, 8, 22), colore, { ruvido: 0.18 }), [x, y, z], [0, gira, -0.5]), messo(materia(filo([[0, 0.11, 0], [0.012, 0.128, 0], [0.004, 0.14, 0], [-0.004, 0.125, 0]], 0.0025, 6, 14), '#30343a', { ruvido: 0.4, metallo: 1 }), [x + 0.045, y - 0.03, z])]
}
function casetta() {
  const B = []; let n = 0
  const assi = (x0, x1, y0, y1, z, sp, q = 0.155) => { const k = Math.round((y1 - y0) / q); for (let i = 0; i < k; i++) B.push(legno(x1 - x0, (y1 - y0) / k - 0.006, sp + 0.008 * caso(n), TINTE[(i * 5 + n) & 3], [(x0 + x1) / 2, y0 + (i + 0.5) * (y1 - y0) / k, z], [0, 0, 0.002 * (caso(n * 3) - 0.5)], { seme: ++n, lungo: 0, tondo: 0.009 })) }
  const L = LARGO / 2
  // il banco: fronte ad assi con le traverse, il piano di larice spesso e consumato, il poggiapiedi di ferro
  assi(-L + 0.02, L - 0.02, 0.04, 0.97, 0.235, 0.045); for (const x of [-0.72, 0.72]) B.push(legno(0.12, 0.94, 0.03, SCURO, [x, 0.5, 0.275], [0, 0, 0], { seme: ++n }), ...[0.16, 0.5, 0.84].map((y) => messo(materia(pallina((a, b) => 0.011 * (b > 0 ? 1 : 1), 14, 8), '#2b2d31', { ruvido: 0.45, metallo: 1 }), [x, y, 0.291], [0, 0, 0], [1, 1, 0.55])))
  B.push(legno(LARGO + 0.1, 0.8, 0.07, SCURO, [0, -0.36, 0.2], [0, 0, 0], { seme: 2 }), legno(LARGO + 0.26, 0.032, 0.32, '#cf965a', [0, 1.036, 0.205], [0, 0, 0], { seme: 4, tondo: 0.012 }), legno(LARGO + 0.26, 0.032, 0.315, '#c78d52', [0, 1.036, -0.115], [0, 0, 0], { seme: 9, tondo: 0.012 }), legno(LARGO + 0.24, 0.05, 0.045, SCURO, [0, 0.998, 0.33], [0, 0, 0], { seme: 6 }))
  B.push(messo(materia(filo([[-L + 0.05, 0.2, 0.42], [0, 0.2, 0.42], [L - 0.05, 0.2, 0.42]], 0.017, 14, 20), '#8d8f94', { ruvido: 0.32, metallo: 1 }), [0, 0, 0]), ...[-L + 0.12, 0, L - 0.12].map((x) => messo(materia(filo([[x, 0.2, 0.42], [x, 0.17, 0.34], [x, 0.2, 0.26]], 0.011, 10, 10), '#3a3c41', { ruvido: 0.45, metallo: 1 }), [0, 0, 0])))
  for (const l of [-1, 1]) {
    B.push(legno(0.05, 0.96, 0.42, SCURO, [l * (L - 0.03), 0.5, 0.02], [0, 0, 0], { seme: ++n, lungo: 1 }))
    for (const [z, h] of [[0.24, 2.72], [-1.5, 3.1]]) B.push(legno(0.135, h, 0.135, '#7d4f2b', [l * (L + 0.03), h / 2 - 0.42, z], [0, 0, 0], { seme: ++n, tondo: 0.018, lungo: 1 }))
    // le saette curve, intagliate
    B.push(messo(materia(filo([[0, 0, 0], [0.02, 0.17, 0], [0.13, 0.32, 0], [0.34, 0.4, 0]].map(([x, y, z]) => [-l * x, y, z]), 0.042, 10, 22), '#8a5830', { tipo: 'legno', ruvido: 0.68, seme: ++n, lungo: 1 }), [l * (L - 0.02), 1.88, 0.24]))
  }
  B.push(legno(LARGO + 0.9, 0.14, 0.11, '#7d4f2b', [0, 2.33, 0.24], [0, 0, 0], { seme: ++n, tondo: 0.016 }))
  B.push(legno(LARGO, 2.6, 0.02, '#3a2412', [0, 1.3, -1.565], [0, 0, 0], { seme: 71 }), legno(LARGO - 0.1, 0.95, 0.015, '#2c1a0c', [0, 0.5, 0.205], [0, 0, 0], { seme: 72 }))
  // il retro: parete e due mensole piene di bottiglie senza etichette
  assi(-L, L, 0, 2.55, -1.53, 0.04, 0.17); B.push(legno(LARGO + 0.1, 0.07, 1.75, SCURO, [0, -0.02, -0.64], [0, 0, 0], { seme: 11 }), legno(LARGO + 0.1, 0.8, 1.7, SCURO, [0, -0.45, -0.64], [0, 0, 0], { seme: 12 }))
  for (const y of [1.16, 1.62]) { B.push(legno(LARGO - 0.24, 0.036, 0.23, '#b98049', [0, y, -1.385], [0, 0, 0], { seme: ++n, tondo: 0.008 }), legno(LARGO - 0.24, 0.05, 0.014, SCURO, [0, y + 0.028, -1.275], [0, 0, 0], { seme: ++n, tondo: 0.005 })); for (const x of [-1, 0, 1]) B.push(legno(0.035, 0.17, 0.17, SCURO, [x * 0.95, y - 0.1, -1.42], [0.75, 0, 0], { seme: ++n })); for (let i = 0; i < 19; i++) { const s = i + (y > 1.4 ? 19 : 0); if (caso(s * 7.3) < 0.1) continue; B.push(bottiglia(s, -1.24 + i * 0.137 + 0.02 * caso(s), y + 0.018, -1.39 + 0.03 * (caso(s * 9) - 0.5))) } }
  B.push(messo(materia(filo([[-1.33, 2.2, 0.06], [0, 2.195, 0.06], [1.33, 2.2, 0.06]], 0.009, 10, 16), '#30343a', { ruvido: 0.35, metallo: 1 }), [0, 0, 0])); for (let i = 0; i < 9; i++) B.push(tazza(-1.12 + i * 0.27, 2.075, 0.06, ['#b3161d', '#f4efe2', '#24598f'][i % 3], 0.3 * (caso(i) - 0.5)))
  // il paiolo di rame martellato col vin brulé, il mestolo, i piatti, le tovaglioline
  const rame = (a, b, c) => { const m = nuvole(a * 14, b * 14, c * 14, 3); return [0.86 * (0.72 + 0.4 * m), 0.36 * (0.7 + 0.45 * m), 0.17 * (0.7 + 0.4 * m)] }
  B.push(messo(materia(tornio([[0.001, 0.004], [0.09, 0.006], [0.145, 0.045], [0.168, 0.11], [0.162, 0.19], [0.17, 0.222], [0.182, 0.228], [0.18, 0.236], [0.165, 0.23], [0.155, 0.19], [0.16, 0.11], [0.12, 0.05], [0.001, 0.03]], { lati: 72, giri: 80, storto: (a, v, r) => r * (1 + 0.006 * Math.sin(a * 21 + Math.floor(v * 30) * 1.6) * Math.sin(v * 120)) }), rame, { ruvido: 0.24, metallo: 1 }), [-1.04, 1.05, -0.03]), messo(materia(tornio([[0.158, 0.184], [0.15, 0.182], [0.001, 0.181]], { lati: 40, duro: true }), '#4a0713', { ruvido: 0.06 }), [-1.04, 1.05, -0.03]), messo(materia(filo([[-0.172, 0.21, 0], [-0.12, 0.34, 0], [0, 0.385, 0], [0.12, 0.34, 0], [0.172, 0.21, 0]], 0.0075, 10, 34), '#2c2e33', { ruvido: 0.4, metallo: 1 }), [-1.04, 1.05, -0.03], [0.5, 0.3, 0]), messo(materia(filo([[0.03, 0.12, 0.02], [0.1, 0.3, 0.05], [0.14, 0.42, 0.07], [0.165, 0.425, 0.08]], 0.006, 10, 26), '#c3c8cf', { ruvido: 0.22, metallo: 1 }), [-1.04, 1.05, -0.03]))
  for (let i = 0; i < 4; i++) { const a = i * 1.7; B.push(messo(materia(tornio([[0.001, -0.003], [0.036, -0.003], [0.04, 0], [0.036, 0.003], [0.001, 0.003]], { lati: 30, giri: 14 }), (x, y, z) => (Math.hypot(x, z) > 0.034 ? LIN('#ee7d12') : LIN('#ffb040')), { ruvido: 0.3 }), [-1.04 + 0.08 * Math.cos(a), 1.236, -0.03 + 0.08 * Math.sin(a)], [0.1, i, 0.08])) }
  for (let i = 0; i < 8; i++) B.push(messo(materia(tornio([[0.001, 0.004], [0.066, 0.003], [0.105, 0.0165], [0.115, 0.02], [0.112, 0.022], [0.07, 0.01], [0.001, 0.0095]], { lati: 40, giri: 18 }), '#f7f3e8', { ruvido: 0.16 }), [1.1 + 0.004 * caso(i), 1.052 + i * 0.0085, -0.05 + 0.004 * caso(i * 3)]))
  // il tetto: travetti, tavolato e la coltre di neve che sborda, scolpita
  const f = -0.17; B.push(legno(LARGO + 0.95, 0.045, 2.8, '#8a5a34', [0, 2.54, -0.58], [f, 0, 0], { seme: 21 })); for (let i = 0; i < 8; i++) B.push(legno(0.085, 0.12, 2.74, '#7d4f2b', [-1.75 + i * 0.5, 2.46, -0.56], [f, 0, 0], { seme: 30 + i, tondo: 0.014, lungo: 2 })); B.push(legno(LARGO + 0.98, 0.15, 0.035, '#a06a3b', [0, 2.285, 0.8], [f, 0, 0], { seme: 41 }))
  const letto = F.cassa([0, 0.15, 0], [1.97, 0.155, 1.44], 0.15), neve = scolpisci((x, y, z) => letto(x, y + 0.05 * Math.max(0, Math.abs(z) - 1.1) + 0.07 * (nuvole(x * 0.9 + 3, 1, z * 0.9, 2) - 0.5), z) + 0.05 * (nuvole(x * 2.1, y * 2.1, z * 2.1, 3) - 0.5), [-2.1, -0.1, -1.6], [2.1, 0.45, 1.6], 0.055)
  const bianco = (x, y, z, a, b) => { const k = 0.86 + 0.14 * Math.max(0, b); return [0.9 * k, 0.94 * k, Math.min(1, 1.0 * k + 0.02)] }; B.push(messo(materia(neve, bianco, { tipo: 'pasta', ruvido: 0.82, scala: 0.35 }), [0, 2.56, -0.58], [f, 0, 0]))
  for (let i = 0; i < 24; i++) { const l = 0.05 + 0.2 * caso(i * 7) ** 2, r = 0.007 + 0.03 * l; B.push(messo(materia(tornio([[0.0004, -l], [r * 0.35, -l * 0.82], [r * 0.6, -l * 0.5], [r * 1.15, -l * 0.12], [r * 1.9, 0.02]], { lati: 12, giri: 22, storto: (a, v, q) => q * (1 + 0.16 * Math.sin(v * 24 + i)) }), '#cfe6f7', { tipo: 'vetro', ruvido: 0.06 }), [-1.88 + i * 0.163 + 0.05 * caso(i), 2.305, 0.86])) }
  // neve spalata ai lati, i ceppi per sedersi col vello sopra
  for (const l of [-1, 1]) B.push(messo(materia(scolpisci((x, y, z) => Math.sqrt((x / 0.62) ** 2 + (y / 0.36) ** 2 + (z / 1.15) ** 2) * 0.4 - 0.4 + 0.16 * (nuvole(x * 2.4 + l * 9, y * 2.4, z * 2.4, 3) - 0.5), [-0.85, -0.3, -1.4], [0.85, 0.5, 1.4], 0.07), bianco, { tipo: 'pasta', ruvido: 0.82, scala: 0.35 }), [l * 1.98, -0.04, -0.55]))
  for (const x of [-1.02, 1.04]) {
    const s = x * 3; B.push(messo(materia(velo((u, v) => { const a = -u * Math.PI * 2, r = 0.185 * (1 + 0.05 * Math.sin(a * 3 + s) + 0.07 * (nuvole(Math.cos(a) * 5 + s, v * 2.2, Math.sin(a) * 5, 3) - 0.5) + 0.12 * Math.max(0, 0.12 - v)); return [Math.cos(a) * r, v * 0.55 - 0.06, Math.sin(a) * r] }, 70, 20), (a, b, c) => { const k = nuvole(a * 26 + s, b * 5, c * 26, 3); return [0.2 * k + 0.05, 0.125 * k + 0.03, 0.075 * k + 0.018] }, { tipo: 'legno', ruvido: 0.9, seme: 51, lungo: 1, scala: 2 }), [x, 0, 0.98]), messo(materia(tornio([[0.19, -0.003], [0.176, 0.003], [0.0005, 0.004]], { lati: 60, giri: 40, storto: (a, v, r) => r * (1 + 0.05 * Math.sin(a * 3 + s)) }), (a, b, c) => { const r = Math.hypot(a, c), k = 0.72 + 0.28 * Math.sin(r * 420 + 2 * nuvole(a * 12, 1, c * 12, 2)); return [0.62 * k, 0.36 * k, 0.16 * k] }, { ruvido: 0.75 }), [x, 0.49, 0.98]))
    B.push(messo(materia(scolpisci((a, b, c) => Math.sqrt((a / 0.21) ** 2 + (b / 0.045) ** 2 + (c / 0.19) ** 2) * 0.05 - 0.05 + 0.0055 * (nuvole(a * 60 + s, b * 46, c * 46, 3) - 0.5), [-0.26, -0.09, -0.24], [0.26, 0.09, 0.24], 0.016), (a, b, c, u, v) => { const k = 0.66 + 0.34 * Math.max(0, v); return [0.86 * k, 0.8 * k, 0.68 * k] }, { tipo: 'pasta', ruvido: 0.95 }), [x, 0.508, 0.98], [0, x, 0]))
  }
  // le lanterne di ferro e il filo delle lucine lungo la gronda
  for (const [x, y, z] of LAMPADE) {
    const Fe = { ruvido: 0.42, metallo: 1 }; B.push(messo(materia(tornio([[0.092, -0.012], [0.094, -0.004], [0.06, 0.03], [0.02, 0.055], [0.012, 0.07], [0.0005, 0.072]], { lati: 24, giri: 24 }), '#25272c', Fe), [x, y + 0.125, z]), messo(materia(tornio([[0.0005, -0.02], [0.07, -0.018], [0.086, -0.008], [0.086, 0.004], [0.0005, 0.006]], { lati: 24, giri: 14 }), '#25272c', Fe), [x, y - 0.12, z]), messo(materia(filo([[0, 0.19, 0], [0.018, 0.21, 0], [0, 0.23, 0], [0, 0.3, 0]], 0.0045, 8, 18), '#25272c', Fe), [x, y, z]))
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; B.push(messo(materia(filo([[Math.cos(a) * 0.076, -0.12, Math.sin(a) * 0.076], [Math.cos(a) * 0.083, 0, Math.sin(a) * 0.083], [Math.cos(a) * 0.076, 0.12, Math.sin(a) * 0.076]], 0.0042, 6, 8), '#25272c', Fe), [x, y, z])) }
  }
  B.push(messo(materia(filo(LUCINE.map(([x, y, z]) => [x, y + 0.028, z]), 0.004, 6, 90), '#17251c', { ruvido: 0.7 }), [0, 0, 0])); for (const q of LUCINE) B.push(messo(materia(tornio([[0.009, 0], [0.01, 0.018], [0.0005, 0.022]], { lati: 10, duro: true }), '#17251c', { ruvido: 0.6 }), [q[0], q[1] + 0.01, q[2]]))
  return fondiMaterie(B)
}
/** Quello che brucia: fiamme e lampadine, una maglia sola che non prende luce. */
function braci() {
  const B = []; for (const q of LAMPADE) B.push(messo(tornio([[0.0005, -0.1], [0.05, -0.098], [0.066, -0.02], [0.06, 0.09], [0.0005, 0.1]], { lati: 20, giri: 16 }), q)); for (const q of LUCINE) B.push(messo(pallina((x, y) => 0.0175 * (1 - 0.15 * y), 14, 10), [q[0], q[1] - 0.004, q[2]]))
  for (const g of B) for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a); return fondiMaterie(B)
}

/** Il grembiule blu dell'oste, che segue il petto: pettorina, lacci, orlo ricamato. */
function grembiule() {
  const tela = (u, v) => { const y = 0.5 + v * 0.74, petto = Math.min(1, Math.max(0, (y - 0.96) / 0.08)), a = (u - 0.5) * 2 * (1.15 - 0.62 * petto); return [Math.sin(a) * 0.2, y, Math.cos(a) * (0.172 - 0.02 * Math.max(0, y - 1.05) * 3) + 0.004 * Math.sin(u * 19 + y * 7) * (1 - petto)] }
  const blu = (x, y) => (y > 1.215 || (y > 0.962 && y < 0.985) ? LIN('#f1ede2') : y > 1.12 && y < 1.17 && Math.abs(Math.sin(x * 75)) > 0.6 ? LIN('#d9a51e') : LIN('#1f3f73'))
  return fondiMaterie([materia(velo(tela, 40, 60, false), blu, { tipo: 'pasta', ruvido: 0.9, scala: 2, doppio: true }), ...[-1, 1].map((l) => materia(filo([[l * 0.095, 1.23, 0.15], [l * 0.1, 1.36, 0.1], [l * 0.075, 1.44, 0.01]], 0.009, 8, 16), '#f1ede2', { ruvido: 0.9 }))])
}

function insegna() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 176; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  const o = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 0.464), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.12 }))
  o.position.set(0, 2.47, 0.93); o.userData.scrivi = (nome) => {
    const x = c.getContext('2d'); x.fillStyle = '#3b2413'; x.fillRect(0, 0, 1024, 176); for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(${i % 2 ? '255,210,150' : '0,0,0'},.05)`; x.fillRect(0, caso(i) * 176, 1024, 2 + caso(i * 3) * 5) }
    x.strokeStyle = '#e6b86a'; x.lineWidth = 7; x.strokeRect(12, 12, 1000, 152); x.fillStyle = '#ffe9c0'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 104px "Barlow Condensed", sans-serif'; x.fillText(nome.toUpperCase(), 512, 94, 940); t.needsUpdate = true
  }
  return o
}

/** Il cerchio d'ambra dove fermarsi, con la tazza che gira sopra. */
function segnale() {
  const G = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0xffb020, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -12 })
  const a = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.5, 48).rotateX(-Math.PI / 2), m); a.renderOrder = 2; G.add(a)
  const k = document.createElement('canvas'); k.width = k.height = 128; const x = k.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 62, 0, 7); x.fill(); x.fillStyle = '#d9560b'; x.beginPath(); x.arc(64, 64, 54, 0, 7); x.fill()
  x.fillStyle = '#fff'; x.strokeStyle = '#fff'; x.lineWidth = 7; x.beginPath(); x.moveTo(34, 54); x.lineTo(82, 54); x.lineTo(78, 86); x.quadraticCurveTo(76, 96, 66, 96); x.lineTo(50, 96); x.quadraticCurveTo(40, 96, 38, 86); x.fill(); x.beginPath(); x.arc(82, 70, 11, -1.4, 1.5); x.stroke(); x.lineWidth = 6; x.lineCap = 'round'; for (const u of [48, 66]) { x.beginPath(); x.moveTo(u, 44); x.bezierCurveTo(u - 9, 36, u + 9, 32, u, 23); x.stroke() }
  const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, fog: false })); G.add(s); G.userData = { a, s, m }; return G
}

export class Bancone {
  constructor(mondo, posti, regole = {}) {
    this.regole = regole
    this.mondo = mondo; this.posti = posti; this.qui = null; this.t = 0; this.oste = null; this.fase = 'calmo'; this.pesi = null
    const G = this.G = new THREE.Group(); G.visible = false; mondo.scena.add(G)
    this.casa = new THREE.Mesh(casetta(), ricco({ lampade: [...LAMPADE.map((l) => [...l, 0.13]), [0, 2.1, -0.55, 0.16]] })); this.casa.castShadow = this.casa.receiveShadow = true; this.insegna = insegna(); G.add(this.casa, this.insegna)
this.fuoco = new THREE.Mesh(braci(), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.25, 0.55), toneMapped: false })); G.add(this.fuoco)
    this.segno = segnale(); this.segno.visible = false; mondo.scena.add(this.segno)
    // chi scende addosso al banco si ferma, come con i gatti delle nevi
    const urto = mondo.urto.bind(mondo); mondo.urto = (x, z) => { for (const p of posti) { const dx = x - p.x, dz = z - p.z; if (dx * dx + dz * dz > 9) continue; const s = Math.sin(p.rot), c = Math.cos(p.rot), u = dx * c - dz * s, v = dx * s + dz * c; if (Math.abs(u) < 1.75 && v > -1.75 && v < 0.5) { const l = Math.hypot(dx, dz) || 1; return [p.x + dx / l * 0.4, p.z + dz / l * 0.4] } } return urto(x, z) }
  }

  /** Il più vicino a te. */
  vicino(x, z) { let m = null, D = 1e9; for (const p of this.posti) { const d = Math.hypot(p.tu[0] - x, p.tu[1] - z); if (d < D) { D = d; m = p } } return [m, D] }

  /** A rifugio costruito si guarda se il posto scelto da lontano va bene davvero; se no il banco si sposta. Torna vero se si è mosso. */
  verifica(p) {
    if (p.sodo || !p.c.terra || !p.c.neve) return false; p.sodo = true; delete p.visto; const bene = ciSta(this.mondo, p), q = bene ? null : cercaPosto(this.mondo, p.c, this.regole); if (q) Object.assign(p, q)
    if (this.qui === p) { this.qui = null; this.sposta(p) } return !!q
  }

  /** Porta il banco a un altro rifugio (da lontano, che non si veda). */
  sposta(p) {
    if (this.qui === p) return; this.qui = p; const M = this.mondo, G = this.G
    if (p.visto === undefined) { const h = neveVista(M, { x: p.x, y: M.altezza(p.x, p.z), z: p.z }); p.visto = h(...p.tu); p.casa = Math.max(h(p.x, p.z), h(p.x - 1, p.z), h(p.x + 1, p.z), p.visto - 0.12) }
    G.position.set(p.x, Math.min(p.casa, p.visto + 0.18), p.z); G.rotation.y = p.rot; this.insegna.userData.scrivi(p.nome); this.segno.position.set(p.tu[0], p.visto + 0.05, p.tu[1])
    this.vesti((this.posti.indexOf(p) * 3 + 1) % 3)
  }
  /** L'oste: uno dei tre volti adulti senza boccale, con il grembiule bianco. */
  async vesti(n) {
    const F = await folla(), v = [2, 5, 7][n]; if (this.volto === v) return; this.volto = v
    const g = F.festaiolo(v, 0); if (this.volto !== v) return
    if (!this.oste) { this.oste = new THREE.Mesh(g, materialeGente); this.oste.castShadow = this.oste.receiveShadow = true; this.oste.frustumCulled = false; this.G.add(this.oste); this.grembiule = new THREE.Mesh(grembiule(), ricco()); this.oste.add(this.grembiule) } else this.oste.geometry = g
    this.oste.updateMorphTargets(); this.pesi = new Float32Array(this.oste.morphTargetInfluences.length); this.oste.position.set(0.1, 0.02, -0.62)
  }

  /** gesto: 'calmo', 'serve', 'saluta', 'brinda', 'aspetta'. */
  fai(gesto) { this.fase = gesto; this.da = this.t }

  passo(dt, x, z, { segno = true, stanco = 0 } = {}) {
    this.t += dt; const [p, D] = this.vicino(x, z); if (!p) return [null, 1e9]
    if (this.qui !== p && (!this.qui || D < 330)) this.sposta(p)
    const l = this.qui ? Math.hypot(this.qui.x - x, this.qui.z - z) : 1e9; this.G.visible = l < 420
    const S = this.segno, U = S.userData; S.visible = segno && l < 300 && l > 1.5
    if (S.visible) { const q = 0.5 + 0.5 * Math.sin(this.t * 3.2); U.a.scale.setScalar(1 + 0.07 * q); U.m.opacity = (0.55 + 0.35 * q) * Math.min(1, (300 - l) / 60); const g = Math.max(0.62, l * 0.04) * (1 + 0.2 * stanco * q); U.s.scale.set(g, g, 1); U.s.position.set(0, 3.7 + l * 0.022, 0); U.s.material.opacity = Math.min(1, (l - 5) / 6, (300 - l) / 60) }
    if (this.oste && l < 90) {
      const W = this.pesi, t = this.t - (this.da ?? 0), vuole = { calmo: ['calmo', 1], aspetta: ['calmo', 1], serve: ['fisaB', t < 0.9 ? 1 : 0], saluta: ['brindisi', t < 1.5 ? 0.9 : 0], brinda: ['brindisi', t < 2 ? 1 : 0] }[this.fase] ?? ['calmo', 1], k = 1 - Math.exp(-dt * 7)
      for (let i = 0; i < W.length; i++) { const mia = i === FESTA[vuole[0]] - 1 ? vuole[1] : i === FESTA.calmo - 1 ? 1 - vuole[1] : 0; W[i] += (mia - W[i]) * k; this.oste.morphTargetInfluences[i] = W[i] }
      this.oste.rotation.y = 0.1 * Math.sin(this.t * 0.5) + (this.fase === 'aspetta' ? 0.15 * Math.sin(this.t * 1.2) : 0); this.oste.position.y = 0.02 + 0.006 * Math.sin(this.t * 1.7)
    }
    return [this.qui, Math.hypot(this.qui.tu[0] - x, this.qui.tu[1] - z)]
  }
}
