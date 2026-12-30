// Nel primo piano di chi parla non entra il braccio di chi gioca tagliato a metà, e la camera resta indietro. node prove/braccio-dentro.mjs [modulo]
import * as THREE from 'three'
const { inquadra } = await import(process.argv[2] ?? '../src/inquadrature.js'), V3 = (x, y, z) => new THREE.Vector3(x, y, z)
let dentro = 0, n = 0, somma = 0, vicino = 9, nuca = 0, per = {}
for (const aspect of [16 / 9, 9 / 19.5]) { per = {}; dentro = n = somma = nuca = 0; for (const l of [1.35, 1.6, 1.9, 2.3, 2.8]) for (const giro of [0, 1.1, 2.4, 4]) for (const muso of [-.4, 0, .4]) for (const stretto of [0, .4, .9]) {
  const s = Math.sin(giro), c = Math.cos(giro), F = V3(s * l, 1.62, c * l), T = V3(0, 1.62, 0), g = giro + Math.PI + muso, d = V3(Math.sin(g), 0, Math.cos(g)), C = { chi: { id: 'a' }, x: F.x, z: F.z }
  const attori = new Map([['a', { chi: C.chi, pronto: true, s: { gruppo: { visible: true } }, occhio: (v) => v.copy(F), fronte: (v) => v.copy(d), petto: (v) => v.copy(d) }]]), tu = { occhio: (v) => v.copy(T), fronte: (v) => v.set(s, 0, c), petto: (v) => v.set(s, 0, c) }
  const D = { persone: { a: C }, chi: 'a', riga: { chi: 'a', testo: 'Allora', dura: 9, t: 0 }, cambi: 1 }, R = { t: 0, lato: 1, montaggio: { passo: () => ({ chi: 'a', piano: 'primo', stretto, n: 1 }) } }, cam = new THREE.PerspectiveCamera(34, aspect, .1, 900)
  for (let k = 0; k < 30; k++) inquadra(R, cam, D, { attori }, { altezza: () => 0, urto: () => null, segni: { qui: [] } }, tu, 1 / 60)
  let si = false; for (const lato of [-1, 1]) for (const [w, y, av] of [[.24, 1.4, 0], [.42, 1.12, .05], [.40, .95, .3]]) { const q = V3(c * w * lato + s * av, y, -s * w * lato + c * av), v = q.clone().applyMatrix4(cam.matrixWorldInverse), p = q.project(cam); if (v.z < -.1 && Math.abs(p.x) < 1 && Math.abs(p.y) < 1) si = true }
  const e = F.clone().sub(cam.position); n++; if (si) { dentro++; per[l] = (per[l] ?? 0) + 1 } const m = Math.hypot(e.x, e.z); somma += m; if (-(e.x * d.x + e.z * d.z) / m < .2) nuca++
} console.log(aspect > 1 ? 'PC' : 'telefono', 'braccio dentro', dentro, 'su', n, JSON.stringify(per), '· distanza media', (somma / n).toFixed(2), 'm · di profilo o peggio', nuca) }
