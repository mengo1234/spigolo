// Dove arriva davvero un colpo. Il corpo di chi lo prende è fatto di capsule attorno alle sue ossa, nella posa di quel momento: la nocca (o il piede) percorre un pezzetto di strada
// e il primo pezzo di corpo che incontra è quello colpito; il punto si riconosce da dove tocca, nel sistema di quell'osso. Se in mezzo c'è un braccio, ha preso il braccio.
// Solo conti, niente disegno: vale per chi scia, chi sta al rifugio, i Krampus e chi gioca. Provato in prove/punti-corpo.mjs.
//   tocca(posa, da, a, r)   da, a: la nocca prima e adesso, nel sistema del gruppo; r: raggio del pugno → { punto, lato, x, y, z, n: [x, y, z], t, entra } o null
//   dove(posa, punto, lato, o)   il punto sulla pelle da cercare quando si mira → o
import { INDICE as I } from './persone-corpo.js'

/** lato: +1 la sua sinistra (x+), −1 la sua destra, 0 in mezzo. */
export const PUNTI = ['tempia', 'mandibola', 'naso', 'gola', 'nuca', 'petto', 'plesso', 'fegato', 'fianco', 'schiena', 'pancia', 'spalla', 'braccio', 'mano', 'coscia', 'ginocchio', 'stinco']
/** Le tre zone di prima, per chi ragiona ancora così (camera, suoni, lividi). */
export const ZONA = { tempia: 'testa', mandibola: 'testa', naso: 'testa', gola: 'testa', nuca: 'testa', petto: 'petto', spalla: 'petto', schiena: 'petto', plesso: 'pancia', fegato: 'pancia', fianco: 'pancia', pancia: 'pancia', braccio: 'braccio', mano: 'braccio', coscia: 'gamba', ginocchio: 'gamba', stinco: 'gamba' }

// da osso (con scarto) a osso (con scarto), raggio, che cos'è. Metri di una persona di scala 1, con la giacca addosso
const PEZZI = [
  ['testa', 'Head', [0, 0.055, 0.018], 'Head', [0, 0.125, 0.0], 0.098], ['collo', 'Neck', [0, 0.02, 0.0], 'Head', [0, 0.0, 0.0], 0.062],
  ['busto', 'Spine2', [0.055, 0.06, 0.0], 'Spine2', [-0.055, 0.06, 0.0], 0.128], ['busto', 'Spine1', [0.05, 0.03, 0.012], 'Spine1', [-0.05, 0.03, 0.012], 0.124], ['busto', 'Spine', [0.045, 0, 0.012], 'Spine', [-0.045, 0, 0.012], 0.122], ['busto', 'Pelvis', [0.05, 0, 0], 'Pelvis', [-0.05, 0, 0], 0.122],
  ...['L', 'R'].flatMap((l) => [['spalla', l + '_UpperArm', [0, 0, 0], l + '_UpperArm', [0, 0, 0], 0.076], ['braccio', l + '_UpperArm', [0, 0, 0], l + '_Forearm', [0, 0, 0], 0.058], ['braccio', l + '_Forearm', [0, 0, 0], l + '_Hand', [0, 0, 0], 0.048], ['mano', l + '_Hand', [0, 0, 0], l + '_Finger2', [0, 0, 0], 0.044], ['coscia', l + '_Thigh', [0, 0, 0], l + '_Calf', [0, 0, 0], 0.082], ['stinco', l + '_Calf', [0, 0, 0], l + '_Foot', [0, 0, 0], 0.062]]),
]
const A = { x: 0, y: 0, z: 0 }, B = { x: 0, y: 0, z: 0 }, C = { x: 0, y: 0, z: 0 }, D = { x: 0, y: 0, z: 0 }

/** Distanza fra due segmenti e dove cade su ognuno (s sul primo, u sul secondo). */
function segmenti(p, q, a, b, o) {
  const dx = q.x - p.x, dy = q.y - p.y, dz = q.z - p.z, ex = b.x - a.x, ey = b.y - a.y, ez = b.z - a.z, rx = p.x - a.x, ry = p.y - a.y, rz = p.z - a.z, aa = dx * dx + dy * dy + dz * dz, ee = ex * ex + ey * ey + ez * ez, f = ex * rx + ey * ry + ez * rz; let s = 0, u = 0; const st = (x) => (x < 0 ? 0 : x > 1 ? 1 : x)
  if (aa < 1e-10) u = ee < 1e-10 ? 0 : st(f / ee); else { const c = dx * rx + dy * ry + dz * rz; if (ee < 1e-10) s = st(-c / aa); else { const bb = dx * ex + dy * ey + dz * ez, den = aa * ee - bb * bb; s = den > 1e-9 ? st((bb * f - c * ee) / den) : 0; u = (bb * s + f) / ee; if (u < 0) { u = 0; s = st(-c / aa) } else if (u > 1) { u = 1; s = st((bb - c) / aa) } } }
  const x = p.x + dx * s - a.x - ex * u, y = p.y + dy * s - a.y - ey * u, z = p.z + dz * s - a.z - ez * u; o.s = s; o.u = u; o.d = Math.sqrt(x * x + y * y + z * z); return o
}
const K = { s: 0, u: 0, d: 0 }
/** Un punto del gruppo nel sistema dell'osso (metri della persona). */
function nellOsso(P, osso, x, y, z, o) { P.punto(A, osso, 0, 0, 0); const k = P.scala * P.scala; for (const [c, vx, vy, vz] of [['x', 1, 0, 0], ['y', 0, 1, 0], ['z', 0, 0, 1]]) { P.punto(C, osso, vx, vy, vz); o[c] = ((C.x - A.x) * (x - A.x) + (C.y - A.y) * (y - A.y) + (C.z - A.z) * (z - A.z)) / k } return o }

