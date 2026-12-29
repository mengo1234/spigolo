// Leva "folla intera": rimette nel pezzo comune tutta la gente, com'era prima di src/folla-corta.js (quindi il segno è invertito). Solo misura.
import { BufferAttribute } from 'three'
import { folla } from '/src/folla-corta.js'
globalThis.__altre ??= []
const interi = new Map()
globalThis.__preparaLeve = async (S) => { let n = 0; for (const g of S.ap.persone.gruppi) if (g.pronto) for (const l of [2, 3]) { const G = g.maglia[l].geometry, q = folla(G); if (!q) continue; interi.set(G, { g, l, intero: new BufferAttribute(q, 1) }); n++ } return { pezzi: n } }
globalThis.__altre.push(() => ({ 'folla intera': () => { const T = []; for (const [G, { intero }] of interi) { const i = G.index, r = { ...G.drawRange }; G.setIndex(intero); G.setDrawRange(0, Infinity); T.push(() => { G.setIndex(i); G.setDrawRange(r.start, r.count) }) } return () => T.forEach((f) => f()) } }))
globalThis.__leveNuove = (S) => Object.assign({}, ...globalThis.__altre.map((f) => f(S)))
