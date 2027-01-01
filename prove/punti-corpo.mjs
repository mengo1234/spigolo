// Dove arriva un colpo: si mira a ogni punto da davanti e di lato e si guarda che cosa dice; poi col braccio in mezzo, e quanto costa. node prove/punti-corpo.mjs
import assert from 'node:assert/strict'
import { K, vesti } from './teste-vere.mjs'
const { Posa } = await import('../src/persone-ossa.js'), { PUNTI, tocca, dove } = await import('../src/punti-corpo.js')
const CHI = ['sciatore', 'sciatrice', 'montanaro', 'nonna'].map((t, i) => { const s = vesti(t, 5 + i * 9, {}), P = new Posa(s.forma, s.scala); P.gira('L_UpperArm', 0, 0, -38); P.gira('R_UpperArm', 0, 0, 38); P.avanti(); return [t, P] }), LATI = { naso: [0], gola: [0], nuca: [0], plesso: [0], pancia: [0], fegato: [-1] }; let giusti = 0, tutti = 0; const sbagli = []
for (const [t, P] of CHI) for (const punto of PUNTI) for (const lato of LATI[punto] ?? [1, -1]) {
  const b = dove(P, punto, lato, {}), dietro = ['nuca', 'schiena'].includes(punto) ? -1 : 1, fuori = ['tempia', 'fianco'].includes(punto) ? 1.6 * lato : 0, l = Math.hypot(1, fuori), da = { x: b.x + fuori / l * .4, y: b.y, z: b.z + dietro / l * .4 }, a = { x: b.x - fuori / l * .1, y: b.y, z: b.z - dietro / l * .1 }, r = tocca(P, da, a, .03); tutti++
  if (punto === 'fianco' && r?.punto === 'braccio') { giusti++; continue } /* il braccio abbassato copre il fianco: è giusto che prenda lui */ if (r?.punto === punto && (!(LATI[punto]?.length === 1) ? r.lato === lato : true)) giusti++; else sbagli.push(`${t} ${punto}${lato} → ${r?.punto}${r?.lato}`); assert(r, `${t} ${punto}: a vuoto`); assert(Math.hypot(...r.n) > .999)
}
console.log(`mirati e presi: ${giusti}/${tutti}`, sbagli.join(' · ')); assert(giusti / tutti > .93)
{ const P = CHI[0][1], h = dove(P, 'naso', 0, {}); P.mano('L', h.x + .02, h.y, h.z + .12); P.mano('R', h.x - .02, h.y - .03, h.z + .12); const r = tocca(P, { x: h.x, y: h.y, z: h.z + .5 }, { x: h.x, y: h.y, z: h.z - .05 }, .035); console.log('col braccio davanti al viso:', r.punto, r.lato); assert(['braccio', 'mano'].includes(r.punto)) }
{ const P = CHI[0][1], t0 = performance.now(), o = {}; for (let i = 0; i < 2e4; i++) tocca(P, { x: 0, y: 1.5, z: .6 }, { x: 0, y: 1.4, z: .1 }, .035, o); const ms = (performance.now() - t0) / 2e4; console.log('una ricerca', (ms * 1000).toFixed(1), 'µs'); assert(ms < .1) }
assert.equal(tocca(CHI[0][1], { x: 0, y: 1.5, z: 1 }, { x: 0, y: 1.5, z: .6 }, .035), null, 'lontano: niente'); console.log('tutto ok'); process.exit(0)
