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
    if (!o) { const spec = vesti(n.donna ? 'sciatrice' : 'sciatore', n.i * 7 + 3); o = { n, k: 1, C: n.stoffa, P: new Posa(spec.forma, spec.scala * .96), X: new Float32Array(83), g: new Group(), mix: 1, maglie: [{}, {}], ferri: [], teste: [new Group(), new Group()], capo: [.12, 1], riga: 0, cav: [V(), V()], qp: [new Quaternion(), new Quaternion()], ...(n.tavola ? { tavola: coppia() } : { sci: coppia(), aste: coppia() }) }; gente++; chi.add(`${n.i}/${n.taglia}`) }
    C.giro++; C.anima(n, o, 5, dt); assert(o.P.P.every(Number.isFinite)); n.g.updateMatrixWorld(true)
    const p = ['Pelvis', 'Head', 'L_Hand', 'R_Hand', 'L_Foot', 'R_Foot'].map((b) => { const v = V(); o.P.punto(v, INDICE[b], 0, 0, 0); return v.applyMatrix4(n.corpo.matrixWorld) })
    if (prima) p.forEach((q, i) => { const d = q.distanceTo(prima[i]) * 60; if (d > peggio) { peggio = d; dove = `squadra ${squadra} posto ${k} punto ${i} a ${tau.toFixed(2)} s` } }); prima = p
    if (tau > 9 && !n.tavola) suola.push(p[4].y, p[5].y)
    if (tau < -1) { const s = V().set(seduto(4, posti[k]), .52, -.08); assert(Math.abs(p[0].x - s.x) < .12, 'seduto di lato'); assert(p[0].y > .3 && p[0].y < 1.3, 'quota del sedile ' + p[0].y) }
  }
  for (const y of suola) assert(y > .05 && y < .32, 'caviglia a ' + y)
}
console.log(gente, 'persone,', chi.size, 'diverse; velocità più alta', peggio.toFixed(2), 'm/s', dove); assert(chi.size > gente * .8); assert(peggio < 9)
G.svuota(); console.log('fila media: verde'); process.exit()
