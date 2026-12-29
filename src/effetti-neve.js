import { Incisioni } from './incisioni.js'

// Sei tagli distanti 700 ms. Si usa il banco dei dialoghi per lo stesso
// ripiego Opus/AAC, con cache separata per non espellere le frasi in corso.
export class EffettiNeve {
  constructor(suono, base = './voci/') {
    this.s = suono
    this.gelo = this.grido = 0
    const banca = new Incisioni(suono, base)
    this.pronti = Promise.all([
      banca.carica('effetti26').then(b => { this.buffer = b }),
      banca.carica('salto26').then(b => { this.salto = b }),
    ])
  }

  emetti(i, livello, velocita, lato = 0, ritardo = 0, salto = false) {
    const buffer = salto ? this.salto : this.buffer
    if (!buffer || livello < .002) return false
    const { c, g } = this.s
    const fonte = c.createBufferSource(), gain = c.createGain(), pan = c.createStereoPanner()
    fonte.buffer = buffer
    fonte.playbackRate.value = velocita
    gain.gain.value = livello
    pan.pan.value = Math.max(-1, Math.min(1, lato))
    fonte.connect(gain).connect(pan).connect(g)
    fonte.start(c.currentTime + ritardo, i * (salto ? 1.7 : .7), salto ? 1.63 : .65)
    return true
  }

  stacco(d) {
    const t = this.s.c.currentTime
    if (t < this.prossimoStacco) return true
    this.prossimoStacco = t + .33
    const m = d.fresca ?? 0, tavola = d.attrezzo === 'tavola'
    const v = Math.min(1, Math.abs(d.v ?? 10) / 18)
    if (m > .25) this.emetti(1, m*(.16+.18*v), 1.38, 0, 0, true)
    return this.emetti(0, (.24+.36*v)*(1-.68*m), (tavola ? .82 : 1)+.14*v+Math.random()*.08-.04, 0, 0, true)
  }

  atterra(durata, T, tavola) {
    const forza = Math.min(1, (T?.vn ?? durata*5) / 9)
    const m = T?.soffice ?? 0
    const ritmo = (tavola ? .92 : 1.07) - .13*forza + Math.random()*.06
    if (m > .05) this.emetti(1, (.21+.66*forza)*Math.sqrt(m), ritmo - .09*(T.fondo ?? 0), 0, 0, true)
    if (m < .93) {
      const colpo = (.14+.37*forza+.23*(T?.secco ?? forza))*(1-m)
      this.emetti(2, colpo, ritmo, tavola ? 0 : -.12, 0, true)
      if (!tavola) this.emetti(2, .44*colpo, ritmo*1.12, .14, .016+Math.random()*.027, true)
    }
    if (T?.neve === 'ghiaccio') this.crepa(.22+.85*forza, tavola, true)
  }

  caduta(d) {
    const m = d.fresca ?? 0, k = Math.min(1, Math.abs(d.v ?? 10)/16)
    this.emetti(3, (.39+.45*k)*(1-.61*m), .91+.14*k, 0, .04, true)
    if (m > .1) this.emetti(1, .53*m, .82, 0, .08, true)
  }

  dolore(k) {
    const t = this.s.c.currentTime
    if (k < .36 || t < this.prossimoDolore) return
    this.prossimoDolore = t + 1.8
    this.emetti(4, .18+.42*k, 1.07-.15*k+Math.random()*.07, 0, .085, true)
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
      const breve = acuto > .55 && !!this.salto
      this.emetti(5, .61/(1+d/14), .84+acuto*.29, pan, Math.min(.3,d/343), breve)
    }
    return true
  }
}
