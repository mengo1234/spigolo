// I valori `flat` di un triangolo vengono da un vertice solo. WebGL dice l'ultimo, la scheda sotto Windows (Direct3D 11) usa il primo: per rimediare Chrome aggiungeva di nascosto un passaggio per ogni triangolo,
// e sulla gente e sui materiali del gioco costava quanto il disegno. Qui si dice a tutti di usare il primo. Chi ha triangoli coi vertici diversi li mette in fila di conseguenza: primoDavanti.
// Solo su Windows: altrove quel passaggio nascosto non c'è, non ci si guadagna niente, e tutto resta com'era: la riga non si chiede e i triangoli non girano.
export const PRIMO = /windows/i.test(globalThis.navigator?.userAgent ?? '')
export function primoVertice(r) {
  if (!PRIMO) return false
  const metti = () => { const g = r.getContext(), e = g.getExtension('WEBGL_provoking_vertex'); if (e) e.provokingVertexWEBGL(e.FIRST_VERTEX_CONVENTION_WEBGL); return !!e }
  r.domElement.addEventListener('webglcontextrestored', metti) // la scheda che torna dopo una caduta riparte dall'ultimo
  return metti()
}
/** Dove i tre vertici non hanno gli stessi numeri (l'orlo fra fuori e dentro del cappuccio) il triangolo gira su se stesso, così quello che decideva da ultimo ora è il primo. Il verso non cambia. `quattro`: quattro byte per vertice. */
export function primoDavanti(idx, quattro) {
  if (!PRIMO) return 0
  const Q = new Uint32Array(quattro.buffer, quattro.byteOffset, quattro.length >> 2); let girati = 0
  for (let i = 0; i < idx.length; i += 3) { const a = idx[i], b = idx[i + 1], c = idx[i + 2], q = Q[c]; if (Q[a] !== q || Q[b] !== q) { idx[i] = c; idx[i + 1] = a; idx[i + 2] = b; girati++ } }
  return girati
}
