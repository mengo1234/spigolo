// Una palla di neve che arriva addosso a qualcuno: solo conti, niente disegno (prove/palle-corpo.mjs li controlla in Node).
// Dove tocca davvero, quanto spinge, se chi la prende resta in piedi, si sbilancia o va giù, e da che parte. Come si cade lo sanno già caduta.js e cedimento.js.
import { ritmo } from './lancio.js'
const limita = (v, a, b) => Math.min(b, Math.max(a, v)), liscio = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }

/** Una palla da mano ben tirata: chili per metri al secondo. A questa si confrontano tutte. */
export const BUONA = 0.16 * 17
/** Quanto toglie l'equilibrio, parte per parte: in testa conta di più, su un braccio poco. */
export const PESA = { testa: 1.35, spalle: 1.12, busto: 1, gambe: 0.85, braccio: 0.52 }
/** Sotto questa velocità (m/s) si è fermi: non si cade mai. */
export const FERMO = 1.6

// ───────── Dove tocca
/** Il corpo a capsule: [parte, ax, ay, az, bx, by, bz, raggio]. x a sinistra, z avanti, metri dai piedi; `piega` 0 dritto … 1 a uovo. */
export function corpoSemplice(alto = 1.76, piega = 0.25, scia = false) {
  const k = alto / 1.76, giu = (scia ? 0.16 : 0.02) + 0.3 * piega, av = 0.1 + 0.42 * piega, h = 0.96 - giu, L = []
  const m = (p, ax, ay, az, bx, by, bz, r) => L.push([p, ax * k, ay * k, az * k, bx * k, by * k, bz * k, r * k]), c = Math.cos(av), s = Math.sin(av), su = (l) => [h + l * c, l * s - 0.06 * piega]
  const [y1, z1] = su(0.08), [y2, z2] = su(0.34), [y3, z3] = su(0.46), [y4, z4] = su(0.68)
  m('testa', 0, y4, z4 + 0.02, 0, y4 + 0.07, z4 + 0.02, 0.125); m('busto', 0, y1, z1, 0, y2, z2, 0.17); m('spalle', -0.13, y3, z3, 0.13, y3, z3, 0.105)
  for (const l of [1, -1]) { m('gambe', 0.1 * l, h, 0, 0.13 * l, h * 0.52, 0.16 * giu / 0.3, 0.085); m('gambe', 0.13 * l, h * 0.52, 0.16 * giu / 0.3, 0.13 * l, 0.1, -0.02, 0.065); m('braccio', 0.21 * l, y3, z3, 0.32 * l, y2 - 0.06, z2 + 0.02, 0.055); m('braccio', 0.32 * l, y2 - 0.06, z2 + 0.02, 0.29 * l, y1 + 0.03, z1 + 0.26, 0.05) }
  return L
}
/** Dal corpo al mondo: yaw come la gente (avanti = sin, cos). */
export function nelMondo(L, x, y, z, yaw, out = []) {
  const c = Math.cos(yaw), s = Math.sin(yaw); out.length = L.length
  L.forEach((q, i) => { const o = out[i] ??= new Array(8); o[0] = q[0]; o[7] = q[7]; for (const j of [1, 4]) { o[j] = x + q[j] * c + q[j + 2] * s; o[j + 1] = y + q[j + 1]; o[j + 2] = z - q[j] * s + q[j + 2] * c } }); return out
}
const Q = [0, 0, 0]
function vicino(L, x, y, z, r) { // la capsula più vicina: distanza dalla sua pelle
  let d = 1e9, chi = null; for (const c of L) {
    const ux = c[4] - c[1], uy = c[5] - c[2], uz = c[6] - c[3], q = ux * ux + uy * uy + uz * uz, t = q ? limita(((x - c[1]) * ux + (y - c[2]) * uy + (z - c[3]) * uz) / q, 0, 1) : 0, ax = c[1] + ux * t, ay = c[2] + uy * t, az = c[3] + uz * t, l = Math.hypot(x - ax, y - ay, z - az) - c[7] - r
    if (l < d) { d = l; chi = c; Q[0] = ax; Q[1] = ay; Q[2] = az }
  } return { d, c: chi }
}
/**
 * La palla (raggio r) va da a a b in questo passo: dove tocca la pelle? null se passa. A passi più corti del suo raggio, poi si stringe: mai dentro, mai davanti.
 * Torna { parte, x, y, z sulla pelle, nx, ny, nz verso fuori, u 0..1 lungo il passo, pieno 0..1 (1 dritta, 0 di striscio) }
 */
