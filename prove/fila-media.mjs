// La fila alla seggiola con le figure della pista: dalla coda al sedile senza scatti, piedi al suolo, sedere sul sedile: node prove/fila-media.mjs
import './figurante-pista.mjs'
import assert from 'node:assert/strict'
import { Group, Matrix4, Vector3 } from 'three'
import { CorpiPista, QUALITA_PISTA } from '../src/corpi-pista.js'
import { GenteImpianti } from '../src/gente-impianti.js'
import { Posa } from '../src/persone-ossa.js'
import { Quaternion } from 'three'
import { INDICE } from '../src/persone-corpo.js'
import { occupati, seduto } from '../src/veicoli.js'
import { vesti } from '../src/persone-guardaroba.js'

const imp = { nome: 'Prova', posti: 4, nastro: { zN: 2, y: 0 } }, posti = occupati(4), luogo = posti.map((i) => [seduto(4, i) * 1.03, .12 * Math.sin(i * 2.3)]), V = () => new Vector3()
const coppia = () => { const m = [new Matrix4(), new Matrix4()]; return { m, setMatrixAt(i, M) { m[i].copy(M) }, instanceMatrix: {}, userData: { forme: [] } } }
const G = new GenteImpianti(imp, new Group(), posti, luogo), C = Object.assign(Object.create(CorpiPista.prototype), { giro: 0, Q: QUALITA_PISTA.ultra, persone: () => null })
let gente = 0, peggio = 0, dove = '', chi = new Set()
for (let squadra = 3; squadra < 19; squadra++) for (let k = 0; k < posti.length; k++) {
  let o = null, prima = null; const riga = new Matrix4(), dt = 1 / 60, suola = []
  for (let f = 0; f < 60 * 12; f++) {
    const t = f * dt, tau = 10 - t, siede = 1 - Math.min(1, Math.max(0, tau) / .56), zq = Math.max(0, tau) * 1.05 - .5; G.inizia(0, 0, t); riga.setPosition(0, 0, 10 - zq)
    G.piedi(squadra, k, riga, 0, 0, siede, 3.4 + .5, zq, 0, false); const n = G.chi.get(squadra * 16 + k)
    if (!o) { const spec = vesti(n.donna ? 'sciatrice' : 'sciatore', n.i * 7 + 3); o = { n, k: 1, C: n.stoffa, P: new Posa(spec.forma, spec.scala * .96), X: new Float32Array(83), g: new Group(), mix: 1, maglie: [{ userData: { disegnabile: true } }, { userData: { disegnabile: true } }], ferri: [], teste: [new Group(), new Group()], capo: [.12, 1], riga: 0, cav: [V(), V()], qp: [new Quaternion(), new Quaternion()], ...(n.tavola ? { tavola: coppia() } : { sci: coppia(), aste: coppia() }) }; gente++; chi.add(`${n.i}/${n.taglia}`) }
    C.giro++; C.anima(n, o, 5, dt); assert(o.P.P.every(Number.isFinite)); n.g.updateMatrixWorld(true)
    const p = ['Pelvis', 'Head', 'L_Hand', 'R_Hand', 'L_Foot', 'R_Foot'].map((b) => { const v = V(); o.P.punto(v, INDICE[b], 0, 0, 0); return v.applyMatrix4(n.corpo.matrixWorld) })
    if (prima) p.forEach((q, i) => { const d = q.distanceTo(prima[i]) * 60; if (d > peggio) { peggio = d; dove = `squadra ${squadra} posto ${k} punto ${i} a ${tau.toFixed(2)} s` } }); prima = p
    if (tau > 9 && !n.tavola) suola.push(p[4].y, p[5].y)
    if (tau < -1) { const s = V().set(seduto(4, posti[k]), .52, -.08); assert(Math.abs(p[0].x - s.x) < .12, 'seduto di lato'); assert(p[0].y > .3 && p[0].y < 1.3, 'quota del sedile ' + p[0].y) }
  }
  for (const y of suola) assert(y > .05 && y < .32, 'caviglia a ' + y)
}
console.log(gente, 'persone,', chi.size, 'diverse; velocità più alta', peggio.toFixed(2), 'm/s', dove); assert(chi.size > gente * .8); assert(peggio < 9)
// chi cammina (l'addetto, chi entra in cabina con gli sci in spalla) e chi sta fermo in stazione
const { camminante, fermi, Segue, SEGUITE } = await import('../src/gente-impianti.js'), { ALTRI } = await import('../src/gente-media.js'), { Scene, Mesh } = await import('three'); G.svuota(); assert.equal(ALTRI.size, 0)
const scena = new Scene(), passo = new Mesh(); passo.morphTargetInfluences = [0, 0, 0, 0, 0, 0, 0]; scena.add(passo); const base = new Group(), maglia = new Mesh(); base.position.set(3, 1, 4); base.add(maglia); scena.add(base); scena.updateMatrixWorld(true)
new Segue(scena, [camminante(passo, { giacca: 33, corpo: 2 }), camminante(passo, { giacca: 3, sci: true, seduto: true })]); fermi(base, [{ posa: 'spalla', giacca: 7, x: 1, y: 0, z: 0, giro: 1 }, { posa: 'riposo', giacca: 12, x: 2, y: 0, z: 0 }], maglia)
const corpi = new Map()
for (let f = 0; f < 240; f++) {
  const k = (f / 40 * 6 / 2) % 6, i = Math.floor(k), w = passo.morphTargetInfluences; w.fill(0); if (i) w[i - 1] = 1 - k + i; if ((i + 1) % 6) w[i] = k - i; for (const s of SEGUITE) s.passo(0, 0); assert.equal(ALTRI.size, 4)
  for (const n of ALTRI) { let o = corpi.get(n); if (!o) { const spec = vesti(n.donna ? 'sciatrice' : 'sciatore', n.i * 7 + 3); corpi.set(n, o = { n, k: 1, C: n.stoffa, P: new Posa(spec.forma, spec.scala * .96), X: new Float32Array(83), g: new Group(), mix: 1, maglie: [{ userData: { disegnabile: true } }, { userData: { disegnabile: true } }], ferri: [], teste: [new Group(), new Group()], capo: [.12, 1], riga: 0, cav: [V(), V()], qp: [new Quaternion(), new Quaternion()], ...(n.tavola ? { tavola: coppia() } : { sci: coppia(), aste: coppia() }) }) }
    C.giro++; C.anima(n, o, 5, 1 / 60); const q = V(); let basso = 9; for (const b of ['L_Foot', 'R_Foot']) { o.P.punto(q, INDICE[b], 0, 0, 0); basso = Math.min(basso, q.y) } assert(basso > .04 && basso < .2, `caviglia di ${n.i} a ${basso}`)
    if (n.pose.length > 6 && !n.scalzo && o.sci) { const m = q.setFromMatrixPosition(o.sci.m[0]); assert(m.y > 1 && m.y < 1.7, 'sci in spalla a ' + m.y); const d = V(); o.P.punto(d, INDICE.R_Hand, 0, 0, 0); assert(d.y > .9, 'mano destra a ' + d.y) } }
}
for (const n of ALTRI) n.maglie[0].parent.visible = false; for (const s of SEGUITE) s.passo(0, 0); assert(!maglia.layers.isEnabled(0) && !passo.layers.isEnabled(0)); for (const s of [...SEGUITE]) s.togli(); assert.equal(ALTRI.size, 0)
// chi viaggia in cabina: quattro persone per cabina, che passano da una all'altra senza cucirne sempre di nuove
{ const { GenteCabine } = await import('../src/gente-impianti.js'), { POSTI_CABINA } = await import('../src/veicoli.js'), { ORDINE_CABINA } = await import('../src/chi-sale.js'), Q = new GenteCabine(new Group(), POSTI_CABINA, ORDINE_CABINA), M = new Matrix4()
  for (let f = 0; f < 3000; f++) { Q.inizia(0, 0); for (let c = 0; c < 12; c++) { const z = ((f * .1 + c * 40) % 480) - 240, prima = Q.quante; M.setPosition(3, 5, z); const si = Q.sedute(c, c % 2 ? 4 : 2, M); assert(!si); assert(Q.quante >= prima) } for (const n of ALTRI) if (n.vivo) assert(Math.abs(n.y - 1.46) < .01 && Math.abs(n.z) < 77) }
  console.log('cabine:', Q.quante, 'persone cucite in 5 minuti'); assert(Q.quante <= 20); for (const n of Q.chi.values()) n.maglie[0].parent.visible = false; Q.inizia(0, 0); M.setPosition(0, 0, 4); const c = [...Q.chi.keys()][0] >> 2; for (const L of Q.libere) for (const n of L) n.maglie[0].parent.visible = false; assert(Q.sedute(c, 2, M)); Q.svuota(); assert.equal(ALTRI.size, 0) }
