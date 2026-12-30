// node prove/divisa.mjs
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as T from 'three'
import * as K from '../src/persone-corpo.js'
import { divisa, CorpiVeri, puntiDi, COLORI_DIVISA } from '../src/corpo-vero.js'
import { Posa } from '../src/persone-ossa.js'
import { P, mosseServizio } from '../src/figure-azione.js'

import { fascia, fasceDi, indici } from '../src/ordine-triangoli.js'

const rete=globalThis.fetch
try {
  globalThis.fetch=async f=>new Response(await readFile('public'+f))
  await K.carica()
} finally { globalThis.fetch=rete }
const c=new CorpiVeri({}), mosse=puntiDi(mosseServizio())
const G=()=>new T.Group(), V=()=>new T.Vector3(), t=new T.Triangle(), p=V(), r=new T.Ray()
const mm=d=>Math.round(d*10000)/10
function pelle(g) {
  const {position,ossa4,pesi4}=g.attributes, D=K.datiOssa
  const v=Array.from({length:position.count},V)
  return ()=>{
    for (let i=0;i<position.count;i++) {
      const x=position.getX(i), y=position.getY(i), z=position.getZ(i), a=v[i]
      a.set(0,0,0)
      for (let j=0;j<4;j++) {
        const s=pesi4.array[4*i+j]/255
        if (!s) continue
        const k=12*ossa4.array[4*i+j]
        a.x+=s*(D[k]*x+D[k+1]*y+D[k+2]*z+D[k+3])
        a.y+=s*(D[k+4]*x+D[k+5]*y+D[k+6]*z+D[k+7])
        a.z+=s*(D[k+8]*x+D[k+9]*y+D[k+10]*z+D[k+11])
      }
    }
    return v
  }
}

// La spirale chiude l'accessorio. Distanza tra i due terminali e il punto
// più vicino dell'involucro della radio o del microfono, dopo lo skinning.
function cavo(g,livello) {
  const {position}=g.attributes, ix=indici(g)
  const lati=livello ? 4 : 5, segmenti=livello ? 6 : 136
  const inizio=position.count-(lati+1)*(segmenti+1)
  const involucro=[], spirale=new Set()
  let triangoli=0
  for(let j=0;j<ix.length;j+=3) {
    const a=ix[j], b=ix[j+1], c=ix[j+2]
    assert.equal(a>=inizio,b>=inizio,'cavo saldato ad altro accessorio')
    assert.equal(a>=inizio,c>=inizio,'cavo saldato ad altro accessorio')
    if(a<inizio) involucro.push(a,b,c)
    else {
      triangoli++
      spirale.add(a).add(b).add(c)
    }
  }
  assert.equal(triangoli,segmenti*lati*2)
  assert.equal(spirale.size,position.count-inizio)
  assert(involucro.length>0)
  const punti=pelle(g), centro=V()
  return ()=>{
    const A=punti(), dist=[]
    for (const i of [inizio,position.count-lati-1]) {
      centro.set(0,0,0)
      for(let j=0;j<lati;j++) centro.add(A[i+j])
      centro.divideScalar(lati)
      let d=Infinity
      for(let j=0;j<involucro.length;j+=3) {
        const a=A[involucro[j]]
        if (a.distanceToSquared(centro)>.04) continue
        t.set(a,A[involucro[j+1]],A[involucro[j+2]])
        t.closestPointToPoint(centro,p)
        d=Math.min(d,p.distanceTo(centro))
      }
      dist.push(d)
    }
    return dist
  }
}
function cintura(d,g,l) {
  const {position}=g.attributes, ix=indici(g), D=d.attributes.position
  const n=l?26:52, righe=7, dis=[], interno=[]
  for(let i=0;i<n;i++) for(const j of [0,2,3,righe-3,righe-1]) {
    const b=V().fromBufferAttribute(D,i*righe+j)
    r.origin.set(0,b.y,0)
    r.direction.set(b.x,0,b.z).normalize()
    const bordo=Math.hypot(b.x,b.z)
    let fianco=0
    for(let k=0;k<ix.length;k+=3) {
      t.setFromAttributeAndIndices(position,ix[k],ix[k+1],ix[k+2])
      if(r.intersectTriangle(t.a,t.b,t.c,false,p)){
        const d=Math.hypot(p.x,p.z)
        if(d<.30)fianco=Math.max(fianco,d)
      }
    }
    if(j===0 || j===righe-1) interno.push(bordo-fianco)
    else dis.push(bordo-fianco)
  }
  assert(Math.max(...interno)<0, 'lembo sollevato mm '+mm(Math.max(...interno)))
  return dis
}
// La memoria comprende tutte le varianti, anche quelle non disegnate.
// Budget in byte per gli indici a 16 bit della sola dotazione.
function memoria(g,l) {
  const byte=g.index.array.byteLength
  assert.equal(g.index.count,g.index.array.length)
  assert(byte <= (l ? 9000 : 146400), 'memoria indici '+byte+' byte')
  return byte
}
function intervalli(g,l) {
  const f=fasceDi(g) ?? [[0,g.index.count,0]]
  const scale=l ? [600] : [600,220,130,60]
  assert.equal(f.length,scale.length)
  assert.equal(g.drawRange.start,0)
  assert.equal(Math.min(g.drawRange.count,g.index.count),indici(g).length)
  let fine=0
  for(const [i,[da,n]] of f.entries()) {
    assert.equal(da,fine,'buco o sovrapposizione nella fascia '+i)
    assert(Number.isInteger(n) && n>0 && n%3===0)
    fine+=n
    assert(fine<=g.index.count)
    fascia(g,scale[i])
    assert.equal(g.drawRange.start,da)
    // Senza fasce Three usa Infinity per l'intero buffer.
    const quanti=g.drawRange.count===Infinity && !fasceDi(g) ? g.index.count : g.drawRange.count
    assert.equal(quanti,n)
    assert(quanti/3 <= (l ? 1500 : 6100),'triangoli nella fascia '+i+': '+quanti/3)
  }
  assert.equal(fine,g.index.count)
  fascia(g,scale[0])
  assert.equal(g.drawRange.start,0)
  return f
}
const inverse=[]
function verifica(g,l,seme) {
  const {position,normal,pesi4,ossa4,chi}=g.attributes, ix=g.index.array
  assert(position.array.every(Number.isFinite))
  const f=intervalli(g,l)
  console.log(seme,l,'triangoli per fascia',f.map(r=>r[1]/3),'byte indici',memoria(g,l))
  assert(ix.every(i=>i<position.count))
  const n=V(), u=V()
  for(let i=0;i<position.count;i++) {
    assert(Math.abs(n.fromBufferAttribute(normal,i).length()-1)<.01)
    assert(chi.getX(i)>=K.POSTO.costume && chi.getX(i)<K.POSTO.costume+4)
    assert(chi.getW(i)===K.DISEGNO.cuoio+32*l)
    let w=0
    for(let k=4*i;k<4*i+4;k++) {
      if(pesi4.array[k]) assert(ossa4.array[k]<K.NOSSA+2) // incluse le spalle ausiliarie di Posa.scrivi
      w+=pesi4.array[k]
    }
    assert.equal(w,255)
  }
  for(const [fascia,[da,quanti]] of f.entries()) {
    let conteggio=0, primo
    for(let i=da;i<da+quanti;i+=3) {
      t.setFromAttributeAndIndices(position,ix[i],ix[i+1],ix[i+2])
      assert(t.getArea()>1e-10)
      t.getNormal(n)
      for(let k=i;k<i+3;k++) if(!(n.dot(u.fromBufferAttribute(normal,ix[k]))>0)) {
        primo ??= ix[k]
        conteggio++
      }
    }
    if(conteggio) inverse.push({seme,l,fascia,conteggio,primo})
  }
}

