// La musica e il fuoco del campo, misurati senza browser: node prove/krampus-musica.mjs [cartella dei wav]
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { FS } from '../src/krampus-ricette.js'
import { Campo, GIRI, TEMPI, VOLUMI, durata, incidi, note } from '../src/krampus-musica.js'
import { Vivo } from '../src/vivo.js'
const dove = process.argv[2]; if (dove) mkdirSync(dove, { recursive: true })
const wav = (y) => { const b = Buffer.alloc(44 + y.length * 2); b.write('RIFF'); b.writeUInt32LE(36 + y.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(FS, 24); b.writeUInt32LE(FS * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(y.length * 2, 40); y.forEach((x, i) => b.writeInt16LE(Math.round(x * 32000), 44 + i * 2)); return b }
const forza = (y, a, n, f) => { const w = 2 * Math.PI * f / FS, c = 2 * Math.cos(w); let p = 0, q = 0; for (let i = 0; i < n; i++) { const x = y[a + i] * Math.sin(Math.PI * i / n) ** 2 + c * p - q; q = p; p = x } return p * p + q * q - c * p * q }, hz = (m) => 440 * 2 ** ((m - 69) / 12), Y = {}
for (const g of GIRI) {
  const t = performance.now(), y = (Y[g] = incidi(g)), ms = performance.now() - t; let p = 0, e = 0; for (const x of y) { assert(Number.isFinite(x), g); p = Math.max(p, Math.abs(x)); e += x * x }
  let salto = 0; for (let i = 1; i < y.length; i++) salto = Math.max(salto, Math.abs(y[i] - y[i - 1])); const giunta = Math.abs(y[0] - y.at(-1)); assert(giunta <= salto, `${g}: il giro fa uno scatto`); console.log(g, (y.length / FS).toFixed(2) + ' s', 'rms ' + (20 * Math.log10(Math.sqrt(e / y.length))).toFixed(1) + ' dB', `giunta ${giunta.toFixed(3)} (passo più grande ${salto.toFixed(3)})`, ms.toFixed(0) + ' ms'); assert(p < 0.86); if (dove) writeFileSync(`${dove}/${g}.wav`, wav(y))
}
for (const che of ['ballo', 'sera']) { // le note scritte si sentono davvero: quella giusta più forte delle due accanto
  let bene = 0, tutte = 0; for (const [t, d, m] of note(che)) { if (d < 0.3) continue; const a = Math.round((t + 0.05) * FS), n = Math.min(Y[che + '-fisa'].length - a, Math.round((d - 0.05) * FS)), F = (k) => forza(Y[che + '-fisa'], a, n, hz(m + k)); tutte++; if (F(0) > 2 * F(1) && F(0) > 2 * F(-1)) bene++ } console.log(che, 'note riconosciute', bene, 'su', tutte); assert(bene >= tutte * 0.9)
  assert(Math.abs(Y[che + '-fisa'].length / FS - durata(che)) < 0.001)
}
assert.equal(Y['ballo-fisa'].length, Y['ballo-tamburo'].length, 'fisarmonica e tamburo restano insieme per sempre')
for (const [, , m] of note('ballo')) assert([0, 2, 4, 5, 7, 9, 10].includes((m - ([2, 4, 9, 1].includes(m % 12) ? 4 : 3)) % 12), 'la seconda voce esce dalla scala: ' + m)
{ // il tamburo batte tum, tum, pausa, tum
  const y = Y['ballo-tamburo'], o = TEMPI.ballo.ottavo, E = (k) => { let e = 0; const a = Math.round((8 * o * 4 + k * o) * FS); for (let i = 0; i < 0.06 * FS; i++) e += y[a + i] ** 2; return e }; assert(E(0) > 5 * E(4) && E(2) > 5 * E(4) && E(6) > 5 * E(4)) }
const par = () => ({ value: 0, setTargetAtTime(v) { this.a = v } }), nodo = (o = {}) => Object.assign({ connect: (n) => n, disconnect() {} }, o), parti = [], c = { currentTime: 5, state: 'running', createBuffer: (_, n) => ({ getChannelData: () => new Float32Array(n) }), createBiquadFilter: () => nodo({ frequency: par(), Q: par() }), createGain: () => nodo({ gain: par() }), createStereoPanner: () => nodo({ pan: par() }), createBufferSource: () => { const s = nodo({ start(t) { s.t = t; parti.push(s) }, stop() { s.fermo = true } }); return s } }
const V = new Vivo(), K = new Campo({ c, g: nodo(), letti: nodo() }, (p) => ({ d: Math.hypot(p.x, p.z), pan: 0 })), via = K.ascolta(V), inizi = []; V.su('krampus:musica', (d) => inizi.push(d))
V.manda('krampus:campo', { x: 4, z: 0, musica: 'ballo' }); assert.deepEqual([...K.giri.keys()], ['fuoco', 'ballo-fisa', 'ballo-tamburo']); assert.equal(parti[1].t, parti[2].t, 'partono nello stesso istante'); assert.equal(inizi[0].che, 'ballo')
const vol = (n) => K.giri.get(n)?.g.gain.a, vicino = vol('ballo-fisa'); V.manda('krampus:campo', { x: 60, z: 0, musica: 'ballo' }); assert(vol('ballo-fisa') < vicino / 5 && inizi.length === 1); assert(vicino <= VOLUMI['ballo-fisa'])
V.manda('krampus:rissa', {}); assert.equal(vol('ballo-fisa'), 0, 'quando si menano la musica smette'); V.manda('krampus:campo', { x: 4, z: 0, musica: 'ballo' }); assert(!K.giri.has('ballo-fisa') && K.giri.has('fuoco')); c.currentTime += 30; V.manda('krampus:campo', { x: 4, z: 0, musica: 'sera' }); assert(K.giri.has('sera-fisa'))
c.currentTime += 10; for (let i = 0; i < 6; i++) K.passo(); assert.equal(K.giri.size, 0, 'da lontano non resta acceso niente'); via(); console.log('ok krampus-musica'); process.exit(0)
