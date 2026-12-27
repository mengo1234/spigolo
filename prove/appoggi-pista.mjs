// node prove/appoggi-pista.mjs — vertici del battistrada e raggi sui due stampi degli attacchi, senza WebGL.
import assert from 'node:assert/strict'
import { Matrix4, Ray, Triangle, Vector3 } from 'three'
import { sciatore } from './figurante-pista.mjs'
import { formaSci } from '../src/attrezzi-grafiche.js'
import { geometriaGente, sceltaGente, DISEGNI } from '../src/attrezzi-gente.js'
import { cuci, INDICE } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { calzaturaPista, QUALITA_PISTA, CorpiPista } from '../src/corpi-pista.js'

const V = () => new Vector3(), su = new Vector3(0, 1, 0), v = V()
const r = new Ray(V(), new Vector3(0, -1, 0)), t = new Triangle()
const piedi = [INDICE.L_Foot, INDICE.R_Foot]
const m = new Matrix4(), inv = new Matrix4(), rotta = new Matrix4()
const mm = x => (x * 1000).toFixed(3) + ' mm'
const quote = new Map()
let errore = 0, asse = 0, verifiche = 0, contatti = 0

function misura(g, z, lato) {
  r.origin.set(0, .062, z)
  if (lato) {
    r.origin.applyAxisAngle(su, Math.PI / 2 - lato * .2)
    r.origin.z += .27 * lato
  }
  let y = -Infinity
  const p = g.attributes.position, I = g.index.array
  for (let j = 0; j < I.length; j += 3) {
    t.setFromAttributeAndIndices(p, I[j], I[j + 1], I[j + 2])
    if (r.intersectTriangle(t.a, t.b, t.c, false, v)) y = Math.max(y, v.y)
  }
  return y
}

function stampo(id, l, tavola) {
  const chiave = id + l
  if (quote.has(chiave)) return quote.get(chiave)
  const portato = geometriaGente(id, l), g = geometriaGente(id, l, {}, true, true)
  assert.equal(g, geometriaGente(id, l, {}, true, true))
  assert.equal(portato, geometriaGente(id, l))
  assert.equal(portato.index.count, g.index.count)
  if (tavola) assert.notEqual(g, portato)
  const salita = !tavola && formaSci(id).attacco === 'alpinismo' && l === 'vicino'
  const z = tavola ? .085 : l === 'medio' ? .105 : salita ? .128 : .145
  const dati = piedi.map((_, i) => {
    const s = tavola ? (i ? 1 : -1) : 0
    const punta = misura(g, z, s), tacco = misura(g, tavola ? -.085 : -.12, s)
    assert(punta > (tavola ? .03 : .052), chiave + ' piastra mancante')
    if (!salita) assert(Math.abs(punta - tacco) < .00065, chiave + ' talloniera')
    if (tavola) {
      // Lo spoiler deve trovarsi dietro al tallone di entrambi gli scarponi.
      const p = g.attributes.position
      let x = 0, lungo = 0, N = 0
      for (let j = 0; j < p.count; j++) if (p.getY(j) > .21 && s * p.getZ(j) > 0) {
        v.fromBufferAttribute(p, j); v.z -= s * .27; v.applyAxisAngle(su, -Math.PI / 2 + s * .2)
        x += v.x; lungo += v.z; N++
      }
      assert(N && Math.abs(x / N) < .005 && lungo / N < -.10, chiave + ' spoiler')
    }
    return { punta, z }
  })
  quote.set(chiave, dati)
  return dati
}

function suole(spec, o, l) {
  const capo = calzaturaPista(spec.forma, o.P.scala, o.k, o.C.tavola)
  const g = cuci([{ forma: spec.forma, riga: 0, capi: [capo] }], l)
  const { position, ossa4, pesi4 } = g.attributes
  const suole = piedi.map(osso => {
    const origine = V().fromArray(o.P.r, osso * 3), punti = []
    for (let j = 0; j < position.count; j++) {
      if (position.getY(j) > .0001 || ossa4.getX(j) !== osso) continue
      assert.equal(pesi4.array[4 * j], 255)
      punti.push(V().fromBufferAttribute(position, j).sub(origine))
    }
    assert(punti.length > 35)
    return punti
  })
  g.dispose()
  return suole
}