export function tocca(L, a, b, r = 0.045) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz), n = Math.max(1, Math.ceil(l / 0.05)); let u0 = 0
  const qui = (u) => vicino(L, a[0] + dx * u, a[1] + dy * u, a[2] + dz * u, r)
  for (let i = 0; i <= n; i++) {
    const u = i / n; if (qui(u).d > 0) { u0 = u; continue }
    let s = u0, e = u; for (let k = 0; k < 12 && i; k++) { const m = (s + e) / 2; if (qui(m).d > 0) s = m; else e = m }
    const { c } = qui(e), x = a[0] + dx * e, y = a[1] + dy * e, z = a[2] + dz * e; let nx = x - Q[0], ny = y - Q[1], nz = z - Q[2]; const h = Math.hypot(nx, ny, nz)
    if (h < 1e-6) { nx = -dx / (l || 1); ny = -dy / (l || 1); nz = -dz / (l || 1) } else { nx /= h; ny /= h; nz /= h }
    return { parte: c[0], x: Q[0] + nx * c[7], y: Q[1] + ny * c[7], z: Q[2] + nz * c[7], nx, ny, nz, u: e, pieno: limita(-(dx * nx + dy * ny + dz * nz) / (l || 1), 0, 1) }
  } return null
}

// ───────── Che cosa fa
/**
 * v: velocità della palla · w: velocità di chi la prende · yaw: dove guarda · massa (kg) · parte · pieno 0..1 · curva −1..1 (+ = inclinato a sinistra) · aria · protetto
 * Torna { esito: 'fermo'|'sbilancio'|'caduta'|'ride', verso: 'avanti'|'fianco'|null, lato (+1 sinistra), forza, sx, av (da che parte spinge, nel corpo), viso, passo, k }
 */
export function giudica({ v, w = [0, 0, 0], yaw = 0, massa = 0.16, parte = 'busto', pieno = 1, curva = 0, aria = false, protetto = false, dado = Math.random }) {
  const rx = v[0] - w[0], ry = v[1] - w[1], rz = v[2] - w[2], R = Math.hypot(rx, ry, rz) || 1e-6, c = Math.cos(yaw), s = Math.sin(yaw), sx = (rx * c - rz * s) / R, av = (rx * s + rz * c) / R
  const corre = Math.hypot(w[0], w[2]), forza = limita(massa * R / BUONA * (0.25 + 0.75 * liscio(0.12, 0.8, pieno)), 0, 3), dietro = av > 0.45, davanti = av < -0.45, viso = parte === 'testa' && av < 0.1
  const o = { forza, sx, av, viso, parte, corre, lato: Math.abs(sx) > 0.12 ? Math.sign(sx) : Math.sign(curva) || (dado() < 0.5 ? 1 : -1), verso: null, passo: 0, k: 0 }
  if (protetto) return { ...o, forza: Math.min(forza, 0.5), viso: false, esito: 'ride' }
  if (corre < FERMO && !aria) return { ...o, esito: 'fermo', passo: forza * PESA[parte] > 1.2 ? 0.5 * limita(forza, 1, 1.8) : 0 }
  // più si va forte, meno ci vuole; in curva o in volo c'è meno appoggio; da dietro nessuno se l'aspetta
  const storta = Math.abs(curva), svelto = 0.3 + 1.0 * liscio(1.5, 9.5, corre)
  o.k = forza * PESA[parte] * svelto * (dietro ? 1.35 : davanti ? 0.92 : 1) * (1 + 0.4 * storta * (0.4 + Math.abs(sx))) * (aria ? 1.3 : 1) * (0.9 + 0.2 * dado())
  if (o.k < 1) return { ...o, esito: 'sbilancio', passo: 0.4 * Math.min(1, o.k) }
  return { ...o, esito: 'caduta', verso: Math.abs(sx) > 0.72 && storta > 0.35 && !aria ? 'fianco' : 'avanti' }
}