// Il lato attivo del microfono è il tasto rosso alto. Si misura sul guanto
// cucito, mai prendendo il bersaglio dell'animazione come se fosse la mano.
function pressione(g,guanti) {
  const A=pelle(g), B=pelle(guanti), ix=indici(guanti)
  const {position,chi}=g.attributes, tasto=[]
  for(let i=0;i<position.count;i++) if(chi.getX(i)===K.POSTO.costume+3 && position.getY(i)>1.30) tasto.push(i)
  assert(tasto.length>0)
  return ()=>{
    const D=A(), guanto=B(), centro=V()
    let min=Infinity
    for(const i of tasto)centro.add(D[i])
    centro.divideScalar(tasto.length)
    for(let k=0;k<ix.length;k+=3) {
      if(guanto[ix[k]].distanceToSquared(centro)>(min+.09)**2) continue
      t.set(guanto[ix[k]],guanto[ix[k+1]],guanto[ix[k+2]])
      for(const i of tasto) {
        t.closestPointToPoint(D[i],p)
        min=Math.min(min,p.distanceTo(D[i]))
      }
    }
    return min
  }
}

for(const seme of [5,12,23]) {
  const spec=divisa(seme)(),o={spec,mosse,X:new Float32Array(mosse[0].length),P:new Posa(spec.forma,spec.scala),riga:0,
    g:G(),mix:1,L:1,maglie:[{},{}],sci:[G(),G()],aste:[G(),G()]}
  const w=new Float32Array(mosse.length), n={ossuto:o,maglie:[{parent:{}}]}
  const capo=(nome,l)=>K.cuci([{...spec,capi:spec.capi.filter(c=>c.n===nome),riga:0}],l)
  for(const l of [0,1]) {
    const g=capo('dotazione',l), giacca=capo('giacca',l)
    verifica(g,l,seme)
    const premi=pressione(g,capo('guanti',l)), mano={}
    const misura=cavo(g,l), dist=[0,0], cinghia=cintura(g,giacca,l)
    for (let j=0;j<mosse.length+9;j++) {
      w.fill(0)
      if (j<mosse.length) w[j]=1
      else { w[P.radio]=(j-mosse.length+1)/10; w[P.fermo]=1-w[P.radio] }
      c.veste(n,{colori:COLORI_DIVISA},w,l ? 9 : 2,1/60)
      assert.equal(o.L,l)
      if (j===P.radio || j===P.fermo || j===P.sci) mano[j]=premi()
      const d=misura()
      for(let i=0;i<2;i++)dist[i]=Math.max(dist[i],d[i])
    }
    assert(dist.every(x=>x<.0002))
    assert(Math.min(...cinghia)>0 && Math.max(...cinghia)<(l ? .020 : .011))
    assert(mano[P.radio]<.0015 && mano[P.fermo]>.38 && mano[P.sci]>.30)
    console.log(seme,l,indici(g).length/3,'tri pieni, tasto e guanto in radio/fermo/sci mm',[P.radio,P.fermo,P.sci].map(j=>mm(mano[j])),'estremi cavo mm',dist.map(mm),'fascia mm',mm(Math.min(...cinghia)),mm(Math.max(...cinghia)), 'coperti',cinghia.filter(x=>x<0).length)
  }
  for(const l of [2,3])assert.equal(capo('dotazione',l).index.count,0)
}
// Raccogli tutte le anomalie, anche nelle varianti ridotte, senza saltare le pose.
assert.deepEqual(inverse,[],'normali inverse per fascia '+JSON.stringify(inverse))