// il pubblico delle gare: le stesse mosse, ognuno coi suoi vestiti, in piedi sulla neve
{ const { platea } = await import('../src/gente-impianti.js'), L = Array.from({ length: 26 }, (_, n) => ({ x: n, z: 5, n, alto: 2, giro: n, grande: 1, w: new Float32Array(13) })), s = platea(new Group(), L); L[3].w[1] = 1; L[4].w[9] = 1; s.passo(0, 0); assert.equal(ALTRI.size, 26); const veste = new Set()
  for (const n of ALTRI) { veste.add(n.panni.fantasia + '|' + n.panni.giacca + '|' + n.i); const spec = vesti(n.donna ? 'sciatrice' : 'sciatore', n.i * 7 + 3), o = { n, k: 1, C: n.stoffa, P: new Posa(spec.forma, spec.scala * .96), X: new Float32Array(83), g: new Group(), mix: 1, maglie: [{ userData: { disegnabile: true } }, { userData: { disegnabile: true } }], ferri: [], teste: [new Group(), new Group()], capo: [.12, 1], cav: [V(), V()], qp: [new Quaternion(), new Quaternion()], da: null }; if (n.tavola) o.tavola = coppia(); else { o.sci = coppia(); o.aste = coppia() }
    for (let f = 0; f < 20; f++) { C.giro++; C.anima(n, o, 5, 1 / 60) } for (const b of ['L_Foot', 'R_Foot']) { const q = V(); o.P.punto(q, INDICE[b], 0, 0, 0); assert(q.y > .02 && q.y < .25, `piede del pubblico a ${q.y}`) } }
  console.log('pubblico:', veste.size, 'vestiti diversi su', ALTRI.size); assert(veste.size > 22); s.togli(); assert.equal(ALTRI.size, 0) }
console.log('fila media: verde'); process.exit()
