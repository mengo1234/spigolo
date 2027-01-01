// I carabinieri che lasciano gli sci, coi soli numeri: node prove/agenti-piede.mjs (due secondi, senza browser)
// Si fermano, li tolgono, ti corrono dietro girando attorno alle cose, ti prendono; se riparti tornano agli sci.
import assert from 'node:assert/strict'
import { Caccia } from '../src/inseguimento.js'
import { PIEDE } from '../src/agenti-piede.js'
let seme = 5; const R = () => ((seme = (seme * 16807) % 2147483647) - 1) / 2147483646, dt = 1 / 60
const avvia = ({ O = [], pende = 0, l = 11, quanti = 2, stelle = 2 } = {}) => {
  const solido = (x, z) => O.find(([a, b, w, h]) => Math.abs(x - a) < w && Math.abs(z - b) < h), T = { altezza: (x, z) => z * pende, urto: (x, z) => { const o = solido(x, z); return o ? [o[0], o[1]] : null }, solido: (x, z) => !!solido(x, z), coperto: () => 0 }
  const C = new Caccia(T, R), d = { x: 0, z: 0, v: 0, rotta: 0, caduta: false, immune: 0.6, nascosto: null, piedi: true, tuta: 1 }; Object.assign(C, { stelle, calore: stelle, stato: 'insegue', visto: true, ultimo: { x: 0, z: 0 }, attesa: 1e9, avvisato: 2 })
  for (let i = 0; i < quanti; i++) C.unita.push({ tipo: 'sci', x: (i - 0.5) * 3, z: l + i * 2, v: 6, yaw: Math.PI, t: 1, fase: 0, indole: 1, fiato: 60, attesa: 9, n: i + 1, vede: true, curva: 0, corpo: true }); return { C, d, solido, eventi: [] }
}
const gira = (S, s, muovi) => { const { C, d, solido } = S; let salto = 0, dentro = 0, max = 0; for (let t = 0; t < s && C.stato !== 'arresto'; t += dt) { muovi?.(d, t); const p = C.unita.map((u) => [u, u.x, u.z, !!u.piede]); C.passo(dt, d); S.eventi.push(...C.eventi.splice(0).map((e) => e.tipo)); S.t = t; for (const [u, x, z, p0] of p) { const v = Math.hypot(u.x - x, u.z - z) / dt; if (p0 && u.piede) { salto = Math.max(salto, v); max = Math.max(max, u.v) } if (u.piede && solido(u.x, u.z)) dentro++ } } return { salto, dentro, max } }
const via = (v) => (d) => { d.v = v; d.x += Math.sin(d.rotta) * v * dt; d.z -= Math.cos(d.rotta) * v * dt }

{ const S = avvia(), r = gira(S, 12); assert.equal(S.C.stato, 'arresto', 'da fermo ti prendono'); assert(S.eventi.includes('scende')); assert(r.max <= PIEDE.corsa * 1.07 && r.salto < 9, JSON.stringify(r)); console.log('da fermo: preso in', S.t.toFixed(1), 's') }
{ const S = avvia(); gira(S, 30, via(3.1)); assert.equal(S.C.stato, 'arresto', 'chi va al passo svelto viene raggiunto'); console.log('a passo svelto: preso in', S.t.toFixed(1), 's') }
{ const S = avvia(); const r = gira(S, 9, via(4.7)); assert.notEqual(S.C.stato, 'arresto', 'chi corre ha il suo vantaggio'); const l = Math.min(...S.C.unita.map((u) => Math.hypot(u.x - S.d.x, u.z - S.d.z))); assert(l < 22, `non si staccano subito ${l}`); console.log('di corsa: dopo 9 s sono a', l.toFixed(1), 'm') }
{ const S = avvia({ O: [[0, 4, 3, 0.5], [3.2, 1, 0.5, 2]] }), r = gira(S, 25); assert.equal(S.C.stato, 'arresto', 'un muro si aggira'); assert.equal(r.dentro, 0); console.log('dietro un muro: preso in', S.t.toFixed(1), 's') }
{ const S = avvia({ pende: -0.35 }); S.d.rotta = Math.PI * 0; gira(S, 20); assert.equal(S.C.stato, 'arresto', 'in salita arrivano lo stesso') ; console.log('in salita: preso in', S.t.toFixed(1), 's') }
{ // terzo livello: qualcuno si butta, e non più di uno ogni tanto
  let presi = 0, vuoti = 0; for (let k = 0; k < 14; k++) { const S = avvia({ stelle: 3, l: 6 }); let cade = 0; gira(S, 18, (d, t) => { if (S.eventi.includes('placca') && !cade) { cade = 1; presi++ } via(cade ? 0 : t < 3 ? 4.1 : 3.1)(d); d.caduta = !!cade }); vuoti += S.eventi.filter((e) => e === 'vuoto').length; assert(S.eventi.filter((e) => e === 'placca' || e === 'vuoto').length < 4) }
  assert(presi > 2 && vuoti > 0, `${presi} ${vuoti}`); console.log('si buttano: presi', presi, 'a vuoto', vuoti)
}
{ // riparti sugli sci: tornano ai loro, girati come li avevano lasciati, e ripartono
  const S = avvia(); gira(S, 3.4, via(3.4)); const U = S.C.unita.filter((u) => u.piede), posti = U.map((u) => ({ ...u.piede.sci })); assert(U.length, 'nessuno è sceso'); S.d.piedi = false; let tornato = null; gira(S, 16, (d, t) => { via(t < 2 ? 4 : 9)(d); for (const [i, u] of U.entries()) { if (u.piede?.fase === 'sale') tornato ??= { i, x: u.x, z: u.z, yaw: u.yaw } } })
  assert(tornato, 'non torna agli sci'); const p = posti[tornato.i]; assert(Math.hypot(p.x - tornato.x, p.z - tornato.z) < 0.02 && Math.abs(Math.sin(p.yaw - tornato.yaw)) < 0.01); assert(U.every((u) => !u.piede || u.finito), 'qualcuno resta a piedi'); console.log('riparti: hanno rimesso gli sci') }
{ const S = avvia(); gira(S, 3.4, via(3)); S.C.stelle = 0; S.C.calore = 0; S.C.stato = 'quieto'; gira(S, 40); assert(S.C.unita.every((u) => !u.piede), 'chiusa la faccenda riprendono gli sci'); console.log('chiusa la faccenda: via sugli sci') }
{ const S = avvia(); for (const u of S.C.unita) u.corpo = false; gira(S, 4); assert(S.C.unita.every((u) => !u.piede), 'da lontano restano sugli sci') }
{ const C = new Caccia({ altezza: () => 0, coperto: () => 0, urto: () => null }); C.t = 300; C.placcato = 299; C.azzera(); if (C.t - C.placcato < 11) { console.log('NO  nuovo inseguimento: il placcaggio resta bloccato dal vecchio'); process.exit(1) } console.log('ok  nuovo inseguimento: si può placcare da capo') }
console.log('carabinieri a piedi OK')
