// Costruisce le figure della gente lontano dal filo principale: sono secondi di conti, e intanto si scia.
import { modella, officina } from './folla.js'
import { SERIE } from './figure-azione.js'
onmessage = ({ data: { id, serie, corpo, lod } }) => {
  try {
    const g = SERIE[serie] ? officina.conMosse(corpo, SERIE[serie](corpo), lod) : modella(serie, corpo, lod), a = Object.entries(g.attributes).map(([nome, q]) => [nome, q.itemSize, q.array]), i = g.index.array, zone = Uint16Array.from(g.userData.zone)
    const pos = g.morphAttributes.position.map((q) => q.array), nor = g.morphAttributes.normal.map((q) => q.array)
    postMessage({ id, a, i, zone, pos, nor }, [i.buffer, zone.buffer, ...[...a.map((q) => q[2]), ...pos, ...nor].map((q) => q.buffer)])
  } catch (e) { postMessage({ id, errore: String(e) }) }
}
