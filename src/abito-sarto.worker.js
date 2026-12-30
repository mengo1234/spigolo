// Taglia il vestito di chi serve al banco lontano dal filo principale, con lo stesso codice di chi lo taglierebbe là. Il nome finisce come quello del sarto: vite.config.js non lo mette fra i file da tenere senza rete.
import { rimonta, smonta, taglia } from './abito-taglio.js'

onmessage = ({ data: c }) => {
  try { const f = taglia({ ...c, pezzi: c.pezzi.map(rimonta) }); let r; do r = f.next(); while (!r.done); const g = smonta(r.value); postMessage({ g }, [...new Set([g.idx, ...g.a.map((q) => q[1])].filter(Boolean).map((q) => q.buffer))]) } catch (e) { postMessage({ errore: String(e?.stack ?? e) }) }
}
