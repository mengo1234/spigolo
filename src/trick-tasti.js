// I trick coi pulsanti: davanti a un salto vero compaiono i tasti da premere, in volo li premi in fila e ogni tasto giusto è una figura.
// Non premi niente: è un salto e basta. Ma se cominci si fanno i conti all'atterraggio: più tasti hai sbagliato o lasciato lì, peggio cadi.
import { limita } from './corpo.js'
import { direzione } from './trick-leva.js'

export const VERSI = { su: [0, 1], des: [1, 0], giu: [0, -1], sin: [-1, 0] }
/** Quale tasto è quale verso: il rombo del joystick; sulla tastiera i quattro tasti attorno alla mano sinistra. */
export const PREMI = { pad: { parla: 'su', usa: 'des', racchetta: 'des', salto: 'giu', zaino: 'sin' }, tasti: { rifai: 'su', usa: 'des', attacchi: 'giu', parla: 'sin' } }
const SEGNI = { xbox: { su: 'Y', des: 'B', giu: 'A', sin: 'X' }, ps: { su: '△', des: '○', giu: '✕', sin: '□' }, tasti: { su: 'R', des: 'E', giu: 'F', sin: 'Q' } }, GIRA = { su: 0, des: 90, giu: 180, sin: -90 }
/** La figura di quel tasto: sta dalla stessa parte che per le prese con la levetta, così si impara una volta sola. */
export function figura(lista, verso) {
  const [x, y] = VERSI[verso], L = lista.filter((t) => direzione(t)); return L.find((t) => { const D = direzione(t); return D[0] === x && D[1] === y }) ?? L.find((t) => !direzione(t)[0] && !direzione(t)[1]) ?? L[0]
}
/** Il tempo rallenta mentre premi: così ci stanno tasti che si leggono, non che si indovinano. */
export const LENTO = 0.72
/** Quanti tasti stanno in un volo di `t` secondi. Sotto i 0,7 nessuno. */
export const quanti = (t) => (t < 0.7 ? 0 : limita(Math.floor((t / LENTO - 0.3) / 0.42), 2, 5))
/** Quanto male è andata, 0..1: uno sbagliato pesa uno, uno lasciato lì quasi. */
export const gravita = (n, sbagliati, mancati) => (n ? limita((sbagliati + 0.85 * mancati) / n, 0, 1) : 0)
/** Fino a qui ci si salva barcollando. */
export const SALVO = 0.34

export class Combo {
  constructor({ dove, tipo, spento = () => false } = {}) {
    this.tipo = tipo ?? (() => 'tasti'); this.spento = spento; this.L = []; this.fila = []; this.vive = this.pronta = false; this.i = 0; this.caso = Math.random
    if (dove) { this.el = Object.assign(document.createElement('div'), { id: 'trickTasti' }); this.dita = Object.assign(document.createElement('div'), { id: 'trickDita', innerHTML: Object.keys(VERSI).map((v) => `<button class="v-${v}" data-v="${v}" aria-label="${v}">${this.freccia(v)}</button>`).join('') }); dove.append(this.el, this.dita)
      for (const b of this.dita.children) b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); b.classList.add('giu'); setTimeout(() => b.classList.remove('giu'), 130); this.premi(b.dataset.v) }) }
  }
  freccia(v) { return `<svg class="ico" style="rotate:${GIRA[v]}deg" aria-hidden="true"><use href="#i-freccia"/></svg>` }
  get impegnata() { return this.vive && this.i > 0 }
  get finita() { return this.i >= this.L.length }

  scegli(n) { const V = Object.keys(VERSI), L = this.L; while (L.length < n) { const v = V[Math.min(3, this.caso() * 4 | 0)]; if (v !== L.at(-1)) L.push(v) } L.length = n }
  /** Prima del ciglio: si vedono già, per leggerli con calma. */
  prepara(n) { this.L = []; this.scegli(n); this.esiti = []; this.i = 0; this.pronta = true; this.vive = false; this.disegna() }
  /** In volo: da adesso i tasti contano. */
  parti(n) { if (!this.pronta) { this.L = []; this.esiti = []; this.i = 0 } this.scegli(n); this.pronta = false; this.vive = true; this.fila.length = 0; this.disegna() }
  via() { if (!this.vive && !this.pronta && !this.L.length) return; this.vive = this.pronta = false; this.L = []; this.fila.length = 0; this.i = 0; if (this.el) { this.el.className = ''; this.dita.className = '' } }

  premi(v) {
    if (!this.vive || this.finita) return; const giusto = v === this.L[this.i]; this.esiti[this.i] = giusto; const k = this.el?.children[this.i]; if (k) k.classList.add(giusto ? 'bene' : 'male')
    this.i++; this.el?.children[this.i]?.classList.add('ora'); k?.classList.remove('ora'); this.fila.push({ v, giusto, i: this.i, fine: this.finita })
  }
  /** Il prossimo tasto da raccontare al corpo e al suono, o niente. */
  colpo() { return this.fila.shift() ?? null }
  /** Quanto manca a toccare: l'anello attorno al tasto si chiude. */
  tempo(resta, tutto) { if (this.vive) this.el?.style.setProperty('--t0', limita(resta / Math.max(0.2, tutto), 0, 1).toFixed(3)) }
  chiudi() {
    const n = this.L.length, giusti = this.esiti.filter(Boolean).length, sbagliati = this.esiti.length - giusti, mancati = n - this.esiti.length, R = { n, giusti, sbagliati, mancati, grave: gravita(n, sbagliati, mancati), figure: this.L.filter((_, i) => this.esiti[i]) }; this.via(); return R
  }
  disegna() {
    if (!this.el) return; const t = this.tipo(); this.el.className = `su ${t}${this.vive ? ' vive' : ''}`; this.el.innerHTML = this.L.map((v, i) => `<kbd class="v-${v}${i === this.i ? ' ora' : ''}">${t === 'tocco' ? this.freccia(v) : SEGNI[t][v]}</kbd>`).join(''); this.dita.className = t === 'tocco' ? 'su' : ''
  }
}
