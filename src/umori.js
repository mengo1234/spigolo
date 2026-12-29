// Tre facce che non si confondono a tre metri: chi ti stima si apre, chi diffida si chiude e ti guarda di traverso, chi ha paura si rimpicciolisce e tira su le mani.
// Si scrive sopra la posa che c'è già, con peso k. Il viso da solo non basta: a tre metri si legge prima il busto.
import { B } from './movimenti.js'
const lerp = (a, b, k) => a + (b - a) * k, piu = (T, i, v, k) => { T[i] = Math.max(T[i], v * k) }
const VIOLENTI = /^(rissa|spavento|urto|spintone)$/
/** Di uno che mena o travolge chi è prudente ha paura; gli altri diffidano. */
export const cheUmore = (t, fatto, male) => (VIOLENTI.test(fatto ?? '') && t.prudenza + 0.35 * male > 0.78 ? 'paura' : 'diffida')
/** mani: [sinistra, destra] libere adesso. siede: a tavola. a: dov'è chi gioca, in radianti rispetto al corpo. porta: come si porta una mano (prossimita.js). quieta: non muove le braccia. */
export function umore(T, che, k, { t = 0, seme = 0, mani = null, siede = false, a = 0, porta = null, quieta = false, parla = false } = {}) {
  if (k < 0.01) return; const giu = siede ? -0.36 : 0, due = mani?.[0] && mani[1] && porta && !quieta
  if (che === 'stima') { // petto aperto, testa un po' di lato, sopracciglia su
    piu(T, B.sorriso, 1, k); piu(T, B.stupore, 0.42, k); T[B.broncio] *= 1 - k; T[B.sx] += 3.5 * k; T[B.tz] += (seme & 1 ? 8 : -8) * k; T[B.tx] -= 3 * k; T[B.spL] -= 3 * k; T[B.spR] -= 3 * k
  } else if (che === 'diffida') { // mento basso, busto indietro e voltato: ti guarda con la coda dell'occhio
    const s = Math.sign(a) || (seme & 1 ? 1 : -1); piu(T, B.broncio, 1.7, k); T[B.sorriso] *= 1 - k; T[B.stupore] *= 1 - k; piu(T, B.occhi, 0.34, k); if (!parla) T[B.bocca] *= 1 - k
    T[B.sx] -= 6 * k; T[B.sy] -= s * 9 * k; T[B.ty] -= s * 9 * k; T[B.gx] = Math.max(-26, Math.min(26, T[B.gx] + s * 17 * k)); T[B.tx] += 6 * k; T[B.spL] += 3 * k; T[B.spR] += 3 * k
    if (due) { const y = siede ? 0.9 : 1.2, z = siede ? 0.25 : 0.22; porta(T, 0, k, -0.1, y, z, -1, 0.05, 0, 0, 0, -1, 0.35, 1, -0.7, 0.3); porta(T, 1, k, -0.11, y - 0.04, z + 0.025, -1, 0.15, -0.15, 0, 0, -1, 0.35, 1, -0.7, 0.3) }
  } else { // paura: spalle alle orecchie, occhi spalancati che scappano di lato, le mani fra te e lui
    const via = Math.sin(t * 2.3 + seme) > 0.55 ? 1 : 0; piu(T, B.stupore, 1.25, k); piu(T, B.broncio, 0.35, k); T[B.sorriso] *= 1 - k; T[B.occhi] *= 1 - k; piu(T, B.bocca, 0.24, k); T[B.spL] += 15 * k; T[B.spR] += 15 * k; T[B.sx] -= 10 * k; T[B.tx] += 7 * k; T[B.gx] = lerp(T[B.gx], (seme & 1 ? 20 : -20), k * 0.8 * via)
    if (!siede) T[B.ginocchia] += 0.03 * k; if (mani && porta && !quieta) for (const i of [0, 1]) if (mani[i]) { const tr = 0.006 * Math.sin(t * 13 + i * 2); porta(T, i, k, i ? 0.17 : 0.14, 1.3 + giu + (i ? 0.03 : -0.05) + tr, 0.29, -0.1, 0.95, -0.05, -0.1, 0.05, 1, 0.22, 0.7, -0.9, -0.1) }
  }
}
