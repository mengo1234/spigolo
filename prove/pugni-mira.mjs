// Il lancio a piedi, solo conti: lancio corto e lungo diversi, e la palla arriva dove sarà chi si muove. node prove/pugni-mira.mjs
import './giocatore-nodo.mjs'
import * as THREE from 'three'
import assert from 'node:assert/strict'
const { Pugni } = await import('../src/pugni.js'), { lancia, LANCIO } = await import('../src/lancio.js')
const prova = (l, vx, pende = 0) => {
  const alt = (x, z) => pende * z, o = { vivo: true, q: {}, x: 0, z: -l, y: alt(0, -l) }, palle = []; const U = Object.create(Pugni.prototype)
  Object.assign(U, { t: 0, P: { d: { x: 0, z: 0, y: 0, v: 0, rotta: 0 }, yaw: 0, alza: 0, y: 0, volo: null, ora: { quota: 0 }, M: { altezza: alt } }, S: { R: { extra: { giochi: { cubi: { corsa: () => [vx, 0] } } } } }, lotta: { trema() {} }, L: [], krampus: () => null, via() {}, dove: new THREE.Vector3(0.2, 1.8, -0.4) })
  U.az = { armi: { bersagli: () => [{ tipo: 'gente', o, x: o.x, y: o.y, z: o.z, alto: 1.78 }] }, crea() {}, granate: { palla: (q) => palle.push(q) } }; U.lancio(); o.x += vx * LANCIO.parte; U.parte(); const q = { ...palle[0] }, v = Math.hypot(q.vx, q.vz); let m = 9
  for (let i = 0; i < 1200; i++) { const h = 1 / 240; q.vy -= 9.81 * h; q.x += q.vx * h; q.y += q.vy * h; q.z += q.vz * h; o.x += vx * h; m = Math.min(m, Math.hypot(q.x - o.x, q.y - o.y - 1.78 * 0.72, q.z - o.z)) } return { m, v, forza: U.forza }
}
for (const [l, vx, p] of [[4, 0, 0], [10, 0, 0], [25, 0, 0], [10, 2, 0], [18, 3, 0], [12, 0, 0.3], [20, 2, -0.25]]) { const r = prova(l, vx, p); console.log(`${l} m, lui a ${vx} m/s, pendenza ${p}: la palla passa a ${(r.m * 100).toFixed(0)} cm dal petto, parte a ${r.v.toFixed(1)} m/s`); assert(r.m < 0.2) }
assert(prova(4, 0).v < prova(25, 0).v - 4); const F = () => ({ a: [0, 0.95, 0], su: [0, 1, 0], fr: [0, 0, -1], te: [0, 0], p: [[-0.1, 0, 0], [0.1, 0, 0.1]], sc: [[0, 0, -1], [0, 0, -1]], m: [[-0.3, 0.9, -0.2], [0.3, 0.9, -0.2]], g: [[-1, 0, 0], [1, 0, 0]] }), alta = (f) => { let y = 0; for (let t = 0; t < LANCIO.parte; t += 1 / 60) { const q = F(); lancia(q, t, f); y = Math.max(y, q.m[1][2]) } return y }
assert(alta(1) > alta(0) + 0.1, 'il lancio lungo carica di più'); { // la raccolta: senza scatti fino alla palla in mano, le mani arrivano alla neve, e da dietro si vedono (fuori dal corpo, a destra)
  const { raccoglie, RACCOLTA } = await import('../src/raccolta.js'); let p = null, salto = 0, quando = 0, basso = 9, destra = 9; for (let u = 0; u < RACCOLTA.fine + 0.1; u += 1 / 60) { const q = F(); if (u < RACCOLTA.fine) raccoglie(q, u, 0.3, { suolo: 0, fondo: 0.06, lato: 0.35 }); else lancia(q, -1); assert(q.m.flat().every(Number.isFinite)); if (p) for (const i of [0, 1]) { const l = Math.hypot(...q.m[i].map((v, k) => v - p[i][k])); if (l > salto) { salto = l; quando = u } } p = q.m.map((m) => [...m]); basso = Math.min(basso, q.m[1][1]); if (u > RACCOLTA.su && u < RACCOLTA.fine - 0.15) destra = Math.min(destra, q.m[0][0]) }
  console.log('raccolta: mano più bassa', basso.toFixed(2), 'm, mentre si pigia almeno', destra.toFixed(2), 'm a destra, passo più lungo', (salto * 100).toFixed(1), 'cm a', quando.toFixed(2), 's'); assert(basso < 0.05); assert(destra > 0.2); assert(salto < 0.17 && quando > 1.6, "scatto fuori dal momento in cui la sinistra lascia") }
console.log('braccio indietro: corto', alta(0).toFixed(2), 'lungo', alta(1).toFixed(2), 'm · tutto bene'); process.exit(0)
