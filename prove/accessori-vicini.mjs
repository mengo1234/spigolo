// node prove/accessori-vicini.mjs. Verifica le superfici di appoggio con raggi in mm.
import assert from 'node:assert/strict'
import { Box3, Mesh, Raycaster, Vector3 } from 'three'
import { ACCESSORI, puntaLontana } from '../src/accessori-vicini.js'

const punto = v => new Vector3(...v).multiplyScalar(.001)
const profilo = (maglie, da, verso) => new Raycaster(punto(da), new Vector3(...verso)).intersectObjects(maglie)[0]?.point.multiplyScalar(1000)
const circa = (v, misura, tolleranza = .1) => assert(Math.abs(v - misura) <= tolleranza, v + ' invece di ' + misura + ' mm')
const modelli = {}
for (const [nome, crea] of Object.entries(ACCESSORI)) {
  const b = new Box3(), parti = modelli[nome] = []
  let n = 0
  for (const [g, m, pieno, intera] of crea()) {
    assert(!pieno && intera && g.index)
    assert(g.index.array.every(i => i < g.attributes.position.count))
    for (const a of Object.values(g.attributes)) assert(a.array.every(Number.isFinite))
    const normale = new Vector3()
    for (let i = 0; i < g.attributes.normal.count; i++) {
      normale.fromBufferAttribute(g.attributes.normal, i)
      assert(Math.abs(normale.length() - 1) < .001, nome + ' normale ' + i)
    }
    parti.push(new Mesh(g, m))
    n += g.index.count / 3
    g.computeBoundingBox()
    b.union(g.boundingBox)
  }
  assert(parti.length <= 2 && n < 4500)
  const mm = [...b.min, ...b.max].map(v => Math.round(v*1000))
  console.log(nome, n, 'triangoli', mm.join(' '), 'mm')
}
const { sci, cuffie, slitta } = modelli
const sotto = [0,-1,0]
for (const x of [-855,-285,285,855]) {
  // Il fondo del bicchierino ha raggio 14 mm e si trova 30 mm sotto l'origine.
  for (const z of [-14, 0, 14]) circa(profilo(sci,[x,40,z],sotto).y, 40-30)
  for (const s of [-1,1]) {
    const bordo = profilo(sci,[x,17,0],[0,0,s])
    assert(Math.abs(bordo.z) > 14.6 && Math.abs(bordo.z) < 16)
    circa(profilo(sci,[x+135*s,50,0],sotto).y, 7.55)
  }
}
// La punta era un pezzo sospeso. Ora ogni sezione si congiunge alla precedente.
const punta = [new Mesh(puntaLontana(), sci[0].material)]
for (const maglie of [sci, punta]) {
  let y = 7
  for (let x = 1200.1; x < 1350; x += 1) {
    const punto = profilo(maglie,[x,150,0],sotto)
    assert(punto && punto.y >= y-.01 && punto.y-y < 2)
    y = punto.y
  }
  circa(y, 79.8, 2)
}
for (const s of [-1,1]) {
  circa(profilo(cuffie,[0,15,25],[s,0,0]).x, s*91, .5)
  circa(profilo(slitta,[s*278,120,0],sotto).y, 43, 1)
  assert(!profilo(slitta,[s*256,120,0],sotto), 'foro maniglia ostruito')
}
circa(profilo(cuffie,[0,200,0],sotto).y,157)
circa(profilo(slitta,[0,200,0],sotto).y,4)
circa(profilo(slitta,[175,-20,0],[0,1,0]).y,-12)
