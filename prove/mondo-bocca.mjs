// node prove/mondo-bocca.mjs · senza renderer, sul modello giocabile.
import assert from 'node:assert/strict'
import { Group, Vector3, Triangle } from 'three'
import { arcate } from '../src/arcate.js'
import { VisoMio } from '../src/viso-mio.js'
import { MOSSE } from '../src/volti.js'
import { modelli } from './volti-modello.mjs'

const P=[],C=[],I=[],sotto=[]
arcate(P,C,I,sotto,1.6141)
const n=sotto.length
assert.equal(P.length,n*3)
assert.equal(C.length,P.length)
assert.ok(P.every(Number.isFinite) && C.every(x=>Number.isFinite(x) && x>=0 && x<=1))
const gruppo=new Group()
gruppo.add(modelli.tu.clone())
const viso=new VisoMio({atleta:{tipo:'tu',gruppo,bocca:{},sciarpaGiu:{},gola:{value:0}}})
viso.comincia()
const [faccia,bocca]=viso.teste, g=bocca.geometry
const pos=g.attributes.position, delta=g.morphAttributes.position[MOSSE.apri]
assert.equal(g.morphTargetsRelative,true)
assert.deepEqual(Array.from(g.index.array.slice(0,I.length)),I)
const punti=Array.from({length:n},(_,i)=>new Vector3().fromBufferAttribute(pos,i))
const mov=Array.from({length:n},(_,i)=>new Vector3().fromBufferAttribute(delta,i))
const legami=Array.from({length:n},()=>new Set())
const lati=new Set()
const a=new Vector3(),b=new Vector3()
for(let i=0;i<I.length;i+=3){
  const [x,y,z]=I.slice(i,i+3)
  assert.ok(a.subVectors(punti[y],punti[x]).cross(b.subVectors(punti[z],punti[x])).length()>1e-10,'triangolo degenere')
  for(const [u,v] of [[x,y],[y,z],[z,x]]){
    assert.equal(sotto[u],sotto[v],'ponte fra mandibola e mascella')
    assert.ok(!lati.has(u*n+v),'facce sovrapposte o invertite')
    lati.add(u*n+v)
    legami[u].add(v)
    legami[v].add(u)
  }
}
// Il rapporto fra verde e rosso separa dentina/smalto e mucosa anche
// in fondo all'arcata, dove entrambi hanno valori assoluti bassi.
function componenti(filtro){
  let parti=0
  const visti=new Set()
  for(let i=0;i<n;i++){
    if(visti.has(i) || !filtro(i)) continue
    parti++
    const pila=[i]
    while(pila.length){
      const j=pila.pop()
      if(visti.has(j))continue
      visti.add(j)
      for(const k of legami[j])if(filtro(k))pila.push(k)
    }
  }
  return parti
}
const rosa=i=>C[3*i+1]<C[3*i]*.45
const parti=componenti(()=>true), gengive=componenti(rosa), corone=componenti(i=>!rosa(i))

// Distanza dal vertice di una corona alle facce dell'altra arcata,
// nei due sensi, a mandibola chiusa. La quota da sola non dà il contatto.
let riposo=Infinity
for(let j=0;j<I.length;j+=3){
  const u=I[j], v=I[j+1], z=I[j+2]
  if(rosa(u)&&rosa(v)&&rosa(z))continue
  const tri=new Triangle(punti[u],punti[v],punti[z])
  const limite=Math.max(tri.a.y,tri.b.y,tri.c.y), fondo=Math.min(tri.a.y,tri.b.y,tri.c.y)
  for(let i=0;i<n;i++)if(sotto[i]!==sotto[u] && !rosa(i)){
    const p=punti[i]
    if(p.y>limite+riposo || p.y<fondo-riposo)continue
    riposo=Math.min(riposo,p.distanceTo(tri.closestPointToPoint(p,a)))
  }
}
for(let i=0;i<n;i++){
  assert.ok(legami[i].size>=2)
  assert.ok(Math.abs(a.fromBufferAttribute(g.attributes.normal,i).length()-1)<1e-4)
  assert.ok(sotto[i] ? mov[i].y<0 : mov[i].length()===0)
  for(const [j,m] of g.morphAttributes.position.entries()){
    if(j!==MOSSE.apri)assert.equal(a.fromBufferAttribute(m,i).length(),0)
  }
}

