// Le stoffe della gente sul telefono: 24 MB sulla scheda invece di 64, con gli stessi punti. È la pila stretta dei computer (stoffe-strette.js) nel formato che i telefoni hanno.
// La pila intera resta nella memoria del gioco, come prima: quando si cambia app la scheda può perdere tutto, e si torna subito a quella; poi la si stringe di nuovo.
//   const S = new StoffeTelefono(guardia, K.comune.rilievo) · S.passo() ogni fotogramma: se c'è una pila intera la stringe, un pezzetto per volta nei momenti buoni
import { STOFFE, dimentica, stoffeStrette } from './stoffe-strette.js'

export class StoffeTelefono {
  constructor(guardia, posto, stringi = stoffeStrette) {
    Object.assign(this, { G: guardia, posto, stringi, intera: null, viste: new WeakSet(), fa: false, vita: 0, fatte: 0 }); const gl = guardia.r.getContext()
    guardia.r.domElement.addEventListener?.('webglcontextlost', () => { this.vita++; dimentica(gl); if (this.intera && this.posto.value?.isExternalTexture) { this.posto.value.sourceTexture = null; this.posto.value = this.intera } if (this.intera) { this.viste.delete(this.intera); this.intera.needsUpdate = true } })
  }
  passo() {
    const t = this.posto.value; if (this.fa || STOFFE.spente || !t?.isDataArrayTexture || this.viste.has(t) || !t.image.data?.length || this.G.persa || this.G.r.getContext().isContextLost()) return
    this.fa = true; this.viste.add(t); const vita = this.vita, { width: L, depth: N, data: D } = t.image, n = L * L * 4
    this.lavoro = this.stringi(N, L, t.anisotropy, this.G, async (k) => D.subarray(k * n, (k + 1) * n), 'eac').then((s) => {
      if (!s) return; if (vita !== this.vita) { s.sourceTexture = null; return } // era della scheda di prima
      if (this.posto.value !== t) { s.dispose(); return } // nel frattempo è cambiata la qualità
      this.intera = t; this.posto.value = s; t.dispose(); this.fatte++
    }).catch((e) => console.warn('[stoffe]', e)).finally(() => { this.fa = false })
  }
}
