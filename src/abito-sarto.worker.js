// Taglia il vestito di chi serve al banco lontano dal filo principale, con lo stesso codice di chi lo taglierebbe là. Il nome finisce come quello del sarto: vite.config.js non lo mette fra i file da tenere senza rete.
import { rimonta, smonta, taglia } from './abito-taglio.js'
import { sfoltisci, sveglia } from './abito-leggero.js'

onmessage = async ({ data: c }) => {
  try { const f = taglia({ ...c, pezzi: c.pezzi.map(rimonta) }); let r; do r = f.next(); while (!r.done); const g = smonta(r.value); let gradini = null
    try { await sveglia(); const q = sfoltisci(Object.fromEntries(g.a), g.idx); g.idx = q.indici; gradini = q.gradini } catch (e) { console.warn('[abito] resta intero:', e?.message ?? e) }
    postMessage({ g, gradini }, [...new Set([g.idx, ...g.a.map((q) => q[1])].filter(Boolean).map((q) => q.buffer))]) } catch (e) { postMessage({ errore: String(e?.stack ?? e) }) }
}
