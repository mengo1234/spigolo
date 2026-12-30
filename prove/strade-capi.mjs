// node prove/strade-capi.mjs — ogni capo di ogni strada del paese: arriva sull'asfalto di un'altra, a che quota, e quanta strada manca. Terreno e strade veri, senza grafica.
import { mondoVero } from './mondo-vero.mjs'
const { tracciati } = await import('../src/paese.js'), { strade, Tela } = await import('../src/strade.js'), { fianco } = await import('../src/passeggio.js')
const w = await mondoVero(), V = tracciati(), vie = [], A = new Tela(), W = new Tela()
strade(V, { suolo: (x, z) => w.altezza(x, z), grezza: (x, z) => w.grezza(x, z), margine: (x, z) => w.piste.vicina(x, z, {}).margine, zona: () => ({ A, W }), occupa() {}, casa: () => false, piazza: () => false, palo() {}, steccato() {}, fianco: (id, x, s) => (id ? null : fianco(x, s)), profilo: (v) => vie.push(v) })
vie.forEach((v, i) => { for (const [nome, k] of [['inizio', 0], ['fine', v.p.length - 1]]) { const [x, z] = v.p[k]; let b = null; vie.forEach((q, j) => { if (j !== i) q.p.forEach(([a, c], n) => { const d = Math.hypot(a - x, c - z); if (!b || d < b.d) b = { d, j, n, capo: n < 2 || n > q.p.length - 3 } }) }); const q = vie[b.j]
  console.log(`via ${String(i).padStart(2)} (${v.p.length} punti, larga ${v.largo}) ${nome.padEnd(6)} (${x.toFixed(1)}, ${z.toFixed(1)}) · dalla via ${b.j}${b.capo ? ' (capo)' : ''} ${b.d.toFixed(1)} m al mezzo, manca ${(b.d - q.largo / 2).toFixed(1)} all'asfalto · salto ${(q.y[b.n] - v.y[k]).toFixed(2)} · sopra la neve ${(v.y[k] - w.altezza(x, z)).toFixed(2)}`) } })
process.exit(0)
