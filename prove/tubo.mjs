// La catena del gioco, com'è in main.js: lettura → punti seguiti → misure → dove sei adesso → schermo.
import { morbida, quanto } from '../src/scorri.js'
export { Corpo } from '../src/corpo.js'
export { Gesti } from '../src/gesti.js'
export { TRICK, Trick } from '../src/trick.js'
export class Tubo {
  vedi() {}
  mostra(ora, dt, c) { const m = c.adesso(ora); return m && (this.f = morbida(this.f, m, quanto(dt))) }
}
export { Filo } from '../src/segui.js'
