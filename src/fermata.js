// La fermata del bus in fondo al paese, sulla strada davanti alla cabinovia: a sinistra la casetta bianca coi servizi, a destra la tettoia
// aperta con la panca e gli orari, sopra un tetto solo a quattro falde. Posto e misure dalla veduta aerea 42 del comprensorio; il
// retro e l'interno sono stimati. +z guarda la strada, y = 0 al marciapiede. Qui anche le bandiere della terrazza della stazione.
import * as THREE from 'three'
import { materiali, faccia, panca, lanterna } from './edile.js'

const PI = Math.PI
/** Largo, fondo, dove finisce la casetta, altezza dei muri, sporto e colmo del tetto. */
export const FERMATA = { w: 9.2, d: 4.2, muro: 0.4, h: 2.7, sporto: 0.95, colmo: 1.35 }
const { w: W, d: D, muro: X, h: H, sporto: S, colmo: K } = FERMATA
const EX = W / 2 + S, EZ = D / 2 + S, RX = EX - EZ // il colmo è lungo quanto resta fra i due spigoli a 45°
/** La quota della falda in (x, z). */
const falda = (x, z) => K * Math.min(1, Math.max(0, Math.min(1 - Math.abs(z) / EZ, (EX - Math.abs(x)) / EZ)))

/** Le quattro falde come facce [a, b, c, d], alzate di `su` e strette di `meno`. */
export function tettoFermata(su = 0, meno = 0) {
  const x = EX - meno, z = EZ - meno, y = H + 0.1 + su, r = RX, c = y + K - 0.02 * meno
  return [[[-x, y, z], [x, y, z], [r, c, 0], [-r, c, 0]], [[x, y, -z], [-x, y, -z], [-r, c, 0], [r, c, 0]], [[x, y, z], [x, y, -z], [r, c, 0], [r, c, 0]], [[-x, y, -z], [-x, y, z], [-r, c, 0], [-r, c, 0]]]
}

