// In pista con loro. Gli scii accanto: ti guarda, e se gli va si mette in gara. Si accuccia e spinge, ti passa, si volta a vedere se ci sei, ti aspetta se resti indietro, e quando ha speso il fiato lo riprendi.
// Chi è davanti lo dicono i fatti: quanto corri tu, quanto corre lui, quanto fiato gli resta. Non ti viene mai addosso, e coi bambini in pista va piano e non fa gare.
// Qui c'è chi decide, senza grafica (prove/krampus-gara.mjs). Lo scivolare lo fa krampus-giornata.js, la posa krampus-mosse.js.
import { lungo } from './comparse.js'
const { hypot, abs, min, max, sin, exp } = Math, lim = (v, a, b) => min(b, max(a, v))

/** vede: metri da cui ti nota; corre: m/s da cui stai sciando; piu: quanto può andare oltre il suo passo; stacco: metri che vuole darti; largo: metri fra te e lui di lato; perso: metri oltre cui la gara finisce; pausa: secondi prima di un'altra; bimbi: metri dai protetti. */
export const GARA = { vede: 17, corre: 4, piu: 6, stacco: 3.5, largo: 2.4, perso: 55, pausa: 75, bimbi: 14, bordo: 8 }

export class Gara {
  constructor(K) { this.K = K; let n = 7703; this.caso = K.caso === Math.random ? Math.random : () => (n = (n * 1664525 + 1013904223) >>> 0) / 4294967296; this.S = null; this.qui = null }
  tra(a, b) { return a + (b - a) * this.caso() }
  /** Dove sei sulla loro pista, o null se non ci stai sciando. */
  dove(tu, u) {
    const via = this.K.banda.via; if (!via || tu.piedi || tu.giu || tu.terra) return this.qui = null
    const q = this.qui = lungo(via, tu.x, tu.z, this.qui?.s ?? null); q.v = u.x * q.tx + u.z * q.tz; return abs(q.l) < 16 ? q : this.qui = null
  }
  passo(dt, occupato = false) {
    const K = this.K, tu = K.tu, L = K.L; if (!tu || !(dt > 0)) return; const u = K.accorge.v; let vicini = false
    this.turno = (this.turno ?? 0) + 1; for (const k of L) { k.scansa = null; if (k.stato !== 'scia' || k.nascosto) k.scudo = null; else if ((this.turno + k.i) % 6 === 0) k.scudo = hypot(k.x - tu.x, k.z - tu.z) < 500 ? K.M.protetti(k.x, k.z, 26) : null; if (k.stato === 'scia' && !k.nascosto && !k.perso && hypot(k.x - tu.x, k.z - tu.z) < GARA.perso + 15) vicini = true; else if (k.gara && !k.gara.segue) this.smette(k) }
    const q = vicini ? this.dove(tu, u) : this.qui = null
    for (const k of L) {
      if (k.stato !== 'scia' || k.nascosto || k.perso) continue
      // chiunque scia ti gira al largo
      const d = q ? q.s - k.s : 1e9; if (q && d > -3.5 && d < 11 && (!k.gara?.segue || k.gara.salto)) k.scansa = { l: q.l, largo: GARA.largo }
      if (k.gara?.segue) continue // chi si era perso e ti viene dietro: krampus-smarrito.js
      if (k.gara) this.uno(k, dt, q, tu, occupato); else if (q && !occupato) this.nota(k, dt, q, d, tu)
      if (k.gara) this.posa(k, dt)
    }
  }
  /** Ti vede con la coda dell'occhio, ti guarda un momento, e poi decide. */
  nota(k, dt, q, d, tu) {
    k.posa_ = k.posa_ ?? null; if (k.gara_ > this.K.t || this.S || k.cerca || k.fermo) return; const l = hypot(k.x - tu.x, k.z - tu.z), vicino = l < GARA.vede && q.v > GARA.corre && d > -11
    k.sguardo = lim((k.sguardo ?? 0) + (vicino ? dt : -dt), 0, 3); if (k.sguardo < .35 + .5 * k.nota.indole.lento) return
    k.sguardo = 0; if (this.bimbi(k)) { k.gara_ = this.K.t + 8; return }
    const G = k.gara = { t: 0, fase: 'guarda', fino: this.tra(.7, 1.4), fiato: 1, stanco: false, davanti: d < 0, lato: k.l >= q.l ? 1 : -1, l: k.l, v: k.v, gesto: null, uovo: 0, sguardo: 0, occhi: this.tra(1.5, 3), lontano: 0, fermo: 0, sorpassi: 0, da: k.s, onda: this.tra(0, 6) }
    G.ci = this.caso() < lim(.3 + .5 * k.chi.sci - .25 * (k.b?.stanco ?? 0), .2, .95) /* a chi piace sciare ci sta quasi sempre */; this.S = k; this.K.manda('gara', k, { che: 'vede' })
  }
  bimbi(k) { const [tx, tz] = [sin(k.rotta), -Math.cos(k.rotta)], M = this.K.M; return M.bimbi(k.x, k.z, GARA.bimbi) || M.bimbi(k.x + tx * 16, k.z + tz * 16, GARA.bimbi) }
  gesto(k, nome, dura = 1.6) { const G = k.gara; if (G.gesto && G.gesto.nome !== 'guarda') return false; G.gesto = { nome, t: 0, dura, lato: G.lato > 0 ? 0 : 1 }; this.K.manda('gara', k, { che: nome }); return true }
  uno(k, dt, q, tu, occupato) {
    const G = k.gara, K = this.K, I = k.nota.indole; G.t += dt; const passo = k.chi.scia, massimo = passo + GARA.piu * (.75 + .25 * min(1.4, k.chi.sci))
    if (G.fase === 'fine') { G.v = G.aspetta ? 1 : passo * .85; G.l = G.riga; if (G.t > G.fino) this.smette(k); return }
    if ((G.guardia = (G.guardia ?? 0) - dt) <= 0) { G.guardia = .4; if (this.bimbi(k)) { if (!(G.tregua > K.t)) { K.manda('gara', k, { che: 'bimbi' }); G.gesto = null; this.gesto(k, 'piano', 2); G.sospesa = true; G.ferma_ = 0; G.spinge = false } G.tregua = K.t + 1.6 } }
    if (!q || occupato) { // sei caduto, o sei uscito di pista: si gira a guardare, e se tirava ha vinto lui
      G.fermo += dt; G.v = passo * .7; if (G.fermo > (tu.giu || tu.terra ? .6 : 1.5)) this.fine(k, !!(tu.giu || tu.terra) && G.fase === 'gara', null); return }
    const avanti = k.s - q.s; G.avanti = avanti
    if (G.tregua > K.t) { const addosso = avanti > -2 && avanti < 9 && abs(k.l - q.l) < 2; G.l = lim(q.l + G.lato * (GARA.largo + .4), -10, 10); G.v = addosso ? max(min(passo * .7, 7), q.v) /* davanti ai tuoi sci non frena: prima si sposta */ : min(passo * .7, 7); G.uovo *= exp(-dt * 3); G.occhi = max(G.occhi, 1); G.davanti = avanti > 0; G.ferma_ = (G.ferma_ ?? 0) + dt; if (G.ferma_ > 25 || abs(avanti) > GARA.perso) { this.fine(k, null, false); G.aspetta = false; G.gesto = null; this.gesto(k, 'no', 1.5) /* oggi niente: si vede che finisce qui */ } return } // ci sono bambini: si tira su, va piano e gira al largo. Passati loro, si riprende
    if (G.fase === 'guarda') { G.v = lim(q.v, passo * .6, passo + 1.5); G.l = G.riga = lim(k.l, -GARA.bordo, GARA.bordo); if (G.t < G.fino) return
      if (!G.ci) { this.gesto(k, 'no', 1.3); G.fase = 'fine'; G.riga = k.l; G.t = 0; G.fino = 1.6; return } G.fase = 'gara'; G.t = 0; this.gesto(k, 'sfida', 2.1); return }
    if (G.sospesa) { G.sospesa = false; G.gesto = null; this.gesto(k, 'sfida', 2.1) } // passati i bambini, si riprende: e te lo dice
    // il fiato: lo spende chi va oltre il suo passo, lo riprende chi ti sta dietro al riparo
    const sforzo = max(0, k.v - passo) / GARA.piu; G.fiato = lim(G.fiato + dt * (G.stanco ? .13 : .05 - .33 * sforzo + (avanti < -2 && avanti > -9 && abs(k.l - q.l) < 2 ? .06 : 0)), 0, 1); if (G.fiato <= .02) G.stanco = true; else if (G.fiato > .55 + .3 * I.duro) G.stanco = false
    // quanto corre: davanti ti tiene a bada, dietro ti viene a prendere; se resti indietro ti aspetta
    const vuole = G.stanco ? -5 : GARA.stacco + 1.5 * sin(G.t * .31 + G.onda), v = q.v + lim((vuole - avanti) * .42, -3.5, 4.2); G.v = lim(v, 2, G.stanco ? min(massimo, passo + 1.2) : massimo); if (q.v < 3 && avanti > 1) G.v = .6 /* ti sei fermato: si pianta anche lui */; G.forte = q.v < 3 && avanti > 1
    const altro = G.gesto && G.gesto.nome !== 'guarda'; if (altro && G.spinge) { G.spinge = false; G.remo = .3 } if ((G.remo = (G.remo ?? 0) - dt) < 0 && !altro) { const serve = G.v - k.v > (G.spinge ? .35 : 1) && !G.stanco && k.v < massimo - 1; if (serve !== !!G.spinge) { G.spinge = serve; G.remo = serve ? 1.5 : .8 } } // due spinte almeno, mai mezza
    // da che parte: resta dalla sua, e cambia solo quando sei lontano o lì finisce la pista
    const largo = GARA.largo + .5 + .35 * sin(k.s / 23 + G.onda); if (abs(q.l + G.lato * largo) > GARA.bordo + 1 && abs(avanti) > 5) G.lato = -G.lato; G.riga = G.l = lim(q.l + G.lato * largo, -GARA.bordo - 2, GARA.bordo + 2)
    G.uovo += ((G.stanco ? .1 : lim((k.v - min(passo * .65, 7.5)) / 3.5, 0, 1) * (abs(avanti) < 14 ? 1 : .6)) - G.uovo) * min(1, dt * 2.5)
    // chi passa chi
    if (!G.davanti && avanti > 1.6) { G.davanti = true; G.sorpassi++; this.gesto(k, this.caso() < .5 ? 'pugno' : 'sfida', 1.5) } else if (G.davanti && avanti < -1.6) { G.davanti = false; G.sorpassi++; if (!G.stanco || this.caso() < .5) this.gesto(k, 'rabbia', 1.3) }
    if ((G.occhi -= dt) < 0) { G.occhi = this.tra(3.5, 7); if (avanti > 12) this.gesto(k, 'vieni', 2); else this.gesto(k, 'guarda', this.tra(.8, 1.4)) }
    // come finisce: ti fermi, resti troppo indietro, lo stacchi, o finisce la sua discesa
    G.fermo = q.v < 1.5 ? G.fermo + dt : 0; G.lontano = abs(avanti) > GARA.perso * .8 ? G.lontano + dt : 0; const arrivo = (k.casa ? K.banda.pista.esce : K.banda.via.lunga - 25) - 32
    if (k.s > arrivo) this.fine(k, avanti > 0, true); else if (G.fermo > 1.4) this.fine(k, null, false); else if (G.lontano > 2) this.fine(k, avanti > 0, true)
  }
  /** vinta: true lui, false tu, null nessuno. */
  fine(k, vinta, vera) {
    const G = k.gara; G.fase = 'fine'; G.t = 0; G.fino = this.tra(2.4, 3.2); G.riga = k.l; G.aspetta = vinta === null; G.uovo = 0; G.spinge = false; G.gesto = null; this.gesto(k, vinta === null ? 'vieni' : vinta ? 'vince' : 'perde', 2.4); this.K.manda('garaFine', k, { vinta, sorpassi: G.sorpassi, metri: Math.round(k.s - G.da) })
    if (vera && vinta === false && k.s - G.da > 200) this.K.G.ricorda(k.id, 1, 'krampus') // battuto per davvero, non nei primi metri: ti porta rispetto
  }
  smette(k) { k.gara = null; k.sguardo = 0; k.gara_ = this.K.t + GARA.pausa * this.tra(.8, 1.4); if (this.S === k) this.S = null }
  /** Quello che il corpo deve sapere: quanto è accucciato, se ti guarda, che gesto fa. */
  posa(k, dt) { const G = k.gara, g = G.gesto; if (g && (g.t += dt) > g.dura) G.gesto = null; const su = G.fase === 'guarda' || G.fase === 'fine' || !!g && g.nome !== 'rabbia' ? 1 : .15; G.sguardo += (su - G.sguardo) * min(1, dt * 6) }
}