// ───────── Il corpo che la sente: molle spinte dal colpo. La posa parte da dov'è e con la velocità che ha: cambia solo la velocità, mai la posizione.
const molla = (q, i, w, z, dt) => { const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n; for (let k = 0; k < n; k++) { q[i + 1] += (-w * w * q[i] - 2 * z * w * q[i + 1]) * h; q[i] += q[i + 1] * h } }
export class Colpo {
  /** m: le molle [posto, velocità] — 0 busto di lato, 2 busto avanti, 4 giro, 6 testa giro, 8 testa su, 10 testa di lato, 12 cede. */
  constructor() { this.m = new Float32Array(14); this.t = 99; this.T = 0; this.gesto = null; this.g = 0; this.vg = 0; this.br = 0; this.vb = 0; this.lato = 1; this.forza = 0; this.dopo = 0; this.dura = 0; this.ri = 0; this.vr = 0; this.ride = 0; this.mossa = 0; this.mano = 1; this.pie = 0; this.vp = 0; this.passi = [0, 0, 0] }
  get vivo() { return this.t < 5 || this.ride > 0 || this.ri > 0.002 || this.g > 0.002 || this.br > 0.002 || this.pie > 0.002 }
  prendi(E, { dado = Math.random, altezza = 0 } = {}) {
    const m = this.m, f = limita(E.forza, 0.15, 1.7), alto = E.parte === 'testa' ? 0.45 : E.parte === 'gambe' ? -0.35 : E.parte === 'braccio' ? 0.4 : 1, mosso = E.esito === 'sbilancio' ? 1.5 : E.esito === 'ride' ? 0.6 : 1
    m[1] += E.sx * 2.5 * f * alto * mosso; m[3] += E.av * 2.5 * f * alto * mosso; m[5] -= (E.punto ?? 0) * E.av * 14 * f * (E.parte === 'gambe' ? 0.2 : 1)
    const t = E.parte === 'testa' ? 1 : 0.28; m[7] += (Math.abs(E.sx) > 0.25 ? E.sx : this.caso(dado) * 0.6) * 9 * f * t; m[9] += -E.av * 7 * f * t; m[11] += E.sx * 4 * f * t; m[13] += 1.5 * f
    // tetto: due palle insieme non spezzano il collo
    for (const [i, k] of [[1, 3.8], [3, 3.8], [5, 6], [7, 11], [9, 9], [11, 6], [13, 3]]) m[i] = limita(m[i], -k, k)
    this.t = 0; this.forza = f; if (this.br < 0.05) this.lato = E.lato; this.esito = E.esito; this.mossa = E.esito === 'sbilancio' ? limita(0.35 + 0.75 * E.k, 0.4, 1) : 0
    const occupata = this.g > 0.03 // la mano è già su: finisce quello che stava facendo
    if (occupata) { this.dopo = 0.05; this.dura = 0.7 } else if (E.viso) { this.gesto = 'occhi'; this.dopo = 0.42 + 0.25 * dado(); this.dura = 1 + 0.5 * dado() } else if (E.parte !== 'gambe' && E.esito !== 'ride' && dado() < 0.75) { this.gesto = 'scrolla'; this.dopo = 0.75 + 0.5 * dado(); this.dura = 0.9 + 0.5 * dado() } else if (this.g < 0.05) this.gesto = null
    if (E.esito === 'fermo' && E.passo > 0 && this.pie < 0.02) this.passi = [E.sx > 0 ? 0 : 1, E.sx * E.passo * 0.5, E.av * E.passo * 0.5] // il piede che va a reggerlo
    this.fa = E.esito === 'fermo' && E.passo > 0; if (!occupata) this.mano = E.viso || E.punto > 0.05 ? 1 : E.punto < -0.05 ? 0 : dado() < 0.5 ? 0 : 1; return this // pulisce la mano dell'altra parte (0 sinistra, 1 destra)
  }
  caso(d) { return d() < 0.5 ? -1 : 1 }
  passo(dt) {
    this.t += dt; this.T += dt; const m = this.m; for (const [i, w, z] of [[0, 7.5, 0.42], [2, 7.5, 0.42], [4, 8, 0.5], [6, 11, 0.55], [8, 11, 0.5], [10, 10, 0.55], [12, 13, 0.6]]) molla(m, i, w, z, dt)
    const su = this.gesto && this.t > this.dopo && this.t < this.dopo + this.dura ? 1 : 0, br = this.mossa * (1 - liscio(0.35, 1.05, this.t)) // la mano e le braccia inseguono: niente salti nemmeno se ne arriva un'altra
    this.ride = Math.max(0, this.ride - dt); const G = [this.ri, this.vr]; molla2(G, this.ride > 0.3 ? 1 : 0, 6, dt); [this.ri, this.vr] = G; G[0] = this.g; G[1] = this.vg; molla2(G, su, 9, dt); [this.g, this.vg] = G; G[0] = this.br; G[1] = this.vb; molla2(G, br, 13, dt); [this.br, this.vb] = G; G[0] = this.pie; G[1] = this.vp; molla2(G, this.fa && this.t > 0.06 && this.t < 1.7 ? 1 : 0, 11, dt); [this.pie, this.vp] = G; if (this.g < 0.002 && !su) this.gesto = this.t > this.dopo + this.dura ? null : this.gesto
  }
  /** Lo strofinare: va e viene solo quando la mano è arrivata. */
  get strofina() { return Math.sin(this.T * 15) * liscio(0.6, 1, this.g) }
}
const molla2 = (G, mira, w, dt) => { const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n; for (let k = 0; k < n; k++) { G[1] += (w * w * (mira - G[0]) - 2 * w * G[1]) * h; G[0] += G[1] * h } } // smorzata giusta: non passa oltre

