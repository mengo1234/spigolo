// Le forme salgono sulla scheda grafica prima di servire. three.js manda i vertici di un oggetto la prima volta che entra nell'inquadratura: girandosi verso il paese, o
// con le sei fotografie per i vetri (src/fabbrica.js), ne partivano sessanta megabyte in un fotogramma solo. Qui si guarda ogni tanto che cosa c'è di acceso
// tutt'intorno e lo si manda un poco per volta, il più vicino per primo. Sul telefono no: lì la memoria è poca e quello che sta dietro le spalle può aspettare.
//   new Anticipo(r) · passo(scena, camera) una volta per fotogramma, prima di disegnare · inPari() se non resta niente da mandare
import { Camera, Layers, Mesh, MeshBasicMaterial, Scene, Vector3 } from 'three'

const POCO = 1.2e6, OGNI = 20, QUI = new Vector3(), niente = new MeshBasicMaterial({ visible: false }), tutti = new Layers()
const peso = (g) => { let n = 0; for (const k in g.attributes) { const a = g.attributes[k]; n += a.isInterleavedBufferAttribute ? a.count * 4 : a.pesoTolto ?? a.array?.byteLength ?? 0 } return n }
let uno = null
/** Tutto quello che c'è intorno è già sulla scheda? (Se nessuno anticipa, sì.) */
export const inPari = () => !uno || !uno.fila.length && uno.visto === uno.scena
export class Anticipo {
  constructor(r) { this.r = r; this.salite = new WeakSet(); this.fila = []; this.conta = 0; this.visto = this.scena = null; this.finta = new Scene(); this.finta.matrixWorldAutoUpdate = false; this.camera = new Camera(); this.camera.matrixWorldAutoUpdate = false; uno = this }
  cerca(scena, camera) {
    const L = [], S = this.salite; scena.traverseVisible((o) => { const g = o.geometry; if (!g || S.has(g) || !(o.isMesh || o.isPoints || o.isLine) || !g.attributes.position) return; S.add(g); QUI.setFromMatrixPosition(o.matrixWorld); L.push({ g, d: QUI.distanceToSquared(camera.position) }) })
    L.sort((a, b) => b.d - a.d); this.fila = L; this.visto = scena
  }
  passo(scena, camera, quanti = 1) {
    this.scena = scena; if (!this.fila.length) { if (this.visto === scena && ++this.conta % OGNI) return; this.cerca(scena, camera); if (!this.fila.length) return }
    // materiale invisibile: three.js aggiorna la forma e poi non disegna niente
    const F = this.finta, r = this.r; F.children.length = 0; for (let n = 0; n < POCO * quanti && this.fila.length;) { const { g } = this.fila.pop(), o = new Mesh(g, niente); o.frustumCulled = false; o.layers = tutti; F.children.push(o); n += peso(g) }
    const prima = [r.autoClear, r.sortObjects], dove = r.getRenderTarget(); if (dove) r.setRenderTarget(null); r.autoClear = r.sortObjects = false; r.render(F, this.camera); [r.autoClear, r.sortObjects] = prima; if (dove) r.setRenderTarget(dove); F.children.length = 0
  }
}
