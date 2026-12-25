// I primi passi: meno di un minuto, si impara muovendosi. Ogni gesto riuscito apre il prossimo; se uno non riesce si va avanti lo stesso.
// Finché durano non si cade, e intanto ci si scalda.
import { frenando } from './frenata.js'

const FERMA = { bs: 'M60 46 L45 62 L42 78', bd: 'M60 46 L75 62 L78 78', gs: 'M60 78 L50 98 L48 118', gd: 'M60 78 L70 98 L72 118', t: '60 30', b: 'M60 41 L60 78' }
/** ok(m, d): il gesto riesce. tieni: per quanto. fig: come cambia la figurina. */
export const PASSI = [
  { id: 'piega', nome: 'Piega le gambe', voce: 'Piega le gambe', tieni: 0.7, ok: (m, d) => (m.piegaS + m.piegaD) / 2 > 38 && (m.piegaS + m.piegaD) / 2 < 75, fig: { t: '60 46', b: 'M60 56 L58 86', gs: 'M58 86 L42 98 L48 118', gd: 'M58 86 L76 98 L72 118', bs: 'M60 60 L42 70 L34 62', bd: 'M60 60 L78 70 L86 62' } },
  { id: 'destra', nome: 'Curva a destra', voce: 'Porta il bacino a destra', tieni: 0.45, ok: (m, d) => d.spigolo > 17, fig: { t: '66 34', b: 'M66 45 L76 80', gs: 'M76 80 L58 98 L40 118', gd: 'M76 80 L76 100 L62 118', bs: 'M66 49 L48 58 L38 50', bd: 'M66 49 L86 56 L94 48' } },
  { id: 'sinistra', nome: 'Curva a sinistra', voce: 'E ora a sinistra', tieni: 0.45, ok: (m, d) => d.spigolo < -17, fig: { t: '54 34', b: 'M54 45 L44 80', gs: 'M44 80 L44 100 L58 118', gd: 'M44 80 L62 98 L80 118', bs: 'M54 49 L34 56 L26 48', bd: 'M54 49 L72 58 L82 50' } },
  { id: 'uovo', nome: 'Giù a uovo!', voce: 'Giù a uovo, e vai forte', tieni: 0.6, ok: (m) => (m.piegaS + m.piegaD) / 2 > 68, fig: { t: '60 62', b: 'M60 70 L60 92', gs: 'M60 92 L38 94 L48 118', gd: 'M60 92 L82 94 L72 118', bs: 'M60 74 L46 84 L56 78', bd: 'M60 74 L74 84 L64 78' } },
  { id: 'frena', nome: 'Allarga i piedi: freni', voce: 'Allarga i piedi per frenare', tieni: 0.5, ok: (m, d) => frenando(d), fig: { t: '60 38', b: 'M60 49 L60 82', gs: 'M60 82 L40 98 L26 118', gd: 'M60 82 L80 98 L94 118', bs: 'M60 53 L42 66 L34 58', bd: 'M60 53 L78 66 L86 58' } },
  { id: 'freccia', nome: 'Segui la freccia', voce: 'Bravo! Ora segui la freccia in basso', tieni: 3.2, ok: () => true, fig: {} },
]
export const figura = (p) => {
  const t = (k) => `<path d="${FERMA[k]}"><animate attributeName="d" dur="1.3s" repeatCount="indefinite" values="${FERMA[k]};${p.fig[k] ?? FERMA[k]};${p.fig[k] ?? FERMA[k]};${FERMA[k]}" keyTimes="0;0.35;0.8;1"/></path>`, [, y0] = FERMA.t.split(' '), [x1, y1] = (p.fig.t ?? FERMA.t).split(' ')
  const muovi = (a, da, fino) => `<animate attributeName="${a}" dur="1.3s" repeatCount="indefinite" values="${da};${fino};${fino};${da}" keyTimes="0;0.35;0.8;1"/>`
  return `<svg viewBox="0 0 120 134" aria-hidden="true"><circle cx="60" cy="${y0}" r="11">${muovi('cx', 60, x1)}${muovi('cy', y0, y1)}</circle>${['b', 'bs', 'bd', 'gs', 'gd'].map(t).join('')}<path class="sci" d="M14 126 L106 126"/></svg>`
}

export class PrimiPassi {
  constructor(lista = PASSI) { this.lista = lista; this.i = -1; this.t = 0; this.buono = 0; this.tot = 0; this.riusciti = 0; this.pausa = 1.2 }
  get finito() { return this.i >= this.lista.length }
  /** Restituisce { tipo: 'nuovo' | 'riuscito' | 'saltato' | 'fine', p } o null. */
  passo(dt, m, d) {
    if (this.finito) return null
    this.tot += dt; d.immune = Math.max(d.immune ?? 0, 0.5) // qui non si cade
    if (this.pausa > 0) { if ((this.pausa -= dt) > 0) return null; this.i++; this.t = this.buono = 0; return this.finito ? { tipo: 'fine' } : { tipo: 'nuovo', p: this.lista[this.i], i: this.i } }
    const p = this.lista[this.i]; this.t += dt
    if (this.t > 0.6 && m && p.ok(m, d)) this.buono += dt; else this.buono = Math.max(0, this.buono - dt * 0.5)
    if (this.buono >= p.tieni) { this.riusciti++; this.pausa = 0.9; return { tipo: 'riuscito', p, i: this.i } }
    if (this.t > 9) { this.pausa = 0.3; return { tipo: 'saltato', p, i: this.i } }
    return null
  }
}
