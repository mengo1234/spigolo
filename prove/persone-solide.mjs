// Le persone sono corpi solidi: sugli sci, dopo una caduta, a piedi. Chi viene preso reagisce; i bambini non li tocca niente. node prove/persone-solide.mjs
import assert from 'node:assert/strict'
import './giocatore-nodo.mjs'
const { Urti } = await import('../src/urti.js'), { Scontri } = await import('../src/scontro.js'), { contattiSci } = await import('../src/contatti-sci.js'), { contattiPedone } = await import('../src/contatti-pedone.js'), { Persone } = await import('../src/persone.js')
const mondo = (o = {}) => {
  const q = { x: 0, z: 0, y: 0, alto: 1.75, stato: 'festa', ...o }, p = { rif: q, corpo: { giro: 0 } }, g = { pronto: true, angolo: 0, gente: [p] }; p.gruppo = g; const presi = []
  const M = { altezza: () => 0, urto: () => null, persone: Object.assign(Object.create(Persone.prototype), { gruppi: [g], butta: (r, e) => { presi.push(e); return true } }) }
  const U = Object.assign(Object.create(Urti.prototype), { M, S: { vicini: () => [], soloMuti: false }, giu: new Set(), corpi: new Set(), t: 0, giaPreso: new Map(), h: () => 0, neve: () => 0, d: { x: 0, z: 0 }, suoni: 0, suona() { this.suoni++ }, sbuffo() {}, perde() {} }); U.scontri = new Scontri(U); M.urti = U; return { U, M, q, p, presi }
}
const corsa = (W, d, hz, s = 4) => { let min = 9, dentro = 0; for (let k = 0; k < s * hz; k++) { const dt = 1 / hz, r = d.caduta?.direzione ?? d.rotta, x0 = d.x, z0 = d.z, ux = Math.sin(r), uz = -Math.cos(r); W.U.t += dt; if (d.immune > 0) d.immune -= dt; d.x += ux * d.v * dt; d.z += uz * d.v * dt; contattiSci(W.U, d, x0, z0, ux, uz, 0); min = Math.min(min, Math.hypot(d.x - W.q.x, d.z - W.q.z)); if (Math.hypot(d.x - W.q.x, d.z - W.q.z) < .45) dentro++ } return { min, dentro } }
let n = 0, reagiti = 0
for (const hz of [20, 30, 60, 120]) for (const v of [1.5, 4, 9, 18, 28]) for (const b of [-.4, -.1, 0, .25, .45]) for (const immune of [0, 9]) for (const caduta of [false, true]) {
  const W = mondo(), d = { x: b, z: 5, y: 0, rotta: 0, v, attrezzo: 'sci', immune, cade: true, eventi: [] }; if (caduta) d.caduta = { causa: 'veloce', direzione: 0, t: 1 }
  const r = corsa(W, d, hz); n++; assert(r.min > .49, `${hz} Hz, ${v} m/s, di lato ${b}, immune ${immune}, a terra ${caduta}: passa a ${r.min.toFixed(2)} m`); if (!immune && Math.abs(b) < .3 && v >= 4) { assert(W.presi.length >= 1 && W.U.suoni, `${v} m/s: l'altro reagisce`); reagiti++ } if (immune) assert(!W.presi.length && !(d.caduta && !caduta), 'appena rialzato: ci si ferma contro, senza rifarsi male')
}
console.log(`ok  sugli sci, ${n} corse da 5 a 100 km/h: nessuno passa attraverso, ${reagiti} volte l'altro reagisce`)
for (const v of [3, 9, 20]) { const W = mondo({ bambino: true }), d = { x: .1, z: 5, y: 0, rotta: 0, v, attrezzo: 'sci', immune: 0, eventi: [] }, r = corsa(W, d, 60); assert(r.min > .7 && !W.presi.length && !d.caduta, 'bambino') } console.log('ok  i bambini: ci si ferma prima, nessuna botta')
for (const y of [4, -3]) { const W = mondo({ y }), d = { x: 0, z: 5, y: 0, rotta: 0, v: 8, attrezzo: 'sci', immune: 0, eventi: [] }; corsa(W, d, 60, 1); assert(d.z < -2 && !W.presi.length, 'sul balcone o di sotto non si tocca') } console.log('ok  chi sta su un altro piano non si tocca')
for (const [v, si] of [[1.4, 0], [3, 1], [5, 1]]) for (const hz of [30, 60]) { const W = mondo(), P = { d: { x: 0, z: 1.5, y: 0 }, M: W.M, vx: 0, vz: 0, t: 0, neve: () => 0, muro: () => null, calp: {} }; let min = 9; for (let k = 0; k < 2 * hz; k++) { const z0 = P.d.z, x0 = P.d.x; P.t += 1 / hz; W.U.t += 1 / hz; P.vz = -v; P.d.z += P.vz / hz; contattiPedone(P, x0, z0, 1 / hz); min = Math.min(min, Math.hypot(P.d.x, P.d.z)) } assert(min > .49, 'a piedi non si passa: ' + min); assert.equal(W.presi.length > 0, !!si, `a piedi a ${v} m/s: spallata ${W.presi.length}`) }
console.log('ok  a piedi: camminando ci si ferma, di corsa l\'altro prende la spallata')
{ const W = mondo({ stato: 'giu' }); W.p.regge = { t: 0 }; const P = { d: { x: 0, z: 1, y: 0 }, M: W.M, vx: 0, vz: -3, t: 0, neve: () => 0, muro: () => null, calp: {} }; for (let k = 0; k < 60; k++) { const z0 = P.d.z; P.t += 1 / 60; P.vz = -3; P.d.z -= .05; contattiPedone(P, P.d.x, z0, 1 / 60) } assert(Math.hypot(P.d.x, P.d.z) > .49); console.log('ok  chi barcolla è ancora in piedi: non ci si passa dentro') }
console.log('Persone solide: tutto a posto'); process.exit(0)
