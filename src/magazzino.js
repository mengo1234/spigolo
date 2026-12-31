// Sul telefono la memoria della scheda è poca, e quando finisce la pagina si chiude. three.js tiene sulla scheda tutto quello che ha disegnato anche una volta sola: gli animali di un'altra valle,
// le stanze di un paese già lasciato, il cielo di stanotte. Qui quello che non si vede da un po' e sta lontano scende dalla scheda, e quando ci si riavvicina risale prima di entrare in vista.
// Niente si rimpicciolisce: l'immagine che torna è la stessa. Resta sempre chi si disegna, chi è vicino anche alle spalle, e chi ha il suo contenuto solo sulla scheda.
//   const mag = new Magazzino(r, guardia) · mag.passo(scena, camera) una volta per fotogramma, prima di disegnare
import { StaticDrawUsage, Vector3 } from 'three'
import { Strizza } from './strizza.js'

export const REGOLE = { vicino: 60, fermo: 20000, nuovo: 5000, minimo: 300e3, nodi: 350, ogni: 500, tetto: 760, lontana: 60, quadro: 8e6, calma: 6000, tanto: 45000, scatto: 1000, molto: 100 } // metri attorno a chi gioca; millesimi senza servire prima di scendere (nuovo: mai servita da quando è salita); byte; oggetti guardati per fotogramma; millesimi fra un giro e l'altro; MB fra immagini e forme oltre i quali scendono anche le forme non viste da un po', le più vecchie per prime; metri oltre i quali una forma può scendere; byte di forme che risalgono in un fotogramma; da quanto un'immagine non cambia prima di stringerla; oltre il tetto, da quanto non si disegna una forma vicina per scendere anche lei; quanto conta al massimo un fotogramma; MB oltre il tetto prima di toccare le forme vicine
const QUI = new Vector3()
/** Quanto pesa sulla scheda, miniature comprese (le nostre sono tutte a quattro byte per punto). */
export const peso = (t) => { if (t.userData?.pesa) return t.userData.pesa /* le pile strette (stoffe-telefono.js) non hanno un'immagine da misurare */; const I = t.image; return (I?.width ?? 0) * (I?.height ?? 0) * (I?.depth ?? 1) * 4 * (t.generateMipmaps ? 4 / 3 : 1) }
/** Si può rifare da quello che c'è nella memoria del gioco? Le foto fatte dalla scheda, i filmati e le immagini già chiuse no. */
export function rifacibile(t) {
  const I = t?.image; if (!I || !I.width || t.isRenderTargetTexture || t.isVideoTexture || t.isCompressedTexture || t.isFramebufferTexture || t.isExternalTexture || t.isDepthTexture || t.isCubeTexture || t.mipmaps?.length || t.userData.resta) return false
  if (t.isDataTexture || t.isDataArrayTexture || 'data' in I) { if (ArrayBuffer.isView(I.data)) return I.data.length > 0; const S = t.userData.strati; return !!S && S.filter(Boolean).length === I.depth }
  return I.complete !== false
}
/** Una forma può scendere se i suoi numeri stanno anche nella memoria del gioco e non cambiano da soli. Chi cambia posa punto per punto resta: rifarlo costa. */
const fissa = (g) => { if (g.morphAttributes.position || g.isInstancedBufferGeometry) return true; for (const k in g.attributes) { const a = g.attributes[k], v = a.isInterleavedBufferAttribute ? a.data : a; if (v.usage !== StaticDrawUsage || a.isGLBufferAttribute || !v.array?.length || v.count === undefined) return true } return !!g.index && (g.index.usage !== StaticDrawUsage || !g.index.array?.length) }
export const pesa = (g) => { let b = g.index?.array?.byteLength ?? 0; const gia = new Set(); for (const k in g.attributes) { const a = g.attributes[k], d = a.isInterleavedBufferAttribute ? a.data : a; if (!gia.has(d)) { gia.add(d); b += d.array?.byteLength ?? 0 } } return b }
/** Le pile a fogli (disegni.js) salgono un foglio per volta: per risalire bisogna richiederli tutti. */
const richiama = (t) => { const S = t.userData.strati; if (S && !ArrayBuffer.isView(t.image.data)) for (let k = 0; k < S.length; k++) t.addLayerUpdate(k) }

