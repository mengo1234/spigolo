// Chi scia e trova una persona davanti: non la attraversa mai. In pista gli urti forti li decide scontro.js; qui c'è tutta l'altra gente
// (paese, sentieri, code, terrazze, personaggi) e chi in pista è appena stato toccato, o quando tu ti sei appena rialzato: resta un corpo solido.
import { calcolaUrto } from './scontro-conti.js'
import { toccaCerchio } from './urti-conti.js'
import { protetto } from './armi.js'
import { limita } from './corpo.js'

const TU = 85, LUI = 74, CORPO = 0.5, STESO = 0.36, PICCOLO = 0.72
/** Chi sta giù per terra: chi barcolla è ancora in piedi. */
export const steso = (P, q) => q.stato === 'giu' && !P?.di?.(q)?.regge
const altezza = (q, y) => q.y == null || (q.y < y + 1.55 && q.y + (q.alto ?? 1.7) > y + 0.12)

/** Il primo corpo sul tratto da (x0, z0) a dove sta adesso. */
function primoCorpo(U, d, x0, z0, y) {
  const P = U.M.persone, lungo = Math.hypot(d.x - x0, d.z - z0) + 1; let m = null
  const prova = (q, r, tipo, p, g) => { if (Math.abs(q.x - d.x) > lungo || Math.abs(q.z - d.z) > lungo || !altezza(q, y)) return; const c = toccaCerchio(x0, z0, d.x, d.z, q.x, q.z, r); if (c && !(m && c.t >= m.c.t)) m = { c, q, r, tipo, p, g } }
  for (const g of P?.gruppi ?? []) if (g.pronto) for (const p of g.gente) { const q = p.rif; if (q.alVolante || q.stato === 'via') continue; const giu = steso(P, q); prova(q, q.bambino ? PICCOLO : giu ? STESO : CORPO, q.bambino ? 'piccolo' : giu ? 'steso' : 'festa', p, g) }
  // in pista: solo chi scontro.js in questo momento lascia passare
  for (const n of U.gente?.lista ?? []) if (n.vivo && !protetto(n) && !n.giu && !n.azione?.terra && (d.immune > 0 || n.tregua > 0)) prova(n, CORPO, 'pista')
  for (const C of U.comparse ?? []) if (C.visibile !== false && (C.fa === 'fermo' || C.fa === 'seduto')) prova(C, CORPO, 'pista')
  return m
}
/** La velocità perde la parte che entra nell'altro: di striscio si scivola via, in pieno ci si ferma. Gli sci girano, ma non di scatto. */
function lungoIlFianco(d, ux, uz, nx, nz) {
  const entra = ux * nx + uz * nz; if (entra >= 0) return
  const vx = (ux - nx * entra) * d.v, vz = (uz - nz * entra) * d.v, v = Math.hypot(vx, vz), a = v > 0.05 ? Math.atan2(vx, -vz) : Math.atan2(-nz, -nx)
  const gira = (r) => r + limita(Math.atan2(Math.sin(a - r), Math.cos(a - r)), -0.22, 0.22)
  if (d.caduta) d.caduta.direzione = a; else { if (d.attrezzo === 'tavola' && d.moto !== undefined) d.moto = gira(d.moto); else d.rotta = gira(d.rotta); d.corsa = undefined }
  d.v = v
}
/** (ux, uz): dove va; su: metri da terra. Vero se ha toccato qualcuno. */
export function contattiSci(U, d, x0, z0, ux, uz, su = 0) {
  if (d.mezzo || d.piedi || d.scena) return false
  const y = su > 0 ? d.y ?? U.h(d.x, d.z) + su : Math.max(U.h(d.x, d.z), d.y ?? -Infinity), m = primoCorpo(U, d, x0, z0, y); if (!m) return false
  const { c, q, r, tipo } = m, P = U.M.persone, vn = d.v * c.pieno, dx = q.x - x0, dz = q.z - z0; if (U.primaBarriera?.(d, x0, z0, c.t)) return true
  if (tipo === 'steso' && su > 0.5) return false
  // il posto: sul bordo del corpo. Se ci si era già dentro (è arrivato lui) si esce un po' per volta
  const tx = x0 + (d.x - x0) * c.t, tz = z0 + (d.z - z0) * c.t, l = (tx - q.x) * c.nx + (tz - q.z) * c.nz, fuori = Math.min(Math.max(0, r + 0.01 - l), 0.07); d.x = tx + c.nx * fuori; d.z = tz + c.nz * fuori
  if (tipo === 'festa' && vn > 0.7 && !(d.immune > 0) && !U.presoDaPoco(q, 1.2)) {
    const giro = (m.p.corpo?.giro ?? 0) + (m.g.angolo ?? 0), u = calcolaUrto({ v: [ux * d.v, uz * d.v], b: dx * uz - dz * ux, su, ma: TU, mb: LUI, yaw: giro, stato: m.p.corpo?.siede ? 'seduto' : 'fermo', scivola: !!d.caduta })
    U.suona('corpo', limita(u.vn / 10, 0.1, 1), q.x, q.z); if (u.giu) U.sbuffo(q.x, (q.y ?? y) + 0.2, q.z, u.spinta[0] * 0.5, u.spinta[1] * 0.5, 3 + u.forza | 0)
    P.butta(q, { vx: u.spinta[0], vy: Math.max(0.3, u.vy), vz: u.spinta[1], come: 'scontro' }); d.scossa = Math.max(d.scossa ?? 0, limita(0.08 + vn * 0.05, 0, 0.8))
    const prima = d.v; U.scontri.te(d, u); if (d.caduta) return true
    if (u.giu) { d.v = Math.min(d.v, prima); return true } // l'ha buttato giù: quello che resta della corsa prosegue
  }
  lungoIlFianco(d, ux, uz, c.nx, c.nz); return true
}

