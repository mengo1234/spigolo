// node prove/uccelli-versi.mjs [cartella dei wav] — i versi degli otto uccelli: forti il giusto, all'altezza giusta, ognuno diverso dagli altri. L'orecchio resta a chi ascolta.
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { VERSI, PORTATA, R_VERSO as R, cuociVerso } from '../src/uccelli-versi.js'
import { Voci } from '../src/animali-voci.js'
const dove = process.argv[2]; if (dove) mkdirSync(dove, { recursive: true })
/** Hz al centro del suono, e quanto resta zitto. */
const misura = (y) => { let tot = 0, som = 0, p = 0; for (let f = 100; f < 9000; f *= 1.03) { const n = 2048; let e = 0; for (let da = 0; da + n < y.length; da += n) { const w = 2 * Math.cos(2 * Math.PI * f / R); let a = 0, b = 0; for (let i = 0; i < n; i++) { const s = y[da + i] + w * a - b; b = a; a = s } e += a * a + b * b - w * a * b } tot += e; som += e * Math.log(f) } for (const x of y) p = Math.max(p, Math.abs(x)); return { hz: Math.exp(som / tot), p } }
const TRA = { corvoImperiale: [600, 1700], gipeto: [2400, 3500], perniceBianca: [800, 2000], cinciaCiuffo: [3500, 6500], galloForcello: [350, 700], picchioNero: [1600, 3000], nocciolaia: [1500, 3500], civettaCapogrosso: [700, 1000] }
let ms = 0
for (const [chi, T] of Object.entries(VERSI)) for (const tipo of Object.keys(T)) {
  if (!T[tipo]) { assert.equal(cuociVerso(R, chi, tipo), null); continue }
  const t = performance.now(), y = cuociVerso(R, chi, tipo), m = misura(y); const costo = performance.now() - t; ms = Math.max(ms, costo); assert.ok(y.every(Number.isFinite), chi + tipo); assert.ok(m.p > 0.5 && m.p < 0.95, `${chi} ${tipo} picco ${m.p}`); assert.ok(Math.abs(y.at(-1)) < 0.01, 'finisce tagliato: ' + chi + ' ' + tipo)
  if (tipo === 'richiamo') assert.ok(m.hz > TRA[chi][0] && m.hz < TRA[chi][1], `${chi}: ${m.hz | 0} Hz`)
  const z = cuociVerso(R, chi, tipo); assert.ok(z.some((x, i) => Math.abs(x - y[i]) > 0.05), 'due volte uguale: ' + chi)
  console.log(chi.padEnd(18), tipo.padEnd(9), (y.length / R).toFixed(1) + ' s', (m.hz | 0) + ' Hz')
  if (dove) { const d = Buffer.alloc(44 + y.length * 2); d.write('RIFF', 0); d.writeUInt32LE(36 + y.length * 2, 4); d.write('WAVEfmt ', 8); d.writeUInt32LE(16, 16); d.writeUInt16LE(1, 20); d.writeUInt16LE(1, 22); d.writeUInt32LE(R, 24); d.writeUInt32LE(R * 2, 28); d.writeUInt16LE(2, 32); d.writeUInt16LE(16, 34); d.write('data', 36); d.writeUInt32LE(y.length * 2, 40); y.forEach((x, i) => d.writeInt16LE(x * 32767 | 0, 44 + i * 2)); writeFileSync(`${dove}/${chi}-${tipo}.wav`, d) }
}
// nel gioco: tre versioni, mai la stessa di fila, zitto se è lontano
const n = () => ({ gain: { value: 0 }, frequency: { value: 0 }, pan: { value: 0 }, playbackRate: { value: 1 }, connect: (x) => x, start(t) { usati.push([this.buffer, t]) } }), usati = [], c = { state: 'running', currentTime: 1, createGain: n, createBiquadFilter: n, createStereoPanner: n, createBufferSource: n, createBuffer: (_, l) => ({ getChannelData: () => new Float32Array(l) }) }, V = new Voci(); V.s = { c, g: n() }
for (let i = 0; i < 12; i++) assert.ok(V.verso('civettaCapogrosso', 'richiamo', 34, 0.4) > 1); for (let i = 1; i < 12; i++) assert.notEqual(usati[i][0], usati[i - 1][0]); assert.ok(Math.abs(usati[0][1] - 1.1) < 1e-9, 'a 34 metri arriva un decimo dopo')
assert.equal(V.verso('cinciaCiuffo', 'richiamo', 80), 0); assert.equal(V.verso('civettaCapogrosso', 'involo', 3), 0); assert.equal(V.verso('boh'), 0); for (const k in VERSI) assert.ok(PORTATA[k])
console.log('ok Otto uccelli, ognuno alla sua altezza; il verso più caro si prepara in meno di', Math.ceil(ms), 'ms (misura compresa)')
