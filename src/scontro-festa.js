// Gli scontri con la gente dei rifugi (persone.js): chi barcolla e resta in piedi, dove si tiene chi si è fatto male, chi ci va di mezzo.
// Come il corpo va giù e si rialza è di `terra()`; qui le si passa in p.fis.U com'è arrivato il colpo (zona, da, forza, b: src/scontro-conti.js).
import { B, AZIONI, liscio } from './movimenti.js'
import { daSpinta } from './scontro-conti.js'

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
/** Le mani dove fa male, il busto che si raccoglie: ognuno al suo posto. */
function tiene(c, U, f, t) {
  const k = liscio(0.8, 1.7, f.t), T = c.T, s = U.lui > 0 ? 1 : -1, tr = 0.012 * Math.sin(t * 6); if (k < 0.05) return
  const M = { testa: [[s * 0.07, 1.66, 0.1], [-s * 0.07, 1.62, 0.12]], costole: [[s * 0.13, 1.15, 0.15], [s * 0.05, 1.08, 0.17]], spalla: [null, [s * 0.17, 1.4, 0.1]], schiena: [[s * 0.1, 1, -0.14], null], polso: [[s * 0.02, 1.18, 0.24], [-s * 0.03, 1.14, 0.22]], gamba: [[s * 0.13, 0.72, 0.24], [s * 0.06, 0.66, 0.24]] }[U.parte] ?? []
  M.forEach((q, j) => { if (!q) return; const i = (s > 0 ? 0 : 1) ^ j; c.mano(i, q[0], q[1] + tr, q[2]); c.palmo(i, 0, 0.2, 0, 0, 0, -1); c.dita(i, 0.45, 0.3) })
  T[B.sx] += (U.parte === 'gamba' ? 20 : 9) * k + 4 * k * Math.sin(t * 1.4); T[B.occhi] = Math.max(T[B.occhi], 0.8 * k); T[B.broncio] = k; T[B.bocca] = 0.2 + 0.25 * k * (0.5 + 0.5 * Math.sin(t * 2.3))
}
/** Cadendo addosso agli altri: chi è lì accanto si prende la spinta che resta, e nessuno finisce dentro un altro. */
function addosso(P, p, f, dt) {
  const c = p.corpo, v = Math.hypot(f.vx, f.vz)
  for (const q of p.gruppo.gente) {
    if (q === p || q.rif.stato === 'via') continue; const o = q.corpo, dx = o.x - c.x, dz = o.z - c.z, l = Math.hypot(dx, dz) || 0.01; if (l > 0.5 || Math.abs(o.y - c.y) > 0.6) continue
    const s = Math.min(1.6 * dt, 0.5 - l); c.x -= dx / l * s; c.z -= dz / l * s
    if (v > 1.3 && !q.rif.bambino && q.rif.stato !== 'giu' && !(f.presi > 1) && f.vx * dx + f.vz * dz > 0) { f.presi = (f.presi ?? 0) + 1; P.crolla(q, (dx / l + f.vx / v) * v * 0.31, 0.3, (dz / l + f.vz / v) * v * 0.31, 'scontro'); f.vx *= 0.55; f.vz *= 0.55 }
  }
}
/** A ogni passo di chi è stato buttato giù: la caduta la fa `terra`, qui quello che le sta attorno. */
export function giu(P, p, dt) {
  if (p.regge) return regge(p, dt)
  const f = p.fis, U = f?.U; P.terra(p, dt); if (!U) return
  if (!p.fis) { if (!U.male) calma(p, 4); return } // si è rialzato: chi non si è fatto niente resta lì a guardarti male, gli altri se ne vanno zoppicando
  if (f.su) return; addosso(P, p, f, dt); if (U.male && f.ang > 1.2) tiene(p.corpo, U, f, p.t)
  if (U.sangue && f.botta && !f.graffiato && !p.rif.bambino) { f.graffiato = true; P.graffia?.(p, U) }
}
