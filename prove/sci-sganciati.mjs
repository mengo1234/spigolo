// node prove/sci-sganciati.mjs [--misura] — anche sul codice prima della correzione.
import assert from 'node:assert/strict'
import { Group, InstancedMesh, Matrix4, Mesh, Quaternion, Scene, Vector3 } from 'three'
import { atletiPronti } from '../src/atleta.js'
import { geometriaGente, geometriaPista, materiaGente } from '../src/attrezzi-gente.js'
import { COLORI_DIVISA, puntiDi } from '../src/corpo-vero.js'
import { mosseServizio } from '../src/figure-azione.js'
import { Panico } from '../src/panico.js'
import { Sfuse } from '../src/sfuse.js'
import { Urti } from '../src/urti.js'

await atletiPronti.catch(e => { if (!e.message.includes('BASE_URL')) throw e })
const ctx = new Proxy({}, { get: (o, k) => o[k] ?? (() => {}) })
globalThis.document = { createElement: () => ({ getContext: () => ctx }), fonts: { load: () => new Promise(() => {}) } }
const misura = process.argv.includes('--misura'), dt = 1/60
let seme = 1437
Math.random = () => (seme = seme * 16807 % 2147483647) / 2147483647
const M = () => new Matrix4(), V = () => new Vector3(), Q = () => new Quaternion()
const mm = x => Math.round(x * 1e5) / 100
const moto = puntiDi(mosseServizio())[0]
const errore = { modello: 0, scala: 0, coda: 0, punta: 0, partenza: 0, appoggio: 0, doppi: 0 }
const aggiorna = (k, n) => { errore[k] = Math.max(errore[k], Math.abs(n)) }
const mat = materiaGente()

// Per la pista le due taglie in sezione e in lunghezza non coincidono.
// Come in corpi-pista le istanze vengono lette prima del render.
function prepara(id, scala, servizio = false, inclinazione = 0) {
  const h = (x,z) => 2.5 - inclinazione * z, scena = new Scene(), mondo = { scena, altezza: h }
  const F = new Sfuse({ mondo }), U = Object.assign(Object.create(Urti.prototype), { M: mondo, h, giu: new Set(), d: { x: 1, z: 1 }, neve: () => 0 })
  mondo.persone = { sfuse: F }; mondo.urti = U
  const P = Object.assign(Object.create(Panico.prototype), { M: mondo })
  const g = new Group(), corpo = new Group(), gruppo = new Group(), k = id === 'folletto' ? .73 : 1
  const n = { g, corpo, x: 4, z: -6, yaw: .49, i: 2, azione: { male: 0, yaw: .49 }, servizio }
  scena.add(g); g.add(corpo); corpo.add(gruppo)
  g.position.set(n.x, h(n.x, n.z), n.z)
  g.rotation.x = Math.atan(inclinazione)
  corpo.rotation.y = n.yaw
  const geo = servizio ? geometriaGente(id, 'vicino', COLORI_DIVISA.tinte, true) : geometriaPista(id, 'vicino')
  const sci = servizio ? [new Mesh(geo, mat), new Mesh(geo, mat)] : new InstancedMesh(geo, mat, 2)
  const X = moto.slice(), o = { X, sci, g: gruppo, k, P: { scala } }
  n[servizio ? 'ossuto' : 'corpoVero'] = o
  const attesi = []
  for (let i = 0; i < 2; i++) {
    const s = i ? -1 : 1, q = Q().setFromAxisAngle(V().set(0,1,0), .024*s)
    const p = V().set(.19*s*k, .002, .051*s)
    p.toArray(X, 45 + 3*i); q.toArray(X, 51 + 4*i)
    p.clone().add(V().set(0,.13,0)).toArray(X, 27 + 3*i)
    p.clone().add(V().set(0,.54,.11).applyQuaternion(q)).toArray(X, 21 + 3*i)
    const centro = V().set(0, 0, .03*scala).applyQuaternion(q).add(p)
    const local = M().compose(centro, q, V().set(k,k,scala))
    if (servizio) {
      local.decompose(sci[i].position, sci[i].quaternion, sci[i].scale)
      gruppo.add(sci[i])
    } else sci.setMatrixAt(i, local)
    attesi.push(local)
  }
  if (!servizio) gruppo.add(sci)
  gruppo.updateWorldMatrix(true, false)
  attesi.forEach(m => m.premultiply(gruppo.matrixWorld))
  const e = { x: n.x, y: g.position.y + 1, z: n.z, vx: 1.8, vz: 2.6, come: 'scontro' }
  P.cede(n,n.azione,e,4)
  return { n, F, P, U, geo, attesi, e, c: n.azione.cede, liberi: () => F.tutte.filter(q => q.tipo === 'sci0') }
}

