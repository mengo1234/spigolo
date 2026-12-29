// La stiva: i vertici di quello che è spento perché lontano si tengono stretti (deflate, senza perdere un bit) invece che interi. Bulloni, ringhiere e scale di una stazione sono
// 14,5 MB e si vedono entro 90 metri: di stazioni ce n'è una trentina, e di quasi tutte non si disegnava mai niente. Stretti fanno 1,1 MB e tornano in una cinquantina di millesimi.
// Chi può entrarci: i livelli vicini di un LOD, e le maglie con userData.stiva = { r, k } (spente oltre r metri; k: quanto è largo il palazzo attorno alla sua origine).
// Si ripongono molto oltre la distanza a cui si spengono e si riaprono prima di riaccendersi. Se si arriva di colpo (un viaggio) compaiono appena pronti, senza fermare il gioco.
// Chi legge i vertici mentre sono riposti li ritrova lo stesso, uguali: si riaprono lì per lì, sul filo principale (STIVA.aMano li conta: devono restare pochi).
//   new Stiva() · passo(scena, camera) una volta per fotogramma · inStiva(geometria): meglio non mandarla alla scheda
import { StaticDrawUsage, Vector3 } from 'three'
import { unzlibSync } from 'three/addons/libs/fflate.module.js'

export const STIVA = { spento: false, minimo: 16384, vale: 2e5, riposte: 0, riaperte: 0, aMano: 0, msAMano: 0, mb: 0, strette: 0 } // mb e strette: quanto sarebbe intero e quanto occupa quello che c'è dentro adesso
const VIA = (r) => r * 1.5 + 80, TORNA = (r) => r * 1.25 + 45, GIRO = 0.4, MB = 1048576
const dentro = new WeakMap(), qui = new Vector3()
export const inStiva = (g) => dentro.has(g)
const metti = (a, value) => Object.defineProperty(a, 'array', { value, writable: true, enumerable: true, configurable: true })
const chiuso = (a) => !!Object.getOwnPropertyDescriptor(a, 'array')?.get
/** I dati veri di un attributo: quelli intrecciati stanno in un posto solo. */
const dati = (g) => { const L = new Set(); for (const k in g.attributes) { const a = g.attributes[k]; L.add(a.data ?? a) } if (g.index) L.add(g.index); return L }
const buono = (a) => { if (chiuso(a) || a.usage !== StaticDrawUsage || a.isInstancedBufferAttribute || a.isInstancedInterleavedBuffer) return false; const v = a.array; return v.byteLength >= STIVA.minimo && v.byteLength === v.buffer.byteLength }

/** L'operaio, con le risposte in ordine. Torna null se non risponde: quello che c'era resta dov'era. */
function operaio() {
  const w = new Worker(new URL('./stiva.worker.js', import.meta.url), { type: 'module' }), attese = new Map(); let n = 0, rotto = false
  w.onmessage = ({ data: d }) => { attese.get(d.id)?.(d.r ?? null); attese.delete(d.id) }
  w.onerror = (e) => { console.warn('[stiva]', e.message); rotto = true; for (const f of attese.values()) f(null); attese.clear() }
  return (che, b) => (rotto ? Promise.resolve(null) : new Promise((si) => { attese.set(++n, si); w.postMessage({ id: n, che, b }, che === 'stringi' ? [b] : []) }))
}

export class Stiva {
  constructor(lavora = operaio(), adesso = () => performance.now()) { this.lavora = lavora; this.adesso = adesso; this.poste = new Set(); this.pila = null; this.forme = new Map(); this.vive = new Set(); this.occhio = new Vector3(); this.zoom = 1; this.fiato = 0; this.poi = adesso() + 20000; this.controlla = 0; this.occupata = false; this.coda = [] }
  /** Quanto si è lontani da chi decide se si vede: il LOD, o l'origine del palazzo. */
  lontano({ o, k }) { const d = qui.setFromMatrixPosition(o.matrixWorld).distanceTo(this.occhio) - k; return o.isLOD ? d / this.zoom : d } // col cannocchiale un LOD si avvicina
  via(L) { return L.some((c) => this.lontano(c) > VIA(c.r)) }
  vicina(L) { return L.every((c) => this.lontano(c) < TORNA(c.r)) }

