// Un ramo invisibile non si disegna: durante la foto non si rifanno le matrici di quello che ha dentro (metà degli oggetti del mondo).
// La sua cima si rifà sempre, e se si è mossa, lei o chi la porta, si rifà tutto il ramo: chi legge la posizione di una cosa nascosta la trova giusta.
// Resta indietro solo ciò che si muove DENTRO un ramo nascosto e fermo, per OGNI quadri al massimo. Tornando visibile si rifà tutto prima del disegno. Fuori dalla foto è quella di three, intera.
import { Object3D } from 'three'
export const RAMI = { foto: false, salta: true, giro: 0, saltati: 0 }, OGNI = 8
const P = Object3D.prototype, ere = new WeakMap()
const cima = (o, padre, force) => { if (o.matrixAutoUpdate) o.updateMatrix(); if ((force || o.matrixWorldNeedsUpdate) && o.matrixWorldAutoUpdate === true) o.matrixWorld.multiplyMatrices(padre.matrixWorld, o.matrix) }
/** Vero se da quando il ramo è stato rifatto l'ultima volta la sua cima non si è mossa. */
function ferma(o) { const e = o.matrixWorld.elements, p = ere.get(o); if (!p) { ere.set(o, Float64Array.from(e)); return false } let si = true; for (let i = 0; i < 16; i++) if (p[i] !== e[i]) { p[i] = e[i]; si = false } return si }
P.updateMatrixWorld = function (force) {
  if (this.matrixAutoUpdate) this.updateMatrix()
  if (this.matrixWorldNeedsUpdate || force) {
    if (this.matrixWorldAutoUpdate === true) { if (this.parent === null) this.matrixWorld.copy(this.matrix); else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix) }
    this.matrixWorldNeedsUpdate = false; force = true
  }
  const L = this.children, salta = RAMI.foto && RAMI.salta
  for (let i = 0, n = L.length; i < n; i++) {
    const c = L[i]
    if (salta && !c.visible && c.children.length) { cima(c, this, force); if (ferma(c) && (RAMI.giro + c.id) % OGNI) { RAMI.saltati++; continue } RAMI.foto = false; try { c.updateMatrixWorld(force) } finally { RAMI.foto = true } continue } // tocca a lui: tutto, anche i rami nascosti che ha dentro, se no il loro turno poteva non venire mai
    c.updateMatrixWorld(force)
  }
}
/** Esegue una foto saltando i rami invisibili e fermi. */
export function inFoto(f) { RAMI.foto = true; if (RAMI.salta) RAMI.giro++; try { return f() } finally { RAMI.foto = false } }
