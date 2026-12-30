// Quanto sta chino chi gioca, per quello che si vede: rilassato e quasi dritto piano, raccolto quando si va forte. Le misure e la fisica non passano di qui.
const sale = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/** Posa misurata e discesa → { piega, busto } in gradi. Quello che chiedi tu (peso avanti, carica del salto) si somma; a uovo decide l'uovo. Con la telecamera il corpo resta il tuo. */
export function postura(posa, d, uovo = 0) {
  const v = d.v ?? 0, forte = sale(3, 16, v), curva = Math.min(1, Math.abs(d.spigolo ?? 0) / 45), chiesto = Math.max(0, (posa.bustoAvanti ?? 28) - 28), mia = posa.leva ? 1 : 0
  const busto = 15 + 10 * forte + 5 * curva + chiesto, meno = mia * (1 - uovo) * 7 * (1 - forte) * (1 - curva)
  return { busto: mia ? busto : Math.max(busto, Math.min(posa.bustoAvanti ?? 0, 60)), piega: Math.max(33, posa.piega - meno) }
}