  passo(scena, camera) {
    if (STIVA.spento) return; const t = this.adesso(); this.occhio.setFromMatrixPosition(camera.matrixWorld); this.zoom = Math.max(1, camera.zoom ?? 1)
    if (t >= this.controlla) { this.controlla = t + 200; for (const p of this.poste) if (!p.apre && p.chi.some((q) => { const o = q.o.deref(); return o && this.vicina(q.L) })) this.apri(p) }
    if (this.zoom > 1 || this.occupata || t < this.fiato) return
    if (this.coda.length) { const p = this.coda.pop(); if (this.ancora(p)) this.riponi(p); return }
    if (t < this.poi) return; if (!this.pila) { this.scena = scena; this.pila = [[scena, null]]; this.forme.clear(); this.vive.clear() } this.cerca(t + GIRO)
  }
  /** Si guarda tutta la scena un pezzetto per volta. Una forma, o anche solo un suo dato, che serve pure a qualcuno di vicino non si tocca. */
  cerca(fine) {
    const P = this.pila; let n = 0
    while (P.length) {
      if (++n % 32 === 0 && this.adesso() > fine) return
      const [o, L] = P.pop(), g = o.geometry, D = o.userData?.stiva, mia = D ? [...(L ?? []), { o: o.parent ?? o, r: D.r, k: D.k }] : L
      if (g?.attributes && !dentro.has(g)) { const q = mia && !g.morphAttributes?.position && this.via(mia) ? this.forme.get(g) ?? [] : null; if (q) { q.push({ o, L: mia }); this.forme.set(g, q) } else this.vive.add(g) }
      for (const c of o.children) { const i = o.isLOD ? o.levels.findIndex((l) => l.object === c) : -1, poi = i < 0 ? null : o.levels[i + 1]; P.push([c, poi ? [...(mia ?? []), { o, r: poi.distance, k: 0 }] : mia]) }
    }
    this.pila = null; this.poi = this.adesso() + 4000; const vivi = new Set(); for (const g of this.vive) for (const a of dati(g)) vivi.add(a)
    for (const [g, chi] of this.forme) { if (this.vive.has(g)) continue; const L = [...dati(g)]; if (L.some((a) => vivi.has(a))) continue; const B = L.filter(buono); if (B.reduce((n, a) => n + a.array.byteLength, 0) >= STIVA.vale) this.coda.push({ g, B, chi: chi.map(({ o, L }) => ({ o: new WeakRef(o), L })) }) }
    this.forme.clear(); this.vive.clear()
    for (const p of this.poste) if (!p.apre && !p.chi.some((q) => { let o = q.o.deref(); while (o?.parent) o = o.parent; return o === this.scena })) this.lascia(p) // tolti dalla scena: non si tengono in vita
  }
  ancora(p) { return !dentro.has(p.g) && p.chi.every((q) => { const o = q.o.deref(); return o && o.geometry === p.g && this.via(q.L) }) }
  async riponi(p) {
    this.occupata = true
    try {
      if (!p.g.boundingSphere) p.g.computeBoundingSphere()
      const B = p.B.filter(buono).map((a) => ({ a, v: a.array, versione: a.version })); for (const q of B) q.z = await this.lavora('stringi', q.v.slice().buffer)
      if (!this.ancora(p)) return; p.dati = []
      for (const { a, v, versione, z } of B) if (z && z.byteLength < v.byteLength * 0.7 && !chiuso(a) && a.array === v && a.version === versione) p.dati.push(this.chiudi(p, a, v, z))
      if (!p.dati.length) return
      for (const q of p.chi) { const o = q.o.deref(); q.strati = o.layers.mask; o.layers.mask = 0 } dentro.set(p.g, p); this.poste.add(p); STIVA.riposte++
    } finally { this.occupata = false; this.fiato = this.adesso() + 60 }
  }
  chiudi(p, a, v, z) {
    const s = { a, z, Tipo: v.constructor, n: v.byteLength, viva: new WeakRef(v) }; STIVA.mb += s.n / MB; STIVA.strette += z.byteLength / MB
    a.pesoTolto = s.n; a.tipoTolto = s.Tipo // chi vuole solo il peso o il tipo non deve farla tornare
    s.torna = (q) => { if (s.fatto) return; s.fatto = true; metti(a, q); STIVA.mb -= s.n / MB; STIVA.strette -= z.byteLength / MB }
    Object.defineProperty(a, 'array', { enumerable: true, configurable: true, get: () => { let q = s.viva.deref(); if (!q) { const t = performance.now(); q = new s.Tipo(unzlibSync(new Uint8Array(z), { out: new Uint8Array(s.n) }).buffer); STIVA.aMano++; STIVA.msAMano += performance.now() - t } s.torna(q); this.apri(p); return q }, set: (q) => s.torna(q) })
    return s
  }
  async apri(p) {
    if (p.apre) return; p.apre = true
    await Promise.all((p.dati ?? []).map(async (s) => { if (s.fatto) return; const v = s.viva.deref(); if (v) return s.torna(v); const b = await this.lavora('apri', s.z); if (!s.fatto) { if (b?.byteLength === s.n) s.torna(new s.Tipo(b)); else void s.a.array } }))
    this.lascia(p); STIVA.riaperte++
  }
  /** Torna a disegnarsi. Chi intanto ha acceso uno strato suo (ombre-lontane.js) lo tiene. */
  lascia(p) { for (const q of p.chi) { const o = q.o.deref(); if (o) o.layers.mask |= q.strati } dentro.delete(p.g); this.poste.delete(p) }
}
