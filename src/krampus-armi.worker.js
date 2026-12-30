// Le forme delle armi dei Krampus, modellate fuori dal gioco: qui i passi da cento millesimi non li sente nessuno.
import { forme, imballa } from './krampus-armi.js'
self.onmessage = ({ data }) => {
  for (const [id, variante, fine] of data) try { const [dati, trasferisci] = imballa(forme(id, variante, fine)); self.postMessage({ q: [id, variante, fine], dati }, trasferisci) } catch (e) { self.postMessage({ q: [id, variante, fine], errore: e.message }) }
}