function prova(i, tavola, tipo) {
  const { o, n } = sciatore(i, i % 3, tavola, tipo)
  const bimbo = tipo.startsWith('bambin')
  const spec = vesti(tipo, i * 7 + 3, { cappello: true, casco: true })
  o.k = bimbo ? .73 : 1; o.C.bimbo = bimbo
  o.P = new Posa(spec.forma, spec.scala * (bimbo ? 1 : .96))
  const id = sceltaGente(i * 5 + 2, bimbo)[tavola ? 'tavola' : 'sci']
  const fer = tavola ? o.tavola : o.sci
  fer.userData.forme = ['vicino', 'medio'].map(l => geometriaGente(id, l, {}, true, true))
  o.ferri.push(fer)
  const dati = ['vicino', 'medio'].map(l => stampo(id, l, tavola))
  const punti = [0, 1].map(l => suole(spec, o, l))
  const c = Object.assign(Object.create(CorpiPista.prototype), { giro: 0 })
  const w = n.maglie[0].morphTargetInfluences
  const lati = new Set()
  for (const [profilo, Q] of Object.entries(QUALITA_PISTA)) {
    c.Q = Q
    for (let f = 0; f < 32; f++) {
      // Curva, frenata, sosta, piega e tavola in aria nella caduta, anche nelle pose intermedie.
      const ferma = f >= 24
      n.stato = ferma ? 'fermo' : 'scia'; n.forma = ferma ? 'ferma' : 'scia'
      n.giu = f >= 16 && !ferma ? .55 : 0
      n.curva = ferma ? 0 : .88 * Math.sin(f * .44)
      n.vc = ferma ? 0 : f < 10 ? 3.2 : 10
      n.spinta = f < 10 ? .75 : 0
      w.fill(0)
      if (n.giu) { w[f < 20 ? 6 : 26] = .42; w[f < 20 ? 7 : 27] = .58 }
      else if (ferma) w[1] = (f - 24) / 8
      else { w[n.curva < 0 ? 1 : 0] = Math.abs(n.curva); w[2] = .55 * (1 - Math.abs(n.curva)) }
      const d = [1.5, Q.fine * 1.15, Q.fine * 1.25, 2][f % 4]
      c.giro++; c.anima(n, o, d, 1 / 60)
      const l = d < Q.fine * 1.2 ? 0 : 1
      assert.equal(fer.geometry, fer.userData.forme[l])
      // Invertendo il verso della discesa in mondo passa davanti l'altro piede.
      rotta.makeRotationY(f % 2 ? Math.PI : 0)
      for (let j = 0; j < 2; j++) {
        const { punta, z } = dati[l][j], s = j ? 1 : -1
        const msg = [id, tipo, profilo, f, j].join(' ')
        m.multiplyMatrices(rotta, fer.m[tavola ? 0 : j])
        inv.copy(m).invert()
        if (n.giu && !tavola && j === 1 && f < 20) {
          o.P.punto(v, piedi[j], 0, 0, 0)
          assert(v.applyMatrix4(rotta).applyMatrix4(inv).length() > .5, msg + ' sgancio perso')
          continue
        }
        let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
        for (const p of punti[o.L][j]) {
          o.P.punto(v, piedi[j], p.x, p.y, p.z)
          v.applyMatrix4(rotta).applyMatrix4(inv)
          if (tavola) { v.z -= .27 * s; v.applyAxisAngle(su, -Math.PI / 2 + s * .2) }
          x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x)
          z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z)
          errore = Math.max(errore, Math.abs(v.y - punta))
          if (Math.abs(v.y - punta) >= .0005) assert.fail(msg + ' suola ' + mm(v.y - punta))
          verifiche++
        }
        assert(z1 > z && z0 < (tavola ? -.085 : -.12), msg + ' punta o tacco fuori piastra')
        asse = Math.max(asse, Math.abs(x0 + x1) / 2)
        assert(Math.abs(x0 + x1) / 2 < .003, msg + ' scarpone disassato')
        if (tavola && !ferma && !n.giu && j === 0) lati.add(Math.sign(v.set(0, 0, -.27).transformDirection(m).z))
        contatti++
      }
    }
  }
  if (tavola) assert.equal(lati.size, 2)
}
for (const tavola of [false, true]) {
  for (let i = 0; i < (tavola ? 6 : 9); i++) prova(i, tavola, i % 2 ? 'sciatrice' : 'sciatore')
  prova(3, tavola, 'bambino'); prova(4, tavola, 'bambina')
}
assert.equal(quote.size, 2 * (DISEGNI.sci.length + DISEGNI.tavole.length))
console.log(quote.size, 'stampi,', contatti, 'appoggi,', verifiche, 'vertici. Scarto verticale', mm(errore), 'e laterale', mm(asse))
