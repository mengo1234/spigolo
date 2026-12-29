// I primi passi con le levette (e quelli della tavola, col corpo): stessa carta, stessi tempi, ma si impara dove spingere il pollice.
import { frenando } from './frenata.js'
import { faccia } from './tavola.js'

const T = (d) => d.attrezzo === 'tavola'
/** Una levetta che si muove da sola: `x, y` dove andare, `segno` il tasto al centro se non è una levetta. */
const leva = (x, y, extra = '') => `<svg class="levetta" viewBox="0 0 120 120" aria-hidden="true"><circle class="buca" cx="60" cy="60" r="46"/>${x || y ? `<path class="verso" d="M60 14l9 13H51z" transform="rotate(${Math.atan2(x, y) * 57.3} 60 60)"/>` : ''}<g class="pomo" style="--x:${x * 26}px;--y:${-y * 26}px"><circle cx="60" cy="64" r="26" fill="#1e2b3f" opacity=".45"/><circle cx="60" cy="60" r="26"/><circle cx="54" cy="53" r="9" opacity=".5"/></g>${extra}</svg>`
export function passiLeva(tavola, segno) {
  const come = globalThis.document?.body.dataset.leva, tasto = (k) => `<span class="grosso">${segno(k)}</span>`
  return [
    { id: 'destra', nome: tavola ? 'Curva a destra' : 'Curva a destra', voce: 'Curva a destra', tieni: 0.4, ok: (m, d) => d.spigolo > 17, disegno: () => leva(1, 0) },
    { id: 'sinistra', nome: 'Curva a sinistra', voce: 'E ora a sinistra', tieni: 0.4, ok: (m, d) => d.spigolo < -17, disegno: () => leva(-1, 0) },
    { id: 'avanti', nome: 'Avanti: più veloce', voce: 'In avanti: ti abbassi un po’ e vai più forte', tieni: 0.6, ok: (m) => m.basso > 0.7, disegno: () => leva(0, 1) },
    { id: 'uovo', nome: 'A uovo!', voce: come === 'tocco' ? 'Spingi ancora più su, oltre il bordo: ti metti a uovo' : come === 'tasti' ? 'Tieni Maiuscolo: ti metti a uovo' : 'Schiaccia la levetta: ti metti a uovo', tieni: 0.6, ok: (m) => m.uovo > 0.8, disegno: () => come === 'tocco' ? leva(0, 2.1) : tasto('uovo') },
    { id: 'frena', nome: tavola ? 'Di traverso: freni' : 'Spazzaneve', voce: tavola ? 'Indietro: la tavola va di traverso e frena' : 'Indietro: spazzaneve. Più tiri, più freni', tieni: 0.6, ok: (m, d) => T(d) ? d.trav > 0.6 : frenando(d), disegno: () => leva(0, -1) },
    ...(tavola ? [{ id: 'foglia', nome: 'Foglia morta', voce: 'Di traverso, spingi a destra o a sinistra: scivoli come una foglia', tieni: 0.6, ok: (m, d) => d.trav > 0.6 && Math.abs(m.foglia) > 0.25, disegno: () => leva(0.7, -0.75) }] : []),
    { id: 'spingi', nome: tavola ? 'Spingi col piede!' : 'Racchetta!', voce: tavola ? 'Batti il tasto: spingi col piede. Più in fretta batti, più vai' : 'Batti il tasto: racchetti. Più in fretta batti, più spingi', tieni: 0.5, ok: (m) => m.batte > 0.5, disegno: () => tasto('racchetta') },
    { id: 'salta', nome: tavola ? 'Ollie!' : 'Salta!', voce: 'Tieni premuto, poi molla: salti', tieni: 0.12, ok: (m, d) => d.aria > 0.1, disegno: () => tasto('salto') },
    { id: 'guarda', nome: 'Guardati attorno', voce: 'Con l’altra mano ti guardi attorno', tieni: 0.12, ok: (m) => m.guarda > 0.5, disegno: () => leva(0.9, 0.3, '<path class="occhio" d="M44 60q16-15 32 0q-16 15-32 0z"/><circle class="occhio p" cx="60" cy="60" r="5"/>') },
    { id: 'freccia', nome: 'Segui la freccia', voce: 'Bravo! Ora segui la freccia in basso', tieni: 3.2, ok: () => true, fig: {} },
  ]
}
// ───────── col corpo, di fianco: figurine viste di lato, la faccia verso destra
const G = { gs: 'M58 80 L42 98 L40 118', gd: 'M58 80 L76 98 L80 118', bs: 'M60 50 L42 58 L28 52', bd: 'M60 50 L78 58 L92 52' }
const lato = (d) => faccia(d)
export const PASSI_TAVOLA = [
  { id: 'piega', nome: 'Piega le gambe', voce: 'Di fianco, piega le gambe', tieni: 0.7, ok: (m) => (m.piegaS + m.piegaD) / 2 > 30 && (m.piegaS + m.piegaD) / 2 < 80, fig: { t: '60 42', b: 'M60 53 L58 84', gs: 'M58 84 L38 98 L40 118', gd: 'M58 84 L80 98 L80 118', bs: 'M60 58 L40 64 L24 58', bd: 'M60 58 L80 64 L96 58' } },
  { id: 'punte', nome: 'Sulle punte', voce: 'Vai sulle punte dei piedi', tieni: 0.45, ok: (m, d) => d.spigolo * lato(d) > 13, fig: { ...G, t: '74 32', b: 'M72 42 L62 78' } },
  { id: 'talloni', nome: 'Sui talloni', voce: 'E ora siediti sui talloni', tieni: 0.45, ok: (m, d) => d.spigolo * lato(d) < -13, fig: { ...G, t: '48 40', b: 'M48 51 L50 84', gs: 'M50 84 L48 100 L40 118', gd: 'M50 84 L74 96 L80 118' } },
  { id: 'uovo', nome: 'Giù, più veloce!', voce: 'Giù basso, e vai forte', tieni: 0.6, ok: (m) => (m.piegaS + m.piegaD) / 2 > 62, fig: { t: '60 60', b: 'M60 70 L58 92', gs: 'M58 92 L34 98 L40 118', gd: 'M58 92 L84 98 L80 118', bs: 'M60 74 L42 84 L30 80', bd: 'M60 74 L78 84 L90 80' } },
  { id: 'frena', nome: 'Gira le spalle: freni', voce: 'Gira le spalle e il bacino verso il telefono: la tavola va di traverso e frena', tieni: 0.5, ok: (m, d) => d.trav > 0.5, fig: { t: '60 38', b: 'M60 49 L60 82', gs: 'M60 82 L46 98 L42 118', gd: 'M60 82 L74 98 L78 118', bs: 'M60 53 L38 58 L22 46', bd: 'M60 53 L82 58 L98 46' } },
  { id: 'freccia', nome: 'Segui la freccia', voce: 'Bravo! Ora segui la freccia in basso', tieni: 3.2, ok: () => true, fig: {} },
]
