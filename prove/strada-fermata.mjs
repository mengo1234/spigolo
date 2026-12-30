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
assert(b.d < valle.largo / 2, 'non arriva all’asfalto'); assert(Math.abs(salto) < 0.15, 'salto all’incrocio'); assert(gradino < 0.45, 'troppo ripida'); assert(alta < 0.9, 'resta sospesa'); console.log('strada-fermata OK'); process.exit(0)
