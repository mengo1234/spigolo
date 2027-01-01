// Per ogni immagine mandata a pezzi three.js chiede alla scheda com'è messo lo scompattatore (state.getParameter), e la risposta arriva solo quando la scheda ha smaltito la coda: il gioco sta fermo.
// Quei numeri li ha scritti lui: qui si ricordano, e la domanda non parte.
export function ricorda(r) {
  const g = r.getContext(), DI_CASA = [[g.UNPACK_ALIGNMENT, 4], [g.UNPACK_ROW_LENGTH, 0], [g.UNPACK_IMAGE_HEIGHT, 0], [g.UNPACK_SKIP_PIXELS, 0], [g.UNPACK_SKIP_ROWS, 0], [g.UNPACK_SKIP_IMAGES, 0]].filter(([k]) => k !== undefined), M = new Map(DI_CASA.map(([k]) => [k, g.getParameter(k)]))
  const metti = g.pixelStorei, chiedi = g.getParameter
  g.pixelStorei = function (k, v) { metti.call(g, k, v); if (M.has(k)) M.set(k, v | 0) }; g.getParameter = (k) => (M.has(k) ? M.get(k) : chiedi.call(g, k))
  // la stessa domanda la fanno magri.js, ombre-magre.js e coperti.js: quale elenco di attributi è aperto?
  if (g.bindVertexArray) { const lega = g.bindVertexArray, butta = g.deleteVertexArray, V = g.VERTEX_ARRAY_BINDING; M.set(V, g.getParameter(V)); g.bindVertexArray = function (v) { lega.call(g, v); M.set(V, v ?? null) }; g.deleteVertexArray = function (v) { butta.call(g, v); if (v && M.get(V) === v) M.set(V, null) }; DI_CASA.push([V, null]) }
  r.domElement.addEventListener?.('webglcontextrestored', () => { for (const [k, v] of DI_CASA) M.set(k, v) }, true) // la scheda tornata riparte dai numeri di casa: prima di three.js, che poi scrive i suoi
}
