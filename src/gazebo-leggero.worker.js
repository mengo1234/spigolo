// Sfoltisce il gazebo fuori dal gioco: qui il mezzo secondo di conti non lo sente nessuno.
import { sfoltisci, sveglia, tratti } from './sfoltitore.js'
self.onmessage = async ({ data: { n, D: [P, N, C, G], I } }) => { try { await sveglia(); const r = sfoltisci(P, tratti(N, C, G), I); self.postMessage({ n, ...r }, [r.indici.buffer]) } catch (e) { self.postMessage({ n, errore: e.message }) } }
