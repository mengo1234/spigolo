// Chi ha neve pigiata sotto la suola la gratta sull'attacco prima di infilarsi; chi è pulito ci mette quanto prima. node prove/neve-gratta.mjs
import * as THREE from 'three'
const finto = new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => 0 : finto, apply: () => finto, set: () => true })
globalThis.document ??= { createElement: () => ({ getContext: () => finto, style: {} }), fonts: { load: async () => [] } }
const { Stacco } = await import('../src/stacco.js'), { NeveAttrezzi } = await import('../src/neve-attrezzi.js')
let male = 0; const ok = (c, t, n = '') => { if (!c) male++; console.log(c ? '  ok ' : '  NO ', t, n) }
const d = () => ({ x: 0, z: 0, v: 0, rotta: 0, spigolo: 0, mondo: { urto: () => false }, verticale() {} }), dura = (suole, verso = -1, h = 1 / 60) => { const K = new Stacco(verso); let t = 0, u = [], c = 0; K.suole = suole; const D = d(); while (t < 6) { t += h; const f = K.passo(h, D); c += K.colpi.splice(0).length; u.push(K.u); if (f) break } return { t, c, g: K.gratta, u } }
const a = dura([0, 0]), b = dura([0.6, 0.6]), c = dura([0.6, 0]), via = dura([0.6, 0.6], 1); console.log('  · ', a.t.toFixed(2), b.t.toFixed(2), c.t.toFixed(2), via.t.toFixed(2))
ok(Math.abs(a.t - 1.15) < 0.05, 'pulito: come prima'); ok(Math.abs(b.t - a.t - 1.6) < 0.06, 'due piedi sporchi: due grattate'); ok(Math.abs(c.t - a.t - 0.8) < 0.04, 'uno solo: una'); ok(via.t < 1.45, 'a toglierli non si gratta'); ok(b.c === 2 && a.c === 2, 'gli attacchi scattano tutti e due'); ok(Math.abs(dura([0.6, 0.6], -1, 1 / 30).t - b.t) < 0.1, 'uguale a 30 fotogrammi')
const n = new NeveAttrezzi(); for (let i = 0; i < 25; i++) { n.passoNeve(i & 1, 1); for (let k = 0; k < 30; k++) n.passo(1 / 60, { sci: false, gradi: -6 }) } const prima = n.piedi[0].q[5]; n.batte(0, 0.92, true); for (let k = 0; k < 40; k++) n.passo(1 / 60, { sci: false, gradi: -6 }); ok(prima > 0.4 && n.piedi[0].q[5] < prima * 0.25, 'camminando si pigia, grattando viene via', `${prima.toFixed(2)} → ${n.piedi[0].q[5].toFixed(2)}`); ok(n.prendi().some((q) => q.come === 'pezzo'), 'e cade a pezzi')
console.log(male ? `${male} da sistemare` : 'La grattata torna.'); process.exit(male ? 1 : 0)
