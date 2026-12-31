// node prove/strada-fermata.mjs — la via che scende sopra la fermata entra nella strada della valle, alla stessa quota: le auto ci passano, e nel vuoto non resta nessuno. Terreno e strade veri, senza grafica.
import assert from 'node:assert/strict'
import { mondoVero } from './mondo-vero.mjs'
const { tracciati } = await import('../src/paese.js'), { strade, Tela } = await import('../src/strade.js'), { fianco } = await import('../src/passeggio.js')
const w = await mondoVero(), V = tracciati(), vie = [], A = new Tela(), W = new Tela()
strade(V, { suolo: (x, z) => w.altezza(x, z), grezza: (x, z) => w.grezza(x, z), margine: (x, z) => w.piste.vicina(x, z, {}).margine, zona: () => ({ A, W }), occupa() {}, casa: () => false, piazza: () => false, palo() {}, steccato() {}, fianco: (id, x, s) => (id ? null : fianco(x, s)), profilo: (v) => vie.push(v) })
const id = V.findIndex(({ p }, i) => i && p.some(([x, z]) => Math.hypot(x - 230.1, z + 1386.9) < 2)), v = vie[id], valle = vie[0]; assert(id > 0, 'la via non c’è più')
const [x, z] = v.p.at(-1); let b = null; valle.p.forEach(([a, c], k) => { const d = Math.hypot(a - x, c - z); if (!b || d < b.d) b = { d, k } })
const salto = valle.y[b.k] - v.y.at(-1); let gradino = 0, alta = 0
for (let k = v.p.length - 9; k < v.p.length; k++) { gradino = Math.max(gradino, Math.abs(v.y[k] - v.y[k - 1])); if (k > v.p.length - 7) alta = Math.max(alta, v.y[k] - w.altezza(...v.p[k])) }
console.log(`la via ${id} finisce a ${b.d.toFixed(1)} m dal mezzo della strada della valle, salto ${salto.toFixed(2)} m, gradino più alto ${gradino.toFixed(2)} m ogni 4, sopra la neve al massimo ${alta.toFixed(2)} m`)
assert(b.d < valle.largo / 2, 'non arriva all’asfalto'); assert(Math.abs(salto) < 0.15, 'salto all’incrocio'); assert(gradino < 0.45, 'troppo ripida'); assert(alta < 0.9, 'resta sospesa'); // dove i fogli di mappa si coprivano la strada era doppia: ora è una sola, senza salti né tratti sospesi (via, quota e neve sotto i due cigli)
for (const [nome, X, Z] of [['Unterdorf', -379.3, -1473.1], ['maso', -50, -1482], ['sala', -41, -1306.9]]) {
  const qui = V.map(({ p }, i) => [i, p.map(([a, c], k) => [Math.hypot(a - X, c - Z), k]).sort((a, c) => a[0] - c[0])[0]]).filter(([, [d]]) => d < 14); assert.equal(qui.length, 1, nome + ': la strada è doppia')
  const [[i, [, k0]]] = qui, { p, largo } = V[i], y = vie[i].y; let salto = 0, alto = 0, basso = 9; assert(k0 > 12 && k0 < p.length - 13, nome + ': la strada finisce lì')
  for (let k = k0 - 12; k <= k0 + 12; k++) { const [a, c] = p[k - 1], [e, f] = p[k + 1], l = Math.hypot(e - a, f - c); salto = Math.max(salto, Math.abs(y[k] - y[k - 1])); assert(Math.hypot(p[k][0] - a, p[k][1] - c) < 6.5, nome + ': buco nella strada'); for (const s of [-1, 0, 1]) { const h = y[k] - w.altezza(p[k][0] - (f - c) / l * s * largo / 2, p[k][1] + (e - a) / l * s * largo / 2); alto = Math.max(alto, h); basso = Math.min(basso, h) } }
  console.log(`${nome}: via ${i}, gradino ${salto.toFixed(2)} m ogni 4, sopra la neve da ${basso.toFixed(2)} a ${alto.toFixed(2)} m`); assert(salto < 0.5 && alto < 0.9 && basso > -0.05, nome + ': sospesa o sepolta')
}
console.log('strada-fermata OK'); process.exit(0)
