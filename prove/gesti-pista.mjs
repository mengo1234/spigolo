// node prove/gesti-pista.mjs — tempo di salto del gioco e sagoma reale degli sci.
import assert from 'node:assert/strict'
import { Matrix4, Ray, Triangle, Vector3 } from 'three'
import { centroPresa } from './centro-presa.mjs'
import { sciatore } from './figurante-pista.mjs'
import { Cervello } from '../src/cervello.js'
import { INDICE } from '../src/persone-corpo.js'
import { geometriaGente, sceltaGente, pianoSuola } from '../src/attrezzi-gente.js'
import { gestoInPista } from '../src/gesti-pista.js'

const centro = new Vector3()
const c = new Cervello({ lista: [] }, null)
const V = () => new Vector3()
const a = V(), b = V(), v = V(), vicino = V(), palmo = V(), bersaglio = V()
const matrice = new Matrix4(), triangolo = new Triangle(), astaLocale = new Ray()
function distanzaSci(g, punto) {
  let d = Infinity
  for (let i = 0; i < g.index.count; i += 3) {
    triangolo.setFromAttributeAndIndices(g.attributes.position, g.index.getX(i), g.index.getX(i + 1), g.index.getX(i + 2))
    triangolo.closestPointToPoint(punto, vicino)
    d = Math.min(d, vicino.distanceTo(punto))
  }
  return d
}

function attraversa(g, sci, p, q) {
  astaLocale.origin.copy(p)
  astaLocale.direction.subVectors(q, p).normalize()
  astaLocale.applyMatrix4(matrice.copy(sci).invert())
  const { index, attributes } = g
  for (let i = 0; i < index.count; i += 3) {
    triangolo.setFromAttributeAndIndices(attributes.position, index.getX(i), index.getX(i + 1), index.getX(i + 2))
    if (astaLocale.intersectTriangle(triangolo.a, triangolo.b, triangolo.c, false, vicino)
        && vicino.distanceTo(astaLocale.origin) < 1.113) return true
  }
  return false
}

