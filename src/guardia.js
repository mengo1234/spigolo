// Niente blocchi mentre si scia. Un oggetto col materiale nuovo costringerebbe la scheda grafica a fermare tutto finché il suo programma
// non è pronto (misurato: da 0,3 a 7 secondi). Qui invece quell'oggetto salta qualche fotogramma, si prepara in disparte, e poi compare.
// Vale da sola per tutto quello che entra nella scena: chi aggiunge oggetti non deve fare niente.
const specie = (o) => { const g = o.geometry, a = g?.attributes ?? {}, m = g?.morphAttributes; return (o.isInstancedMesh ? 1 : 0) | (o.instanceColor ? 2 : 0) | (o.isSkinnedMesh ? 4 : 0) | (o.receiveShadow ? 8 : 0) | (a.color ? (a.color.itemSize === 4 ? 32 : 16) : 0) | (a.uv ? 64 : 0) | (a.uv1 ? 128 : 0) | (a.normal ? 256 : 0) | (a.tangent ? 512 : 0) | (o.isBatchedMesh ? 1024 : 0) | (o.isPoints ? 2048 : 0) | ((m?.position?.length ?? 0) << 12) }

let una = null
/** Tutto quello che sta in g si può già disegnare? Se no lo mette in fila e torna falso: chi deve prendere il posto di una figura aspetta qui, e non si vede mai un casco senza corpo. */
export function disegnabile(g) {
  if (g.userData.disegnabile || !una?.accesa || !una.camera) return true; let si = true; g.traverse((o) => { if (o.material && !Array.isArray(o.material) && !una.solito(o, o.material, una.dove) && !una.vede(o.material, o, una.camera, una.dove)) si = false }); return (g.userData.disegnabile = si)
}
/** Un'immagine qualunque, non lo schermo né quella che fa da schermo (src/finitura.js): lì three.js vuole altri programmi. */
const altrove = (dove) => !!dove && !dove.isXRRenderTarget
const FUORI = 1 << 30, LATO = 28
export class Guardia {
  constructor(r) {
    this.r = r; this.provate = new WeakSet(); this.viva = false; this.stati = new WeakMap(); this.ultimo = new WeakMap(); this.fuori = new WeakMap(); this.forma = new WeakMap(); this.fila = []; this.corso = []
    const disegna = r.renderBufferDirect; una = this
    r.renderBufferDirect = (camera, scena, geometria, materiale, oggetto, gruppo) => {
      // le fotografie per gli specchi (src/fabbrica.js) si fanno con quello che è già pronto: il resto va in fila e c'è alla prossima
      if (camera?.userData?.occhio && this.camera && scena) { const dove = r.getRenderTarget(); if (!this.solito(oggetto, materiale, dove) && !this.vede(materiale, oggetto, camera, dove)) return }
      if (this.viva) {
        if (scena === null) { // ombre: prima deve essere pronto l'oggetto, poi il materiale che disegna la sua ombra
          const suo = oggetto.material; if (suo && !Array.isArray(suo) && this.ultimo.get(oggetto) !== suo && !this.vede(suo, oggetto, this.camera ?? camera, this.dove)) return
          if (!this.vede(materiale, oggetto, camera, r.getRenderTarget(), true)) return
        } else if (scena === this.ora) { this.camera = camera; const dove = r.getRenderTarget(); if (!dove?.texture.generateMipmaps) this.dove = dove /* quella con le miniature è la copia che serve ai vetri */; if (!this.solito(oggetto, materiale, dove) && !this.vede(materiale, oggetto, camera, dove)) return }
      }
      disegna.call(r, camera, scena, geometria, materiale, oggetto, gruppo)
    }
  }
  get libera() { return !this.fila.length && !this.corso.length }
  /** Già disegnato così, sullo schermo (o su un'immagine: lì i colori escono in un altro modo e il programma è un altro), con la stessa forma. */
  solito(o, m, dove) { const u = (altrove(dove) ? this.fuori : this.ultimo).get(o); return u === m && this.forma.get(o) === o.geometry && this.stati.get(m)?.versione === m.version }
  stato(m) {
    let s = this.stati.get(m); if (!s) this.stati.set(m, (s = Object.assign(new Map(), { versione: m.version, chiave: null })))
    if (s.versione !== m.version || s.chiave === null) { const k = m.customProgramCacheKey(); if (s.chiave !== null && s.chiave !== k) s.clear(); s.chiave = k; s.versione = m.version } // toccato dopo: se cambia proprio il programma si ricomincia, se no va bene quello di prima
    return s
  }
  vede(m, o, camera, dove, ombra = false) {
    const S = this.stato(m), k = specie(o) | (altrove(dove) && !ombra ? FUORI : 0) | (ombra ? m.side << LATO : 0); let s = S.get(k) // le ombre usano lo stesso materiale per tutti, girato ogni volta in un altro modo
    if (s === 2 && !ombra && this.immagini(m, this.r.properties.get(m)).length) s = 0 // il programma c'è, ma le sue immagini sono arrivate dopo
    if (s === 2) { if (!ombra) { (altrove(dove) ? this.fuori : this.ultimo).set(o, m); this.forma.set(o, o.geometry) } return true }
    if (!s) { S.set(k, 1); this.fila.push({ m, k, o, camera, scena: this.ora, dove: ombra || altrove(dove) ? dove : null, lato: ombra ? m.side : null }) }
    return false
  }
  /** Chi ha già preparato i programmi per conto suo lo dice qui. */
  pronti(lista) { for (const o of lista) for (const m of [o.material].flat()) if (m) { this.stato(m).set(specie(o), 2) } }

