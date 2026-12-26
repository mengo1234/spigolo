// Gli scontri con la gente dei rifugi (persone.js): chi barcolla e resta in piedi, dove si tiene chi si è fatto male, chi ci va di mezzo.
// Come il corpo va giù e si rialza è di `terra()` e di cadere.js: qui si dice quanto forte e a che altezza (p.fis.alto), e poi si tirano le mani dove fa male.
import { B, AZIONI, liscio } from './movimenti.js'
import { daSpinta } from './scontro-conti.js'

/** A che altezza arriva il colpo, in metri dai piedi: di sotto partono le gambe, di sopra il busto. */
export const ALTO = { gambe: 0.35, bacino: 0.95, busto: 1.25, testa: 1.6, terra: 0.3 }
const limita = (v, a, b) => Math.min(b, Math.max(a, v)), FERMO = {}
export const conti = (p, vx, vz) => daSpinta(vx, vz, { yaw: p.corpo.giro, stato: p.corpo.siede ? 'seduto' : 'fermo', innocuo: !!p.rif.bambino })
export const resta = (p, U) => [2.6, 6.5, 14][U.male] + (p.seme % 6) * [0.3, 0.7, 1.4][U.male]

/** Una spallata: pende, fa un passo, rovescia qualcosa, e resta in piedi. (vx, vz) nel gruppo. */
export function traballa(P, p, vx, vz) {
  const c = p.corpo, k = Math.cos(c.giro), s = Math.sin(c.giro), lx = vx * k - vz * s, lz = vx * s + vz * k
  p.fis = null; p.regge = { t: 0, dura: 1.2 + 0.1 * (p.seme % 6), a: 0, b: 0, va: limita(lz * 1.2, -2.3, 2.3), vb: limita(lx * 1.2, -2.3, 2.3), vx, vz }
  p.rif.stato = 'giu'; c.siede = 0; p.lasciate = true; P.perde(p, vx * 0.6, 0.3, vz * 0.6, 'scontro')
}
function regge(p, dt) {
  const c = p.corpo, f = p.regge, q = Math.exp(-dt * 3.6); f.t += dt; f.va += (-f.a * 46 - f.va * 5) * dt; f.a += f.va * dt; f.vb += (-f.b * 46 - f.vb * 5) * dt; f.b += f.vb * dt; f.vx *= q; f.vz *= q
  const e = Math.min(1, Math.hypot(f.a, f.b) * 4), u = f.t / f.dura; c.vx = f.vx * 0.6; c.vz = f.vz * 0.6; c.x += c.vx * dt; c.z += c.vz * dt; c.y = c.suolo(c.x, c.z); AZIONI.sta(c, p.t, FERMO)
  const T = c.T; T[B.sx] += f.a * 95; T[B.sz] -= f.b * 75; T[B.bz] -= f.a * 0.3; T[B.bx] -= f.b * 0.3; T[B.stupore] = 1 - u; T[B.bocca] = 0.4; T[B.broncio] = u
  for (const i of [0, 1]) c.mano(i, (i ? -1 : 1) * (0.27 + 0.3 * e), 0.92 + 0.4 * e + 0.08 * Math.sin(f.t * 11 + i * 2) * e, 0.08 + 0.1 * e)
  if (u >= 1) { p.regge = null; calma(p, 2.5 + p.seme % 3) }
}
const calma = (p, poi) => { p.rif.stato = 'paura'; p.reaz = 'ferma'; p.poi = poi; p.tf = 0; p.da = p.gruppo.eroe }
// i punti di cadere.js
const AS = 0, AD = 3, VI = 6, SS = 9, SD = 12, TE = 15, MS = 8, MD = 9, KS = 30, KD = 33, D = [0, 0, 0]
/** Le mani vanno dove fa male e ci restano, il viso si stringe: tira i punti della caduta, il corpo segue. */
function tiene(c, U, f, t, dt) {
  const K = f.corpo, p = K.p, k = K.k, q = liscio(0.5, 1.4, K.t - K.a), T = c.T, l = U.lui > 0 ? 1 : -1, S = l > 0 ? SS : SD, tr = 0.012 * Math.sin(t * 6); if (q < 0.02) return
  const ax = p[SS] - p[SD], ay = p[SS + 1] - p[SD + 1], az = p[SS + 2] - p[SD + 2], bx = (p[SS] + p[SD]) / 2 - p[VI], by = (p[SS + 1] + p[SD + 1]) / 2 - p[VI + 1], bz = (p[SS + 2] + p[SD + 2]) / 2 - p[VI + 2]; D[0] = ay * bz - az * by; D[1] = az * bx - ax * bz; D[2] = ax * by - ay * bx; const n = Math.hypot(...D) || 1; for (let i = 0; i < 3; i++) D[i] /= n // davanti al petto
  const va = (m, P, avanti, Q = P, u = 0) => { const x = p[P] + (p[Q] - p[P]) * u + D[0] * avanti * k, z = p[P + 2] + (p[Q + 2] - p[P + 2]) * u + D[2] * avanti * k, y = Math.max(c.suolo(x, z) + 0.05, p[P + 1] + (p[Q + 1] - p[P + 1]) * u + D[1] * avanti * k + tr); K.tira(m, x, y, z, 14400 * q * (1 - Math.exp(-dt * 9))) }, mia = l > 0 ? MS : MD, altra = l > 0 ? MD : MS, G = l > 0 ? KS : KD
  if (U.parte === 'testa') { va(mia, TE, 0.13); va(altra, TE, 0.14, S, 0.25) } else if (U.parte === 'costole') { va(altra, VI, 0.16, S, 0.45); va(mia, VI, 0.15, S, 0.2) } else if (U.parte === 'spalla') va(altra, S, 0.1); else if (U.parte === 'schiena') va(mia, VI, -0.13); else if (U.parte === 'polso') va(altra, mia * 3, 0.05); else { va(mia, G, 0.09); va(altra, G, 0.09, l > 0 ? AS : AD, 0.2) }
  T[B.occhi] = Math.max(T[B.occhi], 0.8 * q); T[B.broncio] = q; T[B.bocca] = 0.2 + 0.25 * q * (0.5 + 0.5 * Math.sin(t * 2.3))
}
/** Cadendo addosso agli altri: chi è lì accanto si prende la spinta che resta, e nessuno finisce dentro un altro. */
function addosso(P, p, f, dt) {
  const c = p.corpo, v = Math.hypot(f.vx, f.vz)
  for (const q of p.gruppo.gente) {
    if (q === p || q.rif.stato === 'via') continue; const o = q.corpo, dx = o.x - c.x, dz = o.z - c.z, l = Math.hypot(dx, dz) || 0.01; if (l > 0.5 || Math.abs(o.y - c.y) > 0.6) continue
    const s = Math.min(1.6 * dt, 0.5 - l), K = f.corpo; for (let i = 0; i < K.p.length; i += 3) for (const w of [K.p, K.o]) { w[i] -= dx / l * s; w[i + 2] -= dz / l * s }
    if (v > 1.3 && !q.rif.bambino && q.rif.stato !== 'giu' && !(f.presi > 1) && f.vx * dx + f.vz * dz > 0) { f.presi = (f.presi ?? 0) + 1; P.crolla(q, (dx / l + f.vx / v) * v * 0.31, 0.3, (dz / l + f.vz / v) * v * 0.31, 'scontro'); f.vx *= 0.55; f.vz *= 0.55 }
  }
}
/** A ogni passo di chi è stato buttato giù: la caduta la fa `terra`, qui quello che le sta attorno. */
export function giu(P, p, dt) {
  if (p.regge) return regge(p, dt)
  const c = p.corpo, f = p.fis, U = f?.U, x = c.x, z = c.z; P.terra(p, dt); if (f && !f.su && f.t > dt * 1.5) { f.vx = (c.x - x) / dt; f.vz = (c.z - z) / dt } if (!U) return // quanto corre davvero: serve alle strisce di sangue e a chi è lì accanto
  if (!p.fis) { if (!U.male) calma(p, 4); return } // si è rialzato: chi non si è fatto niente resta lì a guardarti male, gli altri se ne vanno zoppicando
  if (f.su || !f.corpo) return; addosso(P, p, f, dt); if (U.male && f.corpo.a) tiene(c, U, f, p.t, dt)
  if (U.sangue && f.botta && !f.graffiato && !p.rif.bambino) { f.graffiato = true; P.graffia?.(p, U) }
}