export function* fermata(C) {
  const M = materiali(), legno = M.vecchio, base = [{ a: 0.42, m: M.pietraChiara, sp: 0.05 }, { a: null, m: M.panna }], muro = (w, x, z, g, ap = []) => C.entro(x, 0, z, g, () => faccia(C, M, { w, y0: -1.2, cima: [[-w / 2, H + 0.1], [w / 2, H + 0.1]], fasce: base, ap, angoli: true }))
  const a = -W / 2, lc = X - a, mc = (a + X) / 2
  // la casetta: due porte, la finestrella alta e quella sul fianco
  muro(lc, mc, D / 2, 0, [{ x: -1.35, y: 0.03, w: 0.95, h: 2.05, tipo: 'porta', m: M.larice, cornice: M.scuro, bordo: 0.1 }, { x: 0.1, y: 0.03, w: 0.95, h: 2.05, tipo: 'porta', m: M.larice, cornice: M.scuro, bordo: 0.1 }, { x: 1.55, y: 1.35, w: 0.9, h: 0.75, telaio: M.telaioScuro }])
  muro(D, a, 0, -PI / 2, [{ x: 0, y: 1.35, w: 1.1, h: 0.75, telaio: M.telaioScuro }]); muro(D, X, 0, PI / 2)
  yield
  // l'attesa: il muro dietro, il fianco a vetri fra due ritti, il pavimento di lastre
  muro(W, 0, -D / 2, PI); C.entro((X + W / 2) / 2, 0, -D / 2 + 0.24, 0, () => faccia(C, M, { w: W / 2 - X, y0: 0, cima: [[-(W / 2 - X) / 2, H], [(W / 2 - X) / 2, H]], fasce: [{ a: 1.1, m: M.larice, sp: 0.03 }, { a: null, m: M.panna }] }))
  C.scatola(W / 2 - X + 0.5, 0.9, D + 0.3, M.lastre, (X + W / 2) / 2 + 0.2, -0.38, 0.12) // sotto la tettoia si spala
  const px = W / 2 - 0.12
  for (const z of [D / 2 - 0.14, -D / 2 + 0.3]) C.smussa([px, -0.3, z], [px, H + 0.1, z], 0.2, 0.2, legno, 0.014)
  C.smussa([X + 0.02, H - 0.02, D / 2 - 0.14], [px + 0.5, H - 0.02, D / 2 - 0.14], 0.2, 0.24, legno, 0.014); C.smussa([px, H - 0.02, -D / 2 + 0.2], [px, H - 0.02, D / 2 + 0.5], 0.18, 0.22, legno, 0.014)
  C.smussa([px, 1.75, D / 2 - 0.14], [px - 0.8, H - 0.12, D / 2 - 0.14], 0.12, 0.12, legno, 0.01) // la saetta
  for (const y of [0.32, 2.05]) C.smussa([px, y, -D / 2 + 0.35], [px, y, D / 2 - 0.2], 0.07, 0.09, legno, 0.008)
  C.quad(M.lastra, [px, 0.36, D / 2 - 0.24], [px, 0.36, -D / 2 + 0.4], [px, 2.01, -D / 2 + 0.4], [px, 2.01, D / 2 - 0.24])
  yield
  // il tetto: soffitto di assi, frontalino, scandole e la neve gonfia sopra
  const y = H + 0.1; C.quad(M.chiaro, [-EX, y - 0.02, -EZ], [EX, y - 0.02, -EZ], [EX, y - 0.02, EZ], [-EX, y - 0.02, EZ])
  for (const [p, q] of [[[-EX, EZ], [EX, EZ]], [[EX, EZ], [EX, -EZ]], [[EX, -EZ], [-EX, -EZ]], [[-EX, -EZ], [-EX, EZ]]]) C.asta([p[0], y + 0.06, p[1]], [q[0], y + 0.06, q[1]], 0.05, 0.24, M.scuro)
  for (const q of tettoFermata(0.14)) C.quad(M.scandoleGrigie, ...q)
  const nx = 34, nz = 18, P = [], I = [], lx = EX - 0.12, lz = EZ - 0.12
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = -lx + 2 * lx * i / nx, z = -lz + 2 * lz * j / nz, orlo = Math.min(1, Math.min(lx - Math.abs(x), lz - Math.abs(z)) / 0.34)
    P.push(x, y + 0.13 + falda(x, z) * 0.97 + 0.3 * Math.sqrt(Math.max(0, 1 - (1 - orlo) ** 2)) + (orlo ? 0.035 * Math.sin(x * 1.9 + z) * Math.sin(z * 2.3 - x * 0.7) : 0), z); if (i < nx && j < nz) { const k = j * (nx + 1) + i; I.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2) }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); C.metti(g, M.neve)
  yield
  // gli arredi: panca, orari in bacheca, cestino, lampada, i due cartelli delle porte e la palina in strada
  const xm = (X + W / 2) / 2; panca(C, M, xm - 0.2, -D / 2 + 0.62, 2.9, 0.07, 0, M.larice); lanterna(C, M, mc - 0.62, 2.35, D / 2 + 0.03)
  C.in(1, () => {
    C.entro(X + 0.05, 0, 0.5, PI / 2, () => { C.scatola(1.0, 1.3, 0.07, M.lamiera, 0, 1.65, 0.03); C.scatola(0.88, 1.18, 0.02, M.bianco, 0, 1.65, 0.07); for (let r = 0; r < 13; r++) for (let k = 0; k < 4; k++) C.scatola(k ? 0.13 : 0.24, 0.018, 0.004, r % 5 ? M.buio : M.rosso, -0.28 + (k ? 0.12 + k * 0.17 : 0), 2.05 - r * 0.062, 0.082); C.scritta('Orario · Fahrplan', 0.8, 0, 2.15, 0.085, { colore: '#22384a', alto: 0.13 }) })
    for (const [x, t] of [[-1.35, 'Damen'], [0.1, 'Herren']]) C.scritta(t, 0.5, mc + x, 1.62, D / 2 + 0.045, { colore: '#f2ead8', alto: 0.3 })
    C.tondo([W / 2 - 0.55, 0.07, -D / 2 + 0.65], [W / 2 - 0.55, 0.78, -D / 2 + 0.65], 0.19, M.zinco, 14); C.tondo([W / 2 - 0.55, 0.78, -D / 2 + 0.65], [W / 2 - 0.55, 0.82, -D / 2 + 0.65], 0.2, M.ferro, 14)
    const x = W / 2 + 1.5, z = D / 2 + 0.7; C.tondo([x, -0.6, z], [x, 2.95, z], 0.03, M.zinco, 10); C.scatola(0.5, 0.5, 0.03, M.giallo, x, 2.62, z + 0.04); C.scatola(0.44, 0.44, 0.01, M.verdone, x, 2.62, z + 0.06); C.scritta('BUS', 0.34, x, 2.62, z + 0.07, { colore: '#f7d23c', alto: 0.5 }); C.scatola(0.5, 0.2, 0.025, M.bianco, x, 2.2, z + 0.04); C.scritta('Racines di Dentro', 0.46, x, 2.2, z + 0.056, { colore: '#22384a', alto: 0.17 })
  })
  C.impronta(-W / 2 + lc / 2, 0, lc, D); C.impronta((X + W / 2) / 2, -D / 2 + 0.2, W / 2 - X, 0.5); C.impronta(xm + 0.2, 0.5, W / 2 - X + 0.5, D + 0.9, 0, true, 0.07)
}