// ───────── Sul corpo della gente: l'elenco di punti di corpo-vero.js e corpi-pista.js (0 bacino, 3 busto, 6 petto, 9 mani, 15 gomiti, 21 ginocchia, 27 piedi, 41 testa, 45 sci, 59 bastoni, 74 li tiene)
const S = [0, 1, 0], F = [0, 0, 1], X_ = [1, 0, 0], M = [0, 0, 0], unita = (v) => { const l = Math.hypot(...v) || 1; v[0] /= l; v[1] /= l; v[2] /= l }
function assi(X) { for (let i = 0; i < 3; i++) { S[i] = X[3 + i]; F[i] = X[6 + i] } unita(S); const d = F[0] * S[0] + F[1] * S[1] + F[2] * S[2]; for (let i = 0; i < 3; i++) F[i] -= S[i] * d; unita(F); X_[0] = S[1] * F[2] - S[2] * F[1]; X_[1] = S[2] * F[0] - S[0] * F[2]; X_[2] = S[0] * F[1] - S[1] * F[0] }
const giraQ = (X, b, ax, a) => { const s = Math.sin(a / 2), w = Math.cos(a / 2), i = ax[0] * s, j = ax[1] * s, l = ax[2] * s, x = X[b], y = X[b + 1], z = X[b + 2], q = X[b + 3]; X[b] = w * x + i * q + j * z - l * y; X[b + 1] = w * y + j * q + l * x - i * z; X[b + 2] = w * z + l * q + i * y - j * x; X[b + 3] = w * q - i * x - j * y - l * z }
const porta = (X, i, su, sx, av, k) => { for (let j = 0; j < 3; j++) { const d = (X[j] + S[j] * su + X_[j] * sx + F[j] * av - X[9 + i * 3 + j]) * k; X[9 + i * 3 + j] += d; X[15 + i * 3 + j] += d * 0.45; if (X[74 + i] > 0.5) X[59 + i * 3 + j] += d } M[0] = k }
export function sulCorpo(X, C, k = 1) {
  const m = C.m, bx = m[0], bz = m[2], hy = X[1]; for (const i of [9, 12, 15, 18, 59, 62]) { const h = Math.max(0, X[i + 1] - hy); X[i] += h * bx; X[i + 2] += h * bz } X[3] += bx; X[5] += bz; X[0] -= bx * 0.12 * k; X[2] -= bz * 0.12 * k; X[1] -= 0.045 * Math.min(1, Math.abs(m[12]) * 8 + C.br * 0.8) * k
  { const a = m[4] * 0.6, c = Math.cos(a), s = Math.sin(a), x = X[6], z = X[8]; X[6] = x * c + z * s; X[8] = z * c - x * s } assi(X)
  if (C.pie > 0.002) { const [i, dx, dz] = C.passi, q = C.pie, su = 0.022 * Math.min(4, Math.abs(C.vp)) * k; X[0] += dx * q * 0.45; X[2] += dz * q * 0.45; X[1] -= 0.03 * q * k; for (const [b, w] of [[21, 0.7], [27, 1], [45, 1]]) { X[b + i * 3] += dx * q * w; X[b + 1 + i * 3] += su * w; X[b + 2 + i * 3] += dz * q * w } for (const b of [9, 12, 15, 18]) { X[b] += dx * q * 0.45; X[b + 2] += dz * q * 0.45 } for (const i of [0, 1]) if (X[74 + i] > 0.5) { X[59 + i * 3] += dx * q * 0.45; X[61 + i * 3] += dz * q * 0.45 } } // un passo per reggere il colpo
  if (C.ri > 0.002) { const h = Math.sin(C.T * 21) * 0.5 + 0.5, q = C.ri * k; X[3] += F[0] * 0.1 * C.ri; X[5] += F[2] * 0.1 * C.ri; for (const i of [9, 12, 15, 18]) X[i + 1] += 0.016 * h * q; giraQ(X, 41, X_, (-0.16 + 0.07 * h) * C.ri) } // ride: spalle che sussultano, testa indietro
  giraQ(X, 41, S, m[6]); giraQ(X, 41, X_, -m[8]); giraQ(X, 41, F, -m[10])
  if (C.br > 0.002) for (const i of [0, 1]) { const l = i ? -1 : 1, g = C.T * 10.5 + i * 2.4, e = C.br * k * (l === -C.lato ? 1.15 : 0.8); for (const [q, w] of [[9, 1], [15, 0.55], [59, X[74 + i] > 0.5 ? 1 : 0]]) { const b = q + i * 3; for (let j = 0; j < 3; j++) X[b + j] += (X_[j] * l * (0.24 + 0.05 * Math.sin(g)) + S[j] * (0.2 + 0.1 * Math.cos(g)) + F[j] * 0.12 * Math.sin(g)) * e * w } }
  if (C.g > 0.002) { const i = C.mano, l = i ? -1 : 1, q = C.strofina; if (C.gesto === 'occhi') porta(X, i, 0.665 * k, (0.015 * l + 0.035 * q) * k, 0.185 * k, C.g); else porta(X, i, (0.4 + 0.05 * q) * k, (-0.1 * l + 0.03 * q) * k, 0.19 * k, C.g * 0.95) }
}
/** Sulla posa di chi gioca (gradi, braccia per direzioni): quella che scena.js dà a sciatore.js. */
export function sullaPosa(p, C) {
  const m = C.m, G = 57.3, mischia = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k); p.bustoAvanti = (p.bustoAvanti ?? 0) + m[2] * G * 0.95; p.angolazione = (p.angolazione ?? 0) + m[0] * G * 0.7; p.giroSpalle = (p.giroSpalle ?? 0) - m[4] * G * 0.6
  p.testaG = (p.testaG ?? 0) - m[6] * G * 0.75; p.testaS = (p.testaS ?? 0) + m[8] * G * 0.75; p.testaL = (p.testaL ?? 0) - m[10] * G * 0.6; p.piega = (p.piega ?? 40) + 14 * Math.min(1, C.br + 2 * Math.abs(m[12])); p.base = (p.base ?? 1) + 0.28 * C.br
  if (C.br < 0.002 && C.g < 0.002) return p; const B = p.braccia = { ...(p.braccia ?? {}) }, A = [...(p.appeso ?? [0, 0])]
  if (C.br > 0.002) for (const [i, L, l] of [[0, 'S', -1], [1, 'D', 1]]) { const g = C.T * 10.5 + i * 2.4, k = C.br * (l === C.lato ? 0.9 : 0.65); if (B['sopra' + L]) B['sopra' + L] = mischia(B['sopra' + L], [l * 0.86, 0.12 + 0.24 * Math.sin(g), 0.25 * Math.cos(g)], k); if (B['sotto' + L]) B['sotto' + L] = mischia(B['sotto' + L], [l * 0.7, 0.45 + 0.2 * Math.sin(g + 0.6), 0.35], k) }
  if (C.g > 0.002) { const i = C.mano, L = i ? 'D' : 'S', l = i ? 1 : -1, q = C.strofina, occhi = C.gesto === 'occhi'; if (B['sopra' + L]) B['sopra' + L] = mischia(B['sopra' + L], occhi ? [l * 0.42, -0.12, 0.9] : [l * 0.2, -0.75, 0.62], C.g); if (B['sotto' + L]) B['sotto' + L] = mischia(B['sotto' + L], occhi ? [-l * (0.62 + 0.12 * q), 0.72, -0.18] : [-l * (0.75 + 0.1 * q), 0.5 + 0.18 * q, 0.38], C.g); A[i] = Math.max(A[i], C.g) }
  p.appeso = A; return p
}
/** Lo stesso a piedi, sul fotogramma del corpo (x a destra, −z avanti; te: gradi [su, destra]). */
export function sulFotogramma(F, C) {
  const m = C.m, G = 57.3; F.su[0] -= m[0]; F.su[2] -= m[2]; F.a[0] += m[0] * 0.12; F.a[2] += m[2] * 0.12; F.a[1] -= 0.04 * Math.min(1, Math.abs(m[12]) * 8)
  { const a = m[4] * 0.6, c = Math.cos(a), s = Math.sin(a), x = F.fr[0], z = F.fr[2]; F.fr[0] = x * c + z * s; F.fr[2] = z * c - x * s } F.te[0] += m[8] * G * 0.75; F.te[1] -= m[6] * G * 0.75
  for (const i of [0, 1]) { const h = Math.max(0, F.m[i][1] - F.a[1]); F.m[i][0] -= h * m[0]; F.m[i][2] -= h * m[2]; if (C.br > 0.002) { const l = i ? 1 : -1, g = C.T * 10.5 + i * 2.4; F.m[i][0] += l * 0.2 * C.br; F.m[i][1] += (0.22 + 0.08 * Math.cos(g)) * C.br; F.m[i][2] += 0.1 * Math.sin(g) * C.br } }
  if (C.g > 0.002) { const i = C.mano, l = i ? 1 : -1, q = C.strofina, occhi = C.gesto === 'occhi', y = F.a[1] + (occhi ? 0.665 : 0.4 + 0.05 * q), z = F.a[2] + F.su[2] * (occhi ? 0.62 : 0.36) - 0.19, x = F.a[0] + F.su[0] * 0.6 + (occhi ? 0.015 * l + 0.035 * q : -0.1 * l + 0.03 * q); F.m[i][0] += (x - F.m[i][0]) * C.g; F.m[i][1] += (y - F.m[i][1]) * C.g; F.m[i][2] += (z - F.m[i][2]) * C.g; for (const [j, v] of [[0, l * 0.75], [1, -0.6], [2, -0.2]]) F.g[i][j] += (v - F.g[i][j]) * C.g }
  return F
}

