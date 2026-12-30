// Chi consegna il vestito dell'oste al suo operaio. Vive quanto un vestito: finito il lavoro si chiude, e non tiene memoria.
// Sui telefoni, senza operai o se qualcosa va storto si taglia qui a fettine, come prima.
import { sartoAperto } from './sarto-fuori.js'
import { rimonta, smonta, taglia } from './abito-taglio.js'

const SERVE = ['position', 'normal', 'ossa4', 'pesi4']
export function* tagliaFuori(c) {
  if (!sartoAperto()) return yield* taglia(c)
  let w, r; const attesa = new Promise((si) => {
    try { w = new Worker(new URL('./abito-sarto.worker.js', import.meta.url), { type: 'module' }); w.onmessage = ({ data }) => si(data); w.onerror = (e) => si({ errore: e.message || 'operaio fermo' }); w.postMessage({ ...c, pezzi: c.pezzi.map((g) => smonta(g, SERVE)) }) } catch (e) { si({ errore: String(e) }) }
  }).then((d) => { r = d })
  try { while (r === undefined) yield attesa } finally { w?.terminate() } // anche se intanto si è cambiato rifugio e chi aspettava ha smesso
  if (r.g) { const g = rimonta(r.g); if (r.gradini) { g.userData.gradini = r.gradini; g.setDrawRange(...r.gradini[0]) } return g }
  console.warn('[abito]', r.errore); return yield* taglia(c)
}
