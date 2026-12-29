// node prove/piazzali-piedi.mjs — chi gioca, sui parcheggi e sui piazzali, sta sopra l'asfalto che si vede: confronta la quota dei piedi con quella dei punti che `parcheggio` disegna, a cominciare dal piazzale della Stubn
import assert from 'node:assert/strict'
import { mondoVero } from './mondo-vero.mjs'
const ap = await mondoVero(), { Paese, sopraAsfalto } = await import('../src/paese.js'), { Pedone } = await import('../src/a-piedi.js')
const Q = Object.assign(Object.create(Paese.prototype), { mondo: ap, asfalto: new Set(), _p: {}, occupa() {}, zona: () => ({ A: { punto: () => 0, faccia() {} } }), fuoriStrada: () => false, macchine: { aggiungi() {} } })
ap.paese = Q; const dritto = (x, z) => Pedone.prototype.terreno.call({ calp: { pronto: false }, attesa: 0, M: ap }, x, z, null)
const S = { p: [], c: [] }; for (const [x, z, w, d, g, pulito] of [[225.6, -1333, 21, 13.4, -20, true], [244, -1342, 31, 7.4, 2.5, true], [170, -1332, 34, 20, -18, false]]) Q.parcheggio(S, x, z, w, d, g, 0, pulito)
let punti = 0, prima = 0, dopo = 0; for (let i = 0; i < S.p.length / 3; i++) { if (S.c[i * 4 + 3] < 0.6) continue; const [x, y, z] = S.p.slice(i * 3, i * 3 + 3); punti++; prima = Math.max(prima, y - ap.altezza(x, z)); dopo = Math.max(dopo, Math.abs(y - dritto(x, z))) }
assert(punti > 500, 'asfalto non trovato ' + punti); assert(dopo < 0.03, 'i piedi stanno a ' + (dopo * 100).toFixed(1) + ' cm dall\'asfalto'); assert.equal(sopraAsfalto(233, -1300), 0)
console.log(`piazzali: ${punti} punti d'asfalto pieno; a (233, -1342) l'asfalto è ${(Q.sopraAsfalto(233, -1342) * 100).toFixed(1)} cm sopra il terreno; piedi sotto l'asfalto: prima ${(prima * 100).toFixed(1)} cm, ora al massimo ${(dopo * 100).toFixed(1)} cm`)
process.exit(0)
