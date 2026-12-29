// Quattro facce per la gente comune, da leggere a tre metri: stima, diffida, paura, allegria. Solo il viso: spalle, busto e mani restano a chi muove il corpo.
//   faccia(c.T, 'stima', k)            sopra una posa di movimenti.js, dopo l'azione e prima che il corpo si muova; k 0..1 si fa salire e scendere piano
//   faccia(VISO, 'paura', k, { parla: true })   lo stesso per chi tiene il viso in un oggetto { bocca, sorriso, occhi, stupore, broncio } (corpi-pista.js); parla: la bocca resta alla voce
import { B } from './movimenti.js'
export const FACCE = {
  stima: { bocca: 0, sorriso: 0.8, occhi: 0.14, stupore: 0.38, broncio: 0 }, // bocca chiusa che sorride, sopracciglia su
  diffida: { bocca: 0, sorriso: 0, occhi: 0.42, stupore: 0, broncio: 1.15 }, // palpebre a mezzo, sopracciglia giù in mezzo
  paura: { bocca: 0.34, sorriso: 0, occhi: 0, stupore: 1.15, broncio: 0.95 }, // stupore e broncio insieme: le sopracciglia si alzano in mezzo (persone-ossa.js)
  allegria: { bocca: 0.5, sorriso: 1.15, occhi: 0.3, stupore: 0.25, broncio: 0 }, // denti fuori, occhi stretti
}
export function faccia(T, che, k = 1, { parla = false } = {}) {
  const F = FACCE[che]; if (!F || !(k > 0)) return T; if (k > 1) k = 1; const nomi = !ArrayBuffer.isView(T) && !Array.isArray(T)
  for (const n in F) { if (n === 'bocca' && parla) continue; const i = nomi ? n : B[n], v = T[i] || 0; T[i] = n === 'occhi' ? Math.max(v * (che === 'paura' ? 1 - k : 1), F[n] * k) /* un battito di ciglia non si perde */ : v + (F[n] - v) * k }
  return T
}
