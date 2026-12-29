// Chiede le forme all'operaio (aereo.worker.js) quando il gioco è già partito e le tiene pronte. Se l'operaio non c'è, ognuna si fa qui al momento, più semplice.
import { arrivata } from './aereo-materia.js'
import { perLivello } from './qualita.js'
/** leggera: i telefoni lenti non chiedono mai la versione più fitta. */
const MISURE = { salta: 0 }; perLivello(MISURE, { leggera: { salta: 1 } })
let chiesto = false
export function apriOfficina() {
  if (chiesto || typeof Worker === 'undefined' || typeof document === 'undefined') return; chiesto = true
  const parti = () => {
    if (!document.body.dataset.vivo) return void setTimeout(parti, 2000)
    try { const w = new Worker(new URL('./aereo.worker.js', import.meta.url), { type: 'module' }); w.onmessage = ({ data: d }) => { if (d.fine) w.terminate(); else if (d.errore) console.warn('[aereo]', d.nome, d.errore); else arrivata(d) }; w.onerror = (e) => { console.warn('[aereo]', e.message); w.terminate() }; w.postMessage({ salta: MISURE.salta }) } catch (e) { console.warn('[aereo]', e.message) }
  }
  setTimeout(parti, 3500)
}
