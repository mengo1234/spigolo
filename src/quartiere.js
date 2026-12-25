// Le case da vicino: il paese è diviso in isolati; quando ci si avvicina, quello lì si costruisce pezzo per pezzo (una casa
// per volta, un po' a fotogramma) e prende il posto delle case semplici che si vedono da lontano.
import * as THREE from 'three'
import { Cantiere } from './edile.js'
import { monta } from './casa.js'
import { appoggia } from './appoggio.js'

/** Distanze in metri, le può cambiare il livello di grafica: da `vicino` un isolato si monta, oltre `via` tornano le case semplici, oltre `butta` si libera la memoria. */
export const DISTANZE_PAESE = { vicino: 170, via: 205, butta: 520 }
const LATO = 75, D = DISTANZE_PAESE
export class Quartiere {
  /** `case` = quelle già risolte (vedi casa.js), con `nascondi(si)` che spegne la versione lontana. */
  constructor(ap, gruppo) { this.ap = ap; this.gruppo = gruppo; this.isolati = new Map(); this.lavoro = null }
  aggiungi(c, fai = (C) => monta(C, c)) { const k = Math.round(c.x / LATO) * 1000 + Math.round(c.z / LATO); let q = this.isolati.get(k); if (!q) this.isolati.set(k, (q = { case: [], r: 0 })); q.case.push({ c, fai }) }
  chiudi() {
    this.lista = [...this.isolati.values()]
    for (const q of this.lista) { const n = q.case.length; q.x = q.case.reduce((a, { c }) => a + c.x, 0) / n; q.z = q.case.reduce((a, { c }) => a + c.z, 0) / n; q.y = Math.min(...q.case.map(({ c }) => c.y)); q.r = Math.max(...q.case.map(({ c }) => Math.hypot(c.x - q.x, c.z - q.z) + Math.hypot(c.w, c.d) / 2)) }
  }
  * costruisci(q) {
    const C = new Cantiere(); C.raccolto = true // meno maglie: qui gli arredi non spariscono mai da soli
    for (const { c, fai } of q.case) { let fine = false; const passi = fai(C); while (!fine) { C.entro(c.x - q.x, c.y - q.y, c.z - q.z, c.giro, () => { fine = passi.next().done }); if (!fine) yield } }
    const G = C.chiudi({ lato: 1.6, voxel: 0.34, suolo: -1e9 }); G.position.set(q.x, q.y, q.z); yield
    q.o = new THREE.Group(); q.o.add(G); q.G = G
    if (C.muri.length) { q.neve = appoggia(this.ap, { x: q.x, y: q.y, z: q.z, rot: 0 }, G.userData.terra, { passo: 1, orlo: 6, cumulo: 0.5 }); q.o.add(q.neve) }
    this.gruppo.add(q.o); q.pronto = true
  }
  mostra(q, si) { if (q.su === si) return; q.su = si; if (q.o) q.o.visible = si; for (const { c } of q.case) c.nascondi?.(si) }
  butta(q) { this.gruppo.remove(q.o); q.o.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) o.geometry.dispose() }); q.o = q.G = q.neve = null; q.pronto = false }
  aggiorna(x, z, tutto) {
    let vicino = null
    for (const q of this.lista) {
      const d = Math.max(0, Math.hypot(q.x - x, q.z - z) - q.r); q.d = d
      if (q.pronto) { if (d < D.vicino) this.mostra(q, true); else if (d > D.via) this.mostra(q, false); q.G.userData.distanza(d); if (d > D.butta && this.lavoro?.q !== q) this.butta(q) }
      else if (d < D.vicino && (!vicino || d < vicino.d)) vicino = q
    }
    if (tutto) { for (const q of this.lista) if (!q.pronto && q.d < D.vicino) { for (const _ of this.costruisci(q)) void _; this.mostra(q, true); q.G.userData.distanza(q.d) } this.lavoro = null; return }
    if (!this.lavoro && vicino) this.lavoro = { q: vicino, passi: this.costruisci(vicino) }
    if (this.lavoro && this.lavoro.passi.next().done) { this.mostra(this.lavoro.q, true); this.lavoro.q.G.userData.distanza(this.lavoro.q.d); this.lavoro = null }
  }
}
