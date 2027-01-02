// La neve che resta sui Krampus senza che nessuno gliela tiri: quando nevica si posa su testa e spalle, camminando nella neve fonda si imbiancano le gambe fin dove affondano.
// Vicino al fuoco e in casa si scioglie, camminando svelti cade. Quando ne hanno troppa si scrollano come cani bagnati, e spesso chi è lì accanto, vedendolo, fa lo stesso.
// Qui i conti e chi decide, senza grafica (prove/krampus-imbianca.mjs). Il pelo bianco è uNeveG in krampus-corpo.js, il gesto `scrollata` in krampus-neve-gesti.js.
const { hypot, exp, min, max } = Math

/** posa: secondi di neve forte per coprirsi; piena: il massimo; basta: da qui in su dà fastidio; fuoco: metri dal falò; segue: metri fra chi si scrolla e chi lo imita; asciuga, casa, caldo: in quanti secondi se ne va da sola, in casa, al fuoco. */
export const BIANCO = { posa: 110, piena: .85, basta: .5, fuoco: 4.5, segue: 4, asciuga: 110, casa: 22, caldo: 14, corre: 30, gambe: 20 }

export class Imbiancati {
  constructor(K) { this.K = K; let n = 1303; this.caso = K.caso === Math.random ? Math.random : () => (n = (n * 1664525 + 1013904223) >>> 0) / 4294967296; this.prossimo = 0; this.t = 0 }
  tra(a, b) { return a + (b - a) * this.caso() }
  get falo() { const L = this.K.banda.P?.fuoco; return (this.falo_ ??= L?.length ? { x: L.reduce((a, p) => a + p.x, 0) / L.length, z: L.reduce((a, p) => a + p.z, 0) / L.length } : { x: 1e9, z: 1e9 }) }
  /** cade: quanta neve viene giù, da 0 a 1. k.affonda: quanto va giù coi piedi, in metri (lo dice la scena). */
  passo(dt, cade = 0, occupato = false) {
    if (!(dt > 0)) return; this.t += dt; const K = this.K, A = K.accorge, F = this.falo
    for (const k of K.L) {
      const N = k.bianchi ??= { spalle: 0, gambe: 0, alto: .2, poi: this.tra(0, 12), scuote: 0, basta: this.tra(-.1, .2) }, casa = !!k.capanna || !!k.nascosto, caldo = !casa && hypot(k.x - F.x, k.z - F.z) < BIANCO.fuoco, giu = casa ? 0 : k.affonda ?? 0
      if (cade > .03 && !casa && !caldo) N.spalle += cade * (BIANCO.piena - N.spalle) * dt / BIANCO.posa * 2; else N.spalle *= exp(-dt / (casa ? BIANCO.casa : caldo ? BIANCO.caldo : BIANCO.asciuga)); if (k.v > 1.6) N.spalle *= exp(-dt / BIANCO.corre)
      if (giu > .05) { const m = min(.7, .2 + 1.6 * giu); if (m > N.gambe) N.gambe += (m - N.gambe) * (1 - exp(-dt * (.15 + 1.2 * min(1, k.v)))); N.alto = max(giu + .10, N.alto * exp(-dt / 60)) } else N.gambe *= exp(-dt / (casa || caldo ? BIANCO.caldo : BIANCO.gambe))
      if (N.scuote > 0) { N.scuote -= dt; N.spalle *= exp(-dt * 1.7); N.gambe *= exp(-dt * .5) }
      if ((N.poi -= dt) > 0 || occupato || this.t < this.prossimo || !A.libero(k) || k.stato === 'mangia' || N.spalle < (N.segue ? .2 : BIANCO.basta + N.basta)) continue
      this.scrolla(k, N)
    }
  }
  scrolla(k, N) {
    N.poi = this.tra(18, 40); N.basta = this.tra(-.1, .2); N.scuote = 1.5; N.segue = false; this.prossimo = this.t + this.tra(.5, 1.2); this.K.accorge.fa(k, 'scrollata', { forza: this.tra(.75, 1.1) }, true)
    for (const o of this.K.L) { const M = o.bianchi; if (o !== k && M && M.scuote <= 0 && M.spalle > .2 && hypot(o.x - k.x, o.z - k.z) < BIANCO.segue && this.caso() < .45) { M.segue = true; M.poi = this.tra(1.2, 3.2) } } // come gli sbadigli
  }
}
