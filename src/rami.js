// Un ramo invisibile non si disegna: durante la foto le sue matrici non si rifanno (metà degli oggetti del mondo, 1,2-1,6 ms di processore).
// Fuori dalla foto updateMatrixWorld resta quella di three, intera. Quando un ramo torna visibile si rimette in pari prima di essere disegnato.
import { Object3D } from 'three'
export const RAMI = { foto: false, salta: true }
const P = Object3D.prototype
P.ramoIndietro = false // vero sulla cima di un ramo saltato mentre chi lo porta si muoveva
P.updateMatrixWorld = function (force) {
  if (this.matrixAutoUpdate) this.updateMatrix()
  if (this.ramoIndietro) { this.ramoIndietro = false; force = true }
  if (this.matrixWorldNeedsUpdate || force) {
    if (this.matrixWorldAutoUpdate === true) { if (this.parent === null) this.matrixWorld.copy(this.matrix); else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix) }
    this.matrixWorldNeedsUpdate = false; force = true
  }
  const L = this.children, salta = RAMI.foto && RAMI.salta
  for (let i = 0, n = L.length; i < n; i++) { const c = L[i]; if (!salta || c.visible) c.updateMatrixWorld(force); else if (force && !c.ramoIndietro) c.ramoIndietro = true }
}
/** Esegue una foto saltando i rami invisibili. */
export function inFoto(f) { RAMI.foto = true; try { return f() } finally { RAMI.foto = false } }
