// node prove/morbidi-gente.mjs. Verifica numerica della forma e della
// calzata rispetto alle superfici di attacco del modello da snowboard.
import assert from 'node:assert/strict'
import { Ray, Triangle, Vector3 } from 'three'
import { PIEDE, calzataMorbida, scarpe } from '../src/scarpe-gente.js'
import { imbottitura } from '../src/attacco-morbido-pista.js'
import { DISCO } from '../src/morbidi-gente.js'
import { SCALA, PASSO } from '../src/capelli.js'
import { superficieMorbida } from '../src/scarponi.js'
import { superficieFascia } from '../src/attacco-snowboard.js'
import { vesti } from '../src/persone-guardaroba.js'
import { deforma } from '../src/persone-corpo.js'

const V=()=>new Vector3(), si=Math.sin(PIEDE.gira), co=Math.cos(PIEDE.gira)
const S=superficieMorbida(1), punta=superficieFascia(S,false), collo=superficieFascia(S,true)
const N=V(), u=V(), q=V(), tr=new Triangle(), r=new Ray()
const posa=process.env.VERIFICA_INNESTO ? (await import('../src/corpi-pista.js')).scarponiPista : null
const distanze={punta:[],archetto:[],collo:[]}
for(let l=0;l<4;l++) {
  const g=scarpe('morbidi',l), p=[], n=[], campioni=new Set()
  assert.equal(g,scarpe('morbidi',l))
  assert(g.m/3<=[7800,1776,416,150][l])
  for(let i=0;i<g.n;i++) {
    const o=i*PASSO
    p.push(V().fromArray(g.i16,o/2).multiplyScalar(SCALA))
    n.push(V().fromArray(g.i8,o+6).divideScalar(127))
    assert(p[i].y>=0)
    if(i>=g.n/2)assert(p[i].distanceTo(u.copy(p[i-g.n/2]).multiply(new Vector3(-1,1,1)))<1e-8)
    campioni.add(g.u8[o+9])
    assert.equal(g.u8[o+18]+g.u8[o+19]+g.u8[o+20],255)
    if(p[i].y<.025)assert.equal(g.u8[o+18],255)
    if(p[i].y>.16)assert.equal(g.u8[o+20],255)
  }
  for(let i=0;i<g.m;i+=3) {
    const a=g.i[i],b=g.i[i+1],c=g.i[i+2]
    tr.set(p[a],p[b],p[c])
    assert(tr.getArea()>1e-10)
    tr.getNormal(N)
    for(const j of [a,b,c])assert(Math.abs(n[j].length()-1)<.01)
    assert(N.dot(u.copy(n[a]).add(n[b]).add(n[c]))>0,'verso '+l+' '+i/3)
  }
  console.log('livello',l,'triangoli',g.m/3,'vertici',g.n)
  if(l>1)continue
  if(!l)assert.equal(campioni.size,5)
  for(const tipo of ['sciatore','sciatrice','bambino','bambina']) for(const estremo of [false,true]) {
    const bimbo=tipo.startsWith('bambin')
    const spec=vesti(tipo,31)
    const scala=estremo ? ({sciatore:1.008,sciatrice:.864,bambino:.64,bambina:.78})[tipo] : spec.scala*(bimbo?1:.96)
    if(posa) {
      assert.equal(posa(spec.forma,scala,bimbo ? .73 : 1,true).n,'morbidi')
      assert.equal(posa(spec.forma,scala,bimbo ? .73 : 1,false).n,'scarponi')
    }
    const foggia=calzataMorbida(spec.forma,scala,bimbo,deforma)
    const [x0,,z0]=deforma([PIEDE.x,.09,PIEDE.z],spec.forma)
    const forma=p.slice(0,g.n/2).map(p=>{
      const v=p.toArray()
      foggia(v)
      const x=v[0]-x0,z=v[2]-z0
      return new Vector3(x*co-z*si,v[1],DISCO-x*si-z*co).multiplyScalar(scala)
    })
    const impronta=forma.filter(p=>p.y<.0001)
    assert(impronta.length>35)
    assert(Math.min(...impronta.map(p=>p.z))<-.085 && Math.max(...impronta.map(p=>p.z))>.085)
    if(l)continue // da qui in poi serve la geometria a fasce chiuse
    const misure={punta:[],archetto:[],collo:[]}
    function spazio(zona,t,a,sede) {
      const n=S.normale(t,a)
      r.origin.copy(imbottitura(sede,bimbo)).addScaledVector(n,.04)
      r.direction.copy(n).negate()
      let d=Infinity
      for(let j=0;j<g.m/2;j+=3) {
        if(r.intersectTriangle(forma[g.i[j]],forma[g.i[j+1]],forma[g.i[j+2]],false,q))
          d=Math.min(d,q.distanceTo(r.origin)-.04)
      }
      misure[zona].push(d*1000)
      distanze[zona].push(d*1000)
    }
    for(let i=0;i<17;i++) {
      const a=.48+(Math.PI-.96)*i/16, t=2.5-.25*Math.sin(a)
      spazio('punta',t,a,punta(t,a,.0004))
      spazio('collo',6.2,a,collo(6.2,a,.0004))
      const b=a+Math.PI
      spazio('archetto',7.76,b,S(7.76,b,.007+.005*Math.cos(b)**2))
    }
    // Fra le due estremità la fascia anteriore e l’archetto devono
    // arrivare sulla scarpa. Al collo si infila il pantalone.
    assert(Math.min(...misure.punta)<3.3 && Math.max(...misure.punta)<8.6)
    assert(Math.min(...misure.archetto)<.5)
    assert(Math.min(...misure.collo)>0)
  }
}
for(const [zona,mm] of Object.entries(distanze)) {
  assert(mm.every(d=>Number.isFinite(d) && d>=0),zona)
  console.log(zona,mm.length,'raggi in mm da',Math.min(...mm).toFixed(2),'a',Math.max(...mm).toFixed(2))
}
