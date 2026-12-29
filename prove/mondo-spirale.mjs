// Node 24, dalla radice. Ricostruzione della maschera offline e controllo
// delle tre fasce reali dopo cucitura e interpolazione della posa radio.
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFile} from 'node:fs/promises'
import * as T from 'three'
import {inOrdine,semplici,fasceDi,rifatti} from '../src/ordine-triangoli.js'
const hook=registerHooks({load(url,c,next){
  const r=next(url,c)
  if(url.endsWith('/persone-corpo.js'))r.source+='\nexport {NUOVI,D}'
  return r
}})
const K=await import('../src/persone-corpo.js')
hook.deregister()
const {divisa,CorpiVeri,puntiDi,COLORI_DIVISA}=await import('../src/corpo-vero.js')
const {Posa}=await import('../src/persone-ossa.js')
const {P,mosseServizio}=await import('../src/figure-azione.js')
const rete=globalThis.fetch
try{
  globalThis.fetch=async f=>new Response(await readFile('public'+f))
  await K.carica()
}finally{globalThis.fetch=rete}

const z=inOrdine(K.NUOVI.dotazione[0]),sc=K.D.scala/32767
const dati={P:new Float32Array(3*z.n),A:new Float32Array(5*z.n)}
for(let i=0;i<z.n;i++){
  for(let j=0;j<3;j++){
    dati.P[3*i+j]=z.i16[i*11+j]*sc
    dati.A[5*i+j]=z.i8[i*22+6+j]/127
  }
  for(let j=0;j<2;j++)dati.A[5*i+3+j]=(z.i16[i*11+5+j]&65535)/65535
}
const start=z.n-822,V=()=>new T.Vector3(),tri=new T.Triangle(),v=V()
const pos=Array.from({length:822},(_,i)=>V().fromArray(dati.P,3*(start+i)))
const norm=pos.map((_,k)=>V().fromArray(dati.A,5*(k+start)))
function centro(p,i){
  const c=V()
  for(let j=0;j<5;j++)c.add(p[6*i+j])
  return c.multiplyScalar(.2)
}
function sezioni(I){
  const anelli=Array.from({length:137},()=>[])
  for(let k=0;k<I.length;k+=3){
    if(I[k]<start)continue
    const a=I[k]-start,b=I[k+1]-start,c=I[k+2]-start
    const lo=Math.floor(Math.min(a,b,c)/6),hi=Math.floor(Math.max(a,b,c)/6)
    assert(lo>=0 && hi<137)
    for(let i=lo;i<=hi;i++)anelli[i].push([a,b,c])
  }
  return anelli
}
function distanza(facce,p,x){
  let d=Infinity
  for(const [a,b,c] of facce){
    tri.set(p[a],p[b],p[c]).closestPointToPoint(x,v)
    d=Math.min(d,v.distanceTo(x))
  }
  return d*1000
}
function sicura(ids){
  const [a,b,c]=ids
  tri.set(pos[a],pos[b],pos[c]).getNormal(v)
  return ids.every((k,j)=>{
    const vicino=ids[(j+1)%3]
    const salto=Math.abs(k%6-vicino%6)
    return norm[k].dot(v)>=.4 && salto!==2 && salto!==3 &&
      Math.abs(Math.floor(k/6)-Math.floor(vicino/6))<=2
  })
}
// Parti dal blocco totale di e5d47e30. Libera solo il lato concavo,
// poi richiudi i punti che falliscono anche in una sola fascia.
const piena=z.fermi.slice()
piena.fill(1,start)
const riduci=fermi=>semplici({...z,i:z.i.slice(),fermi},()=>dati)
function seleziona(){
  const m=piena.slice()
  for(let i=5;i<132;i+=2){
    const piega=centro(pos,i-1).lerp(centro(pos,i+1),.5).sub(centro(pos,i)).normalize()
    for(let j=0;j<6;j++)if(piega.dot(norm[6*i+j%5])>.2)m[start+6*i+j]=0
  }
  for(let prova=0;prova<15;prova++){
    const veto=new Set()
    for(const I of riduci(m)){
      const usati=new Set(I), anelli=sezioni(I)
      for(let i=5;i<132;i+=2){
        const f=anelli[i], rischio=!f.every(sicura)||distanza(f,pos,centro(pos,i))<1.26
        for(let j=0;j<5;j++){
          const h=6*i+j
          if(!usati.has(start+h)&&(rischio||distanza(f,pos,pos[h])>.68))veto.add(h)
        }
      }
    }
    if(!veto.size)return m
    for(const h of veto){
      m[start+h]=1
      if(h%6===0)m[start+h+5]=1
    }
  }
  assert.fail('selezione instabile')
}
const scelta=seleziona()
// Sezioni con perdita di raggio rilevata nelle pose di servizio, anche a guanto sollevato.
for(const i of [7,9,17,27,35,71,73,79,97,103,111])scelta.fill(1,start+6*i,start+6*i+6)
if(process.argv.includes('--maschera'))console.log(Array.from({length:68},(_,i)=>
  [0,1,2,3,4].reduce((s,j)=>s+(!scelta[start+6*(2*i+1)+j]<<j),0)).join(', '))
