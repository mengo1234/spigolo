import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Vector3, Triangle } from 'three'
import { tascheLeggere } from '../src/abiti-npc-tasche.js'

// Accesso solo durante la prova alla griglia usata dal gioco.
const hook=registerHooks({load(url,c,next){
  const m=next(url,c)
  if(url.endsWith('/folla.js'))m.source+='\nexport {gamba, nuovoBanco, LATO, ALTO}'
  return m
}})
const {sarto,officina,gamba,nuovoBanco,LATO,ALTO}=await import('../src/folla.js')
hook.deregister()
const V=()=>new Vector3()
function modello(m,lod){
  const J=sarto.giunti(m),C=officina.CORPI[2],B=nuovoBanco()
  const inizi=[B.I.length]
  for(const i of [0,1]){gamba(B,J,C,i,lod);inizi.push(B.I.length)}
  const uv=B.Z.map((_,i)=>new Vector3(B.U[2*i]*LATO-256,(1-B.U[2*i+1])*ALTO-512,0))
  return {B,inizi,uv}
}
function punto({B,inizi,uv},gamba,x,y){
  const vertice=i=>V().fromArray(B.P,3*i)
  const q=new Vector3(x,y,0)
  for(let i=inizi[gamba];i<inizi[gamba+1];i+=3){
    const [a,b,c]=B.I.slice(i,i+3)
    const w=Triangle.getBarycoord(q,uv[a],uv[b],uv[c],V())
    if(w&&Math.min(w.x,w.y,w.z)>=-1e-6)return V().addScaledVector(vertice(a),w.x).addScaledVector(vertice(b),w.y).addScaledVector(vertice(c),w.z)
  }
  throw Error('UV fuori gamba')
}

// Registra le sole operazioni sopra il ginocchio, senza rasterizzare.
const originale=globalThis.Path2D
const alto=[]
let punti=false
function segna(p,c,w=0){
  if(p.d && p.d[1]<98)alto.push({d:p.d,c,w,punti})
}
try{
  globalThis.Path2D=class {
    constructor(d){if(d)this.d=d.match(/[\d.]+/g).map(Number)}
    moveTo(){} lineTo(){}
  }
  tascheLeggere({
    save(){},restore(){},setLineDash(a){punti=!!a.length},
    createLinearGradient(){return {stop:[],addColorStop(t,c){this.stop.push(c)}}},
    fill(p){segna(p,this.fillStyle)},stroke(p){segna(p,this.strokeStyle,this.lineWidth)}
  })
}finally{
  if(originale)globalThis.Path2D=originale
  else delete globalThis.Path2D
}
const patte=alto.filter(a=>a.c.stop)
assert.equal(patte.length,1)
const punta=d=>Math.max(...d.filter((_,i)=>i%2))
const fine=punta(patte[0].d)
assert(fine>=20&&fine<=25)
assert.equal(alto.filter(a=>a.punti).length,2)
for(const {d,c,w,punti} of alto){
  const u=d.filter((_,i)=>!(i%2))
  const v=d.filter((_,i)=>i%2)
  assert(Math.min(...u)>70&&Math.max(...u)<160)
  if(punti){
    assert(c.startsWith('rgba(255,'))
    assert(Math.max(...v)+w/2<7.74||Math.min(...v)-w/2>12.74)
  }else if(!c.stop){
    assert(Math.max(...u)-Math.min(...u)<30)
    assert(w<=1.6)
  }
  if(!w)for(const t of c.stop??[c])assert(Number(t.split(',')[3].slice(0,-1))<=.11)
}
// Confronto a pari ascissa della punta con il vecchio bordo
// L83 32 ... L122 39 di 0498d610. Quote locali, indipendenti dalla camera.
const x=patte[0].d[patte[0].d.indexOf(fine)-1]
assert(x>83&&x<122)
const prima=32+7*(x-83)/39
for(const lod of [0,1,2]){
  const delta=[]
  for(const m of sarto.mosse(false,false).slice(0,4)){
    const g=modello(m,lod)
    for(const i of [0,1]){
      const a=punto(g,i,x,prima),b=punto(g,i,x,fine)
      delta.push(Math.round(1000*(b.y-a.y)))
    }
  }
  console.log('livello',lod,'rialzo locale in mm',delta.join(' '))
  assert(delta.every(d=>d>0))
}
