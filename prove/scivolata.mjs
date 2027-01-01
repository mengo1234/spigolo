// Scivolata in corsa e tuffo a terra: quando partono, quanto vanno, contro i muri, in discesa, e il corpo che non entra nella neve. node prove/scivolata.mjs
import assert from 'node:assert/strict'
import { mondo, sotto } from './a-terra-nodo.mjs'
import { vivo } from '../src/vivo.js'
const tasto = (giu) => vivo.manda('comando', { che: 'china', giu }), ok = (s) => console.log('ok  ' + s), CORSA = { x: 0, y: 1, corri: true }
const nuovo = (pend = 0) => { vivo.orecchie.delete('comando'); const w = mondo(null, pend); w.C = w.B.slancio; w.premute.length = 0; return w }
const prova = (pend = 0, cambia = () => {}, tieni = false) => {
  const w = nuovo(pend); w.giro(1.6, CORSA); cambia(w); const da = w.d.z, v0 = w.d.v; tasto(true); if (!tieni) { w.giro(.05, CORSA); tasto(false) } assert(w.C.via, 'non scivola')
  let t = 0, giu = 99, chi = '', salto = 0, y0 = null; while (w.C.via && t < 12) { w.giro(1 / 60, CORSA, () => { const y = w.ped.F.a[1]; if (y0 !== null) salto = Math.max(salto, Math.abs(y - y0)); y0 = y }); t += 1 / 60; if (Math.round(t * 60) % 6 === 0) { const L = sotto(w.suolo); for (const k in L) if (L[k] < giu) { giu = L[k]; chi = k } } }
  return { w, v0, t, lunga: Math.abs(w.d.z - da), giu, chi, salto }
}
const piano = prova(); assert(piano.v0 > 4 && piano.lunga > 2 && piano.lunga < 7 && piano.t < 2.4, JSON.stringify([piano.v0, piano.lunga, piano.t])); assert(piano.giu > -9, `entra nella neve ${piano.giu} (${piano.chi})`); assert(piano.salto < .06, 'il bacino scatta ' + piano.salto)
piano.w.giro(.6, CORSA); assert.equal(piano.w.B.q, 0, 'chi corre ancora si rialza'); assert(piano.w.d.v > 2.5, 'non riparte ' + piano.w.d.v); { const w = nuovo(); w.giro(1.6, CORSA); tasto(true); w.giro(.05, CORSA); tasto(false); let n = 0; while (w.C.via && n++ < 200) w.giro(1 / 60); w.giro(.6); assert.equal(w.B.q, 1, 'chi lascia la levetta resta accovacciato') } assert(piano.w.C.solchi > 5, 'nessun solco'); ok(`in piano ${piano.lunga.toFixed(1)} m in ${piano.t.toFixed(2)} s, più giù ${piano.giu.toFixed(1)} cm (${piano.chi}), bacino al massimo ${(piano.salto * 100).toFixed(1)} cm a fotogramma`)
const giu = prova(.22), su = prova(-.2); assert(giu.lunga > piano.lunga * 1.4 && su.lunga < piano.lunga * .8, [giu.lunga, piano.lunga, su.lunga].join()); assert(giu.giu > -12 && su.giu > -12, [giu.giu, giu.chi, su.giu, su.chi].join()); ok(`in discesa ${giu.lunga.toFixed(1)} m, in salita ${su.lunga.toFixed(1)}`)
{ const q = prova(0, (w) => { const z = w.d.z - 1.6; w.ped.M.urto = (x, zz) => zz < z ? [x, zz - .3] : null }); assert(q.lunga < 2 && q.t < .9, `contro il muro ${q.lunga} m, ${q.t} s`); ok(`contro un muro si ferma: ${q.lunga.toFixed(1)} m in ${q.t.toFixed(2)} s`) }
{ const q = prova(0, () => {}, true); q.w.giro(1.6); assert.equal(q.w.B.q, 2, 'tenuto finisce sdraiato'); tasto(false); ok('tenuto finisce sdraiato') }
{ const w = nuovo(); w.giro(1.6, CORSA); tasto(true); w.giro(.2, CORSA); tasto(false); w.giro(.05, { ...CORSA, salto: true }); assert(!w.C.via); w.giro(.5, CORSA); assert.equal(w.B.vuole, 0); ok('il salto la interrompe e rimette in piedi') }
{ const w = nuovo(); w.giro(1, { x: 0, y: .6 }); tasto(true); w.giro(.05); tasto(false); w.giro(.6); assert(!w.C.fatte && w.B.q === 1, 'camminando ci si accovaccia e basta'); ok('camminando non si scivola') }
{ // tuffo
  const w = nuovo(); w.giro(1.6, CORSA); w.giro(.2, { ...CORSA, salto: true }); assert(w.ped.volo, 'non salta'); tasto(true); w.giro(.05, CORSA); tasto(false); assert(w.C.tuffo); let t = 0; while (w.ped.volo && t < 2) { w.giro(1 / 60, CORSA); t += 1 / 60 } assert(w.ped.F.su[1] < .5, 'in aria non è disteso'); assert.equal(w.B.vuole, 2); let min = 99; for (let k = 0; k < 12; k++) { w.giro(.05); min = Math.min(min, ...Object.values(sotto(w.suolo))) } w.giro(1); assert.equal(w.B.q, 2); assert(min > -14, 'affonda ' + min); ok(`tuffo: disteso dopo ${t.toFixed(2)} s, più giù ${min.toFixed(1)} cm`)
}
console.log('Scivolata: tutto a posto'); process.exit(0)
