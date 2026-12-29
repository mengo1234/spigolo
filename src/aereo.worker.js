// Scolpisce le forme dell'aereo, del pacco e degli altri eventi lontano dalla partita: possono essere fitte quanto serve, e chi scia non perde un fotogramma. Alla pagina arrivano numeri pronti.
import { GRANA, LIVELLI, PEZZI } from './aereo-materia.js'
import './aereo-forme.js'
import './montagna-marmotta.js'
import './montagna-cose.js'
import './montagna-pallone.js'
import './parapendio-vela.js'
onmessage = ({ data: { salta } }) => {
  const L = [...PEZZI].flatMap(([nome, { fai, livelli }]) => Array.from({ length: livelli }, (_, i) => [nome, fai, i])).filter(([nome, , i]) => i >= Math.min(salta, PEZZI.get(nome).livelli - 1)).sort((a, b) => b[2] - a[2]) // prima quelle leggere: qualcosa c'è subito
  for (const [nome, fai, i] of L) try {
    GRANA.k = PEZZI.get(nome).livelli === 1 && salta ? LIVELLI[1] : LIVELLI[i]; const g = fai(), A = {}, M = {}, via = new Set(); for (const [k, a] of Object.entries(g.attributes)) { A[k] = [a.array, a.itemSize]; via.add(a.array.buffer) } for (const [k, V] of Object.entries(g.morphAttributes)) M[k] = V.map((a) => { via.add(a.array.buffer); return a.array })
    via.add(g.index.array.buffer); postMessage({ nome, i, A, M, I: g.index.array }, [...via])
  } catch (e) { postMessage({ nome, errore: e.stack ?? String(e) }) }
  postMessage({ fine: true })
}
