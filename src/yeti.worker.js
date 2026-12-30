// Scolpisce uno yeti fuori dal gioco: riceve l'età, manda indietro i numeri delle maglie.
import { scolpisciYeti } from './yeti-forma.js'
self.onmessage = ({ data: e }) => {
  const G = scolpisciYeti(e); let r; do r = G.next(); while (!r.done); const fuori = {}, passa = []
  for (const nome of ['pelle', 'rada', 'ciocche', 'duro']) { const g = r.value[nome], attributi = {}, indice = Uint32Array.from(g.index.array); for (const [k, a] of Object.entries(g.attributes)) { attributi[k] = [a.array, a.itemSize]; passa.push(a.array.buffer) } passa.push(indice.buffer); fuori[nome] = { attributi, indice } }
  self.postMessage(fuori, passa)
}
