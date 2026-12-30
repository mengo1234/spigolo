// Chi si cuce prima, fra la gente della festa e del paese (il numero più basso). Un corpo medio costa una trentina di millesimi, uno intero mezzo secondo:
// se gli interi di chi è vicino passano davanti, chi sta a quindici o venti metri resta per decine di secondi con la figura da lontano. Prima il medio a tutti, poi gli interi dal più vicino.
// Fa eccezione chi è a tu per tu, o lo sarà fra poco: in auto e con gli sci conta la distanza fra un secondo, non quella di adesso.
export const TU_PER_TU = 7, ANTICIPO = 1
/** verso: metri al secondo con cui ci si avvicina a quella persona. */
export const turnoCucito = (dist, livello, verso = 0) => { const fra = Math.max(0, dist - Math.max(0, verso) * ANTICIPO); return livello ? fra : fra < TU_PER_TU ? fra * 2.5 : 1000 + fra }
/** Il più urgente della coda, coi posti di adesso. Si richiama a ogni pezzo finito, quindi la coda si riordina da sola mentre ci si muove. */
export function piuUrgente(coda, ora) {
  let m = 0, v = Infinity
  for (let i = 0; i < coda.length; i++) {
    const q = coda[i], d = q.p.dist, dt = ora - (q.t ?? ora); if (q.t === undefined || dt > .1) { q.verso = dt > .1 && dt < 3 ? Math.min(40, (q.d - d) / dt) : 0; q.t = ora; q.d = d }
    const u = turnoCucito(d, q.l, q.verso); if (u < v) { v = u; m = i }
  }
  return m
}
