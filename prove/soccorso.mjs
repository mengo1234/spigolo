// node prove/soccorso.mjs — i due modelli completi e gli appoggi nel pendio.
import assert from 'node:assert/strict'
import { Matrix4, Ray, Scene, Vector3 } from 'three'
import { Banco } from '../src/banco.js'
import { ARREDO, SOSTANZE as S } from '../src/sostanze.js'
import { qualita, metti, NOMI } from '../src/qualita.js'
import { akja, slittino } from '../src/macchine.js'
import { arredaPista } from '../src/arredo-pista.js'
import { scorta } from '../src/scorta.js'

const penna = {}, stampe = []
for (const k of ['save','translate','beginPath','rect','clip','scale','restore']) penna[k] = () => {}
penna.fillRect = (...r) => stampe.push([penna.fillStyle,...r])
globalThis.document = { createElement: () => ({ getContext: () => penna }) }

function vicino(v, atteso, margine, nome) {
  assert(Math.abs(v-atteso) <= margine, nome + ' ' + v + ' fuori da ' + atteso + ' ± ' + margine)
}

// Le facce viste dal lato giusto, in ordine di profondità. Una cinghia
// affondata nella coperta o una lama sospesa non devono passare il collaudo.
const a = new Vector3(), b = new Vector3(), c = new Vector3(), p = new Vector3()
function modello(f, grado, max) {
  const B = new Banco(grado)
  for (const _ of f(B)) {}
  assert.equal(B.pila.length,0)
  const g = B.forma(), ind = g.index.array
  const { position: pos, grana, color, uv } = g.attributes
  let byte = ind.byteLength
  for (const {array, count} of Object.values(g.attributes)) {
    assert.equal(count, pos.count)
    assert(array.every(Number.isFinite))
    byte += array.byteLength
  }
  assert(ind.every(i => i < pos.count))
  assert(ind.length / 3 <= max[grado])
  g.computeBoundingBox()
  console.log(f.name, grado, ind.length / 3, 'triangoli', pos.count, 'vertici', byte, 'byte')
  return {
    ...g.boundingBox, byte, pos, grana,
    colpi(origine,direzione) {
      const r = new Ray(new Vector3(...origine),new Vector3(...direzione)), urti = []
      for (let k = 0; k < ind.length; k += 3) {
        const i = ind[k]
        a.fromBufferAttribute(pos,i)
        b.fromBufferAttribute(pos,ind[k+1])
        c.fromBufferAttribute(pos,ind[k+2])
        if (r.intersectTriangle(a,b,c,true,p)) {
          urti.push({ punto: p.clone(), d: r.origin.distanceTo(p), m: grana.getZ(i)%16,
            rosso: color.getX(i), stampa: uv.getX(i) })
        }
      }
      return urti.sort((a,b) => a.d - b.d)
    },
    sopra(x,z) { return this.colpi([x,1,z],[0,-1,0])[0] },
    sotto(x,z) { return this.colpi([x,0,z],[0,1,0])[0] },
  }
}

