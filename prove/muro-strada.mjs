// node prove/muro-strada.mjs — il muro delle strade senza grafica: sassi di misure e rocce diverse, neve a mucchi e non a nastro, numeri sani, neve che non buca la strada
import assert from 'node:assert/strict'
globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => new Proxy({}, { get: (_, k) => (k === 'createImageData' || k === 'getImageData' ? (w, h, a, b) => ({ data: new Uint8ClampedArray((a ?? w) * (b ?? h) * 4) }) : k.startsWith?.('create') ? () => ({ addColorStop() {} }) : () => {}), set: () => true }) }) }
const { strade, Tela, sassi } = await import('../src/strade.js'), A = new Tela(), W = new Tela(), via = (x) => 14 * Math.sin((x + 120) / 4 / 13), p = Array.from({ length: 61 }, (_, k) => [k * 4 - 120, via(k * 4 - 120)])
const suolo = (x, z) => { const d = z - via(x); return d > 0 ? -Math.min(9, Math.max(0, d - 4) * 0.55) : Math.min(9, Math.max(0, -d - 4) * 0.62) }
strade([{ p, largo: 6.4 }], { suolo, grezza: suolo, margine: () => -99, zona: () => ({ A, W }), occupa() {}, casa: () => false, piazza: () => false, palo() {}, steccato() {} })
for (const t of [A, W]) { assert(t.p.every(Number.isFinite) && t.u.every(Number.isFinite) && t.c.every(Number.isFinite), 'numeri rotti'); assert(Math.max(...[0].concat(t.i.filter((_, i) => i % 97 === 0))) < t.p.length / 3) }
// la neve sopra il parapetto a valle (0,47–1,05 m dal ciglio, quota della copertina 0,62 sopra la strada a 0,33)
const cime = new Map(); for (let i = 0; i < A.p.length; i += 3) { const [x, y, z] = A.p.slice(i, i + 3), d = z - via(x) - 3.2; if (Math.abs(x) < 90 && d > 0.4 && d < 1.2 && y > 0.7 && y < 1.6) { const k = Math.round(x / 0.3); cime.set(k, Math.max(cime.get(k) ?? 0, y)) } }
const h = [...cime.values()], sotto = Math.min(...h), sopra = Math.max(...h), nuda = h.filter((v) => v < sotto + 0.03).length / h.length
assert(h.length > 300, 'neve non trovata ' + h.length); assert(sopra - sotto > 0.12, 'neve tutta alta uguale'); assert(nuda > 0.05 && nuda < 0.6, 'pietra nuda ' + nuda.toFixed(2))
const t0 = performance.now(), I = sassi().image, D = I.data; let fughe = 0; for (let i = 3; i < D.length; i += 4) if (D[i] < 105) fughe++; const f = fughe / (D.length / 4); assert(f > 0.05 && f < 0.45, 'fughe ' + f)
console.log(`muro: ${W.i.length / 3 | 0} triangoli di pietra e ${A.i.length / 3 | 0} di asfalto e neve su 240 m; neve alta da ${(sotto).toFixed(2)} a ${sopra.toFixed(2)} m, ferma sulla pietra nuda il ${(nuda * 100).toFixed(0)}%; fughe ${(f * 100).toFixed(0)}%, mappa in ${(performance.now() - t0).toFixed(0)} ms`)
