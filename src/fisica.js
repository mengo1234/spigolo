// La discesa: dalla posizione del corpo allo spigolo, dallo spigolo alla curva.
import { equilibrio, aTerra, cadi } from './caduta.js'
import { limita } from './corpo.js'
import { tocca } from './atterraggio.js'
import { slancio } from './salto.js'
import { cade } from './tuffo.js'
import { Racchette } from './racchette.js'
import { attrito, frenando, leggiFreno, strisciata } from './frenata.js'
const g = 9.81, RAD = Math.PI / 180

/** Quanto sei a uovo (0..1), dai gradi veri delle ginocchia: comincia oltre la posizione da sci e a circa 85° è pieno. */
export const raccoltoDa = (piega) => limita((piega - 70) / 25, 0, 1)
/** Con la levetta avanti ci si abbassa senza andare a uovo: un po' meno aria addosso, un po' più veloci. Col corpo non c'è: lì contano le gambe. */
export const chinato = (m) => 1 - 0.2 * (m?.basso ?? 0)

/** Spigolo degli sci in gradi (+ = curva a destra). In casa ti pieghi poco: qui viene amplificato. */
export function spigoloDa(m) {
  const gambe = m.gambe || 0, s = Math.sign(gambe) || 1 // una posa senza gambe lette vale dritto, mai un numero rotto
  const spinta = Math.abs(gambe) + 0.3 * limita((m.angolazione || 0) * s, 0, 20)
  const x = Math.max(0, spinta - 1.6)
  return s * 64 * (1 - Math.exp(-x / 9.5))
}

export class Discesa {
  constructor({ pendenza = 13, pista = null, corridoio = 15 }) { Object.assign(this, { pendenza, pista, corridoio }); this.x = 0; this.s = 0; this.v = 4; this.rotta = 0; this.spigolo = 0; this.sbando = 0; this.giro = 0; this.max = 0; this.y = null; this.vy = 0; this.aria = 0; this.alto = 0; this.eventi = []; this.racchette = new Racchette(); this.rincorsa = 0 }

  get gradi() { return this.profilo?.pendenza(this.s) ?? this.pendenza }

  /** La racchettata: da piano ti dà un po' di velocità. resa: quanto rende (0 = si vede soltanto). */
  spingi(m, dt, resa) {
    if (this.racchette.passo(m?.braccia, dt) && !this.aria) this.rincorsa += 1.8
    const d = Math.min(this.rincorsa, dt * 5); this.rincorsa -= d
    this.v += d * resa * Math.max(0, 1 - this.v / (9 + 1.5 * this.racchette.ritmo))
  }

  /** Il tuo salto vero: ti stacca dalla neve (di più se sei sulla rampa). */
  salta(carica = 0, tenuto = null) { // carica 0..1: quanto ti eri caricato prima. Col tasto si dice anche da quanto tieni giù: allora contano velocità, neve e lamina (src/salto.js)
    if (this.aria) return; const s = tenuto === null ? { su: 3.3 + 1.3 * carica, tiene: 1 } : slancio(this, carica, tenuto); this.spinta = s.su * (this.carattere?.molla ?? 1); this.tiene = s.tiene
  }

  /** Dove passa la linea del maestro alla distanza s (x laterale, rispetto al centro pista). */
  linea(s) {
    if (!this.pista?.a) return 0
    const q = limita((s - 25) / 30, 0, 1)
    return this.pista.a * q * q * (3 - 2 * q) * Math.sin(2 * Math.PI * (s - 25) / this.pista.l)
  }

  passo(m, dt) {
    dt = Math.min(dt, 0.05)
    if (equilibrio(this, frenando(this) ? null : m, dt)) return this.scivola(dt)
    leggiFreno(this, m, dt)
    const piega = m ? (m.piegaS != null ? (m.piegaS + m.piegaD) / 2 : m.piega ?? 45) : 45
    this.pieg = piega
    const voluto = m ? spigoloDa(m) : 0
    this.spigolo += (voluto - this.spigolo) * (1 - Math.exp(-dt * 40))
    const lato = Math.sign(this.spigolo) || 1, e = Math.abs(this.spigolo) * RAD
    // Tenuta: dipende dal peso sullo sci esterno. Se manca, gli sci sbandano davvero.
    const esterno = m ? (lato > 0 ? 1 - m.caricoD : m.caricoD) : 0.6
    let tiene = limita(0.45 + (esterno - 0.3) * 1.6, 0.4, 1)
    this.sbando += ((1 - tiene) * Math.min(1, e * 1.8) - this.sbando) * (1 - Math.exp(-dt * 5))
    this.sbando = Math.max(this.sbando, strisciata(this)) // frenando gli sci grattano e alzano neve
    // Raggio: sciancratura che si accorcia con lo spigolo.
    const raggio = Math.max(7.5, 22 * Math.cos(Math.min(e, 1.2)))
    const presa = Math.min(1, e / 0.55)
    this.giro = lato * presa * tiene * this.v / raggio * (this.aria ? 0.15 : 1)
    // Sci piatti: tornano piano verso la massima pendenza.
    const ritorno = -Math.sin(this.rotta) * 0.5 * (1 - presa)
    this.rotta = limita(this.rotta + (this.giro + ritorno) * dt, -1.25 - 0.3 * Math.abs(this.derapata), 1.25 + 0.3 * Math.abs(this.derapata))
    if (!this.aria && this.derapata) this.rotta += (Math.sign(this.derapata) * 1.52 - this.rotta) * Math.min(1, dt * 6 * Math.abs(this.derapata)) // ti giri: gli sci vanno di traverso
    // Pista con linea: un aiuto leggero, solo se stai girando dalla parte giusta.
    if (this.pista && !frenando(this)) {
      const avanti = 9 + this.v * 0.5, mira = Math.atan2(this.linea(this.s + avanti) - this.x, avanti)
      const errore = mira - this.rotta
      const concorde = !this.pista.a || Math.sign(errore) === Math.sign(this.spigolo) || Math.abs(this.spigolo) < 8
      this.rotta += errore * dt * (concorde ? (this.pista.a ? 1.3 : 2) : 0.25)
    }
    if (Math.abs(this.x) > this.corridoio - 4) this.rotta += -Math.sign(this.x) * dt * 1.6 * (Math.abs(this.x) - this.corridoio + 4)
    const a = this.gradi * RAD
    // Raccolto a uovo offri meno aria e vai più forte; in piedi freni.
    this.raccolto = raccoltoDa(piega)
    const forma = this.raccolto > 0 ? Math.min(1 - 0.45 * this.raccolto, chinato(m)) : (1 + 0.35 * limita((36 - piega) / 25, 0, 1)) * chinato(m)
    const spinta = g * Math.sin(a) * Math.cos(this.rotta)
    const freno = this.aria ? 0.0045 * this.v * this.v * forma : g * Math.cos(a) * (0.045 + 0.32 * this.sbando) + 0.0068 * this.v * this.v * forma + Math.abs(this.giro) * 0.55 + (this.aria ? 0 : attrito(this, Math.cos(a)))
    this.v = limita(this.v + ((this.aria ? 0 : spinta) - freno) * dt, frenando(this) ? 0 : Math.min(3.2, this.v + 2.2 * dt), 27) // frenando ci si ferma; poi si riparte piano
    this.spingi(m, dt, this.profilo ? 1 : 0)
    this.x += Math.sin(this.rotta) * this.v * dt
    this.s += Math.cos(this.rotta) * this.v * dt
    this.max = Math.max(this.max, this.v)
    if (this.terreno) this.verticale(dt, piega)
    // Inclinazione d'equilibrio in curva, per posare lo sciatore.
    this.piega = Math.atan(this.v * Math.abs(this.giro) / g) / RAD * lato
  }

