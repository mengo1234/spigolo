// Le forme delle maschere più corte da scaricare: posti arrotondati a 4 centesimi di millimetro e immagine a un quarto di punto (non si vedono), via i vertici che nessun triangolo usa più, gli altri in fila come si incontrano, solo le differenze, e tutto compresso con gzip.
// node strumenti/krampus/stringi.mjs   Riscrive public/krampus/<nome>.bin (la maschera da vicino) e fa <nome>-leggera.bin (quella da lontano, che basta per nascere). Le disposizioni stanno in <nome>.json; chi è già stretto non si tocca. Chi legge: apri() in src/krampus-corpo.js.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { gzipSync, gunzipSync } from 'node:zlib'
import assert from 'node:assert'
import { sciogli } from '../../src/krampus-forme.js'
const tondo = (A, q) => A.map((x) => Math.round(x / q) * q), D = 'public/krampus/', zz = (x, b) => ((x << 1) ^ (x >> 31)) & (b === 2 ? 65535 : 255); let prima = 0, dopo = 0
for (const f of readdirSync(D).filter((x) => x.endsWith('.json'))) {
  const n = f.slice(0, -5), J = JSON.parse(readFileSync(D + f, 'utf8')); if (J.stretta) { console.log(n, 'già a posto'); continue }
  const B = readFileSync(D + n + '.bin'), b = B.buffer.slice(B.byteOffset, B.byteOffset + B.length), piena = [], leggera = [], O = { stretta: 1 }; prima += B.length
  for (const k of ['sopra', 'sotto']) { const q = J.pezzi[k]
    for (const [dove, nome, I, attr] of [[piena, 'piena', new Uint16Array(b, ...q.i), [tondo(new Int16Array(b, ...q.p), 4), new Int8Array(b, ...q.n), tondo(new Uint16Array(b, ...q.uv), 8)]], [leggera, 'leggera', new Uint16Array(b, ...q.i1), [tondo(new Int16Array(b, ...q.p1), 8), new Int8Array(b, ...q.n1), new Uint8Array(b, ...q.c1)]]]) {
      const nuovo = new Map(); for (const i of I) if (!nuovo.has(i)) nuovo.set(i, nuovo.size); const chi = [...nuovo.keys()], nv = chi.length, nt = I.length / 3; const pezzi = []
      { const o = new Uint8Array(I.length * 2); let alto = 0; I.forEach((x, i) => { const y = nuovo.get(x), d = alto - y; if (y === alto) alto++; o[i] = d & 255; o[I.length + i] = d >> 8 }); pezzi.push(o) }
      for (const A of attr) { const c = A.length / (attr[0].length / 3), by = A.BYTES_PER_ELEMENT; for (let j = 0; j < c; j++) { const o = new Uint8Array(nv * by); let p = 0; chi.forEach((x, i) => { const v = A[x * c + j], d = by === 2 ? (v - p) << 16 >> 16 : (v - p) << 24 >> 24, z = zz(d, by); o[i] = z & 255; if (by === 2) o[nv + i] = z >> 8; p = v }); pezzi.push(o) } }
      dove.push(...pezzi); (O[nome] ??= {})[k] = [nv, nt]
      // prova: quello che si rilegge è uguale, triangolo per triangolo
      const [R] = sciogli(Uint8Array.from(Buffer.concat(pezzi)).buffer, { k: [nv, nt] }, nome === 'piena'), G = Object.values([R])[0].k; I.forEach((x, i) => { const y = G.i[i]; for (const [a, r] of [[attr[0], G.p], [attr[1], G.n], [attr[2], G.u]]) { const c = a === attr[0] || a === attr[1] || nome !== 'piena' ? 3 : 2; for (let j = 0; j < c; j++) assert(a[x * c + j] === r[y * c + j], n + k + nome) } }) } }
  const P = gzipSync(Buffer.concat(piena), { level: 9 }), L = gzipSync(Buffer.concat(leggera), { level: 9 }); assert(gunzipSync(P).length === Buffer.concat(piena).length); writeFileSync(D + n + '.bin', P); writeFileSync(D + n + '-leggera.bin', L); const { pezzi, ...resto } = J; void pezzi; writeFileSync(D + f, JSON.stringify({ ...O, ...resto })); dopo += P.length + L.length; console.log(n, B.length >> 10, '→', P.length >> 10, '+', L.length >> 10, 'KB', JSON.stringify(O)) }
console.log('forme MB', (prima / 1e6).toFixed(2), '→', (dopo / 1e6).toFixed(2))