// Confronto frontale con la pelle esterna della testa animata. Al centro
// della bocca aperta manca il labbro e il raggio non incontra la pelle.
// Escludi UV della cavità come in volti-vicini.mjs.
const testa=faccia.geometry
const {position:V,uv:U}=testa.attributes
const zona=[]
for(let i=0;i<testa.index.count;i+=3){
  const tri=Array.from(testa.index.array.subarray(i,i+3))
  if(tri.some(j=>V.getZ(j)>.1 && Math.abs(V.getX(j))<.04 && Math.abs(V.getY(j)-1.61)<.055)
      && tri.every(j=>!(U.getX(j)*1024<201 && U.getY(j)*1024>614))) zona.push(tri)
}
const vertici=new Map([...new Set(zona.flat())].map(j=>[j,new Vector3()]))
let controllo=0, minimoPelle=Infinity
function labbra(w){
  for(const [j,v] of vertici){
    v.fromBufferAttribute(V,j)
    for(const [k,q] of faccia.morphTargetInfluences.entries()){
      if(q)v.addScaledVector(a.fromBufferAttribute(testa.morphAttributes.position[k],j),q)
    }
  }
  const profondita=new Float32Array(n).fill(-Infinity)
  for(const [i,j,k] of zona){
    const A=vertici.get(i), B=vertici.get(j), D=vertici.get(k)
    const x1=B.x-A.x,y1=B.y-A.y,x2=D.x-A.x,y2=D.y-A.y
    const det=x1*y2-x2*y1
    if(det<=0)continue
    const x0=Math.min(A.x,B.x,D.x), x3=Math.max(A.x,B.x,D.x)
    for(let h=0;h<n;h++){
      const v=punti[h]
      if(v.x<x0 || v.x>x3) continue
      const x=v.x-A.x, y=v.y+mov[h].y*w-A.y
      const u=(x*y2-y*x2)/det, t=(y*x1-x*y1)/det
      if(u<0 || t<0 || u+t>1)continue
      profondita[h]=Math.max(profondita[h],A.z+u*(B.z-A.z)+t*(D.z-A.z))
    }
  }
  for(let i=0;i<n;i++)if(profondita[i]>.099){
    controllo++
    minimoPelle=Math.min(minimoPelle,1000*(profondita[i]-punti[i].z-mov[i].z*w))
  }
}

let min=Infinity, max=0, passi=0, distorsione=0
const aperti={}
for(const [nome,durata] of [['riposo',.5],['apre',.6],['mastica',3.3],['beve',1.3],['sorride',.6],['rilascio',1]]){
  viso.fai(nome==='riposo'||nome==='rilascio'?null:nome)
  for(let f=0;f<durata*60;f++){
    viso.passo(1/60)
    const w=bocca.morphTargetInfluences[MOSSE.apri]
    assert.equal(w,faccia.morphTargetInfluences[MOSSE.apri])
    if(f%12===0) labbra(w)
    let alto=Infinity,basso=-Infinity
    for(let i=0;i<n;i++){
      const y=punti[i].y+mov[i].y*w
      if(sotto[i]) basso=Math.max(basso,y)
      else alto=Math.min(alto,y)
    }
    const distanza=(alto-basso)*1000
    min=Math.min(min,distanza)
    max=Math.max(max,distanza)
    aperti[nome]=Math.max(aperti[nome]??0,distanza)
    // Misura la deformazione di tutti i lati dell'arcata mobile.
    if(f%6===0)for(let i=0;i<n;i++)if(sotto[i])for(const j of legami[i])if(i<j){
      const l=punti[i].distanceTo(punti[j])
      const d=a.copy(punti[i]).addScaledVector(mov[i],w).distanceTo(b.copy(punti[j]).addScaledVector(mov[j],w))
      distorsione=Math.max(distorsione,Math.abs(d/l-1))
    }
    passi++
  }
}
console.log({gengive,corone,riposoMM:1000*riposo,controllo,minimoPelle,vertici:n,triangoli:I.length/3,parti,passi,min,max,distorsione,aperti})
assert.equal(n,960)
assert.ok(sotto.every((v,i)=>v===+(i>=480)))
assert.ok(controllo>1000 && minimoPelle>0,'arcate oltre il profilo esterno')
assert.ok(riposo>.0002 && riposo<.002,'separazione fra corone a riposo')
assert.equal(gengive,2)
assert.equal(corone,20)
assert.equal(parti,2,'una superficie collegata per arcata')
assert.ok(min>.1 && min<1 && max>20 && distorsione<.01)
assert.ok(aperti.apre>aperti.beve && aperti.beve>aperti.sorride && aperti.sorride>aperti.riposo)
