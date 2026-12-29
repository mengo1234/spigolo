import { VARIANTI, forma } from './fumo-suoni.js'
// I conti di fischio, accendino e sbuffo, lontano dal gioco.
for (const [che, L] of Object.entries(VARIANTI)) for (const nome of L) { const q = forma(che, nome); postMessage({ che, nome, q }, [q.y.buffer]) }
postMessage({ fine: true })
