// Salire sulla motoslitta e scenderne come al gatto (salita-gatto.js): qualche passo, gli sci posati di fianco alla sella, la mano sulla manopola, un piede sulla pedana, l'altra
// gamba che scavalca la sella da dietro, seduti. Solo conti, e si torna indietro in ogni momento. Si prova con prove/salita-gatto.mjs; in scena la mette salita-viva.js.
// Coordinate «di fianco»: o metri verso l'esterno dal centro, y dal suolo, z verso i pattini; ψ 0 guarda avanti, + si gira verso l'esterno.
import { addosso, ammorbidisci, busto, liscio, piede, pista, risolvi } from './furto-auto.js'
import { appoggi, viaggio as strada } from './salita-gatto.js'

const limita = (v, a, b) => Math.min(b, Math.max(a, v)), tra = (a, b, k) => a + (b - a) * k
/** Le quote di slitte.js e macchine.js: pedana, sella, manopole. `siede` è il bacino di chi guida (POSTI in guida-posa.js). */
export const DOVE = { terra: [0.98, -0.52], pedana: 0.34, piede: [0.31, 0.02], sella: [0.12, 0.84, -0.86], siede: [0, 0.90, -0.72], manopola: [0.35, 1.105, -0.08], largo: 1.45, stretto: 0.95, zona: 1.7, giro: [-2.3, 2.2] }
export const viaggio = (da, terra, caso) => strada(da, terra, caso, DOVE)
export function tempi(V) { const T = { cammina: V.dura }; let t = V.dura; const f = (n, d) => { T[n] = t += d }; f('posa', V.sci ? 0.85 : 0); f('appoggia', 0.40); f('ruota', 0.46); f('pedana', 0.38); f('scavalca', 0.94); f('siede', 0.50); f('mani', 0.34); T.tutto = t; T.ritto = T.pedana; T.maniglia = T.appoggia - 0.3; T.apre = T.ruota - 0.05; T.chiude = T.siede; return T }

