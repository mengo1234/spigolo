// node prove/slitte.mjs | node prove/slitte.mjs --solo-forma
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import * as T from 'three'
import { suoli } from './slitte-terra.mjs'
import { STRATI } from '../src/disegni-misure.js'

// Isoliamo l'arredo per poter gettare i raggi sul terrazzo senza colpire
// la slitta stessa. Registriamo anche le trasformazioni annidate del rifugio.
const gancio = registerHooks({ load(url, contesto, poi) {
  const r = poi(url, contesto)
  if (url.endsWith('/edile.js')) return { ...r, source: r.source.toString().replace(
    /(export function slitta\(.*\) \{)/, '$1\n if (globalThis.rilevaSlitta) return globalThis.rilevaSlitta(...arguments)'
  ) }
  return r
} })
const { Cantiere, materiali, slitta } = await import('../src/edile.js')
gancio.deregister()

function modello(dritta, raccolto, pendenza) {
  const C = new Cantiere()
  C.raccolto = raccolto
  slitta(C, materiali(), 0, 0, 0, 0, dritta, pendenza)
  assert.equal(C.n, 14)
  assert.equal(C.nc, 0)
  assert.deepEqual(C.M4, new T.Matrix4())
  return C.chiudi().maglie
}

const P = new T.Triangle(), punti = [P.a,P.b,P.c], n = new T.Vector3(), N = new T.Vector3()
for (const raccolto of [false,true]) for (const dritta of [false,true]) {
  const modello3d = modello(dritta, raccolto)
  const sagoma = new T.Box3(), strati = new Set(), appoggi = new Set()
  assert.equal(modello3d.length, 3)
  for (const { tipo, v, g } of modello3d) {
    assert(v.every(Number.isFinite))
    if (tipo === 'pesta') { assert.equal(v.length / 39, dritta ? 6 : 4); continue }
    assert.equal(tipo, 'muratura')
    assert(v.length / 39 <= (g === 1 ? 1200 : raccolto ? 380 : 1000))
    for (let k = 0; k < v.length; k += 39) {
      for (let j = 0; j < 3; j++) punti[j].fromArray(v, k + j * 13)
      assert(P.getArea() > 1e-10)
      P.getNormal(N)
      for (let j = 0; j < 3; j++) {
        const i = k + j * 13, p = punti[j]
        n.fromArray(v, i + 3)
        assert(Math.abs(n.length()-1) < 1e-5)
        assert(N.dot(n) > 0, 'normale rivolta all’interno a ' + p.toArray())
        sagoma.expandByPoint(p)
        const strato = v[i+12]
        strati.add(strato)
        if (p.y < 1e-6 && strato === STRATI.metallo) appoggi.add(Math.sign(p.x) * (dritta || p.z > 0 ? 1 : 2))
        if (p.y < 1e-6 && dritta && p.z < .25) appoggi.add(3 + Math.round(p.x/.082) + 2)
      }
    }
  }
  assert.equal(appoggi.size, dritta ? 7 : 4)
  assert.deepEqual(strati, new Set([STRATI.metallo,STRATI.legno,STRATI.neve,STRATI.tessuto]))
  assert(Math.abs(sagoma.min.y) < 1e-6)
  assert(sagoma.min.z > (dritta ? .055 : -.521))
  const [x,y,z] = sagoma.getSize(n).toArray()
  assert(x > .42 && x < .46)
  assert(dritta ? y > 1.07 && y < 1.14 && z < .49 : y > .317 && y < .34 && z < 1.15)
  console.log(raccolto ? 'isolato' : 'rifugio', dritta ? 'verticale' : 'a terra', n.toArray().map(q => Math.round(1000*q)), 'mm, triangoli', modello3d.map(m => m.v.length / 39))
}
if (process.argv.includes('--solo-forma')) process.exit(0)

const { costruisci } = await import('../src/officina-case.js')
const { VERI } = await import('../src/rifugi-veri.js')
const suolo = await suoli()
const visti = new Set()
for (const nome of Object.keys(VERI)) {
  let posa
  globalThis.rilevaSlitta = (C,M,x,z,y = .57,giro = 0,dritta = false,pendenza) => {
    assert(!posa)
    posa = { dritta, pendenza, R: C.M4.clone().multiply(new T.Matrix4().makeRotationY(giro).setPosition(x,y,z)) }
    C.n += 14
  }
  const L = costruisci({tipo:'rifugio',nome})
  delete globalThis.rilevaSlitta
  if (!posa) continue
  visti.add(nome)
  const {dritta, pendenza, R} = posa
  assert.equal(dritta, nome !== 'Waldhütte')
  const base = modello(dritta, false).find(m => m.g === 2).v
  const reale = modello(dritta, false, pendenza).find(m => m.g === 2).v
  const contatti = new Map()
  for (let i = 0; i < base.length; i += 13) {
    if (base[i+1] > .00001) continue
    const p = new T.Vector3().fromArray(reale, i).applyMatrix4(R)
    contatti.set(p.toArray().join(), p)
  }
  const appoggi = [...contatti.values()]
  const terra = ['Panorama-Hütte','Wasserfaller Alm'].includes(nome) ? suolo(nome,L.terra) : null
  const quote = appoggi.map(p => terra ? terra(p.x,p.z) : -Infinity)
  const raggi = appoggi.map(p => new T.Ray(new T.Vector3(p.x,p.y+.2,p.z), new T.Vector3(0,-1,0)))
  // Sul resto della sagoma confrontiamo i lati dei triangoli, in entrambi i
  // versi, con le strutture e gli altri arredi della baita. La fascia bassa
  // è riservata al test di contatto, comprese le due piccole pendenze.
  const zona = new T.Box3()
  const elementi = []
  for (const {v,tipo} of modello(dritta,false,pendenza)) {
    if (tipo !== 'muratura') continue
    for (let k = 0; k < v.length; k += 39) {
      const t = [0,13,26].map(j => new T.Vector3().fromArray(v,k+j).applyMatrix4(R))
      const b = new T.Box3().setFromPoints(t)
      zona.union(b)
      elementi.push({t,b})
    }
  }
  zona.expandByScalar(.03)
  const r = new T.Ray()
  const colpisce = (a,b) => {
    for (let i=0; i<3; i++) {
      r.origin.copy(a[i])
      const fine = a[(i+1)%3]
      r.direction.subVectors(fine,r.origin).normalize()
      if (r.intersectTriangle(...b,false,p) && p.distanceToSquared(a[i]) <= a[i].distanceToSquared(fine) && p.y > R.elements[13]+.012) return true
    }
    return false
  }
  const p = new T.Vector3(), box = new T.Box3()
  for (const {v,tipo} of L.maglie) {
    if (tipo !== 'muratura') continue
    for (let i = 0; i < v.length; i += 39) {
      for (let j = 0; j < 3; j++) punti[j].fromArray(v, i+j*13)
      if (!zona.intersectsBox(box.setFromPoints(punti))) continue
      for (const {t,b} of elementi) if (b.intersectsBox(box) && (colpisce(t,punti) || colpisce(punti,t))) {
        assert.fail(nome + ' intersezione fra slitta e rifugio a ' + p.toArray())
      }
      for (let j = 0; j < raggi.length; j++) {
        if (raggi[j].intersectTriangle(...punti,false,p)) quote[j] = Math.max(quote[j],p.y)
      }
    }
  }
  const errori = appoggi.map((p,j) => (p.y - quote[j])*1000)
  console.log(nome, appoggi.length, 'appoggi', Math.min(...errori).toFixed(2), '…', Math.max(...errori).toFixed(2), 'mm')
  assert(errori.every(d => Math.abs(d) < (terra ? 2 : .1)), 'appoggio ' + nome)
}
assert.deepEqual(visti, new Set(['Kalcheralm','Saxnerhütte','Waldhütte','Midls Kostn','Wasserfaller Alm','Panorama-Hütte','Jaufenalm','Enzianhütte','Flecknerhütte']))
