// La mira con gli occhi suoi: si accende e si spegne, resta dietro le mire, la testa torna sempre. node prove/mira-occhi.mjs
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { tu } from './giocatore-nodo.mjs'
const deposito = {}; globalThis.innerWidth = 1280; globalThis.innerHeight = 720; Object.defineProperty(globalThis, 'localStorage', { value: { getItem: (k) => deposito[k] ?? null, setItem: (k, v) => { deposito[k] = v } }, configurable: true })
const { mondo } = await import('./a-terra-nodo.mjs'), { ARMI } = await import('../src/armi.js')
for (const id of Object.keys(ARMI).filter((k) => !ARMI[k].ottica)) for (const q of [0, 1, 2]) {
  delete deposito['spigolo-mira']; const w = mondo(id), { a, d, giro, B, scena } = w, pos = new Vector3(), mira = new Vector3(); Object.assign(scena, { pos: new Vector3(), mira: new Vector3(), c: { near: .2, updateProjectionMatrix() {} } }); d.regia = (p, m) => { p.set(0, 3, 4); m.set(0, 1, -4); a.regia(d, p, m); pos.copy(p); mira.copy(m) }
  await a.gruppo.userData.pronto; giro(.4); B.vai(q); giro(2); a.comando({ che: 'mira', giu: true, dx: 0, dy: 0 }); giro(1); assert(tu.testa.visible && !a.occ, 'di suo si sta alla spalla'); a.comando({ che: 'vista', giu: true }); giro(1); assert.equal(deposito['spigolo-mira'], 'occhi')
  if (ARMI[id].lente) { assert(a.ko === 1 && tu.testa.visible && a.ottica.visible, id + ' dentro il cannocchiale'); assert(a.zoom > 20); assert(mira.clone().sub(pos).normalize().angleTo(a.dritta) < .01); if (!q) { giro(2, { x: 0, y: 1 }); assert(d.v > 1.6, 'cammina'); assert(!a.ko && !a.occ && !a.ottica.visible && !a.troppo, 'in corsa torna alla spalla') } console.log('ok ', id, q, 'cannocchiale'); a.gruppo.removeFromParent(); a.comando({ che: 'mira', giu: false }); continue }
  const g = a.gruppo, l = g.worldToLocal(pos.clone()), av = mira.clone().sub(pos).normalize(), canna = new Vector3(0, 0, -1).applyQuaternion(g.getWorldQuaternion(g.quaternion.clone())); assert(!tu.testa.visible && scena.c.near < .1, id + ' testa via'); assert(pos.y > .1 && l.z > (a.imbracciata || id === 'pistola' ? .1 : -.25) && l.z < .8 && Math.abs(l.x) < (a.imbracciata || id === 'pistola' ? .02 : .4), `${id} ${q}: occhio ${l.toArray()}`); assert(av.angleTo(canna) < .12, `${id} ${q}: guarda ${(av.angleTo(canna) * 57.3).toFixed(1)}° fuori dalla canna`)
  console.log('ok ', id, ['in piedi', 'in ginocchio', 'sdraiato'][q], 'occhio', l.toArray().map((v) => v.toFixed(2)).join(' '), 'scarto', (av.angleTo(canna) * 57.3).toFixed(1) + '°')
  a.comando({ che: 'mira', giu: false }); giro(1.6); assert(tu.testa.visible && scena.c.near === .2, 'la testa torna'); a.comando({ che: 'mira', giu: true, dx: 0, dy: 0 }); giro(1.4); assert(!tu.testa.visible, 'la scelta resta'); const r = d.regia; d.regia = null; giro(.4); assert(tu.testa.visible, 'se un\'altra scena prende la camera la testa torna'); d.regia = r; g.removeFromParent()
}
console.log('Mira con gli occhi: tutto a posto'); process.exit(0)
