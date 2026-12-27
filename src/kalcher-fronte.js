// Il davanti della Kalcher-Alm, dalle foto del comprensorio: la capriata a vista sotto lo sporto, il portichetto col nome e, di fianco, la tenda bianca a cono.
// Forma e posto vengono dalle foto; la carpenteria nascosta dalla gente e il retro della tenda sono stimati.
import * as THREE from 'three'
import { caso, tetto } from './edile.js'

/** z = 0 è il muro, y il pavimento della terrazza. `falda(x)` = quota sotto il tetto grande. */
export function capriataKalcher(C, M, legno, falda) {
  const z = 1.5, trave = 4.72, p = (a, b, w, q) => C.smussa(a, b, w, q, legno, 0.012, [0, 0, 1])
  const largo = (falda(0) - trave - 0.2) / (falda(0) - falda(1))
  p([-largo, trave, z], [largo, trave, z], 0.2, 0.22); p([0, trave - 0.05, z], [0, falda(0) - 0.12, z], 0.2, 0.2)
  for (const l of [-1, 1]) {
    p([0, trave + 0.12, z], [l * largo * 0.52, falda(largo * 0.52) - 0.14, z], 0.15, 0.17)
    p([l * largo * 0.98, trave - 0.02, z], [0, falda(0) - 0.16, z], 0.17, 0.2)
    // le mensole che riportano la catena al muro
    C.asta([l * largo * 0.72, trave, 0], [l * largo * 0.72, trave, z + 0.16], 0.15, 0.18, legno); C.asta([l * largo * 0.72, trave - 0.95, 0.06], [l * largo * 0.72, trave - 0.06, z - 0.35], 0.12, 0.14, legno)
    C.in(1, () => { for (const [x, y] of [[l * 0.11, trave + 0.2], [l * largo * 0.72, trave]]) C.tondo([x, y, z + 0.1], [x, y, z + 0.14], 0.03, M.zinco, 6) })
  }
}

/** Il portichetto a due falde davanti alla porta: `nome()` appende la tavola alla sua trave (z = 0 è il filo della trave). */
export function portichettoKalcher(C, M, legno, nome) {
  const w = 4.1, p = 2.35, y = 2.86, pend = 0.34
  C.entro(0, 0, p / 2, 0, () => tetto(C, M, { w: w - 0.5, d: p - 0.1, y, pend, sporto: 0.38, sf: 0.28, sfr: 0, manto: M.scandoleScure, legno, sp: 0.28, seme: 11, gronda: false, saette: false, pluviali: false, travetti: 0, ghiaccio: 0.2 }))
  for (const l of [-1, 1]) {
    const x = l * (w / 2 - 0.2)
    C.scatola(0.32, 0.16, 0.32, M.pietraGrigia, x, 0.65, p); C.smussa([x, 0.72, p], [x, y - 0.02, p], 0.2, 0.2, legno, 0.014, [0, 0, 1])
    C.asta([x, y - 0.75, p], [x - l * 0.62, y - 0.1, p], 0.11, 0.13, legno); C.asta([x, y - 0.06, 0], [x, y - 0.06, p + 0.2], 0.15, 0.17, legno)
    C.in(1, () => { C.tocca(x, p, 0.17, 0.17, { y: 0.576 }); C.scatola(0.22, 0.14, 0.22, M.ferroA, x, 0.8, p) })
  }
  C.smussa([-w / 2, y - 0.06, p], [w / 2, y - 0.06, p], 0.17, 0.19, legno, 0.014, [0, 0, 1]); C.smussa([0, y + 0.04, p], [0, y + pend * (w - 0.5) / 2 - 0.05, p], 0.14, 0.14, legno, 0.012, [0, 0, 1])
  C.entro(0, 0, p + 0.12, 0, nome)
}

/** La tenda: tela chiara su dodici pali che s'incrociano in cima, aperta verso +z. */
export function tendaKalcher(C, M, { r = 2.35, h = 5.1 } = {}) {
  const n = 12, tela = M.T('tinta', 0xf1ede2, { neve: 0.5, mosso: 0.02 }), dentro = M.T('tinta', 0x8d8575, { neve: 0 }), palo = M.vecchio, su = 0.2
  const P = (k, t, f = 1) => { const a = (k / n) * 2 * Math.PI, q = r + (su - r) * t; return [Math.sin(a) * q * f, h * t - 0.15 * (1 - t), Math.cos(a) * q * f] }
  C.impronta(0, 0, r * 1.7, r * 1.7)
  for (let k = 0; k < n; k++) {
    const porta = k === 0 || k === n - 1, da = porta ? 0.52 : 0
    // Fra un palo e l'altro la tela cede in dentro: tre strisce, quella di mezzo più incavata.
    const fila = [da, da + (1 - da) * 0.4, da + (1 - da) * 0.75, 1]
    for (let i = 0; i < 3; i++) for (const m of [0, 1]) {
      const cavo = (t) => 1 - 0.045 * Math.sin(Math.PI * Math.min(1, t * 1.1)), a = (j) => P(k + m / 2, fila[j], m ? cavo(fila[j]) : 1), b = (j) => P(k + (m + 1) / 2, fila[j], m ? 1 : cavo(fila[j]))
      C.quad(tela, a(i), b(i), b(i + 1), a(i + 1)); C.quad(dentro, b(i), a(i), a(i + 1), b(i + 1))
    }
    const base = P(k, 0, 0.965), v = new THREE.Vector3(...P(k, 1, 0.8)).sub(new THREE.Vector3(...base)), punta = v.multiplyScalar(1.13 + 0.05 * caso(k * 3)).add(new THREE.Vector3(...base))
    C.tondo(base, punta.toArray(), 0.05, palo, 6, 0.028)
  }
  // I due lembi dell'entrata, arrotolati e legati al palo di fianco.
  for (const l of [-1, 1]) {
    const a = P(l, 0.03, 1.03), b = P(l, 0.5, 1.03); C.tondo(a, b, 0.13, tela, 9, 0.07)
    C.in(1, () => { for (const t of [0.3, 0.7]) { const q = a.map((v, i) => v + (b[i] - v) * t), s = a.map((v, i) => v + (b[i] - v) * (t + 0.03)); C.tondo(q, s, 0.14 - 0.05 * t, M.rossiccio, 9) } })
  }
  C.tondo([0, -0.1, 0], [0, 0.34, 0], 0.55, M.pietra, 12); C.tondo([0, 0.34, 0], [0, 0.4, 0], 0.42, M.antracite, 12)
  C.in(2, () => { for (const a of [2.2, 3.3, 4.4]) { const x = Math.sin(a) * 1.35, z = Math.cos(a) * 1.35; C.entro(x, 0, z, a, () => { C.tondo([-0.45, 0.42, 0], [0.45, 0.42, 0], 0.16, M.vecchio, 9); for (const l of [-1, 1]) C.tondo([l * 0.3, -0.05, 0], [l * 0.3, 0.34, 0], 0.09, M.vecchio, 7) }) } })
}
