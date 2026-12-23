// La discesa: dalla posizione del corpo allo spigolo, dallo spigolo alla curva.
import { limita } from './corpo.js'
const g = 9.81, RAD = Math.PI / 180

/** Spigolo degli sci in gradi (+ = curva a destra). In casa ti pieghi poco: qui viene amplificato. */
export function spigoloDa(m) {
  const s = Math.sign(m.gambe) || 1
  const spinta = Math.abs(m.gambe) + 0.3 * limita(m.angolazione * s, 0, 20)
  const x = Math.max(0, spinta - 1.6)
  return s * 64 * (1 - Math.exp(-x / 9.5))
}

export class Discesa {
  constructor({ pendenza = 13, pista = null, corridoio = 15 }) { Object.assign(this, { pendenza, pista, corridoio }); this.x = 0; this.s = 0; this.v = 4; this.rotta = 0; this.spigolo = 0; this.sbando = 0; this.giro = 0; this.max = 0 }

  /** Dove passa la linea del maestro alla distanza s (x laterale, rispetto al centro pista). */
  linea(s) {
    if (!this.pista?.a) return 0
    const q = limita((s - 25) / 30, 0, 1)
    return this.pista.a * q * q * (3 - 2 * q) * Math.sin(2 * Math.PI * (s - 25) / this.pista.l)
  }

  passo(m, dt) {
    dt = Math.min(dt, 0.05)
    const voluto = m ? spigoloDa(m) : 0
    this.spigolo += (voluto - this.spigolo) * (1 - Math.exp(-dt * 9))
    const lato = Math.sign(this.spigolo) || 1, e = Math.abs(this.spigolo) * RAD
    // Tenuta: dipende dal peso sullo sci esterno. Se manca, gli sci sbandano davvero.
    const esterno = m ? (lato > 0 ? 1 - m.caricoD : m.caricoD) : 0.6
    let tiene = limita(0.45 + (esterno - 0.3) * 1.6, 0.4, 1)
    this.sbando += ((1 - tiene) * Math.min(1, e * 1.8) - this.sbando) * (1 - Math.exp(-dt * 5))
    // Raggio: sciancratura che si accorcia con lo spigolo.
    const raggio = Math.max(7.5, 22 * Math.cos(Math.min(e, 1.2)))
    const presa = Math.min(1, e / 0.55)
    this.giro = lato * presa * tiene * this.v / raggio
    // Sci piatti: tornano piano verso la massima pendenza.
    const ritorno = -Math.sin(this.rotta) * 0.5 * (1 - presa)
    this.rotta = limita(this.rotta + (this.giro + ritorno) * dt, -1.25, 1.25)
    // Pista con linea: un aiuto leggero, solo se stai girando dalla parte giusta.
    if (this.pista) {
      const avanti = 9 + this.v * 0.5, mira = Math.atan2(this.linea(this.s + avanti) - this.x, avanti)
      const errore = mira - this.rotta
      const concorde = !this.pista.a || Math.sign(errore) === Math.sign(this.spigolo) || Math.abs(this.spigolo) < 8
      this.rotta += errore * dt * (concorde ? (this.pista.a ? 1.3 : 2) : 0.25)
    }
    if (Math.abs(this.x) > this.corridoio - 4) this.rotta += -Math.sign(this.x) * dt * 1.6 * (Math.abs(this.x) - this.corridoio + 4)
    const a = this.pendenza * RAD
    const spinta = g * Math.sin(a) * Math.cos(this.rotta)
    const freno = g * Math.cos(a) * (0.045 + 0.32 * this.sbando) + 0.0068 * this.v * this.v + Math.abs(this.giro) * 0.55
    this.v = limita(this.v + (spinta - freno) * dt, 3.2, 21)
    this.x += Math.sin(this.rotta) * this.v * dt
    this.s += Math.cos(this.rotta) * this.v * dt
    this.max = Math.max(this.max, this.v)
    // Inclinazione d'equilibrio in curva, per posare lo sciatore.
    this.piega = Math.atan(this.v * Math.abs(this.giro) / g) / RAD * lato
  }
}