function verifica(q, g, atteso) {
  if (!q) { errore.modello++; return }
  if (q.o.geometry !== g) errore.modello++
  assert.equal(q.o.material, mat)
  const visto = q.o.matrixWorld
  aggiorna('scala', V().setFromMatrixScale(visto).distanceTo(V().setFromMatrixScale(atteso)))
  aggiorna('partenza', V().setFromMatrixPosition(visto).distanceTo(V().setFromMatrixPosition(atteso)))
  g.computeBoundingBox()
  for (const [k, z] of [['coda', g.boundingBox.min.z], ['punta', g.boundingBox.max.z]]) {
    aggiorna(k, V().set(0,0,z).applyMatrix4(atteso).distanceTo(V().set(0,0,z).applyMatrix4(visto)))
  }
  if (!misura) {
    const lunghezza = g.boundingBox.getSize(V()).z * V().setFromMatrixScale(atteso).z
    assert(Math.abs(2 * q.c.mezzi[2] - lunghezza) < 1e-6)
    assert(q.o.userData.condivisa && q.c.gusci.length)
  }
}

for (const [id, scala, uniforme] of [['cresta', 1.075], ['folletto', .712], ['fuorivia', .932], [COLORI_DIVISA.sci, 1, true]]) {
  const { U, F, P, n, e, geo, attesi, c, liberi } = prepara(id, scala, uniforme, .21)
  U.perde(n,e,4)
  for (let i = 0; i < 2; i++) verifica(liberi()[i], geo, attesi[i])
  P.cadeDavvero(n,n.azione,dt)
  if (!misura) assert.deepEqual(c.sci, [false,false])
  c.via(0); c.via(1)
  errore.doppi += Math.max(0,liberi().length-2)
  if (!misura) {
    assert.equal(liberi().length, 2)
    assert.deepEqual(n.azione.perso.via, [true,true])
  }
  for (const q of [...F.tutte]) F.togli(q)
}

// Nel cedimento tardivo la matrice rimasta sull'istanza è di un fotogramma
// prima. Simula anche lo spostamento del corpo fra un disegno e il successivo.
for (const [id, scala, uniforme] of [['laguna', 1.061], [COLORI_DIVISA.sci, 1, true]]) {
  const { n, c, U, F, geo, liberi } = prepara(id,scala,uniforme)
  c.sposta(.42,-.33,0,0)
  const p = V(), q = Q()
  c.dovSci(1,p,q)
  const m = M().compose(p.add(V().set(0,0,.03*scala).applyQuaternion(q)), q, V().set(1,1,scala))
  c.via(1)
  verifica(liberi()[0],geo,m)
  if (!misura) {
    c.via(1)
    assert.equal(liberi().length,1)
    U.perde(n,{vx:1,vz:3},4)
    assert.equal(liberi().length,2)
  }
  for (const o of [...F.tutte]) F.togli(o)
}

// Anche durante il caricamento del corpo vicino deve poter cadere un
// singolo sci nel punto deciso dalla fisica. La tavola non si sdoppia.
if (!misura) {
  const { n, F, c, U, e, liberi, geo } = prepara(COLORI_DIVISA.sci, 1, true, .16)
  n.ossuto = null
  c.via(0)
  assert.equal(liberi().length, 1)
  assert.equal(liberi()[0].o.geometry, geo)
  n.tavola = true
  U.perde(n,e,3)
  assert.equal(liberi().length, 1)
  for (const q of [...F.tutte]) F.togli(q)
  n.servizio = n.tavola = false
  n.azione = {}
  U.perde(n,e,3)
  assert.equal(liberi().length, 2)
  for (const q of liberi()) {
    const p = q.o.position
    assert(Math.abs(p.y - U.h(p.x, p.z)) < 1e-6)
  }
  assert(liberi()[0].o.position.distanceTo(liberi()[1].o.position) > .2)
}

// Sulla neve gli appoggi vengono calcolati dalla fisica del gioco.
for (const [id, scala, pendenza] of [['viola',1.04,0],['folletto',.73,.065]]) {
  const { U, n, F, e, liberi } = prepara(id,scala,false,pendenza)
  U.perde(n,e,3)
  const q = liberi()[0]
  for (const o of [...F.tutte]) if (q !== o) F.togli(o)
  q.c.v.fill(0); q.c.w.fill(0)
  for (let i = 0; i < 240 && !q.c.dorme; i++) F.piccole(dt)
  F.scrivi(q)
  const A = q.o.geometry.attributes.position, v = V()
  let quota = Infinity
  for (let i = 0; i < A.count; i++) {
    v.fromBufferAttribute(A,i).applyMatrix4(q.o.matrixWorld)
    quota = Math.min(quota,v.y-U.h(v.x,v.z))
  }
  aggiorna('appoggio',quota)
  console.log(id, { fermo: q.c.dorme, suola_mm: mm(quota) })
  if (!misura) assert(q.c.dorme && quota > -.012 && quota < .003)
}
console.log('Errori massimi in mm, scala assoluta, modelli e duplicati in pezzi',
  Object.fromEntries(Object.entries(errore).map(([k,v])=>[k,['modello','scala','doppi'].includes(k)?v:mm(v)])))
if (!misura) {
  assert.equal(errore.modello,0)
  assert.equal(errore.doppi,0)
  for (const k of ['scala','coda','punta','partenza']) assert(errore[k] < 1e-6, k)
}
