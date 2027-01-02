// I berretti si fanno a passi, e a passi viene la stessa identica forma che in un colpo solo: node prove/berretti-passi.mjs
import { createHash } from 'node:crypto'
const finto = () => new Proxy({}, { get: (o, k) => (k === 'createImageData' || k === 'getImageData' ? (a, b, w, h) => ({ data: new Uint8ClampedArray(4 * (w ?? a) * (h ?? b)) }) : k in o ? o[k] : () => new Proxy(() => 0, { get: () => () => 0 })), set: (o, k, v) => { o[k] = v; return true } })
globalThis.document ??= { createElement: () => ({ getContext: finto, width: 0, height: 0 }) }
const { cappello, cappelloPiano } = await import('../src/berretti.js')
const forma = (G) => { const h = createHash('md5'); G.traverse((o) => { if (!o.geometry) return; for (const n of Object.keys(o.geometry.attributes).sort()) h.update(n).update(Buffer.from(o.geometry.attributes[n].array.buffer)); if (o.geometry.index) h.update(Buffer.from(o.geometry.index.array.buffer)) }); return h.digest('hex') }
let male = 0
for (const t of ['pompon', 'norvegese', 'marinaio', 'trecce', 'morbido', 'fascia']) for (const d of [0, 1, 2]) { const g = cappelloPiano(t, {}, d); let passi = 0, lungo = 0, q; do { const a = performance.now(); q = g.next(); lungo = Math.max(lungo, performance.now() - a); passi++ } while (!q.done); const si = passi > 3 && forma(q.value) === forma(cappello(t, {}, d)); if (!si) male++; console.log(`${si ? 'ok ' : 'NO '} ${t} ${d}: ${passi} passi, il più lungo ${lungo.toFixed(1)} ms`) }
console.log(male ? `\n${male} non vanno` : '\ntutto bene'); process.exit(male ? 1 : 0)
