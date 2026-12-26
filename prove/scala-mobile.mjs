// node prove/scala-mobile.mjs
import assert from 'node:assert/strict'
import * as T from 'three'
import { Cantiere, materiali } from '../src/edile.js'
import { SALA, massa } from '../src/biglietteria.js'
import { anello, vanoScale, TAGLIO, SBARCO } from '../src/vano-scale.js'
import { quotaScala, zScala, N, RAMPE, Z0, Z1, PEDATA, H, PIANO, montaScale } from '../src/scala-mobile.js'

const V = T.Vector3, imp = {nome:'Racines-Giovo', tPrima:0}
const G = new T.Group()
montaScale(G,{x:31,y:2,z:5,giro:.67},{impianti:[{nome:'altro'},imp]})
assert.equal(G.children.length,1)
const g = G.children[0], maglia = g.geometry
assert.deepEqual(g.position.toArray(),[31,2,5])
assert.equal(g.rotation.y,.67)
g.position.setScalar(0); g.rotation.set(0,0,0); g.updateMatrixWorld()
const uguale = (x,y)=>{ if (!(Math.abs(x-y)<.000003)) assert.fail(x+' invece di '+y) }
const t = Math.hypot(PEDATA,quotaScala(11)-quotaScala(10))/.5
const istante = f=>{ imp.tPrima = f*t; g.onBeforeRender() }
const n = maglia.attributes.position.count/(2*(N+2)), p = new V(), q = new V()
assert(Number.isInteger(n) && n>3)
assert.equal(maglia.morphAttributes.position.length,2)
assert(maglia.morphTargetsRelative)
for (const a of [...Object.values(maglia.attributes),...maglia.morphAttributes.position]) assert(a.array.every(Number.isFinite))
const v = (l,k,vert=0)=>((N+2)*l+k+1)*n+vert
let errore = 0, alzata = 0, conteggio = 0
for (let i=0;i<121;i++) {
  const f = i/121
  istante(f)
  for (const l of [0,1]) {
    const fase = l===1?f:1-f
    for (let k=-1;k<=N;k++) {
      const j = v(l,k,1)
      g.getVertexPosition(j,p); g.getVertexPosition(j+2,q)
      const h = quotaScala(k+fase)
      uguale(p.y,h); uguale(p.y,q.y)
      uguale(p.z,zScala(k+fase)-PEDATA/2+.009)
      uguale((p.x+q.x)/2,RAMPE[l])
      errore = Math.max(errore,Math.abs(p.y-h))
      if (k<N) {
        g.getVertexPosition(v(l,k+1,1),q)
        uguale(p.z-q.z,PEDATA)
        assert(q.y>=p.y-.000002)
        alzata = Math.max(alzata,q.y-p.y)
        g.getVertexPosition(v(l,k+1,n-1),q)
        assert(q.y<p.y-.016,'Apertura fra due alzate')
      }
      conteggio++
    }
  }
}
assert(alzata>.19 && alzata<.205) // il piede ora sta alla quota del lastricato: 5,96 m in trenta alzate
for (const l of [0,1]) for (let k=0;k<N;k++) {
  istante(.999999)
  g.getVertexPosition(v(l,k,1),p)
  istante(1.000001) // appena dopo il giro: a 1 esatto l'arrotondamento può restare di qua
  g.getVertexPosition(v(l,k+(l?1:-1),1),q)
  assert(p.distanceTo(q)<.000002,'Scatto a fine ciclo')
}

const gomma = anello()
let angolo = 0
for (let i=0;i<gomma.length;i++) {
  const v = k=>new T.Vector2(...gomma[(i+k+gomma.length)%gomma.length])
  const a = v(0).sub(v(-1)), b = v(1).sub(v(0))
  assert(a.length()>.08)
  angolo = Math.max(angolo,a.angleTo(b)*180/Math.PI)
}
assert(angolo<=15.1,'Spigolo vivo nel corrimano')

// Le dimensioni sono le stesse nei due costruttori, quello del quartiere
// e quello della stazione. Intersechiamo i triangoli reali di entrambi.
const C = new Cantiere()
vanoScale(C,materiali(),SALA)
const materiale = new T.MeshBasicMaterial({side:T.DoubleSide})
const lato = [], massaSala = []
let tri = 0
for (const F of C.maglie.values()) {
  const pos = []
  for (let j=0;j<F.n;j+=13) pos.push(F.v[j],F.v[j+1],F.v[j+2])
  assert(F.v.subarray(0,F.n).every(Number.isFinite))
  tri += pos.length/9
  lato.push(new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pos,3)),materiale))
}
assert(tri<15000 && maglia.index.count/3<1000)
for (const [forma,x,y,z] of Object.values(massa((w,h,d)=>new T.BoxGeometry(w,h,d))).flat()) {
  const m = new T.Mesh(forma,materiale)
  m.position.set(x,y,z); m.updateMatrixWorld()
  massaSala.push(m)
}
const raggi = new T.Raycaster()
function sonda(x,y,z,verso,oggetti) {
  raggi.set(new V(x,y,z),new V(0,verso,0))
  return raggi.intersectObjects(oggetti,false)[0]?.point.y
}
let vano = Infinity, fondale = Infinity
for (const x of RAMPE) {
  for (let i=0;i<=N*10;i++) {
    const k = i*.1, z = zScala(k)
    const h = quotaScala(k+.5)
    const sopra = sonda(x,h+.002,z,1,massaSala)
    if (z<TAGLIO-.001) assert.equal(sopra,undefined,'Vano chiuso')
    if (sopra!==undefined) vano = Math.min(vano,sopra-h)
    // Sotto la rampa resta sempre la struttura verso lo sbarco.
    if (z<7.36) {
      const sotto = sonda(x,h,z,-1,massaSala)
      assert(Number.isFinite(sotto),'Manca la struttura a z='+z)
      fondale = Math.min(fondale,h-sotto)
    }
  }
  for (const [z,d,y] of [[Z0,1,PIANO],[Z1,-1,H]]) {
    for (const f of [.001,.24,.49,.79,.999]) {
      istante(f)
      for (let i=-16;i<=140;i+=2) {
        const h = sonda(x+.001,y+.42,z+d*i*.01,-1,[g,...lato,...massaSala])
        assert(Math.abs(h-y)<.04,`Pettine a ${z+d*i*.01}, quota ${h} invece di ${y}`)
      }
    }
  }
  uguale(sonda(x,H+.6,SBARCO-1.54,-1,massaSala),H)
}
assert(vano>2.25)
assert(fondale>.095)
console.log({conteggio,alzata,errore,angolo,vano,fondale,triangoliFissi:tri,triangoliMobili:maglia.index.count/3})
