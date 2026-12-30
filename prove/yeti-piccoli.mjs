// I piccoli yeti sul terreno vero, senza grafica: node prove/yeti-piccoli.mjs
import * as THREE from 'three'
import { mondoVero } from './mondo-vero.mjs'
import { vivo } from '../src/vivo.js'
import { suonoFinto } from './suono-finto.mjs'
let ko = 0; const ok = (c, t) => { if (!c) ko++; console.log(c ? '  ok ' : '  NO ', t) }, { hypot, sin, cos, atan2 } = Math
const M = await mondoVero(), { YetiPiccoli, REGOLE_PICCOLI: Rg } = await import('../src/yeti-piccoli.js'), { formeYeti } = await import('../src/yeti-corpo.js'), { cercaTane } = await import('../src/yeti.js'); await formeYeti(0)
const tane = cercaTane(M, () => false); ok(tane.length >= 3, `tane: ${tane.length}`)
const A = { record: {}, soldi: 0, detti: [], avviso(t) { this.detti.push(t) }, moneta(n) { this.soldi += n }, salva() {}, suono: suonoFinto() }, R = { M, A, scena: new THREE.Scene(), neve: null }
const prova = (q, svelto) => { // si scende dalla pista verso di loro e si insegue il più vicino
  const B = new YetiPiccoli(R), d = { x: q.ex - q.tx * 60, z: q.ez - q.tz * 60, v: svelto, rotta: 0, caduta: null, aria: 0 }, k = { d, S: { R: { extra: { giochi: { yeti: { tane: [q] } } } } }, notte: 1, puo: true, puoToccare: true, interagisce: true }; let nan = 0, t = 0, tronchi = 0; B.passo(1 / 60, k); const nati = B.L.length
  for (; t < 80 && B.stato !== 'festa' && B.stato !== 'via'; t += 1 / 60) { const L = B.L.filter((p) => p.fa === 'corre'), p = L.length ? L.reduce((a, b) => (a.D < b.D ? a : b)) : B.L[0], a = atan2(p.x - d.x, -(p.z - d.z)), g = atan2(sin(a - d.rotta), cos(a - d.rotta)); d.rotta += Math.max(-1.5 / 60, Math.min(1.5 / 60, g)); d.x += sin(d.rotta) * svelto / 60; d.z -= cos(d.rotta) * svelto / 60; B.passo(1 / 60, k); for (const c of B.L) { if (!Number.isFinite(c.x + c.y + c.z + c.rotta)) nan++; if (M.urto(c.x, c.z)) tronchi++ } }
  return { B, d, k, nan, tronchi, t, nati, presi: B.presi, stato: B.stato } }
let vinte = 0; for (const [i, q] of tane.slice(0, 4).entries()) { const r = prova(q, 9 + 2 * i); if (r.presi === 3) vinte++; ok(r.nati === 3 && !r.nan, `tana ${i} a ${9 + 2 * i} m/s: presi ${r.presi} in ${r.t.toFixed(0)} s, ${r.stato}, dentro i tronchi ${r.tronchi}, numeri rotti ${r.nan}`); r.B.butta() }
ok(vinte >= 2, `si riescono a prendere tutti: ${vinte} volte su 4`); ok(A.detti.some((t) => t.includes('Presi tutti')) && A.record.piccoli === vinte, `premi: ${A.soldi} monete`)
{ const q = tane[0], B = new YetiPiccoli(R), d = { x: q.ex - 60, z: q.ez, v: 0, rotta: 0, aria: 0 }, k = { d, S: { R: { extra: { giochi: { yeti: { tane } } } } }, notte: 0, puo: true, puoToccare: true, interagisce: true }; for (let i = 0; i < 200; i++) B.passo(1 / 60, k); ok(!B.L.length, 'di giorno non ci sono'); k.notte = 1; for (let i = 0; i < 90; i++) B.passo(1 / 60, k); ok(B.stato === 'gioca', 'di notte giocano'); const soldi = A.soldi; vivo.manda('sparo', { x: d.x, y: 0, z: d.z, dx: 1, dy: 0, dz: 0, da: 'tu' }); for (let i = 0; i < 200; i++) B.passo(1 / 60, k); ok(B.stato === 'via' && A.soldi === soldi && B.tregua > 200, 'a uno sparo si tuffano nella neve, e basta'); B.butta() }
console.log(ko ? `\n${ko} NO` : '\ntutto bene'); process.exit(ko ? 1 : 0)