  /** A terra: si scivola diritti finché non ci si ferma, poi ci si rialza. */
  scivola(dt) {
    aTerra(this, dt)
    this.x += Math.sin(this.rotta) * this.v * dt; this.s += Math.cos(this.rotta) * this.v * dt; this.piega = 0
    if (this.terreno) this.verticale(dt, 60)
  }

  /** Su e giù: segui la neve finché la gravità basta, altrimenti voli. */
  verticale(dt, piega) {
    const suolo = this.terreno(this.x, this.s), scende = this.sotto === undefined ? 0 : limita((suolo - this.sotto) / dt, -20, 12); this.sotto = suolo // quanto in fretta la neve ti scappa da sotto
    if (this.y === null) { this.y = suolo; this.vy = 0; this.sotto = undefined; return }
    const libero = this.y + this.vy * dt - g * dt * dt / 2
    if (this.spinta && !this.aria) { this.vy = Math.max(this.vy * (1 - (this.tiene ?? 1)), this.vy) + this.spinta; this.spinta = 0; this.y += this.vy * dt; this.aria = dt; this.alto = 0; this.eventi.push({ tipo: 'stacco' }); return }
    this.spinta = 0
    const onda = this.onda && !this.aria && this.v > 9 ? limita((this.v - 9) / 8, 0, 1) * limita(1 - (piega - 45) / 30, 0, 1) * limita(Math.abs(this.onda.h) * 12 + Math.abs(this.onda.su) * 0.12, 0, 1) : 0 // sulle gobbe in velocità si stacca un attimo; con le ginocchia ben piegate si resta attaccati
    if (onda > 0.3) this.vy = Math.min(this.vy, 1.9)
    if (this.aria || libero > suolo + 0.09 - 0.052 * onda + (this.tonfo ? this.affondo ?? 0 : 0)) { // con le gambe nella neve non si saltella
      if (!this.aria) this.eventi.push({ tipo: 'stacco' })
      this.aria += dt; this.vy -= cade(this) * dt /* in tuffo l'aria frena: src/tuffo.js */; if (this.aria > 0.25) this.ammortizzo = Math.max(this.ammortizzo ?? 0, piega); this.y = libero; this.alto = Math.max(this.alto, this.y - suolo)
      if (this.y <= suolo) {
        const durata = this.aria; this.aria = 0; this.y = suolo
        this.impatto = Math.max(0, scende - this.vy) // la botta vera: solo la velocità contro il pendio. Atterrare in discesa è morbido, sul piano no
        this.eventi.push({ tipo: 'atterra', durata, alto: this.alto, impatto: this.impatto })
        tocca(this, this.impatto, this.alto, piega) // src/atterraggio.js: quanto si sprofonda, quanto è secco, se si cade
        this.vy = Math.min(0, scende); this.daAtterrare = durata > 0.35 ? 0.45 : 0; this.piegaVolo = piega; this.piegaMax = this.ammortizzo ?? piega; this.ammortizzo = 0; this.volato = durata
      }
    } else {
      const v = (suolo - this.y) / dt
      this.vy += (v - this.vy) * Math.min(1, dt * 25); this.y = suolo
    }
    // Atterraggio: entro un attimo le ginocchia devono cedere, come sulla neve vera.
    if (this.daAtterrare > 0) {
      if (piega > 38 || piega - this.piegaVolo > 14) { this.daAtterrare = 0; this.eventi.push({ tipo: 'morbido' }) } // contano le ginocchia quando tocchi, non quelle di prima
      else if ((this.daAtterrare -= dt) <= 0) { this.v *= 0.72; this.eventi.push({ tipo: 'duro' }); if (this.volato > 0.7 && piega < 32) cadi(this, 'atterraggio') }
    }
  }
}
