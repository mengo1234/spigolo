// Sul telefono: chi fa ombra si disegna con meno triangoli. La carta delle ombre ha punti di due centimetri: le maglie da millimetri, lì dentro, non si vedono.
// I vertici restano gli stessi (e con loro ossa, pieghe e tutto quello che li muove): cambia solo l'elenco dei triangoli. I punti che cadono nella stessa cella diventano uno, e i triangoli schiacciati spariscono.
//   const magre = new OmbreMagre(r); magre.punto = quanto è largo in metri un punto della carta; magre.passo() a ogni fotogramma
import * as THREE from 'three'
import { ombraDi } from './magri.js'

/**
 * L'elenco magro di un pezzo [inizio, quanti) dell'elenco vero. cella: in unità della maglia.
 * `strati`: un numero per vertice; chi sta in strati diversi non si unisce (la giacca non si mangia i calzoni). Chi guarda da parti opposte nemmeno: così un bastoncino, più sottile della cella, resta un bastoncino.
 */
export function dimagrisci(g, cella, inizio, quanti, rif = new Map(), chi = new Map(), strati = null) {
  const P = g.attributes.position, Q = g.attributes.normal, I = g.index, k = 1 / cella, M = 16384, out = [] // il nome della cella sta in un numero solo, sotto i 53 bit: con le stringhe ci metteva venti volte tanto
  const da = (i) => {
    let v = rif.get(i); if (v !== undefined) return v
    const c = ((((Math.round(P.getX(i) * k) + M / 2) & (M - 1)) * M + ((Math.round(P.getY(i) * k) + M / 2) & (M - 1))) * M + ((Math.round(P.getZ(i) * k) + M / 2) & (M - 1))) * 32 + (Q ? (Q.getX(i) > 0) + (Q.getY(i) > 0) * 2 + (Q.getZ(i) > 0) * 4 : 0) + (strati ? (Math.round(strati.getW(i)) & 3) * 8 : 0)
    v = chi.get(c); if (v === undefined) chi.set(c, v = i); rif.set(i, v); return v
  }
  for (let i = inizio; i + 2 < inizio + quanti; i += 3) { const a = da(I ? I.getX(i) : i), b = da(I ? I.getX(i + 1) : i + 1), c = da(I ? I.getX(i + 2) : i + 2); if (a !== b && b !== c && a !== c) out.push(a, b, c) }
  return out
}

export class OmbreMagre {
  constructor(r) {
    this.punto = 0; this.fatte = new WeakMap(); this.coda = []; this.r = r; this.risparmio = 0
    const disegna = r.renderBufferDirect, io = this
    r.renderBufferDirect = function (camera, scena, forma, m, o, gruppo) {
      if (scena === null && io.punto && m.isMeshDepthMaterial && !(m.alphaTest > 0) && !m.alphaMap && !m.wireframe) { const q = io.per(forma, o); if (q) { const vero = forma.index; forma.index = q.magro; try { return disegna.call(this, camera, scena, forma, m, o, gruppo ? q.pezzi[forma.groups.indexOf(gruppo)] ?? gruppo : null) } finally { forma.index = vero } } }
      return disegna.call(this, camera, scena, forma, m, o, gruppo)
    }
  }
  /** La forma magra, se c'è già. Chi è piccolo, chi si muove punto per punto e chi disegna solo un pezzo di sé resta com'è. */
  per(g, o) {
    const c = this.fatte.get(g); if (c !== undefined) return c && c.versione === g.attributes.position?.version && c.indice === g.index && c.vi === g.index?.version && g.drawRange.start === 0 && g.drawRange.count === c.quanti ? c : null
    const P = g.attributes.position, n = (g.index ?? P)?.count ?? 0, pronto = !g.groups.length && g.drawRange.start === 0 && ombraDi(g)
    if (pronto) { this.tieni(g, pronto, [], P.version, g.drawRange.count, n); return this.fatte.get(g) } // case e stazioni: l'ha già fatto l'operaio
    if (!P || n < 6000 || !o.isMesh || P.isInterleavedBufferAttribute || P.usage !== THREE.StaticDrawUsage || g.morphAttributes.position || g.drawRange.start) { this.fatte.set(g, null); return null }
    this.fatte.set(g, null); this.coda.push([g, o]); return null
  }
  /** L'elenco sta in un buffer nostro: three.js butta quello vero quando butta la forma, di questo non sa niente. */
  carica(dati) {
    const gl = this.r.getContext(), era = gl.getParameter(gl.VERTEX_ARRAY_BINDING), b = gl.createBuffer(); gl.bindVertexArray(null); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, dati, gl.STATIC_DRAW); gl.bindVertexArray(era)
    return new THREE.GLBufferAttribute(b, dati.BYTES_PER_ELEMENT === 4 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 1, dati.BYTES_PER_ELEMENT, dati.length)
  }
  /** Un pezzetto per fotogramma: `spazio` millesimi al massimo, così preparare non si sente. */
  passo(spazio = 1) {
    if (!this.punto) return; const t = performance.now()
    while (performance.now() - t < spazio) {
      const q = this.ora ??= this.apri(this.coda.shift()); if (!q) return
      const p = q.gruppi[q.k]; if (!p) { this.ora = null; this.chiudi(q); continue }
      const fine = Math.min(p.start + p.count, q.n), n = Math.min(300, fine - q.i); if (n > 0) for (const i of dimagrisci(q.g, q.cella, q.i, n, q.rif, q.chi, q.strati)) q.tutti.push(i)
      q.i += n; if (n <= 0 || q.i >= fine) { q.pezzi.push({ start: q.da, count: q.tutti.length - q.da, materialIndex: p.materialIndex }); q.da = q.tutti.length; q.i = q.gruppi[++q.k]?.start }
      if (q.g.attributes.position?.version !== q.versione) this.ora = null // è cambiata sotto le mani: resta com'è
    }
  }
  apri(c) {
    if (!c) return null; const [g, o] = c, P = g.attributes.position, quanti = g.drawRange.count, n = P ? Math.min((g.index ?? P).count, quanti) : 0, gruppi = g.groups.length ? g.groups : [{ start: 0, count: n }]
    return { g, n, quanti, gruppi: n ? gruppi : [], k: 0, i: gruppi[0].start, da: 0, tutti: [], pezzi: [], rif: new Map(), chi: new Map(), cella: this.punto * 0.9 / Math.max(1e-6, o.matrixWorld.getMaxScaleOnAxis()), strati: g.attributes.disegno?.itemSize === 4 ? g.attributes.disegno : null, versione: P?.version }
  }
  chiudi({ g, n, quanti, tutti, pezzi, versione }) {
    if (!tutti.length || tutti.length > n * 0.75) return // non vale la pena
    this.tieni(g, g.attributes.position.count > 65535 ? new Uint32Array(tutti) : new Uint16Array(tutti), pezzi, versione, quanti, n)
  }
  tieni(g, dati, pezzi, versione, quanti, n) {
    const magro = this.carica(dati); this.risparmio += (n - dati.length) / 3; this.fatte.set(g, { magro, pezzi, versione, indice: g.index, vi: g.index?.version, quanti })
    const via = () => { if (g.userData.scende) return /* scende dalla scheda per un po' (magazzino.js): torna uguale */; g.removeEventListener('dispose', via); this.fatte.delete(g); this.r.getContext().deleteBuffer(magro.buffer) }; g.addEventListener('dispose', via)
  }
}
