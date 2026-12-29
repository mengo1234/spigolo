// node prove/spalla-trasporto.mjs. MISURA=1 sul ramo precedente stampa il confronto.
import { tu, posaIdeale } from './giocatore-nodo.mjs'
import { Vector3, Triangle, Box3, Ray } from 'three'
import assert from 'node:assert/strict'
const { vestiStacco } = await import('../src/stacco.js')
const { dallaCabina, sedutoSu } = await import('../src/salita.js')
const { SCI } = await import('../src/attrezzi-grafiche.js')
const { taglio } = await import('../src/attrezzi-forme.js')
const scena = {tu, d:null}, atleta = tu.atleta, tuta = atleta.maglia
const V = (...a)=>new Vector3(...a), deg = 180 / Math.PI
const mm = x => +(x*1000).toFixed(2)
const verifica = (ok,nome)=>{ if(!process.env.MISURA) assert(ok,nome) }
const riferimento = ()=>tu.piedi[1].userData.sci.matrixWorld.clone().invert()
function misura() {
  tu.gruppo.updateMatrixWorld(true)
  const F=tu.attrezzi.F, d=Math.min(.38,F.avanti*.48), {w,sp}=taglio(F,-d)
  const W=atleta.W, b=atleta.braccia[1], mano=tu.guanti[1].mano
  const p=V().setFromMatrixPosition(riferimento().multiply(mano.matrixWorld))
  const flesso=V(0,0,-1).applyQuaternion(mano.quaternion).angleTo(b.polso.clone().sub(b.gomito))*deg
  return {clavicola:W.R_Clavicle.D.clone(),omero:W.R_UpperArm.D.clone(),avambraccio:W.R_Forearm.D.clone(),
    gomito:b.gomito.clone(), polso:b.polso.clone(), mano:mano.quaternion.clone(), flesso, presa:p.distanceTo(V(.014-w,sp+.005,-d))}
}
const giunti=['clavicola','omero','avambraccio','gomito','polso','mano']
function sequenza(nome,n,posa) {
  let prev, massimo=0
  const picchi = {}
  for(let k=0;k<=n;k++) {
    const u=k/n, tiene=posa(u), p=misura()
    if(tiene) massimo=Math.max(massimo,p.presa)
    verifica(p.flesso < 36,'piega polso '+nome)
    if(prev) for(const key of giunti) {
      const d=p[key].isVector3 ? mm(p[key].distanceTo(prev[key])) : +(p[key].angleTo(prev[key])*deg).toFixed(2)
      picchi[key]=Math.max(d,picchi[key]??0)
    }
    prev=p
  }
  console.log(nome,'gradi e mm',picchi,'presa mm',mm(massimo))
  verifica(picchi.clavicola<8 && picchi.omero<14 && picchi.avambraccio<14 && picchi.mano<14,'rotazioni '+nome)
  verifica(picchi.gomito<68 && picchi.polso<80 && massimo<1e-5,'continuità '+nome)
}
for (const verso of [1,-1]) {
  const st={}
  sequenza(verso===1?'alza':'posa',120,k=>{
    const u=verso===1?k:1-k
    vestiStacco(scena,u,null,1,st)
    return u>=.67
  })
}
sedutoSu(scena,posaIdeale(0),0,true)
sequenza('cabina',60,u=>{ dallaCabina(scena,posaIdeale,{q:0},u); return u===1 })
sequenza('passo',90,u=>{ dallaCabina(scena,posaIdeale,{q:u*3},1); return true })

// Le spalle e i raccordi della manica sono deformati dalle ossa della tuta.
// Misura la distanza dei vertici dalle superfici vere con attacchi aperti.
// I triangoli che potrebbero intersecarsi sono confrontati sui sei spigoli.
const ray=new Ray(), p=V()
function colpo(a,b) {
  for(const [x,y] of [[a.a,a.b],[a.b,a.c],[a.c,a.a]]) {
    ray.origin.copy(x)
    const d=ray.direction.copy(y).sub(x).length()
    ray.direction.normalize()
    if(ray.intersectTriangle(b.a,b.b,b.c,false,p) && p.distanceTo(x)<d) return true
  }
  return false
}
function contatto() {
  const mat=riferimento(), q=mat.clone().multiply(tuta.matrixWorld)
  tuta.skeleton.update()
  const g=tuta.geometry, I=g.index.array
  const giro=Array.from({length:g.attributes.position.count},(_,i)=>tuta.getVertexPosition(i,V()).applyMatrix4(q))
  const zona=new Box3(V(-.105,-.12,-.29),V(.105,.12,.29))
  const punti=giro.filter(v=>zona.containsPoint(v)), facce=[]
  const box=new Box3(), t=new Triangle()
  for(let i=0;i<I.length;i+=3) {
    t.set(giro[I[i]],giro[I[i+1]],giro[I[i+2]])
    box.setFromPoints([t.a,t.b,t.c])
    if(box.intersectsBox(zona)) facce.push({tri:t.clone(),box:box.clone()})
  }
  let distanza=Infinity
  for(const P of tu.piedi) {
    const m=P.userData.lama, G=m.geometry, M=mat.clone().multiply(m.matrixWorld), J=G.index.array
    const sci=Array.from({length:G.attributes.position.count},(_,i)=>m.getVertexPosition(i,V()).applyMatrix4(M))
    for(let i=0;i<J.length;i+=3) {
      t.set(sci[J[i]],sci[J[i+1]],sci[J[i+2]])
      box.setFromPoints([t.a,t.b,t.c])
      if(!box.intersectsBox(zona))continue
      for(const v of punti) if(box.distanceToPoint(v)<distanza) distanza=Math.min(distanza,t.closestPointToPoint(v,p).distanceTo(v))
      for(const f of facce) if(box.intersectsBox(f.box) && (colpo(t,f.tri)||colpo(f.tri,t)))return -1
    }
  }
  return distanza
}
for(const [i,sci] of Object.keys(SCI).entries()) {
  tu.attrezzi.veste({sci})
  atleta.colora(i%2 ? {giacca:0xc0161f,spalle:0xeceef1} : {giacca:0xf08a12,spalle:0x17222f})
  const st={}
  vestiStacco(scena,1,null,1,st)
  const m=misura(), dist=contatto()
  console.log(sci,'mm spalla',mm(dist),'presa',mm(m.presa),'polso',m.flesso.toFixed(2))
  verifica(dist>=0 && dist<.008,'appoggio '+sci)
  verifica(m.presa<1e-5 && m.flesso<36,'presa '+sci)
}
