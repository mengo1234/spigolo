// Gli alberi che fanno ombra nella carta vicina: solo quelli che ci cadono dentro. Gli stampi del bosco arrivano a cento metri, la carta a una cinquantina,
// e un'istanza fuori dalla carta costa tutti i suoi vertici senza lasciarci un punto. Ogni stampo ha qui un gemello con la stessa forma e lo stesso materiale:
// fa solo ombra, e si riempie nell'istante in cui la carta si disegna, col riquadro di quella volta. L'ombra è la stessa, punto per punto.
import * as THREE from 'three'

const STRATO_BOSCO = 4 // chi guarda non lo ha: i gemelli li vede solo la carta vicina
const F32 = 16

export class OmbreBosco {
  /** maglie: gli stampi che fanno ombra, prima che alberi-divisi.js ne cambi il materiale. */
  constructor(scena, sole, maglie) {
    this.sole = sole; this.spento = false; this.dentro = this.tutte = 0
    // Il materiale sta in un elenco di uno: così la guardia (src/guardia.js) prepara solo il programma dell'ombra e non anche quello della foto, che qui non serve mai.
    // Il colore è quello dello stampo solo perché il programma dell'ombra resti lo stesso di prima.
    this.gemelli = maglie.map((o) => {
      const g = new THREE.BufferGeometry(), da = o.geometry.userData.ombra ?? 0, n = o.instanceMatrix.count
      const m = new THREE.InstancedMesh(g, [o.material], n); m.instanceColor = o.instanceColor; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.count = 0; m.visible = true; m.frustumCulled = false; m.matrixAutoUpdate = false; m.name = 'ombra del bosco'
      m.castShadow = true; m.layers.set(STRATO_BOSCO); if (o.customDepthMaterial) m.customDepthMaterial = o.customDepthMaterial
      g.setIndex(o.geometry.index); g.addGroup(da, o.geometry.index ? o.geometry.index.count - da : Infinity, 0); for (const k of ['position', 'normal', 'uv', 'perno']) if (o.geometry.attributes[k]) g.setAttribute(k, o.geometry.attributes[k])
      if (o.customDepthMaterial) g.setAttribute('pendio', new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2).setUsage(THREE.DynamicDrawUsage)) // la latifoglia ci legge il suo scheletro
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); g.boundingSphere = o.geometry.boundingSphere
      const { center: c, radius: r } = o.geometry.boundingSphere; o.castShadow = false; scena.add(m)
      return { o, m, c, r: r * (o.customDepthMaterial ? 1.6 : 1.02), presi: new Int32Array(n), versione: -1 }
    })
    const s = sole.shadow, prima = s.updateMatrices, io = this; s.camera.layers.enable(0); s.camera.layers.enable(STRATO_BOSCO)
    s.updateMatrices = function (...a) { prima.apply(this, a); io.scegli(this.camera) } // la carta ha appena deciso dove guarda
  }
  /** Per le prove: true = tutti gli alberi nella carta, com'era. */
  spegni(si) { this.spento = si; for (const q of this.gemelli) q.versione = -1 }
  scegli(camera) {
    const V = camera.matrixWorldInverse.elements; this.dentro = this.tutte = 0
    for (const q of this.gemelli) {
      const { o, m, c, r, presi } = q, n = o.visible ? o.count : 0, I = o.instanceMatrix.array, versione = o.instanceMatrix.version; let k = 0, uguale = q.versione === versione && !!q.fatto
      for (let i = 0; i < n; i++) {
        const j = i * F32
        if (!this.spento) {
          const x = I[j] * c.x + I[j + 4] * c.y + I[j + 8] * c.z + I[j + 12], y = I[j + 1] * c.x + I[j + 5] * c.y + I[j + 9] * c.z + I[j + 13], z = I[j + 2] * c.x + I[j + 6] * c.y + I[j + 10] * c.z + I[j + 14]
          const R = r * Math.sqrt(Math.max(I[j] ** 2 + I[j + 1] ** 2 + I[j + 2] ** 2, I[j + 4] ** 2 + I[j + 5] ** 2 + I[j + 6] ** 2, I[j + 8] ** 2 + I[j + 9] ** 2 + I[j + 10] ** 2)) + 0.1
          const u = V[0] * x + V[4] * y + V[8] * z + V[12], v = V[1] * x + V[5] * y + V[9] * z + V[13]
          if (u - R > camera.right || u + R < camera.left || v - R > camera.top || v + R < camera.bottom) continue
        }
        if (uguale && (k >= m.count || presi[k] !== i)) uguale = false
        presi[k++] = i
      }
      this.tutte += n; this.dentro += k
      if (uguale && k === m.count) continue
      const A = m.instanceMatrix, P = m.geometry.attributes.pendio, D = o.geometry.attributes.pendio?.array
      for (let i = 0; i < k; i++) { const j = presi[i] * F32; for (let t = 0; t < F32; t++) A.array[i * F32 + t] = I[j + t]; if (P) { P.array[i * 2] = D[presi[i] * 2]; P.array[i * 2 + 1] = D[presi[i] * 2 + 1] } }
      for (const a of P ? [A, P] : [A]) { a.clearUpdateRanges(); a.addUpdateRange(0, k * a.itemSize); a.needsUpdate = true }
      m.count = k; q.versione = versione; q.fatto = true
    }
  }
}
