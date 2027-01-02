// Salti in pista e uno di loro scia lì vicino: ti segue con gli occhi mentre sei in aria, e quando atterri dice la sua. Un salto grande: braccia al cielo. Uno piccolo: scuote la testa, oppure salta anche lui per farti vedere come si fa.
// Se atterri per terra non esulta nessuno: di chi cade si occupa krampus-caduto.js. Chi sta al villaggio lo fa già: krampus-pubblico.js.
// Qui c'è chi decide, senza grafica (prove/krampus-insalto.mjs). Usa il gancio della gara (k.gara, con segue e salto), o la gara stessa se ne sta facendo una.
import { lungo } from './comparse.js'
const { hypot, abs, min, max } = Math

/** vede: metri; conta: secondi in aria da cui è un salto; grande: secondi da cui è un gran salto; quanti: al massimo; stufo: secondi prima che lo stesso reagisca ancora. */
export const INSALTO = { vede: 30, conta: .7, grande: 2.05 /* in discesa anche un saltello dura quasi due secondi */, davanti: 7, lato: 3, quanti: 2, stufo: 14 }

export class InSalto {
  constructor(K) { this.K = K; let n = 3391; this.caso = K.caso === Math.random ? Math.random : () => (n = (n * 1664525 + 1013904223) >>> 0) / 4294967296; this.volo = 0; this.dopo = null }
  tra(a, b) { return a + (b - a) * this.caso() }
  puo(k, tu) { return k.stato === 'scia' && !k.nascosto && !k.perso && !k.cerca && !k.fermo && !k.volo && !k.gara?.segue && !(k.salto_ > this.K.t) && hypot(k.x - tu.x, k.z - tu.z) < INSALTO.vede && this.K.M.libera(k.x, k.z, tu.x, tu.z) }
  passo(dt, occupato = false) {
    const K = this.K, tu = K.tu; if (!tu || !(dt > 0)) return; const giu = !!(tu.giu || tu.terra), aria = tu.piedi ? 0 : tu.aria ?? 0
    for (const k of K.L) { const G = k.gara; if (G?.salto) this.uno(k, G, dt, giu) }
    if (occupato || tu.piedi) { this.volo = 0; this.dopo = null; return }
    if (aria > 0) { this.volo = max(this.volo, aria); this.dopo = null // ti guarda già mentre voli
      if (aria > INSALTO.conta * .6) { let n = K.L.filter((k) => k.gara?.salto).length; for (const k of K.L) { if (k.gara && !k.gara.segue && k.gara.fase !== 'fine') k.gara.sguardo = max(k.gara.sguardo, min(1, aria * 1.5)); else if (n < INSALTO.quanti && !k.gara && this.puo(k, tu)) { n++; this.prende(k) } } } return }
    if (this.volo > INSALTO.conta) this.dopo = { t: this.tra(.18, .6), volo: this.volo }; this.volo = 0
    if (this.dopo && (this.dopo.t -= dt) <= 0) { const q = this.dopo.volo; this.dopo = null; if (!giu) this.atterra(q) } // prima si vede se resti in piedi
  }
  prende(k) { return k.gara = { segue: true, salto: true, fase: 'guarda', t: 0, v: k.v, l: k.l, uovo: 0, sguardo: 0, gesto: null } }
  /** Sei atterrato bene: ognuno dice la sua, e non tutti insieme. */
  atterra(volo) {
    const K = this.K, tu = K.tu, grande = volo > INSALTO.grande; let n = 0
    for (const k of K.L) {
      if (!k.gara && n < INSALTO.quanti && this.puo(k, tu)) this.prende(k); const G = k.gara, sua = !!G?.salto, gara = !!G && !G.segue; if (!sua && !(gara && this.puo(k, tu)) || n >= INSALTO.quanti) continue; n++; k.salto_ = K.t + INSALTO.stufo * this.tra(.8, 1.3)
      const d = this.caso(), copia = k.chi.saltini ? .8 : .15 + .35 * min(1.3, k.chi.sci), che = d < copia * (grande ? .35 : 1) ? 'salta' : grande || K.b(k) >= 2 ? 'vince' : 'no'
      if (gara) { if (che !== 'salta') { G.gesto = { nome: che, t: 0, dura: 1.6, lato: 0 } } else this.salta(k); K.manda('insalto', k, { che }) } else { G.fase = 'dice'; G.t = 0; G.poi = this.tra(.05, .55); G.che = che }
    }
  }
  /** Un saltello vero, se non ha bambini vicino e va abbastanza. */
  salta(k) { if (k.volo || k.v < 4 || this.K.M.bimbi(k.x, k.z, 14)) return false; k.volo = { vy: this.tra(2.1, 3), t: 0 }; return true }
  uno(k, G, dt, giu) {
    G.t += dt; if (k.stato !== 'scia' || k.nascosto || k.perso) { k.gara = null; return } const g = G.gesto; if (g && (g.t += dt) > g.dura) G.gesto = null
    const tu = this.K.tu, q = lungo(this.K.banda.via, tu.x, tu.z, k.s), d = k.s - q.s, v = this.K.accorge.v.v, lat = k.l - q.l // resta dove lo vedi: poco più avanti, e non dietro alla tua schiena
    G.v = min(k.chi.scia * 1.1, max(3.5, v - (d - INSALTO.davanti) * .6)); if (d > -2 && abs(lat) < INSALTO.lato) { G.lato ??= abs(q.l + (lat < 0 ? -1 : 1) * INSALTO.lato) > 9 ? (lat < 0 ? 1 : -1) : lat < 0 ? -1 : 1; G.l = q.l + G.lato * (INSALTO.lato + .4) } else G.l = k.l
    G.sguardo += ((k.volo ? .1 : 1) - G.sguardo) * min(1, dt * 7)
    if (G.fase === 'guarda') { if (G.t > 6 || giu || !this.volo && !this.dopo) k.gara = null; return }
    if (G.che && (G.poi -= dt) < 0) { const che = G.che; G.che = null; if (che !== 'salta') G.gesto = { nome: che, t: 0, dura: che === 'vince' ? 2.2 : 1.4, lato: 0 }; else if (this.salta(k)) G.poi = .8; else G.gesto = { nome: 'vince', t: 0, dura: 1.6, lato: 0 }; this.K.manda('insalto', k, { che }); G.fine = G.t + (che === 'salta' ? 2.8 : 2.4); G.ride = che === 'salta' }
    if (G.ride && !k.volo && !G.gesto && G.t > G.fine - 1.7) { G.ride = false; G.gesto = { nome: 'sfida', t: 0, dura: 1.5, lato: 1 } } // e adesso tu
    if (G.fine && G.t > G.fine && !G.gesto || G.t > 9) k.gara = null
  }
}
