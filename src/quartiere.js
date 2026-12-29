// Le case da vicino: il paese è diviso in isolati; quando ci si avvicina, quello lì si costruisce pezzo per pezzo (una casa
// per volta, un po' a fotogramma) e prende il posto delle case semplici che si vedono da lontano.
import * as THREE from 'three'
import { edificio } from './fabbrica.js'
import { appoggiaAPassi } from './appoggio.js'
import { montaScale } from './scala-mobile.js'
import { SCALA } from './tettoia-valle.js'
import { montaQuadri } from './quadri-biglietteria.js'

/** Distanze in metri, le può cambiare il livello di grafica: da `vicino` un isolato si monta, oltre `via` tornano le case semplici, oltre `butta` si libera la memoria. */
/** Quello che di una casa può passare al lavoratore: al posto delle funzioni, la quota del terreno e i posti presi su una griglia di un metro (rifà le funzioni officina-case.js). */
function* spoglia(c) {
  const o = Object.fromEntries(Object.entries(c).filter(([, v]) => typeof v !== 'function')); if (!c.suolo) return o
  const R = Math.min(44, Math.ceil(Math.max(...c.parti.map((p) => Math.hypot(p.u, p.v) + Math.hypot(p.w, p.d) / 2)) + 13)), n = 2 * R + 1, h = new Float32Array(n * n), preso = new Uint8Array(n * n)
  for (let j = 0, k = 0; j < n; j++) { for (let i = 0; i < n; i++, k++) { h[k] = c.suolo(i - R, j - R); preso[k] = c.preso?.(i - R, j - R) ? 1 : 0 } if (j & 1) yield }
  o.terra = { R, n, h, preso }; return o
}
export const DISTANZE_PAESE = { vicino: 170, via: 205, butta: 520 }
const LATO = 75, D = DISTANZE_PAESE
export class Quartiere {
  /** `case` = quelle già risolte (vedi casa.js), con `nascondi(si)` che spegne la versione lontana. */
  constructor(ap, gruppo) { this.ap = ap; this.gruppo = gruppo; this.isolati = new Map(); this.lavoro = null }
  /** `che` = casa, chiesa o biglietteria (vedi officina-case.js); `dato` quello che gli serve in più. */
  aggiungi(c, che = 'casa', dato = 0) { const k = Math.round(c.x / LATO) * 1000 + Math.round(c.z / LATO); let q = this.isolati.get(k); if (!q) this.isolati.set(k, (q = { case: [], r: 0 })); q.case.push({ c, che, dato }) }
  chiudi() {
    this.lista = [...this.isolati.values()]
    for (const q of this.lista) { const n = q.case.length; q.x = q.case.reduce((a, { c }) => a + c.x, 0) / n; q.z = q.case.reduce((a, { c }) => a + c.z, 0) / n; q.y = Math.min(...q.case.map(({ c }) => c.y)); q.r = Math.max(...q.case.map(({ c }) => Math.hypot(c.x - q.x, c.z - q.z) + Math.hypot(c.w, c.d) / 2)) }
  }
  * costruisci(q, subito) {
    const lista = []; for (const { c, che, dato } of q.case) lista.push({ che, dato, c: yield* spoglia(c), x: c.x - q.x, y: c.y - q.y, z: c.z - q.z, giro: c.giro })
    const G = yield* edificio({ tipo: 'isolato', case: lista }, subito); G.position.set(q.x, q.y, q.z); G.userData.quota = (x, z) => this.ap.altezza(x, z); yield
    for (const c of lista) if (c.che === 'biglietteria') { montaScale(G, c, this.ap); yield; montaQuadri(G, c, this.ap); yield } else if (c.che === 'tettoia') { const k = Math.cos(c.giro), s = Math.sin(c.giro); montaScale(G, { x: c.x + SCALA.x * k + SCALA.z * s, y: c.y + SCALA.y, z: c.z - SCALA.x * s + SCALA.z * k, giro: c.giro }, this.ap); yield }
    q.o = new THREE.Group(); q.o.add(G); q.G = G
    if (G.userData.terra.muri.length) { q.neve = yield* appoggiaAPassi(this.ap, { x: q.x, y: q.y, z: q.z, rot: 0 }, G.userData.terra, { passo: 1, orlo: 6, cumulo: 0.5, spalati: true }); q.o.add(q.neve) }
    this.gruppo.add(q.o); q.pronto = true; this.ap.mobili?.aggiungi(G)
  }
  mostra(q, si) { if (q.su === si) return; q.su = si; if (q.o) q.o.visible = si; for (const { c } of q.case) c.nascondi?.(si) }
  butta(q) { this.ap.mobili?.lascia(q.G); this.gruppo.remove(q.o); q.G.userData.butta(); q.neve?.traverse((o) => o.geometry?.dispose()); q.o = q.G = q.neve = null; q.pronto = false }
  aggiorna(x, z, tutto) {
    let vicino = null
    for (const q of this.lista) {
      const d = Math.max(0, Math.hypot(q.x - x, q.z - z) - q.r); q.d = d
      if (q.pronto) { if (d < D.vicino) this.mostra(q, true); else if (d > D.via) this.mostra(q, false); q.G.userData.distanza(d, x, z); if (d > D.butta && this.lavoro?.q !== q) this.butta(q) }
      else if (d < D.vicino && (!vicino || d < vicino.d)) vicino = q
    }
    if (tutto) { for (const q of this.lista) if (!q.pronto && q.d < D.vicino) { for (const _ of this.costruisci(q, true)) void _; this.mostra(q, true); q.G.userData.distanza(q.d, x, z) } this.lavoro = null; return }
    if (!this.lavoro && vicino) this.lavoro = { q: vicino, passi: this.costruisci(vicino) }
    if (this.lavoro && this.lavoro.passi.next().done) { this.mostra(this.lavoro.q, true); this.lavoro.q.G.userData.distanza(this.lavoro.q.d, x, z); this.lavoro = null }
  }
}