  /** Cose che non si vedono ancora ma fra poco sì (il fuoco, quando ci si avvicina a un mezzo): in fila adesso, uno per fotogramma, così poi compaiono subito. */
  prepara(lista, scena, camera) { const ora = this.ora; this.ora = scena; for (const o of lista) for (const m of [o.material].flat()) if (m) this.vede(m, o, camera, this.dove ?? null); this.ora = ora }

  /** Dopo ogni fotogramma: un materiale per volta (di più se tanto non si vede). */
  passo(quanti = 1) {
    const r = this.r
    for (let n = 0; n < quanti && this.fila.length; n++) {
      const q = this.fila.shift(), finto = Object.create(q.o, { material: { value: q.m } }), prima = r.getRenderTarget(), lato = q.m.side
      try { if (q.lato !== null) q.m.side = q.lato; r.setRenderTarget(q.dove ?? null); r.compile({ traverse: (f) => f(finto), traverseVisible() {} }, q.camera, q.scena); this.corso.push(q) } catch (e) { console.warn('[guardia]', e); this.stato(q.m).set(q.k, 2) } finally { q.m.side = lato; r.setRenderTarget(prima) }
    }
    if (!this.corso.length) return
    // Il primo programma pronto si finisce adesso: le sue variabili e le sue immagini, senza tenerle per il primo disegno.
    let fatti = 0
    for (let i = 0; i < this.corso.length && fatti < quanti; i++) {
      const q = this.corso[i], P = r.properties.get(q.m); if (![...P.programs?.values() ?? []].every((p) => p.isReady())) continue
      fatti++; const t = q.immagini ??= this.immagini(q.m, P); if (t.length) { const x = t.pop(); this.provate.add(x); r.initTexture(x); if (t.length) continue }
      for (const p of P.programs?.values() ?? []) { p.getUniforms(); p.getAttributes() }
      this.stato(q.m).set(q.k, 2); this.corso.splice(i--, 1)
    }
  }
  immagini(m, P) {
    const L = new Set(); for (const t of [...Object.values(m), ...Object.values(P.uniforms ?? {}).map((u) => u?.value)]) if (t?.isTexture && !t.isRenderTargetTexture && t.image && t.image.complete !== false && !this.provate.has(t) && !this.r.properties.get(t).__webglTexture) L.add(t)
    return [...L]
  }
}
