// I suoni dei Krampus, misurati senza browser: node prove/krampus-suoni.mjs [cartella dove scrivere i wav]
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { FS, NOMI, cuoci, versioni } from '../src/krampus-ricette.js'
import { KrampusSuoni } from '../src/krampus-suoni.js'
import { Vivo } from '../src/vivo.js'
const dove = process.argv[2]; if (dove) mkdirSync(dove, { recursive: true })
const wav = (y) => { const b = Buffer.alloc(44 + y.length * 2); b.write('RIFF'); b.writeUInt32LE(36 + y.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(FS, 24); b.writeUInt32LE(FS * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(y.length * 2, 40); y.forEach((x, i) => b.writeInt16LE(Math.round(x * 32000), 44 + i * 2)); return b }
/** Forza a ogni terzo d'ottava, col metodo di Goertzel su un pezzo. */
const BANDE = Array.from({ length: 24 }, (_, i) => 60 * 2 ** (i / 3))
/** Quanto pesa ogni altezza per l'orecchio (curva A, in energia). */
const ORECCHIO = (f) => { const q = f * f; return (1.26 * 12194 ** 2 * q * q / ((q + 20.6 ** 2) * Math.sqrt((q + 107.7 ** 2) * (q + 737.9 ** 2)) * (q + 12194 ** 2))) ** 2 }
function spettro(y, da = 0, n = 8192) { const L = Math.min(n, y.length - da); return BANDE.map((f) => { let e = 0; for (const k of [0.92, 1, 1.09]) { const w = 2 * Math.PI * f * k / FS, c = 2 * Math.cos(w); let a = 0, b = 0; for (let i = 0; i < L; i++) { const x = y[da + i] * Math.sin(Math.PI * i / L) ** 2 + c * a - b; b = a; a = x } e += a * a + b * b - c * a * b } return e * ORECCHIO(f) }) }
const centro = (S) => 2 ** (S.reduce((a, e, i) => a + e * Math.log2(BANDE[i]), 0) / S.reduce((a, e) => a + e, 0)), Q = {}; let ms = 0
for (const nome of NOMI) for (let v = 0; v < versioni(nome); v++) {
  const t = performance.now(), y = cuoci(nome, v); ms += performance.now() - t; let p = 0, e = 0; for (const x of y) { assert(Number.isFinite(x), nome); p = Math.max(p, Math.abs(x)); e += x * x } assert(p > 0.85 && p < 0.95, `${nome} picco ${p}`); assert(Math.abs(y.at(-1)) < 0.02 && Math.abs(y[0]) < 0.02, nome + ' comincia o finisce con uno scatto')
  const i = y.findIndex((x) => Math.abs(x) > 0.3), S = spettro(y, Math.max(0, i - 200)); (Q[nome] ??= []).push({ y, S, hz: centro(S), rms: Math.sqrt(e / y.length), attacco: i / FS }); if (dove) writeFileSync(`${dove}/${nome}-${v}.wav`, wav(y))
}
const hz = (n) => Q[n][0].hz
console.log(NOMI.map((n) => `${n} ${Q[n][0].hz.toFixed(0)}`).join(' · ')); console.log(`${Object.values(Q).flat().length} suoni in ${ms.toFixed(0)} ms`)
assert(hz('ferro') < hz('ferroPiccola') && hz('bronzo') < hz('bronzoPiccola') && hz('ferro') < hz('bronzoPiccola'), 'le campane grosse sono più basse')
assert(hz('mani') < hz('mazza') && hz('mani') < hz('pala') && hz('verghe') > hz('pala'), 'ogni arma ha il suo peso'); assert(hz('urla') > 380 && hz('urla') < 1400, 'le urla sono gridate, non mugugnate'); assert(hz('fucile') < 900 && hz('tamburo') < 250, 'fucile e tamburo stanno in basso')
{ // due armi diverse non si confondono
  const A = ['mazza', 'verghe', 'forcone', 'catena', 'pala', 'slittino', 'ghiaccio', 'para', 'mani', 'neve'], norma = (S) => { const L = S.map((e) => Math.log10(e + 1e-6)), m = Math.max(...L); return L.map((x) => Math.max(-4, x - m)) }; let min = [9]
  for (const a of A) for (const b of A) if (a < b) { const x = norma(Q[a][0].S), z = norma(Q[b][0].S), d = Math.sqrt(x.reduce((s, q, i) => s + (q - z[i]) ** 2, 0) / x.length); if (d < min[0]) min = [d, a, b] } console.log('più simili', min); assert(min[0] > 0.18, 'due armi suonano uguali: ' + min)
}
// ───────── gli eventi
const parti = [], par = () => ({ value: 0, setTargetAtTime(v) { this.a = v } }), nodo = (o = {}) => Object.assign({ connect: (n) => n, disconnect() {} }, o)
const c = { currentTime: 10, state: 'running', createBuffer: (_, n) => { const d = new Float32Array(n); return { length: n, getChannelData: () => d } }, createBiquadFilter: () => nodo({ frequency: par(), Q: par() }), createGain: () => nodo({ gain: par() }), createStereoPanner: () => nodo({ pan: par() }), createBufferSource: () => { const s = nodo({ playbackRate: par(), start(t, da) { s.t = t; s.da = da; parti.push(s) }, stop(t) { s.ferma = t } }); return s } }
const V = new Vivo(), K = new KrampusSuoni({ c, g: nodo() }, (p) => ({ d: Math.hypot(p.x, p.z), pan: p.x / Math.max(6, Math.hypot(p.x, p.z)) })), via = K.ascolta(V), suona = K.suona.bind(K); const nomi = []; K.suona = (n, ...a) => { const v = suona(n, ...a); nomi.push([n, v]); return v }
const manda = (t, d = {}) => { nomi.length = 0; V.manda('krampus:' + t, { chi: 'murl', x: 3, z: 2, ...d }); return nomi.map((q) => q[0]) }
for (const arma of ['mazza', 'verghe', 'forcone', 'catena', 'pala', 'slittino', 'fionda', 'fucile', 'mani']) { assert(manda('carica', { arma, tempo: 0.8 }).length, arma + ' parte muta'); assert(manda('colpo', { arma, preso: true, danno: 10, tx: 1, tz: 1 }).length, arma + ' arriva muta'); assert(manda('colpo', { arma, preso: false, danno: 10, tx: 1, tz: 1 }).length, arma + ' a vuoto è muta') }
for (const t of ['para', 'preso', 'aTerra', 'svita', 'riavvita', 'asseCade', 'bastone', 'dipinge', 'campane']) assert(manda(t).length, t + ' è muto'); for (const che of ['spintone', 'testata', 'tonfo', 'morso', 'russa', 'rutto', 'passo']) assert(manda('corpo', { che }).length, che + ' è muto')
assert.deepEqual(manda('ritmo', { n: 3 }).filter((n) => n === 'tamburo').length, 3); assert.deepEqual(manda('ritmo', { n: 3, tu: true }), ['manate', 'manate', 'manate'])
{ nomi.length = 0; const t0 = c.currentTime; V.manda('krampus:carica', { chi: 'ploff', arma: 'mazza', tempo: 0.95, x: 0, z: 0 }); assert(Math.abs(nomi[0][1].t + 0.36 - t0 - 0.95) < 0.01, 'il fendente è al massimo quando arriva il colpo') }
assert.deepEqual(manda('chiama', { con: 'corno', tempo: 4 }), ['corno']); const corno = nomi[0][1]; assert.deepEqual(manda('cornoRotto', { con: 'corno' }), ['cornoRotto']); assert(corno.s.ferma < c.currentTime + 0.2, 'il corno interrotto tace subito'); assert.deepEqual(manda('chiama', { chi: 'ploff', con: 'campanaccio', tempo: 4 }), ['martello'])
assert.deepEqual(manda('arriva'), ['urla']); assert.deepEqual(manda('arriva', { chi: 'zack' }), [], 'un’ondata grida una volta sola'); assert(!manda('preso', { chi: 'ploff' }).includes('dolore'), 'Ploff non ha voce')
parti.length = 0; for (let i = 0; i < 60; i++) manda('campana', { chi: 'k' + i, quale: 'ferro', forza: 1 }); assert.equal(parti.length, 14, 'mai più di 14 campanacci insieme'); parti.forEach((s) => s.onended()); parti.length = 0; manda('campana', { quale: 'ferro', x: 90 }); assert.equal(parti.length, 0, 'da lontano non costano niente')
{ const vicino = K.suona('mazza', 1, { x: 1, z: 0 }), lontano = K.suona('mazza', 1, { x: 40, z: 0 }); assert(vicino.l > lontano.l * 4 && lontano.t > vicino.t + 0.1) }
K.scricchiola({ x: 0, z: 0 }); assert.equal(nomi.at(-1)[0], 'crepa')
via(); assert.deepEqual(manda('para'), []); console.log('ok krampus-suoni')
