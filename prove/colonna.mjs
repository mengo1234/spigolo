// node prove/colonna.mjs [cartella wav]   La musica che segue la partita: la stessa logica del gioco, suonata in Node su una partita finta di 80 secondi.
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import * as A from './audio-finto.js'
const qui = new URL('../', import.meta.url); A.allestisci(new URL('public/voci', qui).pathname.replace(/^\/(\w:)/, '$1'), 5)
const { arrangia, momento, Colonna, STRATI } = await import('../src/colonna.js'), { vivo } = await import('../src/vivo.js'), SR = 48000
const base = { stelle: 0, yeti: false, gara: false, v: 6, salita: false, caduto: false, festa: 0 }, zitta = (o) => STRATI.every((k) => o[k] === 0)
assert.ok(zitta(arrangia(null)) && zitta(arrangia({ ...base, stelle: 5, festa: .5 })) && zitta(arrangia(base, 0)), 'fuori partita, alla festa e nel riposo tace')
assert.ok(arrangia({ ...base, stelle: 1 }).tensione < arrangia({ ...base, stelle: 4 }).tensione && !arrangia({ ...base, stelle: 2 }).corsa && arrangia({ ...base, stelle: 3 }).corsa, 'più stelle, più tensione')
assert.ok(!arrangia(base).tensione && arrangia({ ...base, gara: true }).corsa === 1 && arrangia({ ...base, v: 22 }).polso > arrangia(base).polso, 'gara e velocità')
assert.equal(momento({ giro: {}, demo: true, fase: 'scia', d: {} }), null)
console.log('ok  Che cosa suona in ogni momento')

const { Suono } = await import('../src/suono.js'), s = new Suono(); s.avvia(); await s.effetti?.pronti; const c = s.c
const B = {}, C = new Colonna(s); for (const k of [...STRATI, 'fatta', 'persa']) { const y = A.decodifica(readFileSync(new URL(`public/voci/colonna26-${k}.ogg`, qui)), 24000); B[k] = y; const x = y.getChannelData ? y.getChannelData(0) : y
  if (STRATI.includes(k)) { const n = Math.round((k === 'aria' || k === 'cetra' ? 38.4 : 19.2) * 24000), salto = Math.abs(x[n - 1] - x[0]); let tipico = 0; for (let i = 1; i < 4800; i++) tipico = Math.max(tipico, Math.abs(x[i] - x[i - 1])); assert.ok(x.length >= n - 2, k + ' corto: ' + x.length + '/' + n); assert.ok(salto < tipico * 1.6 + .01, `${k}: giunta ${salto.toFixed(4)} contro ${tipico.toFixed(4)}`) } }
console.log('ok  Gli strati girano senza giunta')
C.apri = async (k) => B[k].getChannelData ? B[k] : (() => { const b = c.createBuffer(1, B[k].length, 24000); b.getChannelData(0).set(B[k]); return b })()
C.ascolta(vivo); const d = { v: 6 }, X = { azione: { carabinieri: { stelle: 0 } }, gare: { attiva: null } }, S = { giro: {}, fase: 'scia', d, R: { extra: X, mondo: { festa: { forza: 0 } } } }
const PARTI = [['calma', 0, () => { d.v = 6 }], ['veloce', 14, () => { d.v = 22 }], ['una stella', 24, () => { X.azione.carabinieri.stelle = 1 }], ['quattro stelle', 34, () => { X.azione.carabinieri.stelle = 4 }], ['caduta', 46, () => { d.caduta = {} }], ['presa', 50, () => { d.caduta = null; X.azione.carabinieri.stelle = 0; vivo.manda('missione', { stato: 'persa' }) }], ['gara', 58, () => { X.gare.attiva = {} }], ['festa', 72, () => { X.gare.attiva = null; S.R.mondo.festa.forza = .6 }]], FINE = 82
vivo.manda('missione', { stato: 'parte' })
const n = Math.floor(FINE * SR / 128) * 128, L = new Float32Array(n), R = new Float32Array(n), costo = []; let q = 0, i0 = 0
for (let i = 0; i < n; i += 128) { if (i >= q) { q += SR / 60; const t = i / SR; while (i0 < PARTI.length && t >= PARTI[i0][1]) PARTI[i0++][2](); const p = performance.now(); C.passo(S, 1 / 60, true); costo.push(performance.now() - p); if (i % (128 * 40) === 0) await null; await new Promise((f) => setImmediate(f)) } c.passo(L, R, i, []) }
const tutto = A.misura(L, SR), v = (a, b) => A.misura(L.slice(a * SR, b * SR), SR).rms, M = Object.fromEntries(PARTI.map(([k, t], i) => [k, +v(t + 3, PARTI[i + 1]?.[1] ?? FINE).toFixed(1)])); costo.sort((a, b) => a - b)
console.log('livelli', JSON.stringify(M), '| tutto', JSON.stringify(tutto), '| µs per fotogramma: mediana', (costo[costo.length >> 1] * 1000).toFixed(1), '99%', (costo[Math.floor(costo.length * .99)] * 1000).toFixed(0))
if (process.argv[2]) { mkdirSync(process.argv[2], { recursive: true }); writeFileSync(process.argv[2] + '/colonna-partita.wav', A.wav([L, R], SR)) }
assert.equal(tutto.saturi, 0); assert.ok(tutto.picco < -3, 'picco ' + tutto.picco); assert.ok(M['quattro stelle'] > M.calma + 2 && M.gara > M.calma, 'la caccia e la gara si devono sentire di più'); assert.ok(M.caduta < M['quattro stelle'] - 3); assert.ok(v(FINE - 3, FINE) < -50, 'alla festa la colonna deve tacere')
console.log('ok  La musica segue la partita e non satura')
