// Il gazebo ha fino a mezzo milione di triangoli: servono da vicino, non da cinque metri né dentro le ombre. Appena è costruito, un lavoratore aggiunge in coda agli indici tre
// versioni sfoltite sugli stessi vertici; a ogni disegno si sceglie quella il cui errore sta sotto mezzo punto dello schermo (gradini-armi.js). Finché non arrivano si disegna intero.
import * as THREE from 'three'
import { GRADINI, gradino } from './gradini-armi.js'

export function monta(g, { indici, gradini }) { g.setIndex(new THREE.BufferAttribute(indici, 1)); g.userData.gradini = gradini; g.setDrawRange(...gradini[0]) }

let operaio = null, conto = 0; const attese = new Map(), chiudi = (perche) => { console.warn('[gazebo] sfoltitore fermo, si disegna intero:', perche); operaio?.terminate(); operaio = false; for (const f of attese.values()) f(); attese.clear() }
/** Prepara le versioni di questa forma. Se nel frattempo il gazebo è cambiato, il risultato si butta. Torna vero se ci sono. */
export function alleggerisci(o) {
  const g = o.geometry; if (operaio === false || !globalThis.Worker || !g.index || g.userData.gradini) return Promise.resolve(false)
  return new Promise((si) => { try {
    if (!operaio) { operaio = new Worker(new URL('./gazebo-leggero.worker.js', import.meta.url), { type: 'module' }); operaio.onmessage = ({ data }) => { const f = attese.get(data.n); attese.delete(data.n); f?.(data) }; operaio.onerror = (e) => chiudi(e.message) }
    const n = ++conto, { position, normal, color, grana } = g.attributes, D = [position, normal, color, grana].map((q) => q.array.slice()), I = Uint32Array.from(g.index.array)
    attese.set(n, (d) => { if (!d || d.errore) { if (d) console.warn('[gazebo]', d.errore); return si(false) } if (o.geometry !== g) return si(false); monta(g, d); si(true) }); operaio.postMessage({ n, D, I }, [...D.map((q) => q.buffer), I.buffer])
  } catch (e) { chiudi(e.message); si(false) } })
}
const V = new THREE.Vector3(), INV = new THREE.Matrix4()
/** Sceglie il gradino a ogni disegno, dalla distanza fra l'occhio e la scatola della forma: con la testa sotto il tetto resta intero. */
export function legaDistanza(o) {
  const metti = (k) => { const G = o.geometry.userData.gradini; if (!GRADINI.gazebi) k = 0; if (G) o.geometry.setDrawRange(...G[k]) }
  o.onBeforeRender = (r, s, c) => { const g = o.geometry; if (!g.userData.gradini) return; if (!g.boundingBox) g.computeBoundingBox(); const d = c.isPerspectiveCamera ? 0.8 * g.boundingBox.distanceToPoint(V.setFromMatrixPosition(c.matrixWorld).applyMatrix4(INV.copy(o.matrixWorld).invert())) : 1; metti(gradino(2 * d / (c.projectionMatrix.elements[5] * r.domElement.height))) }
  o.onBeforeShadow = (r, q, c, luce) => { const k = gradino(2 / (luce.projectionMatrix.elements[5] * (r.getRenderTarget()?.height ?? 2048))); metti(k === 3 ? 4 : k) }
  o.onAfterRender = o.onAfterShadow = () => metti(0)
}
