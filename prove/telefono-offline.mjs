// Dopo vite build: sul telefono (corto=1) si scarica subito solo l'essenziale, quello che si usa resta, e «tutto» completa il gioco. node prove/telefono-offline.mjs
import { readdirSync, readFileSync, statSync } from 'node:fs'
import assert from 'node:assert/strict'
import { Copie, lavoratore, BASE } from './finto-sw.js'
const pieno = readFileSync('dist/sw.js', 'utf8'), N = pieno.match(/spigolo-[0-9a-f]{12}/)[0]
const corto = (s) => { const L = lavoratore(s, copie, { audio: 'ogg&corto=1' }); return L }, copie = new Copie()
const pesa = () => [...copie.tutte.get(N).keys()].map((u) => u.slice(BASE.length)).filter((f) => f && f !== 'impronte').reduce((a, f) => a + statSync('dist/' + f).size, 0) / 1e6
const L = corto(pieno); await L.installa(); const primi = pesa(), c = copie.tutte.get(N); console.log(`ok  prima apertura: ${primi.toFixed(1)} MB in ${L.conto.rete} file`); assert(primi < 60)
for (const f of ['index.html', 'gente/persone.bin', 'racines/rilievo.dat', 'atleti/tuta.bin']) assert(c.has(BASE + f), f)
for (const f of readdirSync('dist/assets')) if (/\.worker-.*\.js$/.test(f)) assert(c.has(BASE + 'assets/' + f), 'operaio che manca senza rete: ' + f)
assert(!c.has(BASE + 'auto/macchine.bin')); await L.chiedi('auto/macchine.bin'); assert(c.has(BASE + 'auto/macchine.bin')); const n = L.conto.rete; await L.chiedi('auto/macchine.bin'); assert.equal(L.conto.rete, n); console.log('ok  quello che si usa resta sul telefono')
{ const X = lavoratore(pieno, copie, { audio: 'ogg&corto=1', rete: async () => Buffer.from('di un’altra versione') }); await X.chiedi('auto/autobus.bin'); assert(!c.has(BASE + 'auto/autobus.bin')); console.log('ok  un file sbagliato si usa ma non si salva') }
const detti = []; await L.messaggio('tutto', { postMessage: (x) => detti.push(x) }); assert.equal(detti.at(-1), 1); assert(detti.every((v, i) => !i || v >= detti[i - 1])); console.log(`ok  scaricato tutto: ${pesa().toFixed(1)} MB`)
const P = new Copie(), T = lavoratore(pieno, P); await T.installa(); assert.equal(P.tutte.get(N).size, c.size); console.log('ok  il computer scarica tutto come prima, e il telefono completo ha gli stessi file')
const nuovo = corto(pieno.replace(N, 'spigolo-222222222222')); await nuovo.installa(); assert.equal(nuovo.conto.rete, 0); assert(copie.tutte.get('spigolo-222222222222').has(BASE + 'auto/macchine.bin')); console.log('ok  con una versione nuova non si riscarica quello che non è cambiato')