function esegui(i, fps, tipo, nome, salto, tavola = false, curva = 0) {
  const { o, n, vai } = sciatore(i, 2, tavola, tipo)
  const dt = 1 / fps, pesi = n.maglie[0].morphTargetInfluences
  n.vc = 9; n.tipo = salto ? 'giocoliere' : 'esperto'; n.curva = curva
  const forma = sceltaGente(i * 5 + 2).sci
  const g = nome === 'afferra' && !tavola ? geometriaGente(forma, 'vicino') : null
  let bordo = 1, presa = 0, campioni = 0, neve = Infinity, scarpa = 0, dx = 0, altezza = 0, localita = 0
  let punta = 0, ritorno = 0, massima = 0
  const estremi = [V(), V()]
  for (let f = -fps; f < fps * 2.4; f++) {
    if (!f) {
      if (salto) n.salto = { t: 0, su: .90 + .05 * (i % 3), giro: i % 3 - 1, posa: nome }
      else c.fa(n, nome, 1.65)
    }
    if (n.gesto && (n.gesto.t += dt) > n.gesto.dura) n.gesto = null
    if (n.salto) c.salta(n, dt)
    if (nome === 'sbraccia' && !salto) n.sbilancia = f < 0 ? 0 : Math.max(0, 1.1 - f * dt)
    pesi[0] = Math.max(0, curva); pesi[1] = Math.max(0, -curva)
    pesi[2] = (n.molla ?? 0) * (1 - Math.abs(curva))
    vai(dt, f % 6 === 0 ? 17 : 3)
    const { P, X } = o
    if (f < 0) continue
    if (tavola) {
      assert(!o.aste && !o.sci && o.tavola.m[0].elements.every(Number.isFinite))
      continue
    }
    if (f === Math.round(.68 * fps) && ['indicaS', 'indicaD', 'pollice'].includes(nome)) {
      const mano = nome === 'indicaS' ? 'L' : 'R', dito = nome === 'pollice' ? 0 : 1
      for (const f of P.M[mano].f) {
        const arco = Math.abs(P.q[f.i * 4 + 3])
        if (f.k === dito) assert(arco > .99, 'dito chiuso durante ' + nome)
        if (f.k === 3) assert(f.g === 0 ? arco < .997 && arco > .98 : arco < .96, 'anulare staccato dal bastone')
      }
    }
    for (let j = 0; j < 2; j++) {
      const lato = j ? 'R_' : 'L_', asta = o.aste.m[j], sci = o.sci.m[j]
      P.punto(a, INDICE[lato + 'Foot'], 0, 0, 0)
      b.set(0, P.L.caviglia * P.scala + pianoSuola(forma), -.03).applyMatrix4(sci)
      scarpa = Math.max(scarpa, a.distanceTo(b))
      P.punto(a, INDICE[lato + 'Hand'], 0, 0, 0)
      P.punto(b, INDICE[lato + 'Finger2'], 0, 0, 0)
      palmo.lerpVectors(a, b, .9)
      assert(centroPresa(P,o.k,j,centro).distanceTo(v.setFromMatrixPosition(asta)) < .001, 'Impugnatura persa')
      v.set(0, -1.113, 0).applyMatrix4(asta)
      neve = Math.min(neve, v.y + (n.alto || 0))
      if (f) punta = Math.max(punta, v.distanceTo(estremi[j]) * fps)
      estremi[j].copy(v)
      if (j === 1) altezza = Math.max(altezza, palmo.y)
      if (j === Number(nome === 'indicaD')) dx = Math.max(dx, palmo.x * (j ? -1 : 1))
      if (g && j === 1 && n.salto) {
        const u = (n.salto.t - .38) / (.62 * n.salto.su)
        if (u >= 0 && u <= 1) assert(!attraversa(g, sci, centro, v), 'Asta nello sci a ' + u)
        if (u >= .34 && u <= .62) {
          bersaglio.copy(palmo).applyMatrix4(matrice.copy(sci).invert())
          bordo = Math.min(bordo, -bersaglio.x)
          localita = Math.max(localita, Math.abs(bersaglio.z - .32))
          presa = Math.max(presa, distanzaSci(g, bersaglio))
          campioni++
        }
      }
      if (f > fps * 1.95) ritorno = Math.max(ritorno, Math.abs(X[46] - X[49]))
      massima = Math.max(massima, Math.abs(X[46] - X[49]))
    }
  }
  if (tavola) return
  assert(scarpa < .006, 'Scarpone fuori attacco')
  assert(neve > -.017, 'Puntale nella neve')
  assert(punta < 9, 'Cambio di direzione troppo brusco del bastone')
  assert(ritorno < .005, 'Atterraggio su un solo sci')
  if (g) {
    assert(campioni >= 4 && presa < .030 && bordo > .055 && localita < .05, 'Presa dello sci mancata')
    assert(massima > .155, 'Gambe alla stessa altezza durante la presa')
    console.log(forma, fps, 'Hz, curva', curva, 'campioni', campioni, 'distanza massima palmo/sci', (presa * 1000).toFixed(1), 'mm')
  }
  if (nome === 'saluta' || nome === 'esulta') assert(altezza > 1.65)
  if (nome === 'indicaD' || nome === 'indicaS') assert(dx > .60)
}
for (const [i, fps, tipo] of [[4, 30, 'sciatore'], [21, 60, 'sciatrice'], [14, 90, 'sciatore']]) esegui(i, fps, tipo, 'afferra', true)
for (const nome of ['esulta', 'sbraccia']) esegui(5, 60, 'sciatore', nome, true)
for (const nome of ['saluta', 'indicaS', 'indicaD', 'alt', 'pollice', 'pugno', 'sbraccia']) esegui(18, 60, 'sciatore', nome, false)
esegui(32, 60, 'sciatrice', 'afferra', true, true)
for (const curva of [-.70, .70]) esegui(8, 60, 'sciatore', 'afferra', true, false, curva)
esegui(6, 60, 'sciatore', 'saluta', false, true)

// Nessun intervento sulle azioni esclusive, sulle persone ferme o cadute.
const { n, o, vai } = sciatore(7, 1)
c.fa(n, 'saluta', 1.5)
n.gesto.t = .56
for (let i = 0; i < 30; i++) vai(1 / 60)
for (const stato of [{ stato: 'fermo' }, { stato: 'parte' }, { stato: 'frena' }, { giu: 1 }, { azione: {} }, { ossuto: true }]) {
  const copia = o.X.slice()
  gestoInPista(o, copia, { ...n, ...stato })
  assert.deepEqual(copia, o.X)
}
console.log('Gesti, orientamento delle dita, aste, salti, tavola e stati esclusivi verificati')
