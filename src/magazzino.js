// Sul telefono la memoria della scheda è poca, e quando finisce la pagina si chiude. three.js tiene sulla scheda tutto quello che ha disegnato anche una volta sola: gli animali di un'altra valle,
// le stanze di un paese già lasciato, il cielo di stanotte. Qui quello che non si vede da un po' e sta lontano scende dalla scheda, e quando ci si riavvicina risale prima di entrare in vista.
// Niente si rimpicciolisce: l'immagine che torna è la stessa. Resta sempre chi si disegna, chi è vicino anche alle spalle, e chi ha il suo contenuto solo sulla scheda.
//   const mag = new Magazzino(r, guardia) · mag.passo(scena, camera) una volta per fotogramma, prima di disegnare
import { Vector3 } from 'three'

export const REGOLE = { vicino: 60, fermo: 20000, nuovo: 5000, minimo: 300e3, nodi: 350, ogni: 500 } // metri attorno a chi gioca; millesimi senza servire prima di scendere (nuovo: mai servita da quando è salita); byte; oggetti guardati per fotogramma; millesimi fra un giro e l'altro
const QUI = new Vector3()
/** Quanto pesa sulla scheda, miniature comprese (le nostre sono tutte a quattro byte per punto). */
export const peso = (t) => { const I = t.image; return (I?.width ?? 0) * (I?.height ?? 0) * (I?.depth ?? 1) * 4 * (t.generateMipmaps ? 4 / 3 : 1) }
/** Si può rifare da quello che c'è nella memoria del gioco? Le foto fatte dalla scheda, i filmati e le immagini già chiuse no. */
export function rifacibile(t) {
  const I = t?.image; if (!I || !I.width || t.isRenderTargetTexture || t.isVideoTexture || t.isCompressedTexture || t.isFramebufferTexture || t.isExternalTexture || t.isDepthTexture || t.isCubeTexture || t.mipmaps?.length || t.userData.resta) return false
  if (t.isDataTexture || t.isDataArrayTexture || 'data' in I) { if (ArrayBuffer.isView(I.data)) return I.data.length > 0; const S = t.userData.strati; return !!S && S.filter(Boolean).length === I.depth }
  return I.complete !== false
}
/** Le pile a fogli (disegni.js) salgono un foglio per volta: per risalire bisogna richiederli tutti. */
const richiama = (t) => { const S = t.userData.strati; if (S && !ArrayBuffer.isView(t.image.data)) for (let k = 0; k < S.length; k++) t.addLayerUpdate(k) }

export class Magazzino {
  constructor(r, guardia) {
    Object.assign(this, { r, guardia }); this.T = new Map(); this.disegnati = new WeakMap(); this.liste = new WeakMap(); this.pila = null; this.fine = 0; this.salgono = []; this.incorso = false; this.scesi = this.saliti = this.mb = this.ms = this.giri = 0
    const disegna = r.renderBufferDirect, io = this
    r.renderBufferDirect = function (camera, scena, forma, m, o, gruppo) { io.disegnati.set(m, io.ora); return disegna.call(this, camera, scena, forma, m, o, gruppo) }
    this.ora = performance.now()
  }
  /** La carta delle ombre di un posto dove adesso non si è (la copertina): 32 MB che three.js rifà da solo quando si torna. */
  carta(luce) { const s = luce?.shadow; if (!s?.map) return; s.map.depthTexture?.dispose(); s.map.depthTexture = null; s.map.dispose(); s.map = null; s.needsUpdate = true }
  sulla(t) { return !!this.r.properties.get(t).__webglTexture }
  /** Le immagini grandi di un materiale. L'elenco si rifà ogni tanto: qualcuna arriva dopo. */
  di(m) {
    let L = this.liste.get(m); if (L && this.ora - L.t < 6000 && L.v === m.version) return L.t_
    const S = new Set(), P = this.r.properties.has?.(m) === false ? null : this.r.properties.get(m); for (const q of [Object.values(m), Object.values(P?.uniforms ?? {}).map((u) => u?.value)]) for (const t of q) if (t?.isTexture && peso(t) >= REGOLE.minimo) S.add(t)
    this.liste.set(m, { t: this.ora, v: m.version, t_: [...S] }); return this.liste.get(m).t_
  }
  vicino(o, camera) {
    if (!o.frustumCulled) return false // si disegna sempre, se si vede: lo dice il disegno
    const s = o.boundingSphere ?? o.geometry?.boundingSphere; if (!s) return true
    return QUI.copy(s.center).applyMatrix4(o.matrixWorld).distanceTo(camera.position) - s.radius * o.matrixWorld.getMaxScaleOnAxis() < REGOLE.vicino
  }
  guarda(o, viva, camera) {
    let near = null; for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (!m) continue; const L = this.di(m); if (!L.length) continue
      const t = this.disegnati.get(m) ?? -1e9, ora = this.ora - t < 1500 || (viva && (near ??= this.vicino(o, camera)))
      for (const x of L) { let q = this.T.get(x); if (!q) this.T.set(x, (q = { serve: this.ora - REGOLE.fermo + REGOLE.nuovo, via: false })); if (ora) q.serve = this.ora; else if (t > q.serve) q.serve = t; if (ora && q.via) { q.via = false; if (!this.sulla(x)) this.salgono.push(x) } }
    }
  }
  passo(scena, camera) {
    const t0 = this.ora = performance.now(); this.sali()
    if (!this.pila) { if (this.ora - this.fine < REGOLE.ogni && this.scena === scena) return; this.scena = scena; this.pila = [scena, true] }
    if (this.scena !== scena) { this.pila = null; return }
    const P = this.pila; for (let n = 0; n < REGOLE.nodi && P.length; n++) { const viva = P.pop(), o = P.pop(), v = viva && o.visible; if (o.material) this.guarda(o, v, camera); for (const f of o.children) P.push(f, v) }
    if (!P.length) { this.pila = null; this.fine = this.ora; this.giri++; this.scendi() }
    this.ms = Math.max(this.ms * 0.99, performance.now() - t0)
  }
  /** Una per volta, nel momento in cui la scheda non ha niente in coda. */
  sali() {
    if (this.incorso) return; const t = this.salgono.shift(); if (!t || this.sulla(t)) return
    this.incorso = true; this.guardia.quando(() => { if (!this.sulla(t) && t.image) { this.r.initTexture(t); this.saliti++ } }).finally(() => { this.incorso = false })
  }
  scendi() {
    let n = 0; for (const [t, q] of this.T) {
      if (this.ora - q.serve < REGOLE.fermo) continue
      if (!this.sulla(t)) { if (!q.via && this.ora - q.serve > 120000) this.T.delete(t); continue } // buttata da altri
      if (!rifacibile(t)) continue
      richiama(t); q.via = true; t.dispose(); this.scesi++; this.mb += peso(t) / 1048576; if (++n >= 6) return
    }
  }
}
