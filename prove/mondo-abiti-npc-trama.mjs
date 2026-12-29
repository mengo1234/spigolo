// Node 24, senza renderer. Le sonde vivono solo in questo processo.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Vector3, Triangle } from 'three'
import { rinforziSagoma } from '../src/giacche-pista.js'
import { SCALA } from '../src/capelli.js'

// Registra le coordinate che arrivano all'atlante, comprese le due
// trasformazioni speculari e la rotazione della presa.
let m=[1,0,0,1,0,0], pila=[], punti=0, trama=0, presa=0
const ctx={
  save(){pila.push([m,this.fillStyle])},
  restore(){[m,this.fillStyle]=pila.pop()},
  translate(x,y){const [a,b,c,d,e,f]=m; m=[a,b,c,d,e+a*x+c*y,f+b*x+d*y]},
  scale(x,y){const [a,b,c,d,e,f]=m; m=[a*x,b*x,c*y,d*y,e,f]},
  rotate(t){
    const [a,b,c,d,e,f]=m, u=Math.cos(t),v=Math.sin(t)
    m=[a*u+c*v,b*u+d*v,c*u-a*v,d*u-b*v,e,f]
  },
  createRadialGradient(){return {addColorStop(){}}},
  fillRect(x,y,w,h){
    const [a,b,c,d,e,f]=m
    if(this.fillStyle==='rgba(32,32,32,.065)') trama++
    if(this.fillStyle==='rgba(224,224,224,.66)') presa++
    if(this.fillStyle==='rgba(44,44,44,.48)' && h===2) punti++
    for(const i of [x,x+w]) for(const j of [y,y+h]){
      const u=e+a*i+c*j, v=f+b*i+d*j
      assert(u>=0 && u<=512 && v>=0 && v<=256)
    }
  }
}
rinforziSagoma(ctx,false)
assert.deepEqual([pila.length,trama,presa,punti],[0,28,2,112])
assert.deepEqual(m,[1,0,0,1,0,0])

// Simula il solo aggancio del tirazip, ancora da concordare con chi
// segue i pantaloni. La divisa e la trama usano il codice effettivo.
const proposta=process.argv.includes('--cursore')
const h=registerHooks({load(url,ctx,next){
  const r=next(url,ctx)
  if (url.endsWith('/divisa.js')) r.source='export let inizio, finePezza\n'+r.source.toString()
    .replace('  // Patta sul soffietto','  inizio=F.P.length/3\n  // Patta sul soffietto')
    .replace('  // Radio fissata','  finePezza=F.P.length/3\n  // Radio fissata')
  if (url.endsWith('/sartoria.js') && proposta) {
    r.source="import { cursoreTecnico } from './abiti-npc-trama.js'\n"+r.source.toString()
      .replace(/  const cursore = .+/, '  const cursore = (E, verso, gr=1) => cursoreTecnico(E,verso,gr,scatola)')
  }
  return r
}})
const div=await import('../src/divisa.js')
const {persona}=await import('../strumenti/tute-officina.mjs')
const {sciatore}=await import('./figurante-pista.mjs')
const {datiOssa:D}=await import('../src/persone-corpo.js')
const {AltriSciatori}=await import('../src/gente-pista.js')
h.deregister()
const g=persona('giacca')
assert.equal(g.n,11907)
const d=div.dotazione(g,0)
const {inizio,finePezza}=div
assert.equal(finePezza-inizio,288)
assert.equal(d.m/3,5992)
assert(d.m/3<=6100)
const pos=(q,i)=>new Vector3().fromArray(q.i16,11*i).multiplyScalar(SCALA)
function pesi(q,i){return [...q.u8.subarray(22*i+14,22*i+22)]}
const tri=new Triangle(), n=new Vector3()
let rosso=0
for(let i=inizio;i<finePezza;i+=3){
  tri.set(pos(d,i),pos(d,i+1),pos(d,i+2))
  assert(tri.getArea()>1e-10)
  tri.getNormal(n)
  for(let j=i;j<i+3;j++){
    const o=j*22
    const normale=new Vector3().fromArray(d.i8,o+6).normalize()
    assert(n.dot(normale)>.98)
    assert.equal(pesi(d,j).slice(4).reduce((a,b)=>a+b),255)
    if(d.u8[o+9]===3) rosso++
  }
}
assert.equal(rosso,72)
const {vai,n:agente}=sciatore(3,2)
agente.maglie=Array.from({length:3},()=>({parent:{},morphTargetInfluences:Array(32).fill(0)}))
agente.vc=9
function posa(i){
  const p=pos(d,i), v=new Vector3(), w=pesi(d,i)
  for(let k=0;k<4;k++){
    const j=12*w[k]
    const f=a=>p.x*D[j+a]+p.y*D[j+a+1]+p.z*D[j+a+2]+D[j+a+3]
    v.addScaledVector(new Vector3(f(0),f(4),f(8)),w[4+k]/255)
  }
  return v
}
let min=Infinity
for(const curva of [0,-.7,.7]){
  agente.curva=curva
  AltriSciatori.prototype.muovi(agente,curva,0,0,.55)
  for(let i=0;i<15;i++) vai(1/60)
  for(let i=inizio;i<finePezza;i+=3){
    const area=tri.set(posa(i),posa(i+1),posa(i+2)).getArea()
    min=Math.min(min,area)
    assert(area>1e-10)
  }
}
console.log('Divisa, triangoli',d.m/3,'minimo in posa mm²',min*1e6)
if(proposta) for(const [q,numero] of [[g,4],[persona('piumino'),3]]){
  assert.equal(q.n,numero===4 ? 11907 : 14975)
  const u=new Uint16Array(q.u8.buffer)
  const tipo=i=>(q.str[i]&15)===13 ? Math.floor(8*u[11*i+5]/65535) : -1
  let prese=0
  for(let i=0;i<q.n;i++){
    if(tipo(i)!==2 || tipo(i-1)!==1) continue
    for(let j=i-40;j<i+20;j++)assert.deepEqual(pesi(q,j),pesi(q,i))
    assert(pos(q,i).distanceTo(pos(q,i+1))>.007)
    prese++
  }
  assert.equal(prese,numero)
  console.log('Prese opache con stesso ancoraggio del cursore',prese)
}
