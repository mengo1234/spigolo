// Tre facce che non si confondono a tre metri: chi ti stima si apre, chi diffida si chiude e ti guarda di traverso, chi ha paura si rimpicciolisce e tira su le mani.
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
  if (k < 0.01) return; faccia(T, che, k, { parla }); const giu = siede ? -0.36 : 0, due = mani?.[0] && mani[1] && porta && !quieta
  if (che === 'stima' || che === 'allegria') { // si sporge verso di te, petto aperto, testa di lato, e una mano su a salutarti
    T[B.sx] += 6 * k; T[B.tz] += (seme & 1 ? 11 : -11) * k; T[B.tx] -= 5 * k; T[B.spL] -= 4 * k; T[B.spR] -= 4 * k
    const i = mani?.[1] ? 1 : mani?.[0] ? 0 : -1, su = k * sale(0.35, 0.8, u) * (1 - sale(2.4, 3, u)); if (su > 0.01 && i >= 0 && porta && !quieta) { const o = 0.18 * Math.sin(u * 7.5) * sale(0.7, 1, u); porta(T, i, su, 0.3 + o * 0.25, 1.44 + giu, 0.25, 0.1 + o, 0.97, 0.1, -0.1, -0.1, 0.98, 0.06, 0.8, -0.75, -0.35) }
  } else if (che === 'diffida') { // mento basso, busto indietro e voltato: ti guarda con la coda dell'occhio
    const s = Math.sign(a) || (seme & 1 ? 1 : -1); 
    T[B.sx] -= 6 * k; T[B.sy] -= s * 9 * k; T[B.ty] -= s * 9 * k; T[B.gx] = Math.max(-26, Math.min(26, T[B.gx] + s * 17 * k)); T[B.tx] += 6 * k; T[B.spL] += 3 * k; T[B.spR] += 3 * k
    if (due) { const y = siede ? 0.9 : 1.2, z = siede ? 0.25 : 0.22; porta(T, 0, k, -0.1, y, z, -1, 0.05, 0, 0, 0, -1, 0.35, 1, -0.7, 0.3); porta(T, 1, k, -0.11, y - 0.04, z + 0.025, -1, 0.15, -0.15, 0, 0, -1, 0.35, 1, -0.7, 0.3) }
  } else { // paura: spalle alle orecchie, occhi spalancati che scappano di lato, le mani fra te e lui
    const via = Math.sin(t * 2.3 + seme) > 0.55 ? 1 : 0; T[B.spL] += 15 * k; T[B.spR] += 15 * k; T[B.sx] -= 10 * k; T[B.tx] += 7 * k; T[B.gx] = lerp(T[B.gx], (seme & 1 ? 20 : -20), k * 0.8 * via)
    if (!siede) T[B.ginocchia] += 0.03 * k; if (mani && porta && !quieta) for (const i of [0, 1]) if (mani[i]) { const tr = 0.006 * Math.sin(t * 13 + i * 2); porta(T, i, k, i ? 0.17 : 0.14, 1.3 + giu + (i ? 0.03 : -0.05) + tr, 0.29, -0.1, 0.95, -0.05, -0.1, 0.05, 1, 0.22, 0.7, -0.9, -0.1) }
  }
}
