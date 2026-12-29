// Leva: le matrici non si rifanno nei rami invisibili. Quando un ramo torna visibile il giro del fotogramma lo rifà prima di disegnare. Solo misura.
import { Object3D } from 'three'
const P = Object3D.prototype, INTERA = P.updateMatrixWorld
function salta(force) {
  if (this.matrixAutoUpdate) this.updateMatrix()
  if (this.matrixWorldNeedsUpdate || force) { if (this.matrixWorldAutoUpdate === true) { if (this.parent === null) this.matrixWorld.copy(this.matrix); else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix) } this.matrixWorldNeedsUpdate = false; force = true }
  const c = this.children; for (let i = 0, l = c.length; i < l; i++) if (c[i].visible) c[i].updateMatrixWorld(force)
}
globalThis.__altre ??= []; globalThis.__altre.push(() => ({ 'salta invisibili': () => { P.updateMatrixWorld = salta; return () => { P.updateMatrixWorld = INTERA } } }))
globalThis.__leveNuove = (S) => Object.assign({}, ...globalThis.__altre.map((f) => f(S)))
// Leva: la guardia che ricorda un materiale solo per oggetto, com'era (segno invertito: quanto costa in più il vecchio modo).
globalThis.__altre.push((S) => ({ 'guardia smemorata': () => { const G = S.guardia; G.solito = function (o, m, d) { return Array.isArray(o.material) ? false : Object.getPrototypeOf(this).solito.call(this, o, m, d) }; return () => { delete G.solito } } }))
