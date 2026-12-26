import { Incisioni } from './incisioni.js'

// Sei tagli distanti 700 ms. Si usa il banco dei dialoghi per lo stesso
// ripiego Opus/AAC, con cache separata per non espellere le frasi in corso.
export class EffettiNeve {
  constructor(suono) {
    this.s = suono
    this.gelo = this.grido = 0
    new Incisioni(suono).carica('effetti26').then(b => { this.buffer = b })
  }

  emetti(i, livello, velocita, lato = 0, ritardo = 0) {
    if (!this.buffer || livello < .002) return false
    const { c, g } = this.s
    const fonte = c.createBufferSource(), gain = c.createGain(), pan = c.createStereoPanner()
    fonte.buffer = this.buffer
    fonte.playbackRate.value = velocita
    gain.gain.value = livello
    pan.pan.value = Math.max(-1, Math.min(1, lato))
    fonte.connect(gain).connect(pan).connect(g)
    fonte.start(c.currentTime + ritardo, i * .7, .65)
    return true
  }

  pugno(k) {
    const forte = k > .85
    return this.emetti(+forte, .82*k, (forte ? .85 : .98) + Math.random()*.13)
  }

  crepa(k, tavola, salto = false) {
    const t = this.s.c.currentTime
    if (!salto && (k < .085 || t < this.gelo)) return
    this.gelo = t + .18 + Math.random()*.34
    const i = salto ? 4 : Math.random() < .5 ? 2 : 3
    this.emetti(i, Math.min(.82, k*(salto ? .92 : .48)), (tavola ? .72 : .94)+Math.random()*.19, Math.random()*.6-.3)
    if (salto) this.emetti(2, .4*k, .93, -.2, .036)
  }

  urlo(d, pan, acuto) {
    if (!this.buffer) return false
    const t = this.s.c.currentTime
    if (t >= this.grido) {
      this.grido = t + .85
      this.emetti(5, .61/(1+d/14), .78+acuto*.4, pan, Math.min(.3,d/343))
    }
    return true
  }
}
