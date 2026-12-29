// node prove/mondo-orli.mjs [--misura] sul Mac. Stesso campione di diario/mondo-orli.md.
// --misura mantiene i controlli di integrità, ma non applica le soglie alla base.
import assert from 'node:assert/strict'
import {modella,sarto as F} from '../src/folla.js'
import {Vector3,Ray,Box3} from 'three'
const V=()=>new Vector3(), r=new Ray(), w=V(), tmp=V()
function inter(a,b){
  for(let k=0;k<3;k++){
    const x=a[k], d=tmp.subVectors(a[(k+1)%3],x), l=d.length()
    if(l>1e-7 && r.set(x,d.normalize()).intersectTriangle(...b,false,w) && x.distanceTo(w)<l)return true
  }
  return false
}
const trans=[[0,1],[0,2],[0,3],[1,3],[2,3],[1,15],[2,16],[0,14],[1,22],[2,23]]
const soloMisura = process.argv.includes('--misura')
const gruppi = Object.fromEntries(['allaccio','tavola','cadute','altre','transizioni'].map(nome =>
  [nome, { prove: 0, incrociate: 0, coppie: 0 }]))
const dettagli = []
let discordi=0
const fitto=process.argv.includes('--fitto')
const esteso=fitto || process.argv.includes('--passaggi')
if(esteso) for(const n of ['rotola','spinta'])gruppi[n]={prove:0,incrociate:0,coppie:0}
if(fitto) gruppi.intermedi={prove:0,incrociate:0,coppie:0}
function categoria(serie, n, m) {
  if (serie === 'fermo' && m === 6) return 'allaccio'
  if (serie === 'fermo' && n === 8 && [1,7].includes(m)) return 'tavola'
  if (serie === 'scia' && ((m >= 4 && m <= 9) || (m >= 24 && m <= 27))) return 'cadute'
  return 'altre'
}
function misura(serie,n,lod){
  const g=modella(serie,n,lod), Z=g.userData.zone, I=g.index.array
  const P=g.attributes.position,M=g.morphAttributes.position
  const zona=z=>I.filter(i=>(Z[i]>>6)===z)
  const A=zona(F.PARTE.busto).filter(i=>(Z[i]&63)<4), B=zona(F.PARTE.gamba)
  // Tutto il tessuto sotto la prima fascia del petto, comprese le nuove pieghe. Inclusi i contatti nascosti.
  assert.equal(A.length, 6*[soloMisura && A.length===432 ? 72 : 126,20,12][lod])
  assert.ok(B.length && B.length % 3 === 0)
  assert.ok(g.morphTargetsRelative)
  function prova(l,h,t,s){
    const v=[], delta=(m,i)=>m?tmp.fromBufferAttribute(M[m-1],i):tmp.set(0,0,0)
    const vert=i=>v[i]??=V().fromBufferAttribute(P,i).addScaledVector(delta(h,i),t).addScaledVector(delta(l,i),1-t)
    function facce(I){
      const f=[]
      for(let i=0;i<I.length;i+=3){
        const q=[vert(I[i]),vert(I[i+1]),vert(I[i+2])]
        assert.ok(q.every(p => Number.isFinite(p.lengthSq())), 'Vertice non finito')
        q.box=new Box3().setFromPoints(q)
        f.push(q)
      }
      return f
    }
    const a=facce(A),b=facce(B)
    // Il morph interpola separatamente vertici e normali. Controlla
    // il verso sulle facce reali del bordo, anche se non toccano la gamba.
    if(s===gruppi.rotola || (fitto && s===gruppi.intermedi)){
      const N=g.morphAttributes.normal
      const somma=V(), u=V(), d=V()
      for(let j=0;j<a.length;j++){
        const [p,q,r]=a[j]
        somma.set(0,0,0)
        for(let i=3*j;i<3*j+3;i++){
          somma.add(tmp.fromBufferAttribute(g.attributes.normal,A[i]))
            .addScaledVector(tmp.fromBufferAttribute(N[l-1],A[i]),1-t)
            .addScaledVector(tmp.fromBufferAttribute(N[h-1],A[i]),t)
        }
        if(!(u.subVectors(q,p).cross(d.subVectors(r,p)).dot(somma)>0))discordi++
      }
    }
    let k=0
    for(const x of a)for(const y of b)
      if(x.box.intersectsBox(y.box)&&(inter(x,y)||inter(y,x)))k++
    s.prove++
    if (k) {
      s.incrociate++
      s.coppie += k
      dettagli.push({serie,n,lod,da:l,a:h,t,coppie:k})
    }
  }
  for(let m=0;m<=M.length;m++)prova(0,m,1,gruppi[categoria(serie,n,m)])
  if(serie==='scia')for(const [l,h] of trans)for(const t of [.25,.5,.75])prova(l,h,t,gruppi.transizioni)
  if(esteso && serie==='scia'){
    // Solo i campioni ulteriori, così rimangono confrontabili i conteggi agli ottavi.
    if(fitto) for(let j=1;j<32;j++) if(j%4)
      for(let m=4;m<9;m++)prova(m,m+1,j/32,gruppi.intermedi)
    for(const t of [.125,.25,.375,.5,.625,.75,.875]){
      for(let m=4;m<9;m++)prova(m,m+1,t,gruppi.rotola)
      if(n!==8)for(const m of [12,13,17])prova(0,m,t,gruppi.spinta)
    }
  }
  g.dispose()
}
for(const lod of [0,1,2]){
  for(const n of [2,0,5,8])for(const q of ['scia','fermo'])misura(q,n,lod)
  for(const q of ['festa','passo','imbarco'])misura(q,1,lod)
}
console.log(JSON.stringify({ gruppi, dettagli, discordi }))
const { allaccio, tavola, cadute, altre, transizioni } = gruppi
assert.equal(allaccio.prove + tavola.prove + cadute.prove + altre.prove, 615)
assert.equal(transizioni.prove, 360)
if(esteso){
  assert.equal(gruppi.rotola.prove,420)
  assert.equal(gruppi.spinta.prove,189)
  if(fitto) assert.equal(gruppi.intermedi.prove,1440)
}
if (!soloMisura) {
  if(esteso){
    assert.equal(discordi,0,'Normali discordanti sul bordo in rotolamento')
    for(const n of fitto ? ['rotola','spinta','intermedi'] : ['rotola','spinta']){
      assert.equal(gruppi[n].incrociate,0,n)
      assert.equal(gruppi[n].coppie,0,n)
    }
  }
  // Caduta con tavola, cosce dietro al busto. Tutti e tre i livelli.
  assert.deepEqual(dettagli.filter(q => q.serie === 'scia' && q.n === 8 && q.a === 25), [],
    'Orlo posteriore dentro la coscia durante la caduta in avanti')
  assert.equal(transizioni.incrociate, 0, 'Incroci durante le curve')
  assert.equal(altre.incrociate, 0, 'Incroci fuori dalle pose critiche')
  assert.ok(allaccio.incrociate + tavola.incrociate + cadute.incrociate === 0, 'Pose con incroci')
  assert.ok(allaccio.coppie + tavola.coppie + cadute.coppie === 0, 'Coppie con incroci')
}
