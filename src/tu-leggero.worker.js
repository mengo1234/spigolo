import { elenchi } from './tu-elenchi.js'
self.onmessage = async ({ data: { id, d } }) => { try { const r = await elenchi(d); self.postMessage({ id, r }, [r.tutti.buffer]) } catch (e) { self.postMessage({ id, no: String(e?.message ?? e) }) } }