/** Si ripara: si rannicchia, gira la spalla verso la palla e incrocia le braccia davanti al viso. k 0..1, lato ±1. */
export function posaRiparo(X, q, lato = 1, k = 1) {
  if (q < 0.002) return X; X[1] -= 0.17 * q * k; assi(X); for (let j = 0; j < 3; j++) X[3 + j] += F[j] * 0.3 * q
  { const a = 0.45 * lato * q, c = Math.cos(a), s = Math.sin(a), x = X[6], z = X[8]; X[6] = x * c + z * s; X[8] = z * c - x * s } assi(X); giraQ(X, 41, X_, 0.45 * q); giraQ(X, 41, S, -0.3 * lato * q)
  for (const i of [0, 1]) { const l = i ? -1 : 1; porta(X, i, (0.6 + 0.05 * l * lato) * k, -0.05 * l * k, (0.3 + 0.03 * l * lato) * k, q) } return X
}

// ───────── La gente che ne tira una: la raccoglie da terra (se è ferma), la pigia con due mani e la lancia. I bastoni passano nella sinistra mentre le mani sono vicine.
export const TIRO = { presa: 1, pigia: 2, parte: 2.48, fine: 3.5 }
const SCRITTI = { presa: 0.62, pigia: 1.3, parte: 1.56, fine: 2.25 }, TEMPO = [[0, 0], [TIRO.presa, 0.62], [TIRO.pigia, 1.3], [2.33, 1.43], [TIRO.parte, 1.56], [TIRO.fine, 2.25]] // secondi veri contro quelli delle strade: ci si carica con calma, la frustata resta svelta
/** Mano destra durante il lancio: [secondi da pigia, su dal bacino lungo il busto, a sinistra, avanti]. */
const VIA = [[0, 0.34, -0.03, 0.27], [0.1, 0.6, -0.4, -0.16], [0.17, 0.72, -0.42, -0.2], [0.26, 0.8, -0.2, 0.4], [0.34, 0.46, 0.02, 0.56], [0.48, 0.1, 0.2, 0.4], [0.72, 0.04, 0.1, 0.24]]
const lungo = (K, u, o) => { let i = 0; while (i < K.length - 2 && u > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], h = b[0] - a[0], t = limita((u - a[0]) / h, 0, 1), p = K[i - 1], q = K[i + 2], t2 = t * t, t3 = t2 * t; for (let j = 1; j < 4; j++) { const va = p ? (b[j] - p[j]) / (b[0] - p[0]) : 0, vb = q ? (q[j] - a[j]) / (q[0] - a[0]) : 0; o[j - 1] = (2 * t3 - 3 * t2 + 1) * a[j] + (t3 - 2 * t2 + t) * h * va + (3 * t2 - 2 * t3) * b[j] + (t3 - t2) * h * vb } return o }
const D = [0, 0, 0]
/** X: i punti del corpo; t: secondi dall'inizio del gesto; ferma: si china a raccogliere. Scrive in fuori la mano che stringe la palla e quanto è grande (0..1). */
export function posaTiro(X, t, ferma = true, k = 1, fuori = null) {
  const T = SCRITTI; if (t > 0) t = ritmo(TEMPO, t); const entra = liscio(0, 0.3, t), esce = 1 - liscio(T.pigia + 0.42, T.fine, t), q = entra * esce, giu = ferma ? liscio(0.05, 0.42, t) * (1 - liscio(0.55, 1, t)) : 0, u = t - T.pigia
  const carica = liscio(0, 0.13, u) * (1 - liscio(0.15, 0.27, u)), frusta = liscio(0.15, 0.32, u) * esce
  X[1] -= 0.4 * giu * k; X[2] -= 0.16 * giu * k; /* giù sulle ginocchia finché le mani arrivano alla neve */ assi(X); for (let j = 0; j < 3; j++) X[3 + j] += F[j] * (1.5 * giu - 0.14 * carica + 0.3 * frusta)
  { const a = -0.75 * carica + 0.5 * frusta, c = Math.cos(a), s = Math.sin(a), x = X[6], z = X[8]; X[6] = x * c + z * s; X[8] = z * c - x * s } assi(X); giraQ(X, 41, S, 0.6 * carica - 0.35 * frusta); if (giu) giraQ(X, 41, X_, 0.5 * giu)
  const stretta = Math.sin(limita((t - T.presa) / (T.pigia - T.presa), 0, 1) * Math.PI * 4) ** 2 * 0.02, alPetto = q * (1 - giu)
  for (const i of [0, 1]) { const l = i ? -1 : 1; if (giu > 0.002) { for (let j = 0; j < 3; j++) { const m = [X[0] + X_[0] * 0.07 * l + F[0] * 0.5, 0.05, X[2] + X_[2] * 0.07 * l + F[2] * 0.5][j], d = (m - X[9 + i * 3 + j]) * giu; X[9 + i * 3 + j] += d; X[15 + i * 3 + j] += d * 0.5 } } if (u < 0) porta(X, i, 0.34 * k, l * (0.055 - stretta) * k, 0.27 * k, alPetto) }
  if (u >= 0) { lungo(VIA, u, D); porta(X, 1, D[0] * k, D[1] * k, D[2] * k, q); porta(X, 0, (0.34 + 0.12 * carica - 0.2 * frusta) * k, (0.06 + 0.16 * carica + 0.18 * frusta) * k, (0.27 + 0.08 * carica - 0.12 * frusta) * k, q) }
  const passa = liscio(T.presa - 0.2, T.presa + 0.2, t) * (1 - liscio(T.fine - 0.35, T.fine, t)) // i due bastoni nella sinistra
  if (X[75] > 0.5 && passa > 0) { for (let j = 0; j < 3; j++) { X[62 + j] += (X[9 + j] + (F[j] * 0.06 - X_[j] * 0.03) * k - X[62 + j]) * passa; /* attaccato alla mano, non a dov'era l'altro bastone: restava sospeso in aria */ X[68 + j] += (X[65 + j] - X[68 + j]) * passa } X[75] *= 1 - passa }
  if (fuori) { for (let j = 0; j < 3; j++) fuori[j] = u < 0 ? (X[9 + j] + X[12 + j]) / 2 : X[12 + j] + (F[j] * 0.05 + S[j] * 0.04) * k; fuori[3] = t > T.parte ? 0 : liscio(T.presa - 0.25, T.pigia - 0.2, t) } return X
}
/** Con che velocità tirarla perché arrivi: bersaglio b con velocità w, gravità g della palla. */
export function mira(o, b, w, svelta = 15, g = 7.2) {
  let t = 0.3, x = 0, y = 0, z = 0; for (let k = 0; k < 4; k++) { x = b[0] + w[0] * t - o[0]; y = b[1] + w[1] * t - o[1]; z = b[2] + w[2] * t - o[2]; t = Math.max(0.12, Math.hypot(x, y, z) / svelta) } return [x / t, y / t + g * t / 2, z / t]
}
