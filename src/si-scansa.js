// Chi è grande si toglie quando arriva qualcosa di veloce (tu con gli sci, in macchina, in motoslitta, un mezzo) e fa due passi indietro da un'arma in mano.
// Il pericolo lo conosce bambini-salvi.js (`minaccia`), i corpi li muove prossimita.js: `A` è la sua API, `S` lo stato della persona. Spari e risse restano a pericolo.js, chi viene colpito a urto.js.
import { gira } from './percezione.js'
import { minaccia } from './bambini-salvi.js'
export const SCANSA = { attivo: true, passo: 1.9, corre: 2.7, arma: 6.5, calma: 0.9 } // metri di lato, metri al secondo, da quanto lontano un'arma fa arretrare, secondi di quiete prima di tornare
const FA = new WeakMap(), caso = (n) => { const x = Math.sin(n * 91.7 + 47.3) * 43758.5453; return x - Math.floor(x) }
const puo = (p) => SCANSA.attivo && !p.rif.bambino && !!p.d.assente && !p.corpo.siede && !p.m.bus && !p.m.storia && p.rif.stato === 'festa'
/** Quanto prima se ne accorge ognuno: chi è vecchio o distratto tardi, chi è prudente presto. */
const anticipo = (A, p) => 1.05 + 0.9 * A.tratti(p).prudenza - 0.3 * caso(p.seme * 1.9)
const conta = (A, p, M, c) => !!M && (M.tipo === 'arma' ? Math.hypot(M.x - c.x, M.z - c.z) < SCANSA.arma : M.tipo !== 'sparo' && M.tipo !== 'rissa' && M.tipo !== 'inseguimento' && M.t < anticipo(A, p))
export const inCorso = (p) => FA.has(p)
export const desta = (P, p, A, tu) => FA.has(p) || puo(p) && conta(A, p, minaccia(P, p, tu), p.corpo)
/** Dove andare: di lato alla strada di chi arriva, dalla parte dove già si è; se è chiuso dall'altra, se no all'indietro. */
function dove(P, p, A, M) {
  const c = p.corpo, v = Math.hypot(M.vx, M.vz); let giri
  if (v > 1) { const r = Math.atan2(M.vx, M.vz), fi = (c.x - M.x) * M.vz - (c.z - M.z) * M.vx, s = Math.abs(fi) < 0.1 * v ? (p.seme % 2 ? 1 : -1) : Math.sign(fi); giri = [r + s * 1.45, r + s * 0.9, r - s * 1.45, r] } else { const r = Math.atan2(c.x - M.x, c.z - M.z); giri = [r, r + 0.6, r - 0.6, r + 1.2, r - 1.2] }
  for (const l of [SCANSA.passo, 1.1, 0.6]) for (const a of giri) if (A.libero(P, p, a, l)) return { x: c.x + Math.sin(a) * l, z: c.z + Math.cos(a) * l }
  return null
}
/** Vero finché si sta togliendo: prossimita.js non decide altro. */
export function segue(P, p, A, S, dt, tu) {
  let F = FA.get(p); if (!puo(p)) { if (F) { FA.delete(p); S.corre = 0; S.meta = null; S.verso = null } return false }
  const c = p.corpo, M0 = minaccia(P, p, tu), M = conta(A, p, M0, c) ? M0 : null
  if (!F) {
    if (!M || M.tipo !== 'arma' && M.tipo === 'tu' && S.sa < 0.12 && Math.hypot(tu.vx, tu.vz) < 7 || M.tipo === 'arma' && S.sa < A.SA) return false // gli sci piano da dietro non si sentono; un'arma bisogna vederla
    const m = dove(P, p, A, M); if (!m) return false
    if (!S.casa && !(Math.hypot(c.vx || 0, c.vz || 0) > 0.25 && p.d.capo === undefined)) S.casa = { x: c.x, z: c.z, giro: c.giro, n: p.m.n }
    FA.set(p, F = { m, arma: M.tipo === 'arma', quieto: 0, t: 0, M, fra: 0.05 + 0.16 * caso(p.seme + Math.floor(P.t)) }); S.gesto = null; S.lato = 0; A.cambia(P, p, S, 'scansa', F.arma ? 'ha un’arma in mano: fa due passi indietro' : 'arriva veloce: si tira da parte')
  }
  F.t += dt; if (M) { F.M = M; F.quieto = 0 } else F.quieto += dt
  S.ritmo = 0; S.mira = { x: F.M.x, z: F.M.z, y: 1.4 }; if (!F.arma && F.M.tipo === 'tu') { S.mira.x = tu.x; S.mira.z = tu.z } S.miraT = 0.4
  if (F.t > F.fra) { S.corre = F.arma ? 1.15 : SCANSA.corre; if (!F.via) { F.via = true; S.meta = F.m } else if (!S.meta && F.arma && M && Math.hypot(M.x - c.x, M.z - c.z) < 3.2) S.meta = dove(P, p, A, M) }
  const v = Math.atan2(S.mira.x - c.x, S.mira.z - c.z); S.verso = F.t > 0.45 && Math.abs(gira(v - c.giro)) > 0.8 ? v : null
  if (F.quieto > SCANSA.calma + 0.8 * caso(p.seme * 3.1)) { FA.delete(p); S.corre = 0; S.verso = null; if (!F.arma && F.M.tipo === 'tu') { S.tensione = Math.min(1, S.tensione + 0.18) } A.riprende(P, p, S, 'è passato: riprende'); return false }
  return true
}
