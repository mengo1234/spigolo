// Le copie ridotte del villaggio (src/krampus-maglie.js): quanto pesano, e che nessun punto si sposti più della sua celletta. node prove/krampus-magre.mjs [pezzi…]
import { Cantiere, materiali } from '../src/edile.js'
import { tinte } from '../src/krampus-cose.js'
import { pezzi } from '../src/krampus-officina.js'
import { raccogli, CELLE } from '../src/krampus-maglie.js'
import { montagna } from './montagna.mjs'
const { mondo: W } = montagna(), TUTTI = pezzi((x, z) => W.altezza(x, z)), T = tinte(materiali())
let male = 0, S = [0, 0, 0], peggio = 0
for (const id of process.argv[2] ? process.argv.slice(2) : ['capo', 'lunga', 'dente', 'fuoco', 'schiena']) {
  const conto = [0, 0, 0]
  const C = new Cantiere(); TUTTI.find((p) => p.id === id).fa(C, T)
  for (const m of C.maglie.values()) {
    if (m.g === 1) continue; const n = m.n / 13, P = new Float32Array(n * 3), I = new Uint32Array(n); for (let v = 0; v < n; v++) { P[v * 3] = m.v[v * 13]; P[v * 3 + 1] = m.v[v * 13 + 1]; P[v * 3 + 2] = m.v[v * 13 + 2]; I[v] = v } conto[0] += n / 3
    for (const [k, c] of CELLE.entries()) { const g = raccogli(P, I, c); let q, t = performance.now(); for (;;) { q = g.next(); peggio = Math.max(peggio, performance.now() - t); t = performance.now(); if (q.done) break } conto[k + 1] += q.value.length / 3; for (const v of q.value) if (!(v < n)) male++ }
  }
  conto.forEach((c, i) => { S[i] += c }); console.log(id, conto.map(Math.round).join(' → ')); if (conto[1] > conto[0] || conto[2] > conto[0] * 0.6 || !conto[2]) { male++; console.log('NO  poco ridotta o vuota') }
}
console.log('tutto', S.map(Math.round).join(' → '), '· passo più lungo', peggio.toFixed(1), 'ms', male ? 'DA RIFARE' : '· tutto bene'); process.exit(male ? 1 : 0)
