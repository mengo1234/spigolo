// Dal conto della pattinata (pattini-conti.js) al corpo della gente (movimenti.js), e come si tiene una mazza. Le figure stanno in: x destra, y su, z avanti.
import * as THREE from 'three'
import { B } from './movimenti.js'
import { ASTA } from './lago-cose.js'
import { LAMA } from './pattini-conti.js'
import { limita } from './corpo.js'

export const giro = (a) => Math.atan2(Math.sin(a), Math.cos(a))
/** Mette subito la mano dov'è chiesta: quello che si impugna non può arrivare prima della mano. */
export function subito(c, i) { const o = i ? B.R : B.L, m = i ? B.mR : B.mL; for (let j = 0; j < 14; j++) { c.X[o + j] = c.A1[o + j] = c.A2[o + j] = c.T[o + j]; c.V[o + j] = 0 } c.X[m] = c.A1[m] = c.A2[m] = c.T[m]; c.V[m] = 0 }
/** Il corpo di una persona del gruppo secondo una figura O (posaPattini). giroC: dove guarda, nel verso del gruppo. alta: quanto sono alte le lame. */
export function vestiFigura(c, O, alta = LAMA.alta, dt = 1 / 60) {
  const T = c.T, k = c.k, C = Math.cos(c.giro), S = Math.sin(c.giro), g = 57.3; c.fermi = true; c.punte = 0
  T[B.bx] = -O.a[0] / k; T[B.bz] = O.a[2] / k; T[B.ginocchia] = Math.max(0.01, 0.955 - O.a[1] / k) /* nella misura della persona: coi metri un bambino stava accucciato */; T[B.sx] = O.busto * g; T[B.brx] = O.busto * g * 0.3; T[B.sz] = O.rolla * g; T[B.brz] = O.rolla * g * 0.35; T[B.sy] = -O.gira * g; T[B.tx] = -O.busto * g * 0.55; T[B.ty] = O.gira * g * 0.8
  for (const i of [0, 1]) { const q = O.p[i], f = c.piedi[i], x = -q.x, z = q.z; f.x = f.x1 = c.x + x * C + z * S; f.z = f.z1 = c.z - x * S + z * C; f.y = f.y1 = c.y + q.y; f.g = f.g1 = c.giro - q.r; f.t = 1; f.punta = q.punta * g; c.mano(i, -O.m[i][0] / k, O.m[i][1] / k, O.m[i][2] / k, 1); c.gomito(i, (i ? -1 : 1) * 0.32, -0.5, -0.9) } void dt
}
/** Dove sta la presa rispetto al polso: metri lungo le dita e metri fuori dal palmo (come persone.presa). */
export const PUGNO = { lungo: 0.088, fuori: 0.024 }
/** Chiude la mano i su qualcosa: G è il punto della presa (x destra, y dai piedi, z avanti, metri), t il verso del pollice lungo l'oggetto, n verso dove guarda il palmo. Il polso va dove serve perché la presa cada lì. */
export function afferra(c, i, G, t, n, chiusa = 0.88) {
  const k = c.k, tx = -t[0], ty = t[1], tz = t[2]; let nx = -n[0], ny = n[1], nz = n[2]; const q = nx * tx + ny * ty + nz * tz; nx -= q * tx; ny -= q * ty; nz -= q * tz; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l
  const s = i ? 1 : -1, dx = s * (ny * tz - nz * ty), dy = s * (nz * tx - nx * tz), dz = s * (nx * ty - ny * tx), a = PUGNO.lungo, f = PUGNO.fuori; c.mano(i, -G[0] / k - dx * a - nx * f, G[1] / k - dy * a - ny * f, G[2] / k - dz * a - nz * f, 1); c.palmo(i, dx, dy, dz, nx, ny, nz); c.dita(i, chiusa, 0.6)
}
const O3 = { x: 0, y: 0, z: 0 }
/** Dov'è davvero la presa della mano i dopo che il corpo si è mosso, nello stesso sistema di `afferra`. Quello che si tiene si disegna qui: così non si stacca mai. */
export function presaVera(c, i, W = [0, 0, 0]) {
  const P = c.posa, l = i ? 'R' : 'L', M = P.M?.[l]; if (!M) return null; const { d, n } = M, a = PUGNO.lungo, f = PUGNO.fuori, h = d[0] * n[0] + d[1] * n[1] + d[2] * n[2], x = n.map((v, j) => v - d[j] * h), m = Math.hypot(...x) || 1; P.punto(O3, l + '_Hand', d[0] * a + x[0] / m * f, d[1] * a + x[1] / m * f, d[2] * a + x[2] / m * f)
  const C = Math.cos(P.giro), S = Math.sin(P.giro), X = O3.x - P.x, Z = O3.z - P.z; W[0] = -(X * C - Z * S); W[1] = O3.y - P.y; W[2] = X * S + Z * C; return W
}
/** Chi ha una mazza sta più chinato e gira le spalle verso la paletta: è il busto che porta giù le mani, non le braccia tirate. */
export function china(O, P, k = 1) { const a = Math.atan2(P.x, Math.max(0.25, P.z)); O.busto += 0.2 * k; O.a[1] -= 0.035 * k; O.gira += (0.45 * limita(a, -1.2, 1.2) - 0.65 * O.gira) * k }
/** La mazza in mano: P è dove la paletta tocca il ghiaccio (x destra, z avanti, y in su), lato 1 = destra. Torna { alto, basso, d } nel sistema del corpo, coi piedi a `alta` dal ghiaccio. */
export function impugna(O, P, lato, W = {}) {
  // la mano alta sta davanti all'anca di qua e gira col petto; l'asta è sempre lunga uguale, quindi la quota viene da quanto è lontano il disco. Solo se verrebbe troppo alta o troppo bassa la mano si sposta
  const a = O.a, gi = limita(O.gira, -0.9, 0.9), C = Math.cos(gi), S = Math.sin(gi), ox = -0.12 * lato, oz = 0.13 + 0.2 * O.busto; let hx = a[0] + ox * C + oz * S, hz = a[2] - ox * S + oz * C, dx = P.x - hx, dz = P.z - hz, D = Math.hypot(dx, dz) || 1; const q = (h) => Math.sqrt(Math.max(0.05, ASTA ** 2 - (h - P.y) ** 2)), D1 = limita(D, q(1.24), q(0.8)); hx = P.x - dx / D * D1; hz = P.z - dz / D * D1; D = D1; const hy = P.y + Math.sqrt(ASTA ** 2 - D * D); dx = P.x - hx; dz = P.z - hz; const dy = P.y - hy, l = Math.hypot(dx, dy, dz); W.alto = [hx, hy, hz]; W.d = [dx / l, dy / l, dz / l]; W.basso = [hx + W.d[0] * TRA, hy + W.d[1] * TRA, hz + W.d[2] * TRA]; W.lunga = l; return W
}
/** Le due mani di una persona su quella mazza: pollici verso la paletta, palmi uno di fronte all'altro. alta: di quanto il corpo sta sopra il ghiaccio. fest 0..1: esulta, la mano bassa lascia e fa il pugno. */
const TRA = 0.31 // metri fra le due mani
export function maniMazza(c, W, lato, alta, fest = 0) {
  const su = lato > 0 ? 0 : 1; if (c.posa?.M) { // la mano bassa scorre sull'asta fin dove il braccio arriva: larga quando può, mai staccata
    c.posa.punto(O3, su ? 'L_UpperArm' : 'R_UpperArm'); const P = c.posa, C = Math.cos(P.giro), S = Math.sin(P.giro), X = O3.x - P.x, Z = O3.z - P.z, v = [W.alto[0] + X * C - Z * S, W.alto[1] - alta - O3.y + P.y, W.alto[2] - X * S - Z * C], q = v[0] * W.d[0] + v[1] * W.d[1] + v[2] * W.d[2], r2 = (0.6 * c.k) ** 2 - (v[0] ** 2 + v[1] ** 2 + v[2] ** 2) + q * q, t = limita(-q + Math.sqrt(Math.max(0, r2)), 0.17, 0.42); W.tra = (W.tra ?? t) + (t - (W.tra ?? t)) * 0.25; W.basso = W.alto.map((p, i) => p + W.d[i] * W.tra)
  }
  for (const i of [0, 1]) { const p = i === su ? W.alto : W.basso, l = i ? 1 : -1; if (i !== su && fest > 0.02) { const q = [lerp(p[0], 0.4 * l, fest), lerp(p[1], 1.72 + (W.pugno ?? 0), fest), lerp(p[2], 0.16, fest)]; afferra(c, i, [q[0], q[1] - alta, q[2]], unisci(W.d, [-0.25 * l, 0.1, -0.95], fest), unisci(palmoSu(i, su, l), [-0.3 * l, 0, 1], fest), 0.95); c.gomito(i, -l * 0.9, -0.5, 0.1) } else { afferra(c, i, [p[0], p[1] - alta, p[2]], W.d, palmoSu(i, su, l), 0.92); c.gomito(i, -l * (i === su ? 0.95 : 0.6), i === su ? -0.35 : -0.75, i === su ? -0.75 : -0.35) } subito(c, i) }
}
const lerp = (a, b, k) => a + (b - a) * k, unisci = (a, b, k) => { const v = a.map((q, i) => lerp(q, b[i], k)), l = Math.hypot(...v) || 1; return v.map((q) => q / l) }, palmoSu = (i, su, l) => (i === su ? [-0.75 * l, -0.55, 0.35] : [-0.8 * l, 0.35, 0.45])
/** Le due prese misurate danno la mazza: passa per tutte e due, e la paletta non entra mai nel ghiaccio. a, b: mano alta e bassa (x destra, y dal ghiaccio, z avanti). */
export function mazzaDaMani(W, a, b, y, fest = 0) {
  let d = unisci([b[0] - a[0], b[1] - a[1], b[2] - a[2]], W.d, 0); if (fest > 0.02) d = unisci(d, W.d, Math.min(1, fest * 1.6)); const giu = (y - 0.004 - a[1]) / ASTA; if (fest < 0.5 && d[1] < giu) { const h = Math.hypot(d[0], d[2]) || 1, k = Math.sqrt(Math.max(0, 1 - giu * giu)) / h; d = [d[0] * k, giu, d[2] * k] } W.alto = [...a]; W.d = d; return W
}
export function mazzaInMano(c, W, y, lato, alta, fest = 0) { const su = lato > 0 ? 0 : 1, a = presaVera(c, su, W.vera ??= [0, 0, 0]); if (!a) return; const b = presaVera(c, 1 - su, W.veraB ??= [0, 0, 0]); a[1] += alta; b[1] += alta; mazzaDaMani(W, a, b, y, fest) }
/** Per chi gioca (sciatore.js): che cosa stringono le mani. G punto, t verso del pollice, polo gomito; tutto x destra, y su, z avanti. */
export const stringe = (G, t, polo, k = 1) => ({ p: new THREE.Vector3(G[0], G[1], -G[2]), asse: new THREE.Vector3(t[0], t[1], -t[2]), polo: new THREE.Vector3(polo[0], polo[1], -polo[2]), k, presa: 'bastone' })
const DOVE = new THREE.Matrix4()
/** Dov'è davvero quello che chi gioca ha nel pugno, stesso sistema. */
export const pugnoTuo = (tu, i, W = [0, 0, 0]) => { const e = tu.dita.dove(i, 'bastone', DOVE).elements; W[0] = e[12]; W[1] = e[13]; W[2] = -e[14]; return W }
/** Il birillo appeso alla mano: G la presa, r il giro, p quanto pende (negativo = il fondo va indietro). Torna x, y, z del fondo rispetto a chi lo tiene; mai sotto il ghiaccio. */
export const GRIP = [0, 0.31, -0.055]
export function stockDa(G, p, S = {}) { const c = Math.cos(p), s = Math.sin(p), y = GRIP[1] * c - GRIP[2] * s, z = GRIP[1] * s + GRIP[2] * c; S.x = G[0]; S.y = Math.max(0, G[1] - y); S.z = G[2] + z; if (S.y < 0.02) S.y = 0; S.p = p; return S }
/** La presa di un birillo col fondo in (x, y, z), e il verso del suo manico. */
export function presaStock(x, y, z, p, W = {}) { const c = Math.cos(p), s = Math.sin(p); W.G = [x, y + GRIP[1] * c - GRIP[2] * s, z - (GRIP[1] * s + GRIP[2] * c)]; W.t = [0, 0.65 * c + 0.76 * s, 0.76 * c - 0.65 * s]; return W }
/** Matrice della mazza nel mondo: corpo in (x, y del ghiaccio, z) con rotta (0 = −z). */
export function matriceMazza(e, W, x, y, z, rotta, lato) {
  const s = Math.sin(rotta), c = Math.cos(rotta), m = (v) => [v[0] * c + v[2] * s, v[1], v[0] * s - v[2] * c] // destra = (c, s), avanti = (s, −c)
  const Y = m(W.d).map((v) => -v); let Z = m([-0.12 * lato, 0, 1]).map((v) => -v); const d = Z[0] * Y[0] + Z[1] * Y[1] + Z[2] * Y[2]; Z = Z.map((v, i) => v - Y[i] * d); const l = Math.hypot(...Z); Z = Z.map((v) => v / l); const X = [Y[1] * Z[2] - Y[2] * Z[1], Y[2] * Z[0] - Y[0] * Z[2], Y[0] * Z[1] - Y[1] * Z[0]], o = m(W.alto)
  e[0] = X[0]; e[1] = X[1]; e[2] = X[2]; e[3] = 0; e[4] = Y[0]; e[5] = Y[1]; e[6] = Y[2]; e[7] = 0; e[8] = Z[0]; e[9] = Z[1]; e[10] = Z[2]; e[11] = 0; e[12] = x + o[0]; e[13] = y + o[1]; e[14] = z + o[2]; e[15] = 1; return e
}
export const tende = (a, b, dt, r) => a + (b - a) * (1 - Math.exp(-dt * r)), stringi = limita
