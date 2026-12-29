// Da qualche metro in là tutta la gente di una festa è cucita in un pezzo solo. Chi in quel momento si mostra col corpo da vicino, o non si mostra, lì dentro viene
// schiacciato in un punto (posa() in persone-corpo.js): non si vede, ma la scheda ne calcola lo stesso tutti i vertici, nella foto e nell'ombra.
// Qui l'elenco dei triangoli tiene solo chi si vede da quel pezzo, nello stesso ordine: i triangoli che restano sono gli stessi. Misure in diario/claude-fluido-45.md.
const PEZZI = new WeakMap()
/** Il pezzo di ogni persona nell'elenco: la sua riga delle ossa è scritta su ogni vertice (chi.y). */
function pezzi(g) {
  const I = g.index.array, C = g.attributes.chi.array, L = []; let riga = -1
  for (let i = 0; i < I.length; i += 3) { const r = C[I[i] * 4 + 1]; if (r !== riga) { riga = r; L.push({ riga, da: i, n: 0 }) } L[L.length - 1].n += 3 }
  return { intero: I.slice(), L, c: new Set(), prima: null }
}
/** Tiene nel pezzo comune `g` solo le persone mostrate al livello `l`. Si riscrive solo quando cambia chi si vede. Torna quante sono. */
export function soloChiSiVede(g, gente, l) {
  let q = PEZZI.get(g); if (!q) PEZZI.set(g, q = pezzi(g))
  const c = q.c; c.clear(); let chiave = ''
  for (const p of gente) if (p.liv === l || p.mix < 1 && p.prima === l) { c.add(p.riga); chiave += p.riga + ',' }
  if (chiave === q.prima) return c.size; q.prima = chiave
  const x = g.index, I = x.array; let n = 0
  for (const { riga, da, n: m } of q.L) if (c.has(riga)) { I.set(q.intero.subarray(da, da + m), n); n += m }
  g.setDrawRange(0, n); if (n) { x.clearUpdateRanges(); x.addUpdateRange(0, n); x.needsUpdate = true }
  return c.size
}
/** L'elenco con tutta la gente, per i confronti (prove/folla45.js). */
export const folla = (g) => PEZZI.get(g)?.intero
