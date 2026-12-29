// node prove/contatto-aggancio.mjs. Intersezioni tra la scarpa in posa e
// i morsi veri, nello spazio locale dello sci. Quote in millimetri.
import assert from 'node:assert/strict'
import { Matrix4, Vector3, Triangle, Ray } from 'three'
import { sciatore } from './figurante-pista.mjs'
import { geometriaGente, geometriaPista, sceltaGente, pianoSuola, DISEGNI } from '../src/attrezzi-gente.js'
import { formaSci } from '../src/attrezzi-grafiche.js'
import { cuci, INDICE } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { calzaturaPista } from '../src/corpi-pista.js'

const V=()=>new Vector3(), r=new Ray(), a=V(), inv=new Matrix4()
const punti=new Map()
function raggi(g,vertici) {
  const facce=[], I=g.index.array
  for(let j=0;j<I.length;j+=3) {
    const p=vertici[I[j]], q=vertici[I[j+1]], b=vertici[I[j+2]]
    if (p && q && b) facce.push([p,q,b])
  }
  return (x,y,z,dx,dy,dz)=>{
    r.origin.set(x,y,z); r.direction.set(dx,dy,dz)
    let d=Infinity
    for(const f of facce) if(r.intersectTriangle(f[0],f[1],f[2],false,a))
      d=Math.min(d,a.distanceTo(r.origin))
    return d
  }
}
function attacco(id,indosso) {
  const nome=id+indosso
  if(punti.has(nome)) return punti.get(nome)
  const g=indosso ? geometriaPista(id,'vicino') : geometriaGente(id,'vicino'), {position:p,strato}=g.attributes
  const z=1000*pianoSuola(id), quota=new Vector3(0,z,0)
  const v=Array.from({length:p.count},(_,i)=>strato.getY(i)>7 ? V().fromBufferAttribute(p,i).multiplyScalar(1000).sub(quota) : null)
  const colpo=raggi(g,v), pin=formaSci(id).attacco==='alpinismo'
  // La soletta preme sulla slitta. In salita il tacco resta sui due perni.
  if(indosso){
    assert(Math.abs(colpo(0,5,pin?128:145,0,-1,0)-5)<.05)
    if(!pin) assert(Math.abs(colpo(0,5,-120,0,-1,0)-5)<.65)
  }
  const dati=pin ? [-1,1].map(s=>[colpo(0,12,126,s,0,0),colpo(10.5*s,16.5,-100,0,0,-1)]) :
    [-1,1].map(s=>[colpo(-8*s,15,151,0,1,0),colpo(0,15,-151,0,1,0)])
  punti.set(nome,dati)
  return dati
}
const scarti=[[],[]], prima=[[],[]], pin=[[],[]]
for (const id of DISEGNI.sci) {
  const libero=geometriaGente(id,'vicino'), attivo=geometriaGente(id,'vicino',{},true)
  assert(attivo!==libero)
  assert.equal(attivo,geometriaGente(id,'vicino',{},true))
  assert(attivo.index===libero.index)
  for(const k of ['uv','color','strato']) assert(attivo.attributes[k]===libero.attributes[k])
  const {position:p,strato}=attivo.attributes
  const p0=libero.attributes.position, t=new Triangle(), t0=new Triangle(), n=V(), n0=V()
  for(let i=0;i<p.count;i++) if (strato.getY(i)<7) assert(a.fromBufferAttribute(p,i).equals(n.fromBufferAttribute(p0,i)))
  const I=attivo.index.array
  for(let i=0;i<I.length;i+=3) {
    t0.setFromAttributeAndIndices(p0,I[i],I[i+1],I[i+2])
    if(t0.getArea()<1e-10) continue
    t.setFromAttributeAndIndices(p,I[i],I[i+1],I[i+2])
    assert(t.getNormal(n).dot(t0.getNormal(n0))>.98,id+' inversione di una faccia')
    const rapporto=t.getArea()/t0.getArea()
    assert(rapporto>.90 && rapporto<2.4,id+' registro deformato')
  }
}
for(let i=0;i<16;i++){
  const bambino=i>=DISEGNI.sci.length-1, tipo=bambino?(i%2?'bambina':'bambino'):i%2?'sciatrice':'sciatore'
  const {o,n,vai}=sciatore(i,2,false,tipo)
  const spec=vesti(tipo,i*7+3,{cappello:true,casco:true})
  o.k=bambino?.73:1
  o.P=new Posa(spec.forma,spec.scala*(bambino?1:.96));o.C.bimbo=bambino
  const id=sceltaGente(i*5+2,bambino).sci, q=pianoSuola(id)
  const capo=calzaturaPista(spec.forma,o.P.scala,o.k,false)
  const g=cuci([{forma:spec.forma,riga:0,capi:[capo]}],0)
  const {position:p,ossa4,pesi4}=g.attributes, salita=formaSci(id).attacco==='alpinismo'
  const attivo=attacco(id,true), portato=attacco(id,false)
  const fer=o.sci
  fer.userData.forme=['vicino','medio'].map(l=>geometriaPista(id,l))
  o.ferri.push(fer)
  const piedi=[INDICE.L_Foot, INDICE.R_Foot].map(osso=>{
    const centro=V().fromArray(o.P.r,osso*3)
    const B=[], P=[]
    for(let j=0;j<p.count;j++){
      if(ossa4.getX(j)!==osso || p.getY(j)>.069)continue
      assert.equal(pesi4.getX(j),1)
      B[j]=V().fromBufferAttribute(p,j).sub(centro)
      P[j]=V()
    }
    const lancia=raggi(g,P)
    return (lato)=>{
      inv.copy(fer.m[lato]).invert()
      B.forEach((v,j)=>{
        o.P.punto(P[j],osso,v.x,v.y,v.z)
        P[j].applyMatrix4(inv);P[j].y-=q;P[j].multiplyScalar(1000)
      })
      return lancia
    }
  })
  for(const curva of [-1,0,1,.35]) {
    const w=n.maglie[0].morphTargetInfluences
    n.curva=curva; n.vc=curva?15:3; n.spinta=curva?0:1
    w.fill(0);w[curva<0?1:0]=Math.abs(curva);w[2]=1-Math.abs(curva)
    vai(1/60)
    assert.equal(fer.geometry,fer.userData.forme[0])
    for(let j=0;j<2;j++){
      const s=j?-1:1, dalPiede=piedi[j](j)
      assert(Math.abs(dalPiede(0,-5,salita?128:145,0,1,0)-5)<.05)
      assert(Math.abs(dalPiede(0,-5,-120,0,1,0)-5)<.05)
      if(salita) {
        for(const [a,b] of [[-1,0],[1,1]]) {
          pin[0].push(60-dalPiede(a*60,12,126,-a,0,0)-attivo[b][0])
          pin[1].push(80-dalPiede(a*10.5,16.5,-180,0,0,1)-attivo[b][1])
        }
      } else {
        const punta=dalPiede(-8*s,15,151,0,1,0), tacco=dalPiede(0,15,-151,0,1,0)
        for(const [campioni,righe] of [[scarti,attivo],[prima,portato]]) {
          campioni[0].push(righe[1-j][0]-punta)
          campioni[1].push(righe[1-j][1]-tacco)
        }
      }
    }
  }
  g.dispose()
}
// La regolazione è unica per stampo, da bambino o adulto. Un valore
// negativo indica la compressione del bordo sotto il morso.
assert(scarti[0].length===prima[0].length && prima[0].some(d=>d>0))
assert(scarti[1].length===prima[1].length && prima[1].some(d=>d>0))
assert(scarti.every(l=>l.length && l.every(d=>Math.abs(d)<2.7)))
assert(pin.every(l=>l.length && l.every(d=>d>0 && d<20)))
const limiti=d=>d.map(l=>l.every(v=>v===Infinity)?'senza presa':[l.length,Math.min(...l).toFixed(2),Math.max(...l).toFixed(2)])
console.log('Gioco prima e dopo',limiti(prima),limiti(scarti),'presa dei perni',limiti(pin))
