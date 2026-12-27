// node prove/pantaloni-sagome.mjs — maglie delle vere pose senza renderer.
import assert from 'node:assert/strict'
import { Triangle, Vector3 } from 'three'
import { modella, sarto, officina } from '../src/folla.js'
const V=(x,y,z)=>new Vector3(x,y,z), T=new Triangle(), N=V(), tmp=V()
const indietro=V(), medio=V(), davanti=V()
let rovesci=0, fuori=0, anelli=0, facce=0, massimo=0
const minimoRotula=[1,1,1]
const totale=[0,0,0]
const tagli=[13,11,6], lati=[12,8,6]
const cifre=[312,176,72]
const posa=(p,n,d)=>n ? p.add(tmp.fromBufferAttribute(n,d)) : p

function verifica(serie,n,lod) {
  const C=officina.CORPI[n], tavola=!!C.tavola, g=modella(serie,n,lod)
  const { position:P, normal:B, uv }=g.attributes, zone=g.userData.zone
  const pista=serie==='scia'||serie==='fermo'
  const mosse=pista ? sarto.mosse(tavola,serie==='fermo') : null
  const gambe=g.index.array.filter(i=>zone[i]>>6===sarto.PARTE.gamba)
  const primo=6*[9*18,5*10,3*6][lod] // bacino (src/bacino-sagome.js)
  const passo=tagli[lod]*lati[lod]*6
  assert.equal(passo/3,cifre[lod])
  assert.equal(gambe.length,primo+2*passo)
  const orli=[]
  for(let i=0;i<2;i++) {
    const indici=gambe.slice(primo+i*passo,primo+(i+1)*passo)
    // Il davanti chiude il pannello alle due estremità dell'atlante.
    // La cerniera a sinistra del disegno deve stare sul lato esterno
    // di entrambe le cosce, anche con la maglia a quattro settori.
    const u = k => (uv.getX(k)*1024 - 258)/252
    for(let j=0;j<indici.length;j+=6){
      const settore = (j/6)%lati[lod]
      const quad = Array.from(indici.slice(j,j+6),u)
      const inizio = (i ? lati[lod]-1-settore : settore)/lati[lod]
      assert(Math.abs(Math.min(...quad)-inizio)<.0001)
      assert(Math.abs(Math.max(...quad)-inizio-1/lati[lod])<.0001)
      if(zone[indici[j]] & 1) assert(Math.max(...quad)<=.5)
    }
    const v=Math.min(...Array.from(indici,k=>uv.getY(k)))
    orli.push([...new Set(indici.filter(k=>uv.getY(k)===v))])
  }
  for(let m=0;m<=g.morphAttributes.position.length;m++){
    const D=g.morphAttributes.position[m-1], M=g.morphAttributes.normal[m-1]
    const J=mosse && sarto.giunti(mosse[m])
    const vertice=(v,j)=>posa(v.fromBufferAttribute(P,j),D,j)
    for(let i=0;i<2;i++){
      const inizio=primo+i*passo
      for(let q=inizio;q<inizio+passo;q+=3){
        const a=gambe[q],b=gambe[q+1],c=gambe[q+2]
        vertice(T.a,a); vertice(T.b,b); vertice(T.c,c)
        assert(T.getArea()>1e-8,'triangolo nullo '+[serie,n,lod,m,i])
        N.set(0,0,0)
        for(const j of [a,b,c]) N.add(posa(indietro.fromBufferAttribute(B,j),M,j))
        if(T.getNormal(tmp).dot(N)<0)rovesci++
        facce++
      }
      if(!pista)continue
      totale[lod]++
      const f=J.piedi[i], K=J.ginocchia[i]
      const tibia=K.clone().sub(f.p).normalize(), coscia=K.clone().sub(J.anche[i]).normalize()
      const su=V(0,1,0).applyQuaternion(f.q).lerp(tibia,tavola ? .92 : .65).normalize()
      const base=f.p.clone().add(V(0,0,-.015).applyQuaternion(f.q))
      const x=V(1,0,0).applyQuaternion(f.q)
      x.addScaledVector(su,-x.dot(su)).normalize()
      const z=V().crossVectors(x,su)
      // Profilo a rombo per LOD 2, cerchio inscritto
      // nell'esagono e nel dodecagono. Scarto misurato alla stessa quota.
      for(const q of orli[i]){
        const v=vertice(V(),q).sub(base)
        const h=v.dot(su), a=v.dot(x)/(tavola ? .061 : .057), b=v.dot(z)/(tavola ? .069 : .066)
        const r=lod===2 ? Math.abs(a)+Math.abs(b) : Math.hypot(a,b)/Math.cos(Math.PI/(lod===1?6:12))
        if(r>=1||h<.035||h>.13)fuori++
        massimo=Math.max(massimo,r)
        anelli++
      }
      if(coscia.angleTo(tibia.clone().negate())<1.9) {
        davanti.copy(coscia).add(tibia).normalize()
        medio.copy(coscia).sub(tibia).normalize()
        let rotula=-1
        for(let q=inizio;q<inizio+passo;q++){
          const v=vertice(indietro,gambe[q]).sub(K)
          if(Math.abs(v.dot(medio))<.064)rotula=Math.max(rotula,v.dot(davanti))
        }
        minimoRotula[lod]=Math.min(rotula,minimoRotula[lod])
      }
    }
  }
  g.dispose()
}
for(const lod of [0,1,2]){
  for(const n of [0,2,8])for(const serie of ['scia','fermo'])verifica(serie,n,lod)
  for(const serie of ['passo','festa','imbarco'])verifica(serie,1,lod)
}
console.log({totale,facce,rovesci,anelli,fuori,massimo,rotulaMm:minimoRotula.map(x=>Math.round(x*1000))})
assert.equal(rovesci,0)
assert.equal(fuori,0)
assert(minimoRotula[0]>.072 && minimoRotula[1]>.061 && minimoRotula[2]>.049)
