// node prove/cappelli-passi.mjs   I cappelli di pelo si fanno a passi piccoli mentre si gioca, e vengono identici, punto per punto, a quelli fatti in un colpo. CONTRO=cartella/src di un'altra copia: identici anche a quella.
import { createHash } from 'node:crypto'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
const tela = () => { const x = new Proxy({}, { get: (_, k) => (k === 'getImageData' ? (a, b, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k === 'createRadialGradient' || k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : () => {}), set: () => true }); return { width: 0, height: 0, getContext: () => x } }; globalThis.document = { createElement: tela }
let no = 0; const ok = (v, t) => { console.log(v ? 'ok' : 'NO', t); if (!v) no++ }
const impronta = (G) => { const h = createHash('sha1'); G.traverse((o) => { if (!o.geometry) return; for (const n of Object.keys(o.geometry.attributes).sort()) { const a = o.geometry.attributes[n].array; h.update(n).update(new Uint8Array(a.buffer, a.byteOffset, a.byteLength)) } const i = o.geometry.index?.array; if (i) h.update(new Uint8Array(i.buffer, i.byteOffset, i.byteLength)) }); return h.digest('hex').slice(0, 12) }
const { cappello, cappelloPiano } = await import('../src/berretti.js'), altra = process.env.CONTRO && await import(pathToFileURL(resolve(process.env.CONTRO, 'berretti.js')))
const C = { base: '#4a3422', secondo: '#5c2a22', terzo: '#3a2718', seme: 2 }, passi = (tipo, d) => { const g = cappelloPiano(tipo, C, d); let q, lungo = 0, n = 0, s = 0; do { const t = performance.now(); q = g.next(); const k = performance.now() - t; lungo = Math.max(lungo, k); s += k; n++ } while (!q.done); return { G: q.value, lungo, n, s } }
for (const tipo of ['colbacco', 'corna']) for (const d of [0, 1, 2]) {
  const a = cappello(tipo, C, d); let b = null, lungo = 1e9; for (let k = 0; k < 5; k++) { b = passi(tipo, d); lungo = Math.min(lungo, b.lungo) } // il passo più lungo nel giro migliore: il computer può essere occupato
  ok(impronta(a) === impronta(b.G) && a.userData.tipo === b.G.userData.tipo, `${tipo} ${d}: a passi è identico`); if (altra) ok(impronta(altra.cappello(tipo, C, d)) === impronta(a), `${tipo} ${d}: identico all'altra copia`)
  if (!d) ok(b.n > 8 && lungo < b.s / 3, `${tipo}: ${b.n} passi, il più lungo ${lungo.toFixed(1)} ms su ${b.s.toFixed(0)}`)
}
const { trameDa } = await import('../src/copricapi.js'); ok(trameDa(74, 62, () => {}, { fondo: [10, 20, 30], cima: [200, 210, 220], macchie: .3 }).map.image.data.length === 74 * 62 * 4, 'la trama con le chiazze si fa')
process.exit(no ? 1 : 0)
