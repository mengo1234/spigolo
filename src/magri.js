// Edifici e stazioni da lontano: gli stessi vertici con meno triangoli. Gli elenchi corti li prepara l'operaio che monta la maglia; ognuno ha un errore garantito in metri.
// A ogni disegno, per ogni camera, si usa il più corto che sbaglia meno di mezzo punto dello schermo: conta la grandezza a schermo, non i metri, e col mirino torna da sé quello intero.
// La maglia resta com'è (crolli, breccia e urti leggono i triangoli veri): si scambia l'elenco solo mentre si disegna, come in ombre-magre.js.
import { GLBufferAttribute, Vector3 } from 'three'

export const MAGRI = { accesi: true, punto: 0.5, usati: 0 } // la scheda che cadeva in terrazza sui Mac non dipende da loro: sei arrivi su sei reggono, accesi e spenti (giro 52743014603). Spenti solo nelle prove. punto: quanto si può sbagliare, in punti dello schermo. usati: disegni magri, per le prove
const POCO = 1e6, LISTE = new WeakMap(), C = new Vector3(), E = new Vector3()
/** liste: [[errore in metri, indici], …] dal più preciso al più corto; quelle che manda l'operaio (magrezza.js). */
export function conMagri(g, liste) { if (liste?.length && g.index) LISTE.set(g, { liste: liste.map(([errore, i]) => ({ errore, i, b: null, vita: -1 })), indice: g.index, versione: g.index.version }); return g }
const OMBRE = new WeakMap()
/** L'elenco che serve solo all'ombra (magrezza.js, sui telefoni). Vale finché nessuno tocca i triangoli veri. */
export function conOmbra(g, i) { if (i?.length && g.index) OMBRE.set(g, { i, indice: g.index, versione: g.index.version }); return g }
export const ombraDi = (g) => { const q = OMBRE.get(g); return q && q.indice === g.index && q.versione === g.index.version ? q.i : null }
export const magriDi = (g) => LISTE.get(g)?.liste
/** Quanti metri è largo un punto dello schermo nel punto più vicino della maglia. */
export function largoPunto(camera, centro, raggio, alto) {
  const p = 2 / (camera.projectionMatrix.elements[5] * alto); return camera.isPerspectiveCamera ? p * Math.max(0.05, E.setFromMatrixPosition(camera.matrixWorld).distanceTo(centro) - raggio) : p
}
/** Quale elenco: -1 = quello intero. */
export const quale = (liste, metri) => { let k = -1; while (k + 1 < liste.length && liste[k + 1].errore <= metri) k++; return k }

export function disegnaMagri(r) {
  const gl = r.getContext(), disegna = r.renderBufferDirect; let vita = 0, quadro = -1, saliti = 0
  r.domElement.addEventListener?.('webglcontextlost', () => { vita++ }) // i buffer di prima non ci sono più: si rifanno al primo uso
  // Gli elenchi salgono poco per volta: nelle sei fotografie per i vetri (fabbrica.js) si vede tutto il paese in un colpo, e ne partivano a decine nello stesso disegno. Chi non ci sta si disegna intero, uguale.
  const cista = (q) => { const f = r.info?.render.frame ?? 0; if (f !== quadro) { quadro = f; saliti = 0 } if (saliti && saliti + q.i.byteLength > POCO) return false; saliti += q.i.byteLength; return true }
  const carica = (q, g) => {
    const era = gl.getParameter(gl.VERTEX_ARRAY_BINDING), b = gl.createBuffer(); gl.bindVertexArray(null); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, q.i, gl.STATIC_DRAW); gl.bindVertexArray(era)
    q.b = new GLBufferAttribute(b, q.i.BYTES_PER_ELEMENT === 4 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 1, q.i.BYTES_PER_ELEMENT, q.i.length); q.vita = vita
    const via = () => { g.removeEventListener('dispose', via); if (q.vita === vita) gl.deleteBuffer(b); if (q.b?.buffer === b) q.b = null }; g.addEventListener('dispose', via)
  }
  r.renderBufferDirect = function (camera, scena, forma, m, o, gruppo) {
    const L = scena !== null && MAGRI.accesi ? LISTE.get(forma) : undefined // le ombre (scena null) no: hanno le loro
    if (L && !gruppo && L.indice === forma.index && L.versione === forma.index.version && forma.drawRange.start === 0 && forma.drawRange.count === Infinity) {
      if (!forma.boundingSphere) forma.computeBoundingSphere()
      const S = forma.boundingSphere, scala = o.matrixWorld.getMaxScaleOnAxis(), alto = r.getRenderTarget()?.height ?? r.domElement.height, k = quale(L.liste, MAGRI.punto * largoPunto(camera, C.copy(S.center).applyMatrix4(o.matrixWorld), S.radius * scala, alto) / scala)
      if (k >= 0 && (L.liste[k].b && L.liste[k].vita === vita || cista(L.liste[k]))) { const q = L.liste[k]; if (!q.b || q.vita !== vita) carica(q, forma); MAGRI.usati++; forma.index = q.b; try { return disegna.call(this, camera, scena, forma, m, o, gruppo) } finally { forma.index = L.indice } }
    }
    return disegna.call(this, camera, scena, forma, m, o, gruppo)
  }
}
