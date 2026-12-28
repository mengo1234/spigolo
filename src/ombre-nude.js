// L'ombra di un oggetto pieno non guarda la sua stoffa. three.js però gliela dà lo stesso (WebGLShadowMap, `result.map = material.map`), e così ogni ombra ha due programmi: con le coordinate della stoffa e senza.
// Senza stoffa dove non serve: stessa ombra, meno programmi (su Mac Chrome ne tiene pronti meno di 96 a fotogramma, vedi prove/condutture.js) e nessuna immagine da agganciare.
// Chi è bucato (alphaTest, alphaMap) la stoffa la guarda davvero, e chi porta un materiale suo per l'ombra sa lui cosa gli serve: restano com'erano.
//   ombreNude(r) dopo la Guardia, che deve vedere il materiale già spogliato
export const NUDE = { spente: false } // per i confronti
export const serve = (m, o) => !m.isMeshDepthMaterial || m.alphaTest > 0 || !!m.alphaMap || o.customDepthMaterial === m
export function ombreNude(r) {
  const disegna = r.renderBufferDirect
  r.renderBufferDirect = function (camera, scena, forma, m, o, gruppo) { if (!NUDE.spente && scena === null && m.map && !serve(m, o)) m.map = null; return disegna.call(this, camera, scena, forma, m, o, gruppo) }
}
