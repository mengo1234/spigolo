// Il villaggio dei Krampus come si vede da fuori, in un file solo: public/krampus/lontano.dat. Chi arriva lo vede subito, i pezzi veri si montano dopo (src/krampus-villaggio.js).
// Prima, insieme: node prove/krampus-cotto.mjs 0/4 … 3/4. Poi: node strumenti/krampus-lontano.mjs   (con `prova` non scrive: dice se il file è fresco)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync, gzipSync } from 'node:zlib'
import { cotti } from '../prove/krampus-cotto.mjs'
import { pezzi, suLaGriglia } from '../src/krampus-officina.js'
import { senzaSegno } from '../src/krampus-lusso.js'
const DIR = 'prove/uscite/cotti', DOVE = 'public/krampus/lontano.dat', T = { Float32Array, Int8Array, Uint8Array, Uint8ClampedArray, Uint16Array, Int16Array, Uint32Array, Int32Array }, k = cotti()
if (!k) { console.log('mancano i pezzi pronti: node prove/krampus-cotto.mjs 0/4 … 3/4'); process.exit(1) }
const apri = (id) => { const F = readFileSync(`${DIR}/${k}L-${id}.bin`), B = F.buffer.slice(F.byteOffset, F.byteOffset + F.length), n = new DataView(B).getUint32(4, true); return JSON.parse(new TextDecoder().decode(new Uint8Array(B, 8, n)), (q, v) => (v && v.$ ? new T[v.$](B, 8 + n + v.da, v.n) : v)) }
/** I posti: fra uno e l'altro c'è spazio, e ognuno si accende da sé. */
const posto = (p) => (p.x > 180 && p.x < 275 && p.z > 1292 ? 0 : p.x > 300 ? 1 : p.z < 1290 ? 2 : 3)
const L = pezzi(suLaGriglia(apri('neve').h)).sort((a, b) => posto(a) - posto(b)), testa = { pezzi: L.map((p) => ({ id: p.id, x: +p.x.toFixed(3), y: +p.y.toFixed(3), z: +p.z.toFixed(3), posto: posto(p) })), tipi: {} }, tipi = {}
for (const [n, p] of L.entries()) {
  const d = apri(p.id); if (d.fumi.length) testa.pezzi[n].fumi = d.fumi
  for (const m of d.maglie) {
    if (!m.parti) continue
    const q = (tipi[m.tipo] ??= { v: [], guscio: [], remota: [], pezzi: L.map(() => null) }), N = new Map(), O = [], di = (v) => { let i = N.get(v); if (i === undefined) { N.set(v, (i = O.length)); O.push(v) } return i }, G = [], R = []
    for (const e of m.lontana ? [m.lontana] : m.parti) { const [a, c] = e.V.at(-1); for (const v of e.T.subarray(a, a + c)) G.push(di(v)) }
    for (const v of m.parti[0].remota ?? []) R.push(di(v)); if (!G.length && !R.length) continue
    const base = q.v.length, c = Math.cos(p.giro), s = Math.sin(p.giro)
    for (const v of O) { // già girati come sta il pezzo; la quota la mette il gioco
      const x = m.p[v * 3], z = m.p[v * 3 + 2], a = m.n[v * 4], b = m.n[v * 4 + 1], e = m.n[v * 4 + 2], l = Math.hypot(a, b, e) || 1
      q.v.push([c * x + s * z, m.p[v * 3 + 1], c * z - s * x, (c * a + s * e) / l, b / l, (c * e - s * a) / l, ...(p.id === 'villone' ? senzaSegno(m.u[v * 2], m.u[v * 2 + 1]) : [m.u[v * 2], m.u[v * 2 + 1]]) /* qui il villone ha il materiale di tutti */, m.c[v * 4], m.c[v * 4 + 1], m.c[v * 4 + 2], m.c[v * 4 + 3], m.s[v * 4], m.s[v * 4 + 1], n])
    }
    const P = (q.pezzi[n] ??= { g: [q.guscio.length, 0], r: [q.remota.length, 0] }); for (const i of G) q.guscio.push(base + i); for (const i of R) q.remota.push(base + i); P.g[1] = q.guscio.length - P.g[0]; P.r[1] = q.remota.length - P.r[0]
  }
}
// colonne una alla volta, ognuna come differenza dalla riga prima: gzip le stringe a metà
const parti = []
const corto = (V, f) => { const n = V.length, B = Buffer.alloc(n * 2); let era = 0; V.forEach((v, i) => { const x = f(v), e = ((x - era) << 16) >> 16, z = ((e << 1) ^ (e >> 31)) & 65535; era = x; B[i] = z & 255; B[n + i] = z >> 8 }); parti.push(B) }
const byte = (V, f) => { const B = Buffer.alloc(V.length); let era = 0; V.forEach((v, i) => { const x = f(v) & 255; B[i] = (x - era) & 255; era = x }); parti.push(B) }
const indici = (I) => { const n = I.length, B = Buffer.alloc(n * 3); let alto = 0; I.forEach((v, i) => { const z = alto - v; if (z < 0) throw new Error('i punti non sono in fila'); if (v === alto) alto++; B[i] = z & 255; B[n + i] = (z >> 8) & 255; B[2 * n + i] = z >> 16 }); parti.push(B) }
for (const [nome, q] of Object.entries(tipi)) {
  // i punti in fila come li chiedono i triangoli: gli elenchi diventano quasi tutti zeri
  const ordine = [], N = new Int32Array(q.v.length).fill(-1), fila = (I) => I.map((v) => { if (N[v] < 0) { N[v] = ordine.length; ordine.push(v) } return N[v] }); q.guscio = fila(q.guscio); q.remota = fila(q.remota); if (ordine.length !== q.v.length) throw new Error('punti mai usati')
  const V = ordine.map((v) => q.v[v]), mp = V.reduce((m, v) => Math.max(m, Math.abs(v[0]), Math.abs(v[1]), Math.abs(v[2])), 0) / 32767, mu = V.reduce((m, v) => Math.max(m, Math.abs(v[6]), Math.abs(v[7])), 1e-6) / 32767
  testa.tipi[nome] = { punti: V.length, guscio: q.guscio.length, remota: q.remota.length, mp, mu, g: q.pezzi.map((P) => P?.g ?? [0, 0]), r: q.pezzi.map((P) => P?.r ?? [0, 0]) }
  for (const j of [0, 1, 2]) corto(V, (v) => Math.round(v[j] / mp)); for (const j of [6, 7]) corto(V, (v) => Math.round(v[j] / mu)); for (const j of [3, 4, 5]) byte(V, (v) => Math.round(v[j] * 127)); for (const j of [8, 9, 10, 11, 12, 13, 14]) byte(V, (v) => v[j]); indici([...q.guscio, ...q.remota])
}
const J = Buffer.from(JSON.stringify(testa)), capo = Buffer.alloc(8); capo.write('KRL1', 0); capo.writeUInt32LE(J.length, 4)
const tutto = Buffer.concat([capo, J, ...parti]), stretto = gzipSync(tutto, { level: 9 })
if (process.argv[2] === 'prova') { const ok = existsSync(DOVE) && gunzipSync(readFileSync(DOVE)).equals(tutto); console.log(ok ? 'ok   il file è fresco' : 'NO   il file è vecchio: node strumenti/krampus-lontano.mjs'); process.exit(ok ? 0 : 1) }
mkdirSync('public/krampus', { recursive: true }); writeFileSync(DOVE, stretto)
console.log(DOVE, (stretto.length / 1e6).toFixed(2), 'MB, aperto', (tutto.length / 1e6).toFixed(1), JSON.stringify(Object.fromEntries(Object.entries(testa.tipi).map(([n, t]) => [n, { punti: t.punti, guscio: t.guscio / 3, remota: t.remota / 3, mm: +(t.mp * 500).toFixed(2) }]))))