/** Che punto è. pezzo: la capsula toccata; u: quanto lungo l'osso; x, y, z: dove, nel gruppo. */
function nome(P, pezzo, u, x, y, z, o) {
  const tipo = pezzo[0], osso = pezzo[1]; let q, l = 0
  if (tipo === 'testa' || tipo === 'collo') {
    nellOsso(P, I.Head, x, y, z, D); const { x: h, y: v, z: d } = D, a = Math.abs(Math.atan2(h, d)); l = Math.sign(h) || 1 // attorno alla testa: 0 il naso, π la nuca
    if (a > 1.95) { q = 'nuca'; l = 0 } else if (v < -0.008 && a < 1.1) { q = 'gola'; l = 0 } else if (tipo === 'collo' && a < 1.1 && v < -0.01) { q = 'gola'; l = 0 } else if (v < 0.047) q = 'mandibola'; else if (a < 0.62 && v < 0.115) { q = 'naso'; l = Math.abs(h) < 0.012 ? 0 : l } else q = 'tempia'
  } else if (tipo === 'busto') {
    nellOsso(P, I.Spine1, x, y, z, D); const { x: h, y: v, z: d } = D, a = Math.abs(Math.atan2(h, d)); l = Math.sign(h) || 1
    if (a > 2.0) q = 'schiena'; else if (v > 0.085) q = a > 1.45 ? 'fianco' : 'petto'; else if (a > 1.3) q = 'fianco'; else if (h < -0.045 && v > -0.12) q = 'fegato'; else if (Math.abs(h) < 0.06 && v > -0.05) { q = 'plesso'; l = 0 } else q = v > -0.05 ? 'fianco' : 'pancia'
  } else { l = osso[0] === 'L' ? 1 : -1; q = tipo; if (tipo === 'coscia' && u > 0.84 || tipo === 'stinco' && u < 0.16) q = 'ginocchio' }
  o.punto = q; o.lato = l; return o
}

/** Il primo pezzo di corpo che la nocca incontra andando da `da` ad `a`. entra: quanto è già dentro alla fine della strada (metri). */
export function tocca(P, da, a, r = 0.035, o = {}) {
  const k = P.scala; let m = 9, chi = null, uu = 0, L = Math.hypot(a.x - da.x, a.y - da.y, a.z - da.z)
  for (const p of PEZZI) {
    P.punto(A, I[p[1]], ...p[2]); P.punto(B, I[p[3]], ...p[4]); const R = p[5] * k + r; segmenti(da, a, A, B, K); if (K.d > R) continue
    const prima = L > 1e-6 ? Math.max(0, K.s - Math.sqrt(R * R - K.d * K.d) / L) : 0; if (prima < m) { m = prima; chi = p; uu = K.u } // dal punto più vicino si torna indietro fino alla pelle
  }
  if (!chi) return null; const x = da.x + (a.x - da.x) * m, y = da.y + (a.y - da.y) * m, z = da.z + (a.z - da.z) * m; P.punto(A, I[chi[1]], ...chi[2]); P.punto(B, I[chi[3]], ...chi[4]); const e = { x, y, z }; segmenti(e, e, A, B, K); uu = K.u
  const cx = A.x + (B.x - A.x) * uu, cy = A.y + (B.y - A.y) * uu, cz = A.z + (B.z - A.z) * uu, l = Math.hypot(x - cx, y - cy, z - cz) || 1, n = [(x - cx) / l, (y - cy) / l, (z - cz) / l], R = chi[5] * k
  o.x = cx + n[0] * R; o.y = cy + n[1] * R; o.z = cz + n[2] * R; o.n = n; o.t = m; o.osso = chi[1]; o.entra = Math.max(0, (1 - m) * L); return nome(P, chi, uu, o.x, o.y, o.z, o)
}

// dove si mira: osso, scarto (x per il lato sinistro della persona)
const MIRA = { tempia: ['Head', 0.090, 0.125, 0.035], mandibola: ['Head', 0.066, 0.020, 0.075], naso: ['Head', 0, 0.075, 0.118], gola: ['Neck', 0, 0.035, 0.062], nuca: ['Head', 0, 0.06, -0.09], petto: ['Spine2', 0.05, 0.05, 0.128], plesso: ['Spine1', 0, 0.02, 0.136], fegato: ['Spine1', 0.095, -0.03, 0.115], fianco: ['Spine1', 0.160, 0.0, 0.03], schiena: ['Spine2', 0.03, 0.02, -0.128], pancia: ['Spine', 0, -0.02, 0.134], spalla: ['UpperArm', 0, 0, 0.07], braccio: ['UpperArm', 0.13, -0.13, 0.075], mano: ['Hand', 0.065, -0.065, 0.045], coscia: ['Thigh', 0, -0.2, 0.08], ginocchio: ['Calf', 0, 0, 0.065], stinco: ['Calf', 0, -0.2, 0.06] }
/** Il punto sulla pelle dove si vuole arrivare, nella posa di adesso. Il fegato sta a destra, sempre. */
export function dove(P, punto, lato = 1, o = {}) { const m = MIRA[punto] ?? MIRA.petto, s = punto === 'fegato' ? -1 : lato < 0 ? -1 : 1, osso = I[m[0]] ?? I[(s > 0 ? 'L_' : 'R_') + m[0]]; P.punto(o, osso, s * m[1], m[2], m[3]); return o }
