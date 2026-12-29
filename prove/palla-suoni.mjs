// node prove/palla-suoni.mjs — i tre colpi di una palla di neve si distinguono, non saturano, cambiano ogni volta e da lontano perdono gli acuti.
import assert from 'node:assert/strict'
import { palla, FS } from '../src/palla-suoni.js'
import { SuoniGioco } from '../src/suoni-gioco.js'
/** Energia in ottave da 62 a 8000 Hz (Goertzel a passi stretti). */
const bande = (y) => { const B = []; for (let f = 62.5; f < 11000; f *= 2) { let e = 0; for (let h = f; h < f * 2; h += f / 12) { const w = 2 * Math.PI * h / FS, c = 2 * Math.cos(w); let a = 0, b = 0; for (const v of y) { const n = v + c * a - b; b = a; a = n } e += a * a + b * b - c * a * b } B.push(e / 12 * f) } const s = B.reduce((p, q) => p + q, 0); return B.map((v) => v / s) }
const centro = (y) => 2 ** bande(y).reduce((s, v, i) => s + v * (i + 6.5), 0), basso = (y) => { const b = bande(y); return b[0] + b[1] }, N = {}
for (const dove of ['giacca', 'casco', 'viso', 'farina']) {
  const t0 = performance.now(), V = [0, 1, 2, 3].map((v) => palla(dove, v)), ms = (performance.now() - t0) / 4; let picco = 0, coda = 0; for (const y of V) { for (const v of y) { assert.ok(Number.isFinite(v)); picco = Math.max(picco, Math.abs(v)) } coda = Math.max(coda, Math.abs(y.at(-1))) }
  assert.ok(picco < 0.9 && coda < 1e-3); let uguali = 0; for (let i = 0; i < 4; i++) for (let j = 0; j < i; j++) { let p = 0, a = 0, b = 0; V[i].forEach((v, k) => { p += v * V[j][k]; a += v * v; b += V[j][k] ** 2 }); uguali = Math.max(uguali, p / Math.sqrt(a * b)) }
  N[dove] = { centro: Math.round(V.reduce((s, y) => s + centro(y), 0) / 4), basso: +(V.reduce((s, y) => s + basso(y), 0) / 4).toFixed(2), uguali: +uguali.toFixed(2), ms: +ms.toFixed(1) }; assert.ok(uguali < 0.95, dove + ' ' + uguali)
}
console.log(N); assert.ok(N.giacca.centro < N.casco.centro && N.giacca.centro < N.viso.centro && N.viso.centro < N.farina.centro, 'la giacca è la più sorda, la farina la più chiara'); assert.ok(N.giacca.basso > 2 * N.viso.basso, 'il tonfo è della giacca, non del viso')
const partiti = [], nodo = (o) => { const n = { connect: (x) => x, disconnect() {}, gain: {}, frequency: {}, Q: {}, playbackRate: {}, start() { partiti.push(this) }, ...o }; return n }, filtri = [], volumi = [], c = { currentTime: 0, createBuffer: (_, n) => { const d = new Float32Array(n); return { getChannelData: () => d } }, createBufferSource: () => nodo(), createBiquadFilter: () => { const n = nodo(); filtri.push(n); return n }, createGain: () => { const n = nodo(); volumi.push(n); return n } }
const G = new SuoniGioco({ c, g: nodo() }); G.pallaAddosso('casco', 1, 1, false); G.pallaAddosso('casco', 0.1, 1, false); assert.equal(partiti.length, 2); assert.notEqual(partiti[0].buffer, partiti[1].buffer, 'mai lo stesso due volte di fila'); assert.ok(filtri[1].frequency.value < 800 && filtri[0].frequency.value > 9000); assert.ok(volumi[1].gain.value < volumi[0].gain.value * 0.2)
G.pallaAddosso('viso', 1, 1.3, true); assert.equal(partiti.length, 4, 'a te ricade la farina'); G.pallaAddosso('ginocchio', 1, 1, false); assert.equal(partiti.length, 4); new SuoniGioco({}).pallaAddosso('viso', 1, 1, true)
console.log('ok Giacca, casco e viso distinti; distanza, forza, farina e versioni')