export function scena(t, V, off = null, T = V.T ??= tempi(V)) {
  const g = V.giri, [fo, fz] = V.fine, s0 = V.suolo, ped = DOVE.pedana, S = DOVE.siede, A = [V.passi[0].slice(), V.passi[1].slice()].map(appoggi), via = (i, da, arriva, o, y, z, psi, alto) => { const L = A[i], u = L.at(-1); u[1] = Math.min(u[1], da); L.push([arriva, 1e9, o, y, z, psi + g, alto]) }
  via(0, T.appoggia - 0.10, T.ruota - 0.04, DOVE.piede[0] + 0.03, ped, DOVE.piede[1] - 0.16, -66, 0.12); via(1, T.ruota + 0.06, T.scavalca - 0.02, -DOVE.piede[0], ped, DOVE.piede[1] - 0.04, -10, 0.72)
  via(0, T.scavalca - 0.06, T.siede, DOVE.piede[0], ped, DOVE.piede[1], 6, 0.05)
  const piedi = [piede(A[0], t, 0.085), piede(A[1], t, 0.085)], g0 = T.ruota + 0.06, g1 = T.scavalca - 0.02, G = (k) => g0 + (g1 - g0) * k
  if (t > g0 && t < g1) { const u = A[1].at(-2); piedi[1].p = pista([[g0, u[2], u[3], u[4]], [G(0.3), 0.62, 0.72, -0.86], [G(0.56), 0.08, 1.0, -0.74], [G(0.74), -0.24, 0.90, -0.50], [g1, -DOVE.piede[0], ped, DOVE.piede[1] - 0.04]], t) } // la gamba di fuori passa sopra la sella
  const K = [[T.cammina, fo, s0 + 0.93, fz, -90, 4, 0]]
  if (T.posa > T.cammina) K.push([T.cammina + 0.4, fo - 0.10, s0 + 0.80, fz + 0.06, -84, 34, 4], [T.posa, fo - 0.04, s0 + 0.90, fz + 0.02, -84, 14, 0])
  K.push([T.appoggia, fo - 0.10, s0 + 0.89, fz + 0.04, -72, 22, 0], [T.ruota, 0.74, Math.max(1.0, s0 + 0.95), -0.42, -62, 30, 0], [T.pedana, 0.42, 1.16, -0.44, -46, 32, 4], [T.pedana + 0.42, 0.27, 1.24, -0.46, -24, 30, 14], [T.scavalca - 0.1, 0.10, 1.17, -0.54, -6, 26, 6], [T.siede, S[0], S[1] + 0.02, S[2], 0, 18, 0], [T.tutto, ...S, 0, 22, 0])
  let q; if (t < T.cammina) { const [x, y] = piedi, k = liscio(0, 0.25, t) * (1 - liscio(T.cammina - 0.3, T.cammina, t)), h = (V.terra(x.p[0], x.p[2]) + V.terra(y.p[0], y.p[2])) / 2; q = [(x.p[0] + y.p[0]) / 2, h + 0.93 - 0.035 * k, (x.p[2] + y.p[2]) / 2, (x.psi + y.psi) / 2, 4 + 3 * k, 0] } else { q = pista(K, t); q[3] += g }
  if (V.off && t > V.da) { const w = V.off(t - V.da); for (let k = 0; k < 3; k++) q[k] += w[k] } else if (off) for (let k = 0; k < 3; k++) q[k] += off[k]
  const b = { p: q.slice(0, 3), psi: q[3], lean: q[4], fianco: q[5], piedi, porta: 0 }, B = b.B = busto(b), passo = t < T.cammina ? liscio(0, 0.3, t) * (1 - liscio(T.cammina - 0.4, T.cammina, t)) : 0
  const lib = (i) => addosso(b, B, (i ? -1 : 1) * 0.27, -0.02 + 0.05 * passo, 0.07 + passo * limita(-((piedi[i].p[0] - b.p[0]) * B.fr[0] + (piedi[i].p[2] - b.p[2]) * B.fr[2]), -0.3, 0.3) * 0.7)
  const mano = (i, L) => { let p = lib(i), k = 0, dove = ''; for (const [da, pieno, fino, molla, x, nome] of L) { const w = liscio(da, pieno, t) * (1 - liscio(fino, molla, t)); if (w > 0) { p = p.map((n, j) => tra(n, x[j], w)); if (w > 0.999) { k = 1; dove = nome } else k = Math.max(k, w * 0.99) } } return { p, k, dove } }
  const M = DOVE.manopola, LS = [], LD = []; if (T.posa > T.cammina) LS.push([T.cammina - 0.1, T.cammina + 0.38, T.posa - 0.25, T.posa + 0.2, [0.52, 0.66, -0.35], 'sci'])
  LS.push([T.posa - (T.posa > T.cammina ? 0.1 : 0.26), T.appoggia + 0.06, 1e9, 2e9, M, 'volante']); LD.push([T.posa, T.appoggia + 0.05, T.pedana + 0.18, T.scavalca, DOVE.sella, 'bordo'], [T.scavalca - 0.2, T.siede, 1e9, 2e9, [-M[0], M[1], M[2]], 'volante'])
  b.mani = [mano(0, LS), mano(1, LD)]; risolvi(b); b.guarda = t < T.posa ? [0.3, 0.7, -0.2] : t < T.pedana ? [0.2, 0.7, -0.1] : t < T.scavalca ? [0, 0.9, 0.4] : [0, 1.3, 5]; return b
}
export function* liscia(V) { const T = V.T ??= tempi(V), da = Math.max(0, T.cammina - 0.1), off = yield* ammorbidisci((u, o) => scena(da + u, V, o), T.tutto - da); V.da = da; V.off = off }
export function posto(libero, terra) { for (const [o, z] of [[0.98, -0.52], [1.2, -0.52], [0.95, -0.05]]) if (!libero(o, z)) return 0; const h = terra(...DOVE.terra); return h > 0.5 || h < -0.5 ? 0 : 1 - Math.abs(h) * 0.5 }
