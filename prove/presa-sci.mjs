// node prove/presa-sci.mjs — stacco, passo in scarponi, cabinovia e barra.
import { tu, posaIdeale } from './giocatore-nodo.mjs'
import { Matrix4, Vector3 } from 'three'
import assert from 'node:assert/strict'
const { vestiStacco, TOGLI, METTI } = await import('../src/stacco.js')
const { sedutoSu, dallaCabina } = await import('../src/salita.js')
const { barraMossa } = await import('../src/veicoli.js')
const { taglio } = await import('../src/attrezzi-forme.js')
const scena = {tu, d:null}, V = (...a)=>new Vector3(...a), deg = 180/Math.PI
const verifica = (ok, testo) => { if (!process.env.MISURA) assert(ok,testo) }
const mm = d => +(d*1000).toFixed(2)
function polso(i) {
  const b = tu.atleta.braccia[i]
  return deg*V(0,0,-1).applyQuaternion(tu.guanti[i].mano.quaternion).angleTo(b.polso.clone().sub(b.gomito))
}
function riferimento(i=1) {
  return tu.piedi[i].userData.sci.matrixWorld.clone().invert().multiply(tu.guanti[1].mano.matrixWorld)
}
function distanza() {
  const F = tu.attrezzi.F, d = Math.min(.38,F.avanti*.48), {w,sp} = taglio(F,-d)
  const p = V().setFromMatrixPosition(riferimento())
  return p.distanceTo(V(.014-w,sp+.005,-d))
}
// Il riferimento del bastone non è sufficiente. Misuro le superfici dei
// polpastrelli nella sezione della coppia, che varia lungo la sciancratura.
function dita() {
  const m = tu.guanti[1].vera.maglia, M = riferimento().multiply(m.matrix)
  const {skinIndex:j,skinWeight:p,position} = m.geometry.attributes
  const contatti = Array(6).fill(Infinity), v = V()
  m.skeleton.update()
  for (let k=0;k<position.count;k++) {
    m.getVertexPosition(k,v).applyMatrix4(M)
    let w=0
    for (let n=1;n<4;n++) if (p.getComponent(k,n)>p.getComponent(k,w)) w=n
    const a = Math.ceil(j.getComponent(k,w)/3)
    const s = taglio(tu.attrezzi.F,v.z)
    if (a<6) contatti[a] = Math.min(contatti[a],Math.max(Math.abs(v.x)-s.w,Math.abs(v.y)-s.sp))
  }
  console.log('Dita e sezione nominale',contatti.slice(1).map(mm),'mm')
  verifica(contatti.slice(1).every(d=>Math.abs(d)<.005),'le dita non sostengono gli sci')
}
for (const verso of [1,-1]) {
  const st={}
  let ang=0,salto=0,dist=0,ultimo=null,rot=0
  const n = Math.round((verso===1 ? TOGLI : METTI)*60)
  for (let k=0;k<=n;k++) {
    const u = verso===1?k/n:1-k/n
    scena.t=(scena.t??0)+1/60
    vestiStacco(scena,u,null,1,st)
    tu.gruppo.updateMatrixWorld(true)
    const g=tu.guanti[1].mano
    const sci=tu.piedi[1].userData.sci.getWorldPosition(V())
    ang=Math.max(ang,polso(1))
    if (ultimo) {
      salto=Math.max(salto,sci.distanceTo(ultimo.sci))
      rot=Math.max(rot,g.quaternion.angleTo(ultimo.q)*deg)
    }
    ultimo={sci,q:g.quaternion.clone()}
    if (u>=.67) dist=Math.max(dist,distanza())
  }
  console.log('Stacco',verso,'polso',ang.toFixed(2),'presa mm',mm(dist),'passo sci mm',mm(salto),'rotazione',rot.toFixed(2))
  verifica(ang<36 && dist<1e-5,'stacco e riaggancio')
}
let esce=null,max=0,prior=null
for (let k=-1;k<=20;k++) {
  if (k<0) sedutoSu(scena,posaIdeale(0),0,true)
  else dallaCabina(scena,posaIdeale,{q:0},k/20)
  tu.gruppo.updateMatrixWorld(true)
  const q = [tu.piedi[0].userData.sci.getWorldPosition(V()),tu.punti.anche,tu.punti.manine[1],tu.punti.cav[0]].map(v=>v.clone())
  verifica(polso(1)<36,'polso durante la discesa dalla cabina')
  if (esce) max=Math.max(max,...q.map((v,i)=>v.distanceTo(esce[i])))
  esce=q
}
console.log('Uscita dalla cabina, massimo passo',mm(max),'mm')
verifica(max<.16,'salto in uscita dalla cabina')
for (const lod of [0,1]) {
  tu.dita.dettaglio(lod)
  let ang=0,dist=0,rel=0
  for (let k=0;k<=48;k++) {
    dallaCabina(scena,posaIdeale,{q:k/16},1)
    tu.gruppo.updateMatrixWorld(true)
    ang=Math.max(ang,polso(1))
    dist=Math.max(dist,distanza())
    const m=riferimento()
    prior??=m
    rel=Math.max(rel,...m.elements.map((x,j)=>Math.abs(x-prior.elements[j])))
  }
  console.log('Cammino',lod,'polso',ang.toFixed(2),'presa mm',mm(dist),'variazione relativa',rel.toFixed(5))
  verifica(ang<36 && dist<1e-5 && rel<1e-5,'impugnatura in cammino')
  dita()
}
for (let k=0;k<=20;k++) {
  const u=k/20
  sedutoSu(scena,posaIdeale(0),0,false,0,u)
  const barra=V(0,-2.66,.34).applyMatrix4(barraMossa(new Matrix4(),1-u))
  const errori=[0,1].map(i=>V().setFromMatrixPosition(tu.dita.dove(i,'barra')).distanceTo(V(i?.2:-.2,3.42+barra.y,-barra.z)))
  verifica(polso(1)<36,'sbarra in movimento')
  if(k>=16)console.log('Barra',u,'presa mm',errori.map(mm),'polso',polso(1).toFixed(2))
  if (k>=17) verifica(Math.max(...errori)<.001 && polso(1)<35,'presa della sbarra')
}
