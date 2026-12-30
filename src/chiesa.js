// La parrocchiale di Sant'Andrea a Racines di Dentro, da vicino: navata bianca col tetto ripido, abside tonda, campanile snello
// coi quattro frontoni e la guglia rossa appuntita. Le misure in pianta sono quelle del contorno di OpenStreetMap.
import { materiali, corpo, faccia, coltre, lanterna, cuscino } from './edile.js'
import * as THREE from 'three'

const PI = Math.PI
/** Le misure comuni alla versione da lontano (paese.js): navata x0…x1, larga l, alta h, tetto alto al; campanile in (cu, cv), lato, alto ht, guglia. */
export const PIANTA = { x0: -10, x1: 8, l: 11.4, h: 7.6, al: 6.6, r: 4.3, cu: -7.4, cv: 7.6, lato: 4.4, ht: 23.5, punta: 3.2, guglia: 17 }

export function* chiesa(C, { giu, muretti, croci }) {
  const M = materiali(), { x0, x1, l, h, al, r, cu, cv, lato, ht, punta, guglia } = PIANTA, muro = M.panna, L = x1 - x0, xc = (x0 + x1) / 2, tegola = M.scandoleArdesia
  const finestre = [-0.31, 0, 0.31].map((t) => ({ x: t * L, y: 2.5, w: 1.25, h: 3.7, arco: 1, p: 0.34, telaio: M.telaio, croce: [2, 5], fine: 0.06, bordo: 0.2, piombi: true, soglia: M.pietraChiara }))
  // la navata: il colmo corre lungo u, il portale guarda a levante
  corpo(C, M, { x: xc, giro: PI / 2, w: l, d: L, y: 0, h, pend: al / (l / 2), giu, zoccolo: 0.7, base: M.pietraChiara, quota: null, fasce: [{ a: null, m: muro }],
    ap: { f: [{ x: 0, y: 0.02, w: 1.9, h: 3, arco: 1, tipo: 'porta', m: M.vecchio, doppia: true, vetro: false }, { x: 0, y: 6.6, w: 1.3, h: 1.3, arco: 1, p: 0.3, telaio: M.telaio, davanzale: false, piombi: true }], r: [], d: finestre, s: finestre.slice(1) },
    copri: { pend: al / (l / 2), sporto: 0.4, sf: 0.35, sfr: 0.2, manto: tegola, neve: 0.62, sp: 0.22, legno: M.scuro, saette: false, travetti: 0.8, ghiaccio: 0, pluviali: false } })
  C.entro(x1, 0, 0, PI / 2, () => { C.scatola(3.2, 0.16, 1.5, M.lastre, 0, -0.06, 0.75); C.scatola(3.9, 0.16, 2.2, M.lastre, 0, -0.2, 1.1); for (const s of [-1, 1]) C.asta([s * 1.12, 0, 0.05], [s * 1.12, 2.1, 0.05], 0.22, 0.12, M.pietraChiara); lanterna(C, M, 1.7, 2.2, 0.02) })
  yield
  // l'abside: otto facce di muro, tre finestre, il mezzo cono col suo velo di neve
  const N = 10, P = (k, R, y) => { const a = PI / 2 + k / N * PI; return [x0 + R * Math.cos(a), y, R * Math.sin(a)] }, col = C.tinta({ ...muro, mosso: 0 }), ha = h - 0.9
  for (let k = 0; k < N; k++) {
    const a = P(k + 1, r, 0), b = P(k, r, 0), w = Math.hypot(a[0] - b[0], a[2] - b[2]), g = Math.atan2((a[0] + b[0]) / 2 - x0, (a[2] + b[2]) / 2)
    C.entro((a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2, g, () => { faccia(C, M, { w: w + 0.02, y0: 0.7, cima: [[-w / 2, ha], [w / 2, ha]], fasce: [{ a: null, m: muro }], ap: k === 2 || k === 4 || k === 7 ? [{ x: 0, y: 2.6, w: 0.85, h: 3, arco: 1, p: 0.3, telaio: M.telaio, croce: [2, 4], fine: 0.05, piombi: true }] : [] }); C.quad(M.pietraChiara, [-w / 2 - 0.02, -giu, 0.07], [w / 2 + 0.02, -giu, 0.07], [w / 2 + 0.02, 0.72, 0.07], [-w / 2 - 0.02, 0.72, 0.07]) })
    const q = P(k + 1, r + 0.4, ha - 0.25), s = P(k, r + 0.4, ha - 0.25), top = [x0, ha + 4.1, 0]
    C.quad(tegola, q, s, top, top); C.quad(M.scuro, s, q, [q[0], q[1] - 0.16, q[2]], [s[0], s[1] - 0.16, s[2]])
    { const y = q[1] - 0.16, d = P(k, r - 0.06, y), e = P(k + 1, r - 0.06, y); C.quad(M.vecchio, [s[0], y, s[2]], [q[0], y, q[2]], e, d) } // il sottotetto: senza, da sotto si vedeva attraverso le scandole
  }
  coltre(C, M, { a0: 0, a1: N, b0: 0.15, b1: 0.72, sp: 0.2, seme: 4, liberi: [0, 0, 0, 1], base: () => 0, punto: (a, b, y) => { const p = P(a, (r + 0.4) * b, 0); return [p[0], ha + 4.1 - 4.35 * b + 0.04 + y, p[2]] }, dir: 1 })
  void col; yield
  // il campanile: quattro facce che finiscono a frontone, bifore, cornici, quadranti
  C.entro(cu, 0, cv, 0, () => {
    const m = lato / 2, orecchio = [[-m, ht], [0, ht + punta], [m, ht]]
    for (let k = 0; k < 4; k++) C.entro(m * Math.sin(k * PI / 2), 0, m * Math.cos(k * PI / 2), k * PI / 2, () => {
      faccia(C, M, { w: lato, y0: -giu, cima: orecchio, fasce: [{ a: 0.7, m: M.pietraChiara, sp: 0.06 }, { a: null, m: muro }], ap: [...[-0.68, 0.68].map((x) => ({ x, y: ht - 4.6, w: 0.92, h: 3, arco: 1, tipo: 'buia', p: 0.42 })), { x: 0, y: 12.2, w: 0.55, h: 1.5, arco: 1, tipo: 'buia', p: 0.4 }, { x: 0, y: 6.4, w: 0.4, h: 1.1, tipo: 'buia', p: 0.4 }] })
      for (const y of [9.6, ht - 5.6, ht - 0.1]) C.asta([-m - 0.09, y, 0.05], [m + 0.09, y, 0.05], 0.18, 0.22, M.pietraChiara, [0, 0, 1])
      C.scatola(0.14, 2.6, 0.14, M.pietraChiara, 0, ht - 3.4, -0.1)
      const quadrante = ht + .95
      C.metti(new THREE.CircleGeometry(.78, 20), M.bianco, 0, quadrante, .03)
      C.asta([0, quadrante, .072], [0, quadrante + .55, .072], .064, .028, M.ferro, [0, 0, 1])
      C.asta([0, quadrante, .102], [.36, quadrante - .13, .102], .082, .028, M.ferro, [0, 0, 1])
      C.metti(new THREE.RingGeometry(.715, .84, 20), M.ferro, 0, quadrante, .04)
      // le due faldine del frontone, che entrano nella guglia
      for (const s of [-1, 1]) { const a = [s * (m + 0.22), ht - 0.32, 0.26], b = [0, ht + punta + 0.08, 0.26], c = [0, ht + punta + 0.08, -m], d = [s * (m + 0.22), ht - 0.32, -0.22]; C.quad(M.scandoleRosse, ...(s > 0 ? [a, d, c, b] : [b, c, d, a])); C.asta([a[0], a[1] - 0.05, 0.22], [b[0], b[1] - 0.05, 0.22], 0.1, 0.14, M.scuro) }
    })
    const R = m * 1.02, yb = ht + 0.55
    for (let k = 0; k < 8; k++) { const A = (k - 0.5) / 8 * 2 * PI, B = (k + 0.5) / 8 * 2 * PI, Q = (a, R, y) => [R * Math.sin(a), y, R * Math.cos(a)], a = Q(A, R, yb), b = Q(B, R, yb), c = Q(B, R * 0.62, yb + guglia * 0.3), d = Q(A, R * 0.62, yb + guglia * 0.3), t = [0, yb + guglia, 0], s = 2; C.quad(M.scandoleRosse, a, b, c, d, [[0, 0], [1.7 / s, 0], [1.4 / s, 2.6], [0.3 / s, 2.6]]); C.quad(M.scandoleRosse, d, c, t, t, [[0.3 / s, 2.6], [1.4 / s, 2.6], [0.85 / s, 8], [0.85 / s, 8]]) }
    C.metti(new THREE.SphereGeometry(0.3, 10, 7), M.ocra, 0, yb + guglia + 0.1, 0); C.scatola(0.09, 1.7, 0.09, M.ocra, 0, yb + guglia + 1.1, 0); C.scatola(0.8, 0.09, 0.09, M.ocra, 0, yb + guglia + 1.4, 0)
  })
  C.impronta(xc, 0, L, l, 0, false, -60); C.impronta(x0, 0, r * 2, r * 2, 0, false, -60); C.impronta(cu, cv, lato, lato, 0, false, -60)
  C.sentiero([[x1 + 0.8, 0], [x1 + 4, 0.4], [x1 + 8, 2.4]], 2)
  yield; camposanto(C, M, muretti, croci)
  // L'isolato condivide il seme delle tinte. Conservalo per la casa successiva.
  const seme = C.n
  for (let k = 0; k < 4; k++) {
    const a = k * PI / 2
    C.entro(cu + lato / 2 * Math.sin(a), 0, cv + lato / 2 * Math.cos(a), a, () => {
      for (const x of [-.68, .68]) bifora(C, M, x, ht - 4.6)
      ore(C, M, ht + .95)
    })
  }
  C.n = seme
}

// La volta completa gli spicchi piani di faccia(). Stesse 14 corde,
// dall'imposta destra a quella sinistra. Il fondo buio rimane a -42 cm.
function bifora(C, M, x, y) {
  const pietra = M.lastre, chiaro = C.tinta(pietra)
  const liscio = { liscio: true }
  const punto = (i, r, z) => [x + r * Math.cos(i * PI / 14), y + 2.54 + r * Math.sin(i * PI / 14), z]
  for (let k = 0; k < 14; k++) {
    const a = punto(k, .46, .06), b = punto(k + 1, .46, .06)
    const c = punto(k, .57, .06), d = punto(k + 1, .57, .06)
    C.quad(pietra, a, b, punto(k + 1, .46, -.42), punto(k, .46, -.42), null, chiaro, liscio)
    C.quad(pietra, a, c, d, b, null, chiaro, liscio)
    C.quad(pietra, c, punto(k, .57, 0), punto(k + 1, .57, 0), d, null, chiaro, liscio)
  }
  for (const s of [-1, 1]) C.scatola(.11, 2.54, .06, pietra, x + s * .515, y + 1.27, .03)
  C.scatola(1.22, .14, .21, pietra, x, y - .07, .065)

  // Frangisuono in legno, arretrati rispetto all'intonaco. Il bordo basso
  // guarda la strada. Dietro le tavole rimangono vere fessure di buio.
  const legno = { ...M.vecchio, neve: 0 }
  for (let i = 0; i < 8; i++) {
    const h = y + .07 + i * .31
    const a = [x - .46, h, -.085], b = [x + .46, h, -.085]
    const c = [x + .46, h + .17, -.285], d = [x - .46, h + .17, -.285]
    const sopra = ([u, v, z]) => [u, v + .048, z]
    const col = C.tinta(legno)
    C.quad(legno, a, b, sopra(b), sopra(a), null, col, liscio)
    C.quad(legno, sopra(a), sopra(b), sopra(c), sopra(d), null, col, liscio)
    C.quad(legno, d, c, b, a, null, col, liscio)
  }
}

// Il quadrante si legge anche oltre la distanza dei dettagli in rilievo.
function ore(C, M, y) {
  for (let i = 0; i < 12; i++) {
    const a = i * PI / 6, piena = i % 3 === 0
    const p = (r, s) => [r * Math.sin(a) + s * Math.cos(a), y + r * Math.cos(a) - s * Math.sin(a), .047]
    const r = piena ? .495 : .555, l = piena ? .048 : .034
    C.quad(M.ferro, p(r, -l), p(r, l), p(.675, l), p(.675, -l))
  }
  C.metti(new THREE.CircleGeometry(.084, 12), M.ocra, 0, y, .125)
}

/** Il muretto del camposanto: zoccolo di sassi, intonaco, una copertina di lastre e la neve rimasta sopra; dentro, croci di ferro battuto e di pietra. */
function camposanto(C, M, muretti, croci) {
  const neve = (l, ya, yb, s) => { // la neve segue la pendenza: due fianchi tondi e la cima, più alta qui e più bassa là
    const F = C.foglio(M.neve), col = [M.neve.c.r, M.neve.c.g, M.neve.c.b, 1], n = Math.max(2, Math.round(l / 0.7)), O = [0, 0], G = [[-0.29, 0, -1, 0.2], [-0.25, 0.7, -0.7, 0.7], [-0.1, 1, -0.15, 1], [0.12, 0.98, 0.15, 1], [0.26, 0.66, 0.7, 0.7], [0.3, 0, 1, 0.2]]
    const P = (i, [v, h]) => { const u = l * i / n, x = s + u; return [u, ya + (yb - ya) * i / n + h * (0.16 + 0.05 * Math.sin(x * 1.9) + 0.03 * Math.sin(x * 4.3)), v * (1 + 0.06 * Math.sin(x * 3.1 + v * 9))] }
    for (let i = 0; i < n; i++) for (let k = 0; k + 1 < G.length; k++) { const a = P(i, G[k]), b = P(i + 1, G[k]), c = P(i + 1, G[k + 1]), d = P(i, G[k + 1]), N = [0, G[k][3], G[k][2]], Q = [0, G[k + 1][3], G[k + 1][2]]; C.tri(F, col, a, c, b, N, Q, N, O, O, O); C.tri(F, col, a, d, c, N, Q, Q, O, O, O) }
  }
  let lungo = 0
  for (const [k, [u, v, ya, yb, l, giro, capo]] of muretti.entries()) {
    C.entro(u, 0, v, giro, () => {
      for (const s of [1, -1]) {
        const F = (m, a, b, k) => { const q = [[0, ya + a, s * k], [l, yb + a, s * k], [l, yb + b, s * k], [0, ya + b, s * k]]; C.quad(m, ...(s > 0 ? q : [q[1], q[0], q[3], q[2]])) }
        F(M.pietra, -0.95, 0.44, 0.25); F(M.panna, 0.44, 1.26, 0.21); const t = [[0, ya + 0.44, 0.25], [l, yb + 0.44, 0.25], [l, yb + 0.47, 0.2], [0, ya + 0.47, 0.2]].map(([a, b, c]) => [a, b, c * s]); C.quad(M.cemento, ...(s > 0 ? t : [t[1], t[0], t[3], t[2]]))
      }
      const n = Math.max(2, Math.round(l / 1.05)); for (let i = 0; i < n; i++) { const a = i / n + 0.004, b = (i + 1) / n - 0.004, y = (t) => ya + (yb - ya) * t + 1.31 + 0.012 * Math.sin((lungo + i) * 5.7); C.asta([a * l, y(a), 0], [b * l, y(b), 0], 0.6 + 0.03 * Math.sin((lungo + i) * 3.3), 0.1, M.pietraChiara) } // lastre una per una, mai del tutto in fila
      neve(l, ya + 1.35, yb + 1.35, lungo); lungo += l
      for (const [t, y] of [...(capo ? [[0, ya]] : []), ...(k === muretti.length - 1 ? [[l, yb]] : [])]) { C.scatola(0.62, 2.5, 0.62, M.pietraChiara, t, y + 0.32, 0); C.scatola(0.76, 0.12, 0.76, M.pietraChiara, t, y + 1.63, 0); cuscino(C, M, 0.74, 0.24, 0.74, t, y + 1.68, 0) }
    })
  }
  croci.forEach(([u, v, y, ferro], k) => C.entro(u, y, v, 0.12 * Math.sin(k * 4.7), () => {
    C.scatola(0.5, 0.9, 0.34, M.pietraChiara, 0, -0.22, 0); cuscino(C, M, 0.48, 0.1, 0.32, 0, 0.22, 0)
    if (ferro) { // ferro battuto: il cerchio attorno all'incrocio, le punte a goccia e il tettuccio di rame
      C.asta([0, 0.2, 0], [0, 1.32, 0], 0.045, 0.03, M.ferro, [0, 0, 1]); C.asta([-0.3, 0.92, 0], [0.3, 0.92, 0], 0.045, 0.03, M.ferro, [0, 0, 1])
      C.in(1, () => { C.metti(new THREE.TorusGeometry(0.17, 0.013, 8, 28), M.ferro, 0, 0.92, 0); for (const [a, b] of [[-0.32, 0.92], [0.32, 0.92]]) C.metti(new THREE.IcosahedronGeometry(0.045, 2), M.ferro, a, b, 0); for (const s of [-1, 1]) C.asta([0, 1.36, 0], [s * 0.24, 1.2, 0], 0.16, 0.014, M.rame); C.metti(new THREE.SphereGeometry(0.05, 14, 10), M.vermiglioMet, 0.1, 0.34, 0.12) })
    } else { C.asta([0, 0.2, 0], [0, 1.2, 0], 0.15, 0.1, M.pietraChiara, [0, 0, 1]); C.asta([-0.29, 0.86, 0], [0.29, 0.86, 0], 0.14, 0.1, M.pietraChiara, [0, 0, 1]); cuscino(C, M, 0.56, 0.07, 0.11, 0, 0.93, 0); cuscino(C, M, 0.15, 0.07, 0.11, 0, 1.2, 0) }
  }))
}
