// Scavalcare muretti, panche e ringhiere, issarsi, e quando invece non si può. node prove/scavalca.mjs
import assert from 'node:assert/strict'
import { mondo, sotto } from './a-terra-nodo.mjs'
import { vivo } from '../src/vivo.js'
const ok = (s) => console.log('ok  ' + s), AVANTI = { x: 0, y: .6 }, CORSA = { x: 0, y: 1, corri: true }
/** Scatole [z vicino, z lontano, sotto, sopra] di traverso alla strada (si cammina verso −z). */
export function scatole(ped, L) {
  const C = ped.calp, dentro = (z) => L.filter(([a, b]) => z <= a && z >= b); C.ora = { finto: true }; C.passo = () => {}; C.nastro = () => null
  C.piano = (x, z, y, sale = .42) => { let m = -1e9; for (const [, , , h] of dentro(z)) if (h <= y + sale && h > m) m = h; return m < -1e8 ? null : { y: m, di: 'legno' } }
  C.tocca = (x, y, z, r = .16) => L.some(([a, b, g, h]) => Math.hypot(Math.max(0, b - z, z - a), Math.max(0, g - y, y - h)) < r)
  C.spingi = (p, y) => { for (const [a, b, g, h] of L) if (h > y + .45 && g < y + 1.7 && p.z < a + .25 && p.z > b - .25) { p.z = p.z > (a + b) / 2 ? a + .25 : b - .25; return true } return false }
}
const prova = (L, modo, rincorsa = 1, quando = null) => {
  vivo.orecchie.delete('comando'); const w = mondo(null), S = w.ped.scavalca; scatole(w.ped, L); let salto = 0, y0 = null, dentro = 99, chi = ''
  for (let k = 0; k < 300 && w.d.z > (quando ?? L[0][0] + .62); k++) w.giro(1 / 60, modo); if (rincorsa === 0) w.giro(.6, { x: 0, y: 0 }); const v0 = w.d.v
  w.giro(1 / 60, { ...modo, ...(rincorsa ? {} : { x: 0, y: 0 }), salto: true }); const che = S.via?.che ?? null, T = S.via?.T ?? 0; let t = 0
  while (S.via && t < 3) { w.giro(1 / 60, modo); t += 1 / 60; const y = w.ped.F.a[1] + w.d.y; if (y0 !== null) salto = Math.max(salto, Math.abs(y - y0)); y0 = y; if (Math.round(t * 60) % 4 === 0) { const c = L.find(([a, b]) => w.d.z <= a && w.d.z >= b); if (c) { const q = Object.entries(sotto({ altezza: () => c[3] })).filter(([n]) => /./.test(n)); for (const [n, v] of q) if (v < dentro) { dentro = v; chi = n } } } }
  return { w, che, T, t, v0, salto, dentro, chi }
}
for (const [nome, L, modo, r] of [['muretto al passo', [[-4, -4.3, 0, .8]], AVANTI, 1], ['muretto di corsa', [[-6, -6.3, 0, .8]], CORSA, 1], ['panca da fermo', [[-3, -3.4, 0, .5]], AVANTI, 0], ['ringhiera', [[-4, -4.08, 0, 1.05]], CORSA, 1], ['tavolo', [[-4, -4.75, 0, .76]], CORSA, 1]]) {
  const q = prova(L, modo, r); assert.equal(q.che, 'oltre', nome + ': ' + q.che); assert(q.w.d.z < L[0][1], nome + ' non arriva di là'); assert(Math.abs(q.w.d.y) < .02, nome + ' resta a ' + q.w.d.y); assert(q.T > .4 && q.T < 1.15, nome + ' dura ' + q.T); assert(q.salto < .11, nome + ': il corpo scatta ' + q.salto); assert(!q.w.ped.volo); q.w.giro(.5, modo); assert(q.w.d.z < L[0][1] - .4, 'non riparte')
  ok(`${nome}: di là in ${q.T.toFixed(2)} s, da ${q.v0.toFixed(1)} m/s, corpo al massimo ${(q.salto * 100).toFixed(1)} cm a fotogramma, sul bordo ${q.dentro.toFixed(0)} cm (${q.chi})`)
}
{ const q = prova([[-4, -7, 0, 1.1]], AVANTI); assert.equal(q.che, 'sopra'); assert(Math.abs(q.w.d.y - 1.1) < .02, 'non è sopra: ' + q.w.d.y); assert(q.salto < .08, 'scatta ' + q.salto); ok(`palco alto 1,10: ci si issa in ${q.T.toFixed(2)} s`) }
for (const [nome, L] of [['muro alto', [[-4, -4.3, 0, 2.4]]], ['sotto un tetto basso', [[-4, -4.3, 0, .8], [-4, -4.3, 1.3, 3]]], ['muretto attaccato al muro', [[-4, -4.3, 0, .8], [-4.3, -5, 0, 3]]], ['davanzale di una finestra chiusa', [[-4, -4.3, 0, .9], [-4.14, -4.18, .9, 2.2]]], ['gradino davanti a una porta sottile', [[-4, -4.5, 0, .62], [-4.5, -4.56, 0, 2.1]]]]) { const q = prova(L, AVANTI); assert.equal(q.che, null, nome + ': ' + q.che); q.w.giro(1, AVANTI); assert(q.w.d.z > L.at(-1)[0] - .05, nome + ': lo attraversa'); ok(nome + ': non si scavalca') }
{ const q = prova([[-40, -41, 0, .8]], AVANTI, 1, -2); assert.equal(q.che, null); q.w.giro(.15); assert(q.w.ped.volo > 0 || q.w.ped.saltati, 'il salto normale non c’è più'); ok('senza ostacoli si salta come prima') }
{ const q = { x: 0, z: -4.9, y: 0, bambino: true }, w = (con) => { vivo.orecchie.delete('comando'); const w = mondo(null); scatole(w.ped, [[-4, -4.3, 0, .8]]); w.ped.M.persone = { gruppi: [{ pronto: true, gente: con ? [{ rif: q }] : [] }], vicine: () => [] }; for (let k = 0; k < 300 && w.d.z > -3.4; k++) w.giro(1 / 60, AVANTI); return w.ped.scavalca.trova(w.d.rotta, 1)?.che ?? null }; assert.equal(w(false), 'oltre'); assert.equal(w(true), null); ok('dietro c’è seduto qualcuno: non gli si salta addosso') }
console.log('Scavalca: tutto a posto'); process.exit(0)
