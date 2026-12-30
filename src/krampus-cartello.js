// La scritta in alto quando si arriva al villaggio dei Krampus: una volta per arrivo, non a ogni passo sul confine.
import { nelVillaggio } from './krampus-posti.js'

const STILE = `.cartello.krampus{animation-duration:3s;padding-inline:1.9em 1.8em}.cartello.krampus>svg{width:2.5em;height:1.7em;margin-bottom:-.05em;fill:none;stroke:var(--s-oro);stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}.cartello.krampus{font-size:min(calc(var(--u)*1.05),2vw);max-width:none}body:not(.leva) .cartello.krampus{top:max(var(--ob-su,0px),calc(50px + var(--su,0px)))!important}.cartello.krampus>b{font-size:1.15em;white-space:nowrap}@media(max-width:700px){.cartello.krampus{font-size:calc(var(--u)*1.05);max-width:90vw}.cartello.krampus>b{white-space:normal}}`
/** Due corna e un muso: lo stesso segno che i Krampus dipingono sulle tavole. */
const SEGNO = '<svg viewBox="0 0 60 40" aria-hidden="true"><path d="M23 21C13 21 6 14 8 3c4 7 10 9 18 9M37 21c10 0 17-7 15-18-4 7-10 9-18 9M22 20c0 9 3 16 8 18 5-2 8-9 8-18M25.500 24l3 1.500M34.500 24l-3 1.500M27 31.500c2 1 4 1 6 0"/></svg>'
const LONTANO = 45, RIPOSO = 60 // metri fuori e secondi prima che un nuovo arrivo valga

export class CartelloKrampus {
  constructor(doc = globalThis.document) { this.doc = doc; this.dentro = false; this.fuori = RIPOSO; this.volte = 0; this.el = null }
  /** Ogni fotogramma: { x, z } dove sei. Vero nell'istante in cui la scritta esce. */
  passo(dt, x, z) {
    if (this.dentro) { if (!nelVillaggio(x, z, LONTANO)) { this.dentro = false; this.fuori = 0 } return false }
    this.fuori += dt; if (this.fuori < RIPOSO || !nelVillaggio(x, z)) return false
    if (this.doc?.querySelector('.cartello')) return false // prima finisce la targa che c'è già
    this.dentro = true; this.volte++; this.mostra(); return true
  }
  mostra() {
    const D = this.doc, casa = D?.getElementById('sci'); if (!casa) return
    if (!D.getElementById('stileKrampus')) { const s = D.createElement('style'); s.id = 'stileKrampus'; s.textContent = STILE; D.head.append(s) }
    this.el?.remove(); const e = this.el = D.createElement('div'); e.className = 'cartello krampus'; e.setAttribute('role', 'status'); e.innerHTML = `${SEGNO}<b>Villaggio dei Krampus</b><small>Krampusdorf</small>`
    e.addEventListener('animationend', () => e.remove(), { once: true }); casa.append(e); setTimeout(() => { if (e.isConnected) e.remove() }, 3200) // anche se il disegno va piano o le animazioni sono spente
  }
}
