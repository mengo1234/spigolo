// Tre facce che non si confondono a tre metri: chi ti stima si apre, chi diffida si chiude e ti guarda di traverso, chi ha paura si rimpicciolisce, con una mano al petto.
// Si scrive sopra la posa che c'è già, con peso k. Il viso lo fa facce-gente.js; qui il corpo, che a tre metri si legge prima.
import { B } from './movimenti.js'
import { faccia } from './facce-gente.js'
import { sale } from './percezione.js'
const lerp = (a, b, k) => a + (b - a) * k
const VIOLENTI = /^(rissa|spavento|urto|spintone)$/
/** Di uno che mena o travolge chi è prudente ha paura; gli altri diffidano. */
export const cheUmore = (t, fatto, male) => (VIOLENTI.test(fatto ?? '') && t.prudenza + 0.35 * male > 0.78 ? 'paura' : 'diffida')
/** mani: [sinistra, destra] libere adesso. siede: a tavola. a: dov'è chi gioca, in radianti rispetto al corpo. porta: come si porta una mano (prossimita.js). quieta: non muove le braccia. u: da quanti secondi (per il saluto di chi ti stima). 'allegria': come la stima, col viso che ride. */
export function umore(T, che, k, { t = 0, seme = 0, mani = null, siede = false, a = 0, porta = null, quieta = false, parla = false, u = -1 } = {}) {
  if (k < 0.01) return; faccia(T, che, k, { parla }); const giu = siede ? -0.36 : 0
  if (che === 'stima' || che === 'allegria') { // si sporge verso di te, petto aperto, testa di lato, e una mano aperta, bassa, che ti fa posto
    T[B.sx] += 6 * k; T[B.tz] += (seme & 1 ? 11 : -11) * k; T[B.tx] -= 5 * k; T[B.spL] -= 4 * k; T[B.spR] -= 4 * k
    const i = mani?.[1] ? 1 : mani?.[0] ? 0 : -1, su = k * sale(0.35, 0.8, u) * (1 - sale(2.4, 3, u)); if (su > 0.01 && i >= 0 && porta && !quieta) { const o = 0.02 * Math.sin(u * 4) * sale(0.7, 1, u); porta(T, i, su, 0.3, (siede ? 0.93 : 1.08) + o, 0.4, 0.35, 0.12, 0.92, -0.35, 0.9, -0.1, 0.12, 0.6, -0.95, -0.3) }
  } else if (che === 'diffida') { // mento basso, busto indietro e voltato: ti guarda con la coda dell'occhio. Le mani restano dove stavano: conserte sembravano messe in posa
    const s = Math.sign(a) || (seme & 1 ? 1 : -1); 
    T[B.sx] -= 9 * k; T[B.sy] -= s * 14 * k; T[B.ty] -= s * 8 * k; T[B.gx] = Math.max(-26, Math.min(26, T[B.gx] + s * 20 * k)); T[B.tx] += 6 * k; T[B.spL] += 3 * k; T[B.spR] += 3 * k
  } else { // paura: spalle alle orecchie, occhi spalancati che scappano di lato, una mano al petto e l'altra dov'era
    const via = Math.sin(t * 2.3 + seme) > 0.55 ? 1 : 0; T[B.spL] += 15 * k; T[B.spR] += 15 * k; T[B.sx] -= 10 * k; T[B.tx] += 7 * k; T[B.gx] = lerp(T[B.gx], (seme & 1 ? 20 : -20), k * 0.8 * via)
    if (!siede) T[B.ginocchia] += 0.03 * k; const i = mani?.[1 - (seme & 1)] ? 1 - (seme & 1) : mani?.[seme & 1] ? seme & 1 : -1; if (i >= 0 && porta && !quieta) porta(T, i, k, 0.03, 1.27 + giu + 0.004 * Math.sin(t * 13), 0.2, -0.75, 0.6, 0.05, 0.1, 0, -1, 0.3, 0.75, -0.95, -0.05)
  }
}