const lati = [-1,1]
let memoria = 0
for (const g of [0,1,2]) {
  const A = modello(akja,g,[1200,3250,10300]), L = modello(slittino,g,[340,850,4500])
  memoria += A.byte + L.byte
  vicino(A.max.z,1.976,.005,'estremo stanghe')
  vicino(A.min.z,-1.976,.005,'estremo stanghe')
  vicino(A.max.y,.686,.005,'impugnatura')
  vicino(L.min.z,-.56,.002,'sedile')
  vicino(L.max.z,.715,.005,'punta')
  vicino(L.max.y,.35,.006,'manubrio')
  for (const l of lati) {
    vicino((l > 0 ? A.max : A.min).x,l*.30,.005,'larghezza akja')
    vicino((l > 0 ? L.max : L.min).x,l*.219,.003,'larghezza slittino')
    const scudo = A.colpi([l,.183,.21],[-l,0,0])[0]
    assert.equal(scudo.m,S.pvc)
    assert(scudo.stampa !== A.colpi([l,.183,.38],[-l,0,0])[0].stampa)
    for (const e of lati) {
      const presa = A.sopra(.25*l,1.88*e)
      assert.equal(presa.m,S.gomma)
      vicino(presa.punto.y,.667,.008,'manopola')
      assert.equal(A.sopra(.245*l,1.43*e).m,S.alluminio)
      const boccola = A.colpi([l,.248,e*.73],[-l,0,0])
      assert.equal(boccola[0].m,S.vernice)
      assert(boccola.some(t => t.m === S.pvc && t.d-boccola[0].d < .038))
    }
    const ferro = L.colpi([.15*l,.318,1],[0,0,-1])[0]
    assert.equal(ferro.m,S.alluminio)
    vicino(ferro.punto.z,.71,.009,'curva del ferro')
    for (const z of [-.34,.22]) {
      const montante = L.colpi([l,.16,z],[-l,0,0])[0]
      assert.equal(montante.m,S.legno)
      vicino(Math.abs(montante.punto.x),.19,.007,'gamba')
    }
    if (g === 2) assert.equal(L.sopra(.128*l,.68).m,S.corda)
  }
  for (const z of [-.44,0,.255]) for (const [m,x] of [[A,-.108],[A,0],[A,.108],[L,-.2],[L,.2]]) {
    const lama = m.sotto(x,z)
    assert.equal(lama.m,S.alluminio)
    vicino(lama.punto.y,.014,.00001,'pattino')
  }
  // Neanche le punte curvate delle lame devono affiorare dentro l'akja.
  for (let i = 0; i < A.pos.count; i++) {
    if (A.grana.getZ(i)%16 !== S.alluminio) continue
    const x = A.pos.getX(i), y = A.pos.getY(i), z = A.pos.getZ(i)
    if (Math.abs(x) > .125 || y > .26 || Math.abs(z) > 1) continue
    const fondo = A.colpi([x,.32,z],[0,-1,0]).find(u => u.m === S.pvc)
    assert(fondo && y < fondo.punto.y, 'lama oltre la faccia interna della carena')
  }
  for (const z of [-.55,0,.55]) {
    for (const x of [-.207,-.134,.124,.208]) {
      const urti = A.colpi([x,1,z+.008],[0,-1,0])
      assert.equal(urti[0].m,S.tessuto)
      assert(urti[0].rosso > .5, 'fettuccia visibile')
      const telo = urti.find(u => u.m === S.tessuto && u.rosso < .1)
      assert(telo && telo.d > urti[0].d && telo.d - urti[0].d < .011)
    }
    if (g) {
      assert.equal(A.sopra(.051,z).m,S.pvc)
      for (const l of lati) {
        assert.equal(A.colpi([l,.29,z],[-l,0,0])[0].m,S.tessuto)
        assert.equal(A.colpi([l,.233,z],[-l,0,0])[0].m,S.zinco)
      }
    }
  }
  for (const z of [-.27,.27]) assert(A.sopra(-.08,z).punto.y > A.sopra(-.08,0).punto.y + .012)
  for (let k = -2; k <= 2; k++) {
    assert.equal(L.sopra(k*.082,.175).m,S.legno)
    assert.equal(L.sopra(k*.082,-.212).m,S.neve)
    if (k < 2) assert.equal(L.sopra((k+.5)*.082,.175),undefined, 'luce fra le doghe')
  }
  const corda = L.colpi([0,0,.693],[0,1,0])[0]
  assert.equal(corda.m,S.corda)
  vicino(corda.punto.y,.074,.007,'fune di traino')
}
assert(stampe.some(([c,x,y,w,h]) => c === '#1c7a46' && w === 64 && h === 64))
assert.equal(stampe.filter(([c]) => c === '#f5f5f0').length,2)
assert(memoria < 800000)
console.log(memoria, 'byte di geometria per le sei maglie')

const scena = new Scene(), mondo = {
  scena, case: [{ p:[0,0], rot:.4 }], impianti: [{ monte:[90,80], valle:[130,-160], ux:.6, uz:.8 }],
  M: { piste:[] }, piste: { vicina: () => ({ margine:-12 }) }, coperto: () => 0, urto: () => null,
}
const altezza = (x,z) => .087*x - .162*z
// Anche le tracce delle motoslitte seguono il pendio piano della prova.
Object.assign(mondo, { altezza, grezza: altezza, min: [-250,-250], cunette: () => 0 })
arredaPista({ mondo, altezza, libero: () => true })
const scorte = scorta(scena)
for (const f of [akja,slittino]) {
  const serie = scorte.serie.get(f.name)
  assert.equal(serie.fa,f)
  assert.equal(serie.lista.length, f === akja ? 1 : 3)
  // L'istanza e la sua matrice sono quelle effettivamente scritte da Scorta.
  const origine = serie.lista[0]
  for (const profilo of NOMI) {
    metti(profilo)
    for (const avvisa of qualita.avvisi()) avvisa()
    for (const [distanza, grado] of [
      [ARREDO.pezziLontani + 4, -1], [ARREDO.pezziLontani - 4, 0],
      [ARREDO.pezziMedi - 4, 1], [ARREDO.pezziVicini - 4, 2],
    ]) {
      scorte.aggiornaSerie(serie, origine.x + distanza, origine.z)
      assert.equal(serie.o.filter(o => o.visible).length, grado < 0 ? 0 : 1)
      for (const e of serie.lista) {
        assert.equal(e.liv, grado)
        if (grado < 0) continue
        assert.equal(e.ost.length,f === akja ? 2 : 1)
        assert(e.ost.every(o => o.e === e && o.r === (f === akja ? .5 : .4)))
        const matrice = new Matrix4()
        serie.o[grado].getMatrixAt(e.n,matrice)
        for (const x of f === akja ? [-.108,0,.108] : [-.2,.2]) for (const z of [-.45,0,.25]) {
          const q = new Vector3(x,.014,z).applyMatrix4(matrice)
          vicino(altezza(q.x,q.z)-q.y,.006,.0003,'ferro nella neve sul pendio')
        }
      }
    }
  }
}
console.log('Verificati croci, cinghie, stanghe, lame, assi, urti e appoggi delle quattro istanze in', NOMI.join(', '))