assert.deepEqual(scelta,z.fermi)
const prima=riduci(piena)
const gruppo=()=>new T.Group(), corpi=new CorpiVeri({}),mosse=puntiDi(mosseServizio())
for(const seme of [5,12,23]){
  const spec=divisa(seme)(),o={spec,mosse,X:new Float32Array(mosse[0].length),P:new Posa(spec.forma,spec.scala),riga:0,
    g:gruppo(),mix:1,L:1,maglie:[{},{}],sci:[gruppo(),gruppo()],aste:[gruppo(),gruppo()]}
  const w=new Float32Array(mosse.length),n={ossuto:o,maglie:[{parent:{}}]}
  const g=K.cuci([{...spec,capi:spec.capi.filter(c=>c.n==='dotazione'),riga:0}],0)
  const {position,ossa4,pesi4}=g.attributes,D=K.datiOssa
  assert.equal(position.count,z.n)
  const fasce=fasceDi(g).map(([da,q],k)=>{
    const I=g.index.array.subarray(da,da+q),f=sezioni(I)
    const B=k?prima[k-1]:z.i
    const cavo=I.filter(x=>x>=start)
    assert.deepEqual([...I.filter(x=>x<start)],[...B.filter(x=>x<start)])
    assert(f.every(r=>r.every(sicura)))
    assert.equal(cavo.length/3,[1360,1360,1268,1260][k])
    if(k>=2)assert(rifatti(I)*I.length<rifatti(B)*B.length)
    // Dopo la saldatura virtuale della cucitura ogni lato interno deve
    // comparire due volte, in direzioni opposte. Restano solo gli spinotti.
    const bordi=new Set(), salda=i=>i%6===5?i-5:i
    for(let j=0;j<cavo.length;j+=3)for(let l=0;l<3;l++){
      const a=salda(cavo[j+l]-start),b=salda(cavo[j+(l+1)%3]-start)
      assert(a!==b && !bordi.has(a*822+b))
      if(!bordi.delete(b*822+a))bordi.add(a*822+b)
    }
    assert.equal(bordi.size,10)
    for(const lato of bordi){
      const a=Math.floor(lato/822),b=lato%822
      assert((a<6&&b<6)||(a>=816&&b>=816))
    }
    if(seme===5)console.log(k,B.length/3,I.length/3,'vertici con cache 14',Math.round(rifatti(B)*B.length/3),Math.round(rifatti(I)*I.length/3))
    return f
  })
  let errore=0,minimo=Infinity,primaMin=Infinity,calo=0
  const p=pos.map(V)
  for(let j=0;j<mosse.length+9;j++){
    w.fill(0)
    if(j<mosse.length)w[j]=1
    else{w[P.radio]=(j-mosse.length+1)/10;w[P.fermo]=1-w[P.radio]}
    corpi.veste(n,{colori:COLORI_DIVISA},w,2,1/60)
    for(let h=0;h<822;h++){
      const i=start+h,a=p[h],x=position.getX(i),y=position.getY(i),zz=position.getZ(i)
      a.set(0,0,0)
      for(let b=4*i;b<4*i+4;b++){
        const s=pesi4.array[b]/255,k=12*ossa4.array[b]
        if(!s)continue
        a.x+=s*(D[k]*x+D[k+1]*y+D[k+2]*zz+D[k+3])
        a.y+=s*(D[k+4]*x+D[k+5]*y+D[k+6]*zz+D[k+7])
        a.z+=s*(D[k+8]*x+D[k+9]*y+D[k+10]*zz+D[k+11])
      }
    }
    for(let i=1;i<136;i++){
      const c=centro(p,i),r=distanza(fasce[0][i],p,c)
      primaMin=Math.min(primaMin,r)
      for(const f of fasce.slice(1)){
        const d=distanza(f[i],p,c)
        minimo=Math.min(minimo,d)
        calo=Math.max(calo,r-d)
        for(let h=6*i;h<6*i+5;h++)if(!scelta[start+h])errore=Math.max(errore,distanza(f[i],p,p[h]))
      }
    }
  }
  console.log({seme,pose:mosse.length+9,primaMin,minimo,calo,errore})
  assert.equal(calo,0)
  assert(errore<.65)
  g.dispose()
}
