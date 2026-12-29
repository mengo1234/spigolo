// node prove/arredo-piazzole.mjs — controlli geometrici senza renderer.
// L'atlante mantiene gli ingombri reali. Qui la tela registra le scritte.
import assert from 'node:assert/strict'
import { Ray, Scene, Vector3 } from 'three'
import { Banco } from '../src/banco.js'
import { SOSTANZE, tipografia } from '../src/sostanze.js'
import { panchina, cestino } from '../src/macchine.js'
import { arredaPista } from '../src/arredo-pista.js'
import { scorta } from '../src/scorta.js'

const scritte = []
const matita = { fillText: t => scritte.push(t) }
for (const k of ['save','translate','beginPath','rect','clip','scale','fillRect','restore']) matita[k] = () => {}
globalThis.document = { createElement: () => ({ getContext: () => matita }) }

const a = new Vector3(), b = new Vector3(), c = new Vector3(), p = new Vector3()
function modello(f, grado) {
  const B = new Banco(grado)
  for (const _ of f(B)) {}
  assert.equal(B.pila.length, 0)
  const g = B.forma()
  for (const { array } of Object.values(g.attributes)) assert(array.every(Number.isFinite))
  const { position: pos, grana } = g.attributes, ind = g.index.array
  assert(ind.every(i => i < pos.count))
  const massimo = f === panchina ? [665,1300,3850] : [550,1180,3500]
  assert(ind.length / 3 <= massimo[grado], f.name + ' oltre il limite di triangoli')
  console.log(f.name, grado, ind.length / 3, 'triangoli')
  return (origine, direzione, fino = Infinity) => {
    const r = new Ray(new Vector3(...origine), new Vector3(...direzione))
    let primo = null
    for (let k = 0; k < ind.length; k += 3) {
      a.fromBufferAttribute(pos,ind[k])
      b.fromBufferAttribute(pos,ind[k+1])
      c.fromBufferAttribute(pos,ind[k+2])
      if (r.intersectTriangle(a,b,c,false,p)) {
        const distanza = r.origin.distanceTo(p)
        if (distanza < fino) {
          fino = distanza
          primo = { p: p.clone(), materiale: grana.getZ(ind[k]) % 16 }
        }
      }
    }
    return primo
  }
}

for (const grado of [0,1,2]) {
  const panca = modello(panchina, grado)
  for (const l of [-1,1]) {
    const braccio = panca([l*.713,.845,.056],[0,-1,0])
    assert(braccio.p.y > .695 && braccio.p.y < .76)
    const piede = panca([l*.66,-.3,.16],[0,1,0])
    assert(piede.p.y <= -.1)
    assert.equal(piede.materiale,SOSTANZE.legno)
  }
  assert(panca([0,1.3,-.309],[0,-1,0]).p.y > 1.015)
  for (const x of [-.282,0,.282]) {
    const targa = panca([x,.811,.5],[0,0,-1])
    assert(targa.p.z < -.23 && targa.p.z > -.26)
    assert.equal(targa.materiale,SOSTANZE.legno)
  }
  const bidone = modello(cestino, grado)
  // Fondo chiuso, il palo affonda sotto il piano. La feritoia frontale
  // resta libera sopra il risvolto anche col coperchio di neve.
  for (const x of [-.14,0,.14]) {
    const fondo = bidone([x,-.12,0],[0,1,0])
    assert(fondo.p.y > .14 && fondo.p.y < .18)
    assert.equal(fondo.materiale,SOSTANZE.zinco)
    assert.equal(bidone([x,.931,.45],[0,0,-1],.45),null)
    assert.equal(bidone([x,1.35,0],[0,-1,0]).materiale,SOSTANZE.neve)
  }
  assert.equal(bidone([-.33,-.25,.1],[0,0,-1]).materiale, SOSTANZE.zinco)
  for (const y of [.28,.72]) {
    const legame = bidone([-.294,y,.1],[0,0,-1])
    assert.equal(legame.materiale,SOSTANZE.zinco)
  }
  for (const x of [-.08,0,.08]) {
    const targa = bidone([x,.50,.4],[0,0,-1])
    assert.equal(targa.materiale,SOSTANZE.vernice)
    assert(Math.abs(Math.hypot(targa.p.x,targa.p.z) - .272) < .002)
  }
}
assert.deepEqual(scritte.sort(), ['ABFALL','BELVEDERE · AUSSICHT','RIFIUTI'])
assert.equal(tipografia().zone.size,3)

// Stesse serie usate dal mondo, su un piccolo pendio con un rifugio.
const scena = new Scene(), mondo = {
  scena, case: [{ p:[0,0], rot:0 }], impianti: [],
  M: { piste:[{ w:12, p:[[400,0],[410,0],[420,0]] }] },
  piste: { vicina: () => ({ margine:-12 }) }, coperto: () => 0, urto: () => null,
}
arredaPista({ mondo, altezza: (x,z) => -.18*z, libero: () => true })
for (const f of [panchina,cestino]) {
  const serie = scorta(scena).serie.get(f.name)
  assert.equal(serie.fa, f)
  assert.equal(serie.lista.length,1)
  const e = serie.lista[0]
  assert.equal(e.ost.length,f === panchina ? 2 : 1)
  assert(e.ost.every(o => o.e === e))
  if (f === panchina) assert(Math.abs(Math.tan(e.storto) - .18) < .00001)
  else assert(Math.abs(e.gz + .18) < .00001)
}
console.log('Piedi, aperture, targhe, materiali e urti delle due serie verificati')
