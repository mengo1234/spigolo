// node prove/sdraio.mjs
import assert from 'node:assert/strict'
import * as T from 'three'
import { Cantiere, materiali, tavolo } from '../src/edile.js'
import { Mobili } from '../src/mobili.js'
import { sdraio } from '../src/sdraio.js'
import { pelle } from '../src/pelli-panca.js'

const M = materiali(), V = T.Vector3, opaco = new T.MeshBasicMaterial({side:T.DoubleSide})
const legni = {...M,tela2:M.T('tinta',0xf0ebdd,{neve:0})}
const scena = new T.Scene(), giu = new V(0,-1,0)
const tri = C=>C.maglie.reduce((tot,f)=>tot+f.v.length/39,0)
function catena(C) {
  const R = new T.Group()
  R.userData.terra = C.terra
  for (const {v} of C.maglie) {
    assert(v.every(Number.isFinite))
    const z = new T.InterleavedBuffer(v,13), g = new T.BufferGeometry()
    for (const [nome,n,da] of [['position',3,0],['normal',3,3],['uv',2,6]])
      g.setAttribute(nome,new T.InterleavedBufferAttribute(z,n,da))
    g.setIndex(Array.from({length:v.length/13},(_,i)=>i))
    R.add(new T.Mesh(g,opaco))
  }
  const m = new Mobili({scena})
  m.aggiungi(R)
  const [q] = m.gruppi[0].pezzi
  const {pezzi,giri} = m.estrai(q,null)
  assert.equal(pezzi.length,1)
  assert.equal(giri.reduce((s,[,p])=>s+p.length/5,0),tri(C),'Qualche faccia non segue il mobile')
  for (const [I] of giri) assert(I.array.every(k=>k===0))
  scena.remove(pezzi[0])
  return pezzi[0]
}
function controlla(C) {
  for (const {v} of C.maglie) {
    const a = new V(), b = new V(), c = new V()
    for (let k=0;k<v.length;k+=39) {
      a.fromArray(v,k); b.fromArray(v,k+13).sub(a); c.fromArray(v,k+26).sub(a)
      assert(b.cross(c).lengthSq()>1e-17,'Triangolo degenere a '+a.toArray())
    }
  }
}
function sonda(g,x,z) {
  return new T.Raycaster(new V(x,1.3,z),giu).intersectObject(g,true)[0]?.point.y
}

const sedie = [
  [-3.6,2.75,.12,M.rosso],[-2.55,2.85,-.02,M.azzurro],[-1.5,2.75,-.1,M.verde],[4.2,-.6,.3,M.verde],
]
const collocate = []
for (const q of sedie) {
  const C = new Cantiere()
  sdraio(C,legni,...q)
  const dati = C.chiudi()
  controlla(dati)
  assert.equal(dati.terra.mobili.length,1)
  assert.equal(dati.terra.mobili[0].tipo,'sdraio')
  assert(tri(dati)<3000)
  const o = catena(dati), b = new T.Box3().setFromObject(o)
  assert(b.min.y>=-1e-6 && b.min.y<1e-6 && b.max.y<1.02)
  assert(b.max.x<.36 && b.min.x>-.36 && b.max.z<.85 && b.min.z>-.85)
  for (const l of [-1,1]) for (const z of [-.62,.62]) {
    const u = l*(z>0 ? .291 : .325)
    const piede = new T.Raycaster(new V(u,-.2,z),new V(0,1,0)).intersectObject(o,true)[0]
    assert(Math.abs(piede.point.y)<1e-6)
  }
  const h = sonda(o,0,.02)
  assert(Math.abs(h-.22)<.002,'Sedile fuori quota')
  assert(sonda(o,.246,.024)>h+.025,'Orlo senza tensione')
  for (let i=0;i<120;i++) {
    const z = .54-i*.0104
    for (const x of [-.254,-.13,.01,.163,.254]) assert(Number.isFinite(sonda(o,x,z)),'Strappo nella tela')
  }
  for (const l of [-1,1]) {
    const r = new T.Raycaster(new V(l,.266,.275),new V(-l,0,0))
    assert(r.intersectObject(o,true).some(a=>Math.abs(a.point.x)>.33),'Asse della cerniera')
  }
  collocate.push(b.applyMatrix4(new T.Matrix4().fromArray(dati.terra.mobili[0].e)))
  console.log('Sdraio',q[0],tri(dati),'triangoli, seduta a',h)
}
for (const [i,b] of collocate.entries()) for (const altro of collocate.slice(i+1)) assert(!b.intersectsBox(altro))

const pelli = [[true,-1,.9,3],[false,1,.8,.5],[false,1,.8,.1],[false,-1,.8,5]]
for (let i=0;i<4;i++) for (const s of [-1,1]) pelli.push([false,s,1.1,i+s])
for (const [birra,s,L,seme] of pelli) {
  // Il cantiere registra la panca 6 cm dietro la seduta delle pesanti.
  const C = new Cantiere(), d = birra ? .55 : .78
  const x = birra?0:s*.4
  C.entro(0,0,s*(birra?d:d+.06),0,()=>C.mobile('panca',{L:birra?2.2:2,birra}))
  pelle(C,M.pelo,x,.47,s*d,0,L,birra ? .3 : .34,seme)
  const dati = C.chiudi()
  controlla(dati)
  const o = catena(dati)
  assert(tri(dati)<1280)
  const B = new T.Box3().setFromObject(o)
  assert(B.max.y<.53 && B.min.y<(birra ? .449 : .428))
  const z = birra?0:-.06*s
  const cima = sonda(o,x,z)
  assert(cima>.476 && cima<.508)
  const banco = new Cantiere()
  tavolo(banco,M,{x:0,z:0,y:0,tipo:birra?'birra':'pesante',gente:0,seme:3})
  const assi = new T.Group()
  for (const {v,tipo} of banco.chiudi().maglie) if (tipo==='muratura') {
    const g = new T.BufferGeometry()
    g.setAttribute('position',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(v,13),3,0))
    assi.add(new T.Mesh(g,opaco))
  }
  for (const u of [-.06,.06]) {
    const h = sonda(assi,x,s*d+u), f = sonda(o,x,z+u)
    assert(Math.abs(h-.47)<.008 && f>h && f-h<.046,'Pelle fuori sedile')
  }
}
console.log(pelli.length,'pelli, 16 appoggi, 4 sedute ed estrazioni complete')
