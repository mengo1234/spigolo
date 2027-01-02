// Cadi in pista e uno di loro sta scendendo: frena, ti si ferma accanto, si gira verso di te. Chi ti rispetta ti tende la mano e ti fa segno di alzarti; gli altri se la ridono. Quando sei in piedi un cenno, e via.
// Chi è troppo vicino per frenare non ci prova: ti gira al largo e basta. Nessuno passa sopra a chi è per terra.
// Qui c'è chi decide, senza grafica (prove/krampus-caduto.mjs). Usa il gancio della gara (k.gara, con segue e caduto).
import { lungo } from './comparse.js'
const { hypot, abs, min, max, sqrt } = Math, lim = (v, a, b) => min(b, max(a, v))

/** vede: metri da cui si accorge; frena: m/s² con cui conta di fermarsi; sotto: metri più a valle di te; lato: metri di fianco; stufo: secondi dopo cui se ne va; pausa: secondi prima di rifermarsi. */
export const CADUTO = { vede: 60, frena: 4.6, sotto: .9, lato: 2.5, largo: 2.6, stufo: 22, pausa: 50, quanti: 2 }

export class Caduto {
  constructor(K) { this.K = K; let n = 5531; this.caso = K.caso === Math.random ? Math.random : () => (n = (n * 1664525 + 1013904223) >>> 0) / 4294967296; this.da = null }
  tra(a, b) { return a + (b - a) * this.caso() }
  passo(dt, occupato = false) {
    const K = this.K, tu = K.tu; if (!tu || !(dt > 0)) return; const giu = !tu.piedi && !!(tu.giu || tu.terra), L = K.L.filter((k) => k.gara?.caduto); if (!giu && !L.length) return
    let q = null; if (K.banda.via) { q = lungo(K.banda.via, tu.x, tu.z, this.da); this.da = q.s; if (abs(q.l) > 14) q = null }
    for (const k of K.L) {
      if (k.stato !== 'scia' || k.nascosto || k.perso) { if (k.gara?.caduto) k.gara = null; continue } if (!q) { if (k.gara?.caduto) this.via(k); continue }
      const d = q.s - k.s; if (giu && d > -2 && d < 14) k.scansa = { l: q.l, largo: CADUTO.largo } // nessuno passa sopra a chi è per terra
      if (k.gara?.caduto) { this.uno(k, k.gara, dt, q, tu, giu); continue }
      if (!giu || occupato || k.gara || k.fermo || k.cerca || k.caduto_ > K.t || L.length >= CADUTO.quanti) continue
      const D = d + CADUTO.sotto; if (D > CADUTO.vede || D < k.v * k.v / (2 * CADUTO.frena) + 1.5 || abs(q.l) > 10 || !K.M.libera(k.x, k.z, tu.x, tu.z)) continue
      const altro = L[0]?.gara.lato, lato = altro ? -altro : abs(q.l) > 5 ? -Math.sign(q.l) : k.l >= q.l ? 1 : -1, b = K.b(k), I = k.nota.indole
      k.gara = { segue: true, caduto: true, fase: 'arriva', t: 0, v: k.v, l: k.l, lato, uovo: 0, sguardo: 0, gesto: null, poi: 0, aiuta: b >= 1 || b > -1 && this.caso() > .35 + .4 * I.duro }; L.push(k); K.manda('caduto', k, { che: 'vede' })
    }
  }
  via(k) { k.gara = null; k.caduto_ = this.K.t + CADUTO.pausa * this.tra(.8, 1.3); k.gara_ = max(k.gara_ ?? 0, this.K.t + 12) }
  gesto(k, nome, dura) { const G = k.gara; if (G.gesto) return; if (nome === 'ridi' && G.fase === 'sta') G.riso = true; G.gesto = { nome, t: 0, dura, lato: G.lato > 0 ? 0 : 1 }; this.K.manda('caduto', k, { che: nome }) }
  uno(k, G, dt, q, tu, giu) {
    G.t += dt; G.sguardo += (1 - G.sguardo) * min(1, dt * 5); G.uovo = 0; if (G.gesto && (G.gesto.t += dt) > G.gesto.dura) { G.gesto = null; G.poi = this.tra(.5, 1.8) }
    const D = q.s + CADUTO.sotto - k.s; G.l = lim(q.l + G.lato * CADUTO.lato, -10, 10); G.volto = { x: tu.x, z: tu.z }
    if (G.fase === 'arriva') { // frena quanto basta per fermarsi lì; se scivoli ancora ti viene dietro
      G.v = D > .15 ? min(max(k.chi.scia, 6), sqrt(2 * CADUTO.frena * D)) : 0; G.forte = true; if (!giu && this.K.accorge.v.v > 1.5) { G.fase = 'su'; G.t = 0; return }
      if (k.v < .35 && D < 1.2) { G.fase = 'sta'; G.t = 0; G.poi = this.tra(.4, 1) } else if (G.t > 25) this.via(k); return
    }
    G.v = 0; G.forte = true
    if (G.fase === 'sta') { if (!giu) { G.fase = 'su'; G.t = 0; G.gesto = null; return } if (D > 4) { G.fase = 'arriva'; G.gesto = null; return } if (D < -14) { this.via(k); return } // sei scivolato via
      if ((G.poi -= dt) < 0) this.gesto(k, G.aiuta ? 'mano' : 'ridi', this.tra(2.2, 3.4)); if (G.t > CADUTO.stufo) this.via(k); return }
    // sei in piedi
    if (hypot(k.x - tu.x, k.z - tu.z) > 12) { this.via(k); return } if (k.v > 1) G.v = k.chi.scia * .7; if (!G.fatto && G.t > .35) { G.fatto = true; this.gesto(k, G.aiuta ? 'cenno' : G.riso ? 'no' : 'ridi', G.aiuta || G.riso ? 1.3 : 2.4) } if (G.t > (G.aiuta || G.riso ? 1.9 : 3.1)) this.via(k)
  }
}
