import { elenchi } from './tu-elenchi.js'
import { dati, rivesti } from './tu-elenchi-dati.js'
self.onmessage = async ({ data: { id, d } }) => { try { const r = await elenchi({ ...dati(rivesti(d.g), d.scala), stoffa: d.stoffa }); self.postMessage({ id, r }, [r.tutti.buffer]) } catch (e) { self.postMessage({ id, no: String(e?.message ?? e) }) } }
