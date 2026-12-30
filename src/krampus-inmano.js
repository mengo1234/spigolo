// L'arma che un Krampus ha in mano: la forma è di krampus-armi.js, dov'è lo dice la mano vera (krampus-impugna.js). Qui si mette nella scena, si muove e si toglie.
import { oggetto, prepara, pronta, QUANTI } from './krampus-armi.js'
import { Penzola } from './krampus-impugna.js'

/** Prepara le forme una per volta e il programma prima che si arrabbino: `passo()` una volta per quadro. */
export class Armeria {
  constructor(compila) { this.compila = compila; this.via = null; this.pronta = false }
  passo() { if (this.pronta) return; const t = performance.now(); this.via ??= prepara(); do { const q = this.via.next(); if (q.done) { this.pronta = true; for (const id of ['mazza', 'catena']) Promise.resolve(this.compila?.(oggetto(id, 0))).catch(() => {}) /* la catena è fatta di anelli ripetuti: un programma suo */; return } if (q.value === false) return /* il lavoratore non ha finito */ } while (performance.now() - t < 1) }
}
const LONTANA = 9, VIA = 70, P = {}
/** Quello che ha in mano uno solo. `gruppo`: dove sta il suo corpo, con le stesse coordinate. */
export class InMano {
  constructor(gruppo, seme = 0) { this.G = gruppo; this.seme = seme; this.id = null; this.o = null; this.filo = null }
  togli() { this.o?.removeFromParent(); this.o = this.filo = null; this.id = null }
  /** Dopo il passo del corpo. `lontano`: metri da chi guarda; `terra`: quota della neve sotto di lui. */
  passo(M, dt, lontano, terra) {
    if (M.arma !== this.id) { this.togli(); const id = M.arma ?? null, n = this.seme % (QUANTI[id] ?? 1); if (id && !pronta(id, n)) return /* compare appena è pronta */; this.id = id; if (id) { const o = this.o = oggetto(id, n); o.matrixAutoUpdate = false; o.traverse((e) => { if (e.isMesh) e.frustumCulled = false }); this.G.add(o); if (this.id === 'catena') this.filo = new Penzola(); this.l = -1 } }
    const o = this.o; if (!o) return; o.visible = lontano < VIA; if (!o.visible) return; const m = M.dovArma(); if (!m) { o.visible = false; return }
    const l = lontano < LONTANA ? 0 : 1; if (l !== this.l) { this.l = l; o.livello(l) } o.matrix.fromArray(m); o.matrixWorldNeedsUpdate = true
    if (this.filo) { if (l) { this.filo.P = null; if (this.filo.steso !== true) { o.stendi(); this.filo.steso = true } } else { this.filo.steso = false; o.stendi(this.filo.passo(Math.min(dt, .05), m, terra, M.frusta)) } }
    const q = M.strati.find((s) => s.nome === 'colpo' && !s.via)?.m; if (this.id === 'fucile') o.apri(q?.apre ?? 0)
    if (this.id === 'fionda') { if (q?.tende > .02) { const w = M.c.posa.M.R, h = M.c.posa.punto(P, 'R_Hand', w.d[0] * .13 + w.n[0] * .03, w.d[1] * .13 + w.n[1] * .03, w.d[2] * .13 + w.n[2] * .03), x = h.x - m[12], y = h.y - m[13], z = h.z - m[14]; o.tendi([x * m[0] + y * m[1] + z * m[2], x * m[4] + y * m[5] + z * m[6], x * m[8] + y * m[9] + z * m[10]]) } else o.tendi() } // la toppa la tira la mano destra
  }
}
