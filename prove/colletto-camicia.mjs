// Il colletto vero della camicia: sta fuori dalla stoffa, ha le punte, costa poco e solo da vicino; ce l'ha chi porta la camicia e nessun altro.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { colletti, V_COLLO, V_PASSO, U_FIOCCO } from '../src/colletto-camicia.js'
import { SCALA } from '../src/capelli.js'
import { vesti } from '../src/persone-guardaroba.js'
const d = JSON.parse(readFileSync('public/gente/persone.json')), f = readFileSync('public/gente/persone.bin'), b = f.buffer.slice(f.byteOffset, f.byteOffset + f.length), N = d.vertici * d.passo, B = { i16: new Int16Array(b, 0, N / 2), u16: new Uint16Array(b, 0, N / 2), u8: new Uint8Array(b, 0, N), i8: new Int8Array(b, 0, N), i: new Uint16Array(b.slice(N)) }
const I = Object.fromEntries(d.ossa.map(([n], i) => [n, i])), niente = { n: 0, m: 0 }, C = colletti(B, d.pezzi.maglione, I, niente)
const [v0, n] = d.pezzi.maglione.liv[0], u16 = (z) => new Uint16Array(z.i16.buffer); let cima = 0; for (let k = 0; k < n; k++) cima = Math.max(cima, B.u16[(v0 + k) * 11 + 6] / 65535)
assert.ok(cima < V_COLLO - .006, 'la camicia non arriva nel pezzo di foglio del colletto: ' + cima)
const limiti = { colletto: [1500, 480], collettoFiocco: [1950, 640] }
for (const nome in C) {
  assert.equal(C[nome].length, 4); assert.equal(C[nome][2].m, 0); assert.equal(C[nome][3].m, 0) // da lontano neanche un triangolo
  for (const l of [0, 1]) {
    const z = C[nome][l], U = u16(z), P = Array.from({ length: z.n }, (_, k) => [0, 1, 2].map((a) => z.i16[k * 11 + a] * SCALA)); assert.ok(z.m / 3 < limiti[nome][l], `${nome} ${l}: ${z.m / 3} triangoli`)
    for (let k = 0; k < z.n; k++) { const o = k * 22; assert.ok(P[k][1] > 1.33 && P[k][1] < 1.58 && Math.abs(P[k][0]) < .20, 'un punto fuori posto ' + P[k]); assert.equal(z.u8[o + 18] + z.u8[o + 19] + z.u8[o + 20] + z.u8[o + 21], 255); const l = Math.hypot(z.i8[o + 6], z.i8[o + 7], z.i8[o + 8]); assert.ok(l > 118 && l < 132, 'normale ' + l); const v = U[k * 11 + 6] / 65535; assert.ok(v >= V_COLLO - .001 && v <= 1) }
    const vele = P.filter((_, k) => U[k * 11 + 5] / 65535 < U_FIOCCO), basso = Math.min(...vele.map((p) => p[1])), punta = vele.find((p) => p[1] === basso); assert.ok(basso < 1.46 && Math.abs(punta[0]) > .03 && punta[2] > 0, 'le punte stanno davanti: ' + punta)
    const fuori = Math.max(...vele.map((p) => Math.abs(p[0]))); assert.ok(fuori < .165, 'il colletto sta vicino al collo: ' + fuori)
    const s = vele.reduce((a, p) => a + p[0], 0) / vele.length; assert.ok(Math.abs(s) < .006, 'i due lati sono uguali ' + s); assert.equal(vele.length === P.length, nome === 'colletto')
  }
}
assert.ok(V_COLLO + V_PASSO * .05 < 1)
let con = 0
for (const t of ['sciatore', 'cameriere', 'montanaro', 'tirolese', 'dj', 'nonno', 'mucca']) for (let k = 0; k < 12; k++) { const { capi } = vesti(t, k), q = capi.filter((c) => c.n.startsWith('colletto')); const deve = ['cameriere', 'montanaro', 'tirolese'].includes(t); assert.equal(q.length, deve ? 1 : 0, t + k); if (q[0]) { con++; assert.equal(q[0].posto, capi.find((c) => c.n === 'maglione').posto) } }
const A = readFileSync('src/accosciato.js', 'utf8'), G = readFileSync('src/giacche-pista.js', 'utf8'); assert.match(A, /vec3 qo = dalBacino\(q\)/); assert.match(readFileSync('src/persone-corpo.js', 'utf8'), /bA = cella\(0\); bB = cella\(1\); bC = cella\(2\);/); assert.match(A, /oT = qo;.*oM = mo \*/); assert.match(A, /t = mix\(t, oT \+ oM, oW\)/); assert.doesNotMatch(G, /step\(-\.02,taglio\)/)
console.log(`colletto della camicia: ${C.colletto[0].m / 3}/${C.colletto[1].m / 3} triangoli, col farfallino ${C.collettoFiocco[0].m / 3}/${C.collettoFiocco[1].m / 3}; ${con} vestiti con la camicia, a posto`)
