// Il programma lungo della gente parte per ultimo? node prove/ultimo-in-fila.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ultimo } from '../src/ultimo-in-fila.js'
const scena = (quando) => { let t = 0; const g = { fila: [], corso: [], persa: false }, P = [], r = { info: { programs: P } }; return { t: () => t, g, P, gira: (o = {}) => ultimo(r, g, { ora: () => t, dormi: async (ms) => { t += ms; quando(t, g, P) }, ...o }) } }
{ const s = scena(() => {}); assert.equal(await s.gira(), true); assert(s.t() >= 1500 && s.t() <= 2000, 'fila vuota: parte subito dopo la calma') }
{ const s = scena((t, g) => { g.fila.length = t < 8000 ? 1 : 0 }); s.g.fila.push(1); assert.equal(await s.gira(), true); assert(s.t() >= 9500, 'aspetta la fila') }
{ let pronto = false; const s = scena((t) => { pronto = t >= 12000 }); s.P.push({ isReady: () => pronto }); assert.equal(await s.gira(), true); assert(s.t() >= 13500, 'aspetta anche i programmi chiesti fuori dalla guardia') }
{ const s = scena((t, g) => { g.corso.length = t % 1000 === 0 ? 1 : 0 }); assert.equal(await s.gira(), false); assert(s.t() >= 60000 && s.t() < 61000, 'dopo un minuto passa comunque') }
{ const s = scena((t, g) => { g.persa = t < 5000 }); s.g.persa = true; assert.equal(await s.gira(), true); assert(s.t() >= 6500, 'con la scheda persa aspetta') }
{ const f = readFileSync(new URL('../src/scena.js', import.meta.url), 'utf8'); assert.match(f, /persone\.intera\(async \(L\) => \{ if \(!this\.macchina\.telefono\) await ultimo\(this\.r, this\.guardia\); return prepara\(L\) \}\)/, 'la scena aspetta prima di chiedere ogni programma vero') }
{ const s = scena(() => {}); s.P.push({ isReady() { throw TypeError('fuso') } }); assert.equal(await s.gira(), true, 'un programma fuso non lo ferma') }
console.log('TUTTO BENE')
