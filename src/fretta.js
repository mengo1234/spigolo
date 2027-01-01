// Fare le cose con calma o di corsa. Con calma solo quando si è soli, lontano da tutto; ricercati o con gente vicino gli sci si buttano giù e via. Solo numeri: prove/fretta.mjs.
export const VICINI = 28, SVELTO = 2.15 // metri; quante volte più in fretta
/** Chi c'è: stelle (ricercato), gente [{x, z}], pericolo (inseguito, lupi, Krampus). Vero se bisogna sbrigarsi. */
export function diFretta(d, { stelle = 0, pericolo = false, gente = [] } = {}) {
  if (stelle > 0 || pericolo) return true
  for (const p of gente) if (Math.hypot(p.x - d.x, p.z - d.z) < VICINI) return true
  return false
}
/** Il ritmo del gesto va verso quello giusto senza strappi, anche se la situazione cambia a metà. */
export const ritmo = (ora, fretta, dt) => { const v = fretta ? SVELTO : 1, a = 4 * dt; return ora + Math.min(a, Math.max(-a, v - ora)) }