/** Le bandiere delle nazioni di chi viene a sciare: strisce nel verso in cui pendono (v = in piedi, o = coricate), più quello che ci sta sopra. */
const BANDIERE = [['v', 0x1f8a4c, 0xf2f2ee, 0xc9262e], ['v', 0x20459c, 0x20459c, 0x20459c, 'stelle'], ['v', 0x17181a, 0xf0c21c, 0xc9262e], ['v', 0x8fb8dc, 0xf2f2ee, 0x8fb8dc], ['v', 0xc9262e, 0xf2f2ee, 0xc9262e], ['v', 0xc9262e, 0xc9262e, 0xc9262e, 'croce'], ['v', 0x17181a, 0xc9262e, 0xf0c21c], ['v', 0xc9262e, 0xf2f2ee, 0xc9262e]]
/** La bandiera k appesa a un'asta alta `alto`: quadrilateri [a, b, c, d, colore] col piede in (0, 0, 0), telo verso +x. */
export function bandieraNazione(k, alto = 8.2) {
  const [, a, b, c, extra] = BANDIERE[k % BANDIERE.length], Q = [], L = 1.25, A = 3.5, ny = 7, onda = (u, v) => 0.13 * (0.35 + v) * Math.sin(u * 3.1 + v * 4.2 + k * 1.7), P = (u, v, s = 0) => [0.07 + u * L * (1 - 0.05 * v), alto - 0.18 - v * A - 0.05 * u * v, onda(u, v) + s]
  const doppio = (p, q, r, t, col) => { Q.push([p, q, r, t, col]); Q.push([t, r, q, p, col]) }
  for (let j = 0; j < ny; j++) for (let i = 0; i < 6; i++) doppio(P(i / 6, (j + 1) / ny), P((i + 1) / 6, (j + 1) / ny), P((i + 1) / 6, j / ny), P(i / 6, j / ny), [a, b, c][Math.floor(i / 2)])
  const toppa = (u, v, du, dv, col) => { for (const s of [0.012, -0.012]) { const q = [P(u - du, v + dv, s), P(u + du, v + dv, s), P(u + du, v - dv, s), P(u - du, v - dv, s)]; Q.push([...(s > 0 ? q : q.reverse()), col]) } }
  if (extra === 'stelle') for (let i = 0; i < 12; i++) { const t = i * PI / 6; toppa(0.5 + 0.29 * Math.cos(t), 0.4 + 0.104 * Math.sin(t), 0.035, 0.0125, 0xf6d22c) }
  if (extra === 'croce') { toppa(0.5, 0.4, 0.3, 0.036, 0xf4f4f0); toppa(0.5, 0.4, 0.1, 0.108, 0xf4f4f0) }
  return Q
}