/** A piedi: ci si ferma contro (contatti-pedone.js), e se si arriva di corsa l'altro prende la spallata. (ex, ez): la velocità che entrava. */
export function spallata(P, tipo, q, ex, ez) {
  const v = Math.hypot(ex, ez), U = P.M.urti; if (v < 2.2 || !U?.scontri || protetto(q) || (P.spallataT ?? -9) > P.t - 0.9 || U.presoDaPoco(q, 1.2)) return false
  P.spallataT = P.t; const d = P.d, p = tipo === 'festa' ? P.M.persone?.di?.(q) : null, yaw = p ? (p.corpo.giro ?? 0) + (p.gruppo.angolo ?? 0) : q.yaw ?? 0
  const u = calcolaUrto({ v: [ex, ez], ma: TU, mb: LUI, yaw, stato: p?.corpo.siede || q.fai === 'seduto' ? 'seduto' : 'fermo' }), y = d.y ?? P.neve(d.x, d.z)
  U.suona('corpo', limita(v / 8, 0.15, 0.8), q.x, q.z); P.botta = Math.max(P.botta ?? 0, limita(v / 9, 0.25, 0.6)); d.scossa = Math.max(d.scossa ?? 0, limita(v * 0.07, 0, 0.45))
  if (p) return P.M.persone.butta(q, { vx: u.spinta[0], vy: Math.max(0.3, u.vy), vz: u.spinta[1], come: 'scontro' })
  const S = U.partita, panico = S?.R?.extra?.azione?.panico; if (q.servizio || !panico) return false
  if (u.giu) U.scontri.colpisci(q, { x: q.x, y: y + 1, z: q.z, vx: u.spinta[0], vy: u.vy, vz: u.spinta[1], come: 'scontro', forza: limita(u.forza / 7, 0.3, 1.2), k: 0, urto: u }, S, panico); else panico.barcolla(q, u)
  S.gente?.urtato?.(q); return true
}
