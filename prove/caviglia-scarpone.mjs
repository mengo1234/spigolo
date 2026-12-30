// Quanto la tibia esce di lato e in avanti dal gambetto dello scarpone, chi scia da vicino, mossa per mossa. In gradi. node prove/caviglia-scarpone.mjs
import assert from 'node:assert/strict'
import { Group, Vector3, Quaternion } from 'three'
import { sciatore } from './figurante-pista.mjs'
import { CorpiPista, QUALITA_PISTA } from '../src/corpi-pista.js'
import { INDICE as I } from '../src/persone-corpo.js'
const V = () => new Vector3(), G = 180 / Math.PI, MOSSE = [['fermo', 0, 0], ['curva', 0, .63], ['curva piena', 0, 1], ['altra curva', 1, .63], ['altra piena', 1, 1], ['raccolto', 2, 1], ['conduzione', 14, 1], ['altra conduzione', 15, 1], ['distensione', 16, 1]], righe = []; let peggio = 0
for (const [i, tipo] of [[4, 'sciatore'], [5, 'sciatrice'], [14, 'sciatore'], [21, 'sciatrice']]) for (const [nome, m, w] of MOSSE) {
  const { n, o } = sciatore(i, 0, false, tipo), C = Object.assign(Object.create(CorpiPista.prototype), { Q: QUALITA_PISTA.ultra, persone: () => null, giro: 0, usati: 0, pronti: new Map([[n, o]]) }), pesi = n.maglie[0].morphTargetInfluences
  n.corpo = new Group(); n.maglie[0].parent.visible = true; n.vc = 9; o.ferri = [o.aste]; for (let f = 0; f < 60; f++) { pesi.fill(0); pesi[m] = w; C.giro++; C.veste(n, o.C, 2, 1 / 60) }
  const P = o.P, p = (b) => P.punto(V(), I[b]), r = { chi: tipo + ' ' + i, mossa: nome }
  for (const [j, l] of ['L_', 'R_'].entries()) { const a = p(l + 'Thigh'), k = p(l + 'Calf'), c = p(l + 'Foot'), s = k.clone().sub(c), su = V().set(0, 1, 0).applyQuaternion(o.qp[j]), av = V().set(0, 0, 1).applyQuaternion(o.qp[j]), fi = V().crossVectors(su, av), lato = Math.atan2(s.dot(fi), s.dot(su)) * G; peggio = Math.max(peggio, Math.abs(lato)); r[l + 'piega'] = Math.round(k.clone().sub(a).angleTo(c.clone().sub(k)) * G); r[l + 'avanti'] = Math.round(Math.atan2(s.dot(av), s.dot(su)) * G); r[l + 'lato'] = Math.round(lato) }
  righe.push(r)
}
console.table(righe); console.log('fuori di lato al massimo', peggio.toFixed(1)); if (!process.argv.includes('misura')) assert(peggio < 31, 'la tibia esce di lato dallo scarpone'); process.exit(0)
