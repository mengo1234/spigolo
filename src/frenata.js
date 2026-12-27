// Frenare come sulla neve. Spazzaneve: allarghi i piedi. Di traverso: ti giri di lato con tutto il corpo,
// e più ti giri più gli sci si mettono di traverso e derapano, fino a fermarti.
import { limita } from './corpo.js'

const morbido = (k) => { const q = limita(k, 0, 1); return q * q * (3 - 2 * q) }

/** Aggiorna d.spazza (0..1) e d.derapata (-1..1, + = sci girati a destra). Nei salti e nei trick non si frena. */
export function leggiFreno(d, m, dt) {
  const no = !m || (d.trick && !d.trick.libera) || d.aria || d.caduta, lato = no ? 0 : m.lato ?? 0
  const di = morbido((Math.abs(lato) - 18) / 42), spazza = no || Math.abs(lato) > 18 ? 0 : morbido(((m.largo ?? 1) - 1.2) / 0.45)
  const a = 1 - Math.exp(-dt * 9); d.morde = m?.morde ?? 1 // lo spazzaneve spinto a fondo sugli spigoli
  d.derapata = (d.derapata ?? 0) + (-Math.sign(lato) * di - (d.derapata ?? 0)) * a
  d.spazza = (d.spazza ?? 0) + (spazza - (d.spazza ?? 0)) * a
}
export const frenando = (d) => Math.abs(d?.derapata ?? 0) + (d?.spazza ?? 0) > 0.06
/** Quanto gli sci grattano la neve: serve alla resistenza e agli spruzzi. */
export const strisciata = (d) => Math.min(1, 0.9 * Math.abs(d.derapata ?? 0) + 0.4 * (d.spazza ?? 0))
/** Attrito in più, in m/s². `piano` = coseno del pendio. */
export const attrito = (d, piano) => 9.81 * piano * (0.3 * (d.spazza ?? 0) * (d.morde ?? 1) + 0.5 * Math.abs(d.derapata ?? 0))