export class Magazzino {
  constructor(r, guardia, strizza = new Strizza(r)) {
    Object.assign(this, { r, guardia, strizza }); this.strette = new Set(); this.T = new Map(); this.disegnati = new WeakMap(); this.liste = new WeakMap(); this.pila = null; this.fine = 0; this.F = new Map(); this.salgono = []; this.forme = this.risale = this.scese = 0; this.incorso = false; this.scesi = this.saliti = this.mb = this.ms = this.giri = 0
    const disegna = r.renderBufferDirect, io = this
    r.renderBufferDirect = function (camera, scena, forma, m, o, gruppo) { io.disegnati.set(m, io.ora); const f = io.F.get(forma); if (f) { if (f.scesa) { if (io.risale > REGOLE.quadro && f.d > REGOLE.lontana && (o.boundingSphere ?? forma.boundingSphere)?.radius < 15) return; io.risale += f.b; f.scesa = false } /* girandosi di colpo non risale tutto insieme: le cose piccole e lontane compaiono in qualche fotogramma. Terreno, case e tutto quello che è vicino mai: resterebbe un buco */ f.t = io.ora; f.su = true } else io.F.set(forma, { t: io.ora, su: true, b: pesa(forma), d: 0, fissa: fissa(forma) }); return disegna.call(this, camera, scena, forma, m, o, gruppo) }
    this.vera = this.ora = performance.now()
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
    let near = null; const f = this.F.get(o.geometry); if (f && f.giro !== this.giri) { f.giro = this.giri; f.d = 1e9 } if (f && viva && f.d > REGOLE.lontana) f.d = this.vicino(o, camera) ? 0 : 1e9
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (!m) continue; const L = this.di(m); if (!L.length) continue; const fori = m.transparent || m.alphaTest > 0 || m.alphaToCoverage
      const t = this.disegnati.get(m) ?? -1e9, ora = this.ora - t < 1500 || (viva && (near ??= this.vicino(o, camera)))
      for (const x of L) { let q = this.T.get(x); if (!q) this.T.set(x, (q = { serve: this.ora - REGOLE.fermo + REGOLE.nuovo, via: false, fori: false, v: x.version, da: this.ora })); if (fori && !x.userData.piena) q.fori = true; if (ora) q.serve = this.ora; else if (t > q.serve) q.serve = t; if (ora && q.via) { q.via = false; if (!this.sulla(x)) this.salgono.push(x) } }
    }
  }
  passo(scena, camera) {
    const t0 = performance.now(); this.ora += Math.min(REGOLE.scatto, t0 - this.vera); this.vera = t0 /* si conta il tempo giocato: col telefono in tasca un minuto nessuno disegna, ma serve ancora tutto */; this.risale = 0; for (const t of this.strette) if (!this.strizza.stretta(t)) this.strette.delete(t); else if (this.r.properties.get(t).__webglTexture.versioneStretta !== t.version) { this.strette.delete(t); richiama(t); t.dispose() } /* ridisegnata: risale intera */
    this.sali(); if (!this.incorso && !this.salgono.length) this.strizza.passo()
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
      if (q.v !== t.version) { q.v = t.version; q.da = this.ora } else if (this.strizza.ok && !q.fori && this.ora - q.da > REGOLE.calma && this.ora - q.serve < REGOLE.fermo && this.sulla(t)) { if (this.strizza.stretta(t)) this.strette.add(t); else if (rifacibile(t) && this.strizza.adatta(t)) this.strizza.metti(t) } // colori fermi e senza buchi: un quarto del peso
      if (this.ora - q.serve < REGOLE.fermo) continue
      if (!this.sulla(t)) { if (!q.via && this.ora - q.serve > 120000) this.T.delete(t); continue } // buttata da altri
      if (!rifacibile(t)) continue
      richiama(t); q.via = true; t.dispose(); this.scesi++; this.mb += peso(t) / 1048576; if (++n >= 6) break
    }
    this.alleggerisci()
  }
  /** Le forme: finché c'è posto restano tutte. Oltre il tetto scendono quelle lontane che non si disegnano da più tempo; se servono ancora, three.js le rimanda su da solo. */
  alleggerisci() {
    let b = 0, im = 0; const L = []; for (const [g, f] of this.F) { if (!f.su) { if (this.ora - f.t > 120000) this.F.delete(g); continue } b += f.b; if (!f.fissa && !g.userData.condivisa && f.b > 20000 && this.ora - f.t > (f.d > REGOLE.lontana ? REGOLE.fermo / 2 : REGOLE.tanto)) L.push([g, f]) }
    for (const t of this.T.keys()) if (this.sulla(t)) im += peso(t) / (this.strizza.stretta(t) ? 4 : 1); this.forme = b / 1048576; this.immagini = im / 1048576
    let troppo = b + im - REGOLE.tetto * 1048576; if (troppo <= 0) return
    L.sort((a, c) => (c[1].d > REGOLE.lontana) - (a[1].d > REGOLE.lontana) || a[1].t - c[1].t); for (let n = 0; n < L.length && n < 150 && troppo > (L[n][1].d > REGOLE.lontana ? 0 : REGOLE.molto * 1048576); n++) { const [g, f] = L[n]; this.giu(g); f.su = false; f.scesa = true; troppo -= f.b; this.scese++ }
  }
  giu(g) { g.userData.scende = true; try { g.dispose() } finally { delete g.userData.scende } }
  /** Si lascia un posto (la copertina): quello che serviva solo lì scende tutto. Va chiamato quando nell'altro si gioca già. */
  lascia(scena) {
    scena.traverse((o) => { if (!o.material) return; const f = o.geometry && this.F.get(o.geometry); if (f?.su && !f.fissa && !o.geometry.userData.condivisa && this.ora - f.t > 3000) { this.giu(o.geometry); f.su = false; f.scesa = true }
      for (const m of [o.material].flat()) for (const t of m ? this.di(m) : []) { const q = this.T.get(t); if (this.sulla(t) && rifacibile(t) && !(q && this.ora - q.serve < REGOLE.fermo)) { richiama(t); if (q) q.via = true; t.dispose(); this.scesi++; this.mb += peso(t) / 1048576 } } })
  }
}

/** Le pose dei corpi (three.js le tiene a 32 bit per numero) stanno benissimo in 16: metà memoria, stessa figura. Va chiamata prima che salga qualcosa. */
export function posePiccole(r) { const gl = r.getContext(), vera = gl.texStorage3D.bind(gl); gl.texStorage3D = (dove, livelli, f, ...m) => vera(dove, livelli, f === gl.RGBA32F ? gl.RGBA16F : f, ...m) }
