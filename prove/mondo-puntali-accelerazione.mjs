// Node 24, pista analitica, fisica e attrezzatura del gioco.
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { tu as giocatore, posaIdeale } from './giocatore-nodo.mjs'
const { DiscesaLibera }=await import('../src/libero.js')
const { Battuta }=await import('../src/racchette.js')
const { carattere }=await import('../src/carattere.js')
const { misura }=await import('../src/comandi.js')
const { Anima }=await import('../src/anima.js')
const { equilibra }=await import('../src/vita.js')
const rad=Math.PI/180
function pista(segno) {
  const medio=Math.tan(6*rad),ampiezza=segno*.055,k=2*Math.PI/6
  const pendenza=z=>medio+ampiezza*Math.sin(k*(-z-1))
  return {min:[-500,-500],max:[500,500],piste:{vicina:()=>({margine:15})},urto:()=>null,
    altezza:(x,z)=>medio*z+ampiezza/k*Math.cos(k*(-z-1)),
    normale:(x,z)=>new Vector3(0,1,-pendenza(z)).normalize(),pendenza}
}
// Punto nominale a 1,11 m e distanza della maglia dalla superficie sono
// misure distinte. Per la quota confronto tutti i vertici in spazio mondo.
function leggi(M,d,i,prima,tu){
  const b=tu.bastoni[i], mesh=b.children[0], pos=mesh.geometry.attributes.position
  assert(mesh.visible && pos.count>0)
  const p=b.parent.localToWorld(tu.punti.punte[i].clone())
  const w=new Vector3()
  // Controfattuale geometrico sul piano tangente sotto gli sci,
  // applicato alla stessa posa e allo stesso vertice che scende di più.
  const su=M.normale(d.x,d.z), origine=new Vector3(d.x,M.altezza(d.x,d.z),d.z)
  let h=Infinity, piano, scartoZ
  for(let j=0;j<pos.count;j++){
    w.fromBufferAttribute(pos,j).applyMatrix4(mesh.matrixWorld)
    const gap=(w.y-M.altezza(w.x,w.z))/Math.hypot(1,M.pendenza(w.z))
    if(1000*gap<h){
      h=1000*gap
      scartoZ=w.z-d.z
      piano=w.sub(origine).dot(su)*1000
    }
  }
  // Passo tangenziale nel mondo, inclusa la traslazione fisica degli sci.
  const n=M.normale(p.x,p.z)
  const delta=p.clone().sub(prima?.p??p)
  const passo=delta.addScaledVector(n,-delta.dot(n)).length()*1000
  const g=tu.guanti[i], mano=g.mano.quaternion, braccio=tu.atleta.braccia[i]
  const v=braccio.polso.clone().sub(braccio.gomito).normalize()
  const relativo=g.polso.quaternion.clone().invert().multiply(mano)
  const piega=new Vector3(0,0,-1).applyQuaternion(mano).angleTo(v)/rad
  // Flessione con segno dato dalla proiezione dell'asta sull'avambraccio.
  const segno=Math.sign(new Vector3(0,-1,0).applyQuaternion(mano).dot(v))
  const rotazione=prima ? relativo.angleTo(prima.relativo)/rad : 0
  assert(b.position.distanceTo(w.setFromMatrixPosition(tu.dita.dove(i,'bastone')))<1e-6)
  assert(b.quaternion.angleTo(mano)<1e-6)
  assert([h,piega,passo,rotazione].every(Number.isFinite))
  return {p,h,piano,scartoZ,passo,angolo:segno*piega,relativo,rotazione}
}
export function prova(segno,sci,scarponi,hz=60,tu=giocatore,osserva){
  const M=pista(segno),d=new DiscesaLibera(M),tasto=new Battuta(),a=new Anima(),dt=1/hz
  d.metti(0,0,0)
  d.v=2
  d.attrezzo='sci'
  d.carattere=carattere(sci,scarponi)
  a.gioco=true
  tu.attrezzi.veste({sci,scarponi})
  assert.equal(tu.attrezzi.id,sci)
  assert.equal(tu.attrezzi.idS,scarponi)
  const dati=[], scena={ap:M}
  tu.applica(posaIdeale(0))
  for(let f=0;f<=3*hz;f++){
    const premuto=[12,40,78,116].some(n=>f===Math.round(n*hz/60))
    if(tasto.passo(dt,premuto,premuto)) d.racchette.accoda(tasto.k)
    const m=misura({x:0,y:0},d,{t:f*dt,uovo:0,carica:0})
    d.passo(m,dt)

    const input={leva:m.leva,spigolo:0,piega:(m.piegaS+m.piegaD)/2,
      bustoAvanti:m.bustoAvanti,angolazione:m.angolazione,braccia:m.braccia,
      giroSpalle:m.giroSpalle,avanti:0,base:m.base/.85,testaG:m.testaGiro}
    const posa={...a.passo(input,d,dt),rotta:0,spazza:d.spazza??0}
    equilibra(scena,d,posa,input,dt)
    tu.applica(posa)
    tu.colloca(d.x,d.z,M,d.rotta,d.y-d.affondo)
    assert(!d.caduta && !d.aria && d.y!=null && !d.affondo)
    const punte=[0,1].map(i=>leggi(M,d,i,dati.at(-1)?.punte[i],tu))
    osserva?.(tu,posa,d)
    dati.push({f,v:d.v,pendenza:Math.atan(M.pendenza(d.z))/rad,
      impulso:d.racchette.forza===1,punte})
  }
  return dati
}
if(import.meta.main) riepilogo()
function riepilogo(){
const fmt=x=>x==null?'-':x.toFixed(2)
const riga=(...d)=>console.log(d.join(' '))
riga('set profilo f lato v gradi | hImp min@f sotto0 entro1 | passoImp cammino picco | polso(-1,0,+1) delta(-1→0,0→+1)')
const geometrie=new Set()
let massima=0,penetrazioni=0,staccati=0
for(const segno of [1,-1])for(const sci of ['cresta','fuorivia']){
  const D=prova(segno,sci,'s-'+sci)
  geometrie.add(giocatore.bastoni[0].children[0].geometry)
  const impulsi=D.filter(p=>p.impulso).map(p=>p.f)
  assert.deepEqual(impulsi,[23,66,110,155])
  const oltre=D.find(p=>p.v>=7)
  assert(oltre && oltre.f>impulsi.at(-1))
  const estremi=[Math.min,Math.max].map(op=>op(...D.map(p=>p.pendenza)))
  assert(estremi[0]<3 && estremi[1]>9)
  riga(sci,segno,'7m/s',oltre.f,'fine',fmt(D.at(-1).v),'pendenza',...estremi.map(fmt))
  for(const f of impulsi) for(const i of [0,1]){
    const q=D.slice(f-8,f+14).map(z=>({...z.punte[i],f:z.f}))
    const contatti=q.filter(t=>t.h<=1)
    const passi=q.filter((t,j)=>t.h<=1&&q[j-1]?.h<=1).map(t=>t.passo)
    const min=q.reduce((a,b)=>a.h<b.h?a:b)
    const tre=D.slice(f-1,f+2).map(p=>p.punte[i])
    massima=Math.max(massima,tre[1].rotazione,tre[2].rotazione)
    if(!contatti.length) staccati++
    penetrazioni+=q.filter(t=>t.h<0).length
    const tratto=contatti.length ? contatti.map(t=>t.f).join(',') : '-'
    riga(sci,segno,f,i,fmt(D[f].v),fmt(D[f].pendenza),'|',fmt(tre[1].h),
      fmt(min.h)+'@'+min.f,q.filter(t=>t.h<0).length,tratto,'|',
      fmt(tre[1].passo),fmt(passi.length?passi.reduce((x,y)=>x+y):null),fmt(passi.length?Math.max(...passi):null),
      '|',tre.map(t=>fmt(t.angolo)).join('/'),tre.slice(1).map(t=>fmt(t.rotazione)).join('/'))
  }
  for(const i of [0,1]){
    const min=D.reduce((a,b)=>a.punte[i].h<b.punte[i].h?a:b)
    riga('minimo intera discesa',i,fmt(min.punte[i].h),min.f,'piano',fmt(min.punte[i].piano),'dz',fmt(min.punte[i].scartoZ))
    if(process.argv.includes('--tutti'))for(const {f,v,pendenza,punte} of D){
      const t=punte[i]
      riga('quadro',sci,segno,i,f,...[v,pendenza,t.h,t.passo,t.angolo,t.rotazione,t.piano,t.scartoZ].map(fmt))
    }
  }
}
assert.equal(geometrie.size,2)
console.log({massima,penetrazioni,staccati})
}
