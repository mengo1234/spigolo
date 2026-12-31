// Le stoffe della gente e il rilievo dei muri sul telefono: 24 MB sulla scheda invece di 64, e 16 invece di 43, con gli stessi punti. È la pila stretta dei computer (stoffe-strette.js) nel formato che i telefoni hanno.
// I fogli interi restano nella memoria del gioco, come prima: quando si cambia app la scheda può perdere tutto, e si torna subito a quelli; poi si stringono di nuovo.
//   const S = new StoffeTelefono(guardia, [() => K.comune.rilievo, rilievoMuri]) · S.passo() ogni fotogramma: se c'è una pila intera la stringe, una per volta e un pezzetto per volta nei momenti buoni
import { RepeatWrapping } from 'three'
import { STOFFE, dimentica, stoffeStrette } from './stoffe-strette.js'

export class StoffeTelefono {
  /** `dove`: per ogni pila, chi dà il posto { value } da cui la leggono i programmi, o null se non è ancora pronta. */
  constructor(guardia, dove, stringi = stoffeStrette) {
    Object.assign(this, { G: guardia, dove, stringi, intere: new Map(), viste: new WeakSet(), fa: false, vita: 0, fatte: 0 }); const gl = guardia.r.getContext()
    guardia.r.domElement.addEventListener?.('webglcontextlost', () => {
      this.vita++; dimentica(gl); this.viste = new WeakSet()
      for (const [posto, t] of this.intere) { if (posto.value?.isExternalTexture) { posto.value.sourceTexture = null; posto.value = t } t.needsUpdate = true }
      this.intere.clear()
    })
  }
  passo() {
    if (this.fa || STOFFE.spente || this.G.persa || this.G.r.getContext().isContextLost()) return
    for (const d of this.dove) { const posto = d(), t = posto?.value; if (t?.isDataArrayTexture && !this.viste.has(t) && (t.userData.strati || t.image.data?.length)) return this.stringe(posto, t) }
  }
  stringe(posto, t) {
    this.fa = true; this.viste.add(t); const vita = this.vita, { width: L, depth: N, data: D } = t.image, n = L * L * 4, S = t.userData.strati
    this.lavoro = this.stringi(N, L, t.anisotropy, this.G, async (k) => (S ? S[k] : D.subarray(k * n, (k + 1) * n)), 'eac', t.wrapS === RepeatWrapping).then((s) => {
      if (!s) return; if (vita !== this.vita) { s.sourceTexture = null; return } // era della scheda di prima
      if (posto.value !== t) { s.dispose(); return } // nel frattempo è cambiata la qualità
      s.userData.pesa = n / 4 * 4 / 3 * (N + Math.ceil(N / 2)) /* un byte per punto, miniature comprese: lo conta il magazzino */; this.intere.set(posto, t); posto.value = s; t.dispose(); this.fatte++
    }).catch((e) => console.warn('[stoffe]', e)).finally(() => { this.fa = false })
  }
}
