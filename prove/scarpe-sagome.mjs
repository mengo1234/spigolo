// node prove/scarpe-sagome.mjs — maglie indicizzate, chiusure e budget WebGL2.
// TUTTE=1 costruisce tutte le combinazioni anche per le varianti con la
// stessa topologia. La tavolozza viene sempre verificata su tutte le serie.
import assert from 'node:assert/strict'
import { ShaderLib, Triangle, Vector3 } from 'three'
import { modella, sarto as F, officina as O } from '../src/folla.js'
import { mosseSpavento, mosseSpaventoTavola, mosseServizio, DIVISA } from '../src/figure-azione.js'

const V=(x,y,z)=>new Vector3(x,y,z), T=new Triangle(), tmp=V(), N=V()
const zone=new Map(), strati=new Set()
let serie=0, pose=0, facce=0, derive=0, maxV=0, maxM=0, tinte=0
function tavolozza(g,P) {
  const sh={...ShaderLib.standard,uniforms:{}}, m=O.materialePersona(P)
  m.onBeforeCompile(sh)
  const palette=sh.uniforms.uTinte.value
  tinte=palette.length
  assert(sh.vertexShader.includes('uTinte['+tinte+']'))
  const z=g.userData.zone
  // È la forma del dato trasferito da folla.worker.js.
  g.userData.zone=Uint16Array.from(z)
  O.indicizza(g)
  const t=g.attributes.tinta
  assert.equal(O.indicizza(g).attributes.tinta,t)
  const viste=new Set()
  for(let i=0;i<z.length;i++) {
    const j=t.getX(i)
    if(zone.has(j))assert.equal(zone.get(j),z[i],'due zone condividono la tinta '+j)
    zone.set(j,z[i])
    if(viste.has(j))continue
    viste.add(j)
    assert(palette[j].equals(O.tinta(P,z[i])))
    if(z[i]>>6===F.PARTE.scarpa)strati.add(z[i]&63)
  }
  // Anche una maglia in cache con le zone mancanti ancora a zero si
  // riaggancia senza sostituire né indice né posizioni.
  const vecchia=t.clone(), prima=g.index, pos=g.attributes.position
  for(let i=0;i<z.length;i++)if(t.getX(i)>=62)vecchia.setX(i,0)
  g.setAttribute('tinta',vecchia)
  assert.deepEqual(O.indicizza(g).attributes.tinta.array,t.array)
  assert.equal(g.index,prima)
  assert.equal(g.attributes.position,pos)
  m.dispose()
}

function controllo(g,mosse,C,l,guida) {
  serie++
  const z=g.userData.zone, tavola=!!C.tavola
  const scarpa=i=>z[i]>>6===F.PARTE.scarpa
  const I=g.index.array.filter(scarpa)
  const {position,normal,lucido}=g.attributes, D=g.morphAttributes
  assert.equal(I.length/3,guida ? 468 : (tavola?[1272,464,192]:[1376,468,192])[l])
  assert.equal(z.filter((_,k)=>scarpa(k)).length,guida ? 452 : (tavola?[1190,484,210]:[1364,452,168])[l])
  // WebGLMorphtargets di three.js impacchetta posizione e normale
  // in due texel RGBA per vertice, uno strato per posa relativa.
  maxV=Math.max(maxV,position.count)
  maxM=Math.max(maxM,mosse.length-1)
  assert.equal(D.position.length, D.normal.length)
  for(const a of D.position.concat(D.normal))assert.equal(a.count,position.count)
  if (l || guida || mosse.length===1)return
  const riferimenti=[]
  for(let j=0;j<mosse.length;j++) {
    pose++
    const J=F.giunti(mosse[j])
    const leggi=(k,p,b,d)=>{
      p.fromBufferAttribute(b,k)
      if(j)p.add(tmp.fromBufferAttribute(d[j-1],k))
      return p
    }
    const punto=(k,p=V())=>leggi(k,p,position,D.position)
    for(const i of [0,1]) {
      const piede=J.piedi[i], tibia=J.ginocchia[i].clone().sub(piede.p).normalize()
      const su=V(0,1,0).applyQuaternion(piede.q).lerp(tibia,tavola?.92:.65).normalize()
      const x=V(1,0,0).applyQuaternion(piede.q)
      x.addScaledVector(su,-x.dot(su)).normalize()
      const avanti=V().crossVectors(x,su), origine=piede.p.clone().add(V(0,0,-.015).applyQuaternion(piede.q))
      const fine=(i+1)*I.length/2, inizio=fine-6*(tavola?18:36)
      let metallo=0
      for(let k=inizio;k<fine;k+=3) {
        const a=I[k],b=I[k+1],c=I[k+2]
        punto(a,T.a); punto(b,T.b); punto(c,T.c)
        N.setScalar(0)
        for(const v of [a,b,c])N.add(leggi(v,V(),normal,D.normal))
        assert(T.getArea()>1e-8 && N.dot(T.getNormal(tmp))>2.6)
        assert.equal(lucido.getX(a),tavola?0:(z[a]&63)===4?2:1)
        if(lucido.getX(a)===2)metallo++
        facce++
      }
      if(!tavola)assert(metallo>0)
      for(let k=inizio;k<fine;k++) {
        const q=Math.floor((k-inizio)/6), sopra=tavola?q<12:q<14||q>=28
        const v=punto(I[k]).multiplyScalar(C.bimbo?1/.73:1)
        if(sopra) {
          v.sub(origine)
          v.set(v.dot(x),v.dot(su),v.dot(avanti))
        } else v.sub(piede.p).applyQuaternion(piede.q.clone().invert())
        if(!j)riferimenti[k]=v
        derive=Math.max(derive,v.distanceTo(riferimenti[k]))
      }
    }
  }
}

for(const tipo of ['scia','fermo','paura','servizio','guida']){
  const guida=tipo==='guida', agente=tipo==='servizio'
  const corpi=guida?[0,1,2,3]:agente?[0,2,1]:O.CORPI.map((_,i)=>i).filter(i=>tipo!=='paura'||!O.CORPI[i].bimbo)
  for(const n of corpi) for(const l of (guida?[1]:[0,1,2])) {
    const C={...O.CORPI[n]}
    if(agente)C.zaino=false
    const tutte=process.env.TUTTE==='1'||(!l&&(n===0||n===8))
    const mosse=guida?[]:agente?mosseServizio():tipo==='paura'?
      (C.tavola?mosseSpaventoTavola():mosseSpavento()):F.mosse(C.tavola,tipo==='fermo')
    // conMosse conserva solo le zone della prima posa.
    const g=guida?modella('guida',n,l):O.conMosse(C,tutte?mosse:mosse.slice(0,1),l)
    const P=agente?{...O.vestito(n*7+3),divisa:DIVISA,fantasia:0}:O.vestitoPer(n*5+2,n)
    tavolozza(g,P)
    controllo(g,tutte?mosse:mosse.slice(0,1),C,l,guida)
    g.dispose()
  }
}
assert.equal(strati.size,10)
assert(derive<1e-6)
const righe=[2048,4096,8192,16384].map(l=>Math.ceil(maxV*2/l))
assert(righe[0]<=2048 && maxM<=256)
assert(tinte+maxM<128)
console.log({serie,pose,facce,deriveMm:derive*1000,tinte,zoneUsate:zone.size,maxV,maxM,righe})
