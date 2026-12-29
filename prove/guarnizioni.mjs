// Le guarnizioni dei vetri: per ogni modello ci sono, seguono il bordo e non escono dalla sagoma. node prove/guarnizioni.mjs
import { readFileSync } from 'node:fs'
import { conGomme, GOMMA } from '../src/guarnizioni.js'
const d = JSON.parse(readFileSync('public/auto/macchine.json')), f = readFileSync('public/auto/macchine.bin'), b = f.buffer.slice(f.byteOffset, f.byteOffset + f.length), D = JSON.parse(readFileSync('public/auto/abitacoli.json')); let o = 0, male = 0, conta = 0
const ok = (si, che) => { conta++; if (!si) { male++; console.error('NO', che) } }
for (const m of d) for (const [L, { v, i, vetri }] of m.livelli.entries()) {
  const p = new Int16Array(b, o, v * 4); o += v * 8; const n = new Int16Array(b, o, v * 4); o += v * 8; const t = new Uint16Array(b, o, v * 2); o += v * 4; const I = new Uint16Array(b, o, i); o += i * 2 + (i % 2) * 2; if (L || !vetri) continue
  const P = Float32Array.from({ length: v * 3 }, (_, k) => p[Math.floor(k / 3) * 4 + k % 3] / 10000), c = new Float32Array(v * 4), a = (D.modelli ?? D).find((q) => q.nome === m.nome), da = a.scatola?.[0] ?? a.cintura ?? 0.8, G = conGomme({ P, n, t, c, I }, vetri, da - 0.06)
  ok(G, m.nome + ': guarnizioni'); if (!G) continue; const nuovi = G.P.length / 3 - v, tri = (G.I.length - i) / 3; let X = 0, Y = 0, y0 = 9; for (let k = v; k < v + nuovi; k++) { X = Math.max(X, Math.abs(G.P[k * 3])); Y = Math.max(Y, G.P[k * 3 + 1]); y0 = Math.min(y0, G.P[k * 3 + 1]) }
  console.log(m.nome.padEnd(12), 'lati', G.lati, 'triangoli', tri, 'largo', X.toFixed(2), 'da', y0.toFixed(2), 'a', Y.toFixed(2), 'cintura', da.toFixed(2)); ok(tri > 100 && tri < 6000, m.nome + ': quanti'); ok(X < m.largo / 2 + 0.02 && Y < m.alto + 0.02, m.nome + ': dentro la sagoma'); ok(G.P.every(Number.isFinite), m.nome + ': numeri'); ok(G.c[v * 4] === GOMMA && Math.max(...G.I) < G.P.length / 3, m.nome + ': indici')
}
console.log(`guarnizioni: ${conta - male}/${conta}`); process.exit(male ? 1 : 0)
