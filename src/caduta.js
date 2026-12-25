// Cadute: quanto sei in equilibrio, e cosa succede quando lo perdi. Vale nelle gare e nello sci libero.
import { limita } from './corpo.js'

export const DURATA = 3.1
export const PERCHE = {
  urto: 'Che botta!',
  trick: 'Trick mancato!',
  scontro: 'Scontro!',
  interno: 'Peso fuori!',
  busto: 'Busto dritto!',
  avanti: 'Piega le gambe!',
  atterraggio: 'Atterra morbido!',
}

export function cadi(d, causa, lato) {
  if (!d.cade || d.caduta || d.immune > 0) return false
  d.caduta = { t: 0, causa, lato: lato ?? (Math.sign(d.spigolo) || 1) }; d.rischio = 0; d.aria = 0; d.spinta = 0; d.daAtterrare = 0
  d.eventi.push({ tipo: 'caduta', causa })
  return true
}

/** Un passo dell'equilibrio. `rischio` sale solo se l'errore dura: un attimo di disturbo nella lettura non ti butta giù. */
export function equilibrio(d, m, dt) {
  d.immune = Math.max(0, (d.immune ?? 0) - dt)
  if (d.caduta) return true
  let colpa = null, peso = 0
  if (d.cade && m && !d.aria && d.immune <= 0 && (m.visto ?? 1) > 0.5 && m.piegaS != null) {
    const lato = Math.sign(d.spigolo) || 1, esterno = lato > 0 ? 1 - m.caricoD : m.caricoD, piega = (m.piegaS + m.piegaD) / 2
    if (d.v > 8 && Math.abs(d.spigolo) > 26 && esterno < 0.22) { colpa = 'interno'; peso = 0.8 }
    if (d.v > 5 && Math.abs(m.busto ?? 0) > 28) { colpa = 'busto'; peso = 1.1 }
    if (d.v > 6 && piega < 20 && (m.bustoAvanti ?? 0) > 68) { colpa = 'avanti'; peso = 1 }
  }
  d.rischio = limita((d.rischio ?? 0) + (colpa ? peso * dt / 1.3 : -dt * 1.4), 0, 1)
  if (colpa) d.colpa = colpa
  if (d.rischio >= 1) cadi(d, d.colpa)
  return !!d.caduta
}

/** Mentre sei a terra: scivoli, rallenti, poi ti rialzi. Lo spostamento lo fa chi chiama. */
export function aTerra(d, dt) {
  const c = d.caduta; c.t += dt
  d.v = Math.max(0, d.v - (5 + d.v) * dt * 1.4); d.giro = 0; d.sbando = c.t < 1 ? 1 : 0; d.piega = 0
  d.spigolo += -d.spigolo * Math.min(1, dt * 6)
  if (c.t >= DURATA) { d.caduta = null; d.immune = 2.6; d.v = 3; d.sbando = 0; d.eventi.push({ tipo: 'rialzo' }) }
}

/** Quanto sei sdraiato: 0 in piedi, 1 a terra. */
export const sdraiato = (c) => !c ? 0 : Math.min(1, c.t / 0.32) * Math.min(1, (DURATA - c.t) / 0.8)

/** La posa mentre cadi: gambe raccolte, braccia larghe. */
export function posaCaduta(p, c) {
  const k = sdraiato(c); if (!k) return p
  const mescola = (a, b) => a.map((v, i) => v + (b[i] - v) * k), B = p.braccia
  return { ...p, piega: p.piega + (72 - p.piega) * k, bustoAvanti: p.bustoAvanti + (22 - p.bustoAvanti) * k, base: (p.base ?? 1) + 0.45 * k, braccia: { sopraS: mescola(B.sopraS, [-0.9, 0.3, 0.2]), sottoS: mescola(B.sottoS, [-0.7, 0.6, 0.3]), sopraD: mescola(B.sopraD, [0.8, -0.3, 0.5]), sottoD: mescola(B.sottoD, [0.5, 0.2, 0.8]) } }
}

/** Dopo aver messo lo sciatore sulla neve, lo si corica sul fianco (i piedi restano il perno). */
export function corica(gruppo, c) {
  const k = sdraiato(c); if (!k) return
  const giro = Math.min(1, c.t / 1.1)
  gruppo.rotateY(c.lato * 1.3 * k * giro); gruppo.rotateZ(c.lato * 1.4 * k); gruppo.position.y += 0.17 * k; gruppo.updateMatrixWorld()
}
