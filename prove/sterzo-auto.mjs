// node prove/sterzo-auto.mjs. Carica lo stesso binario e i materiali del traffico.
// Il test usa la geometria. Le tele e le immagini delle targhe non servono.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as T from 'three'
import { arrotondaAuto } from '../strumenti/pneumatici.mjs'

const originali = {fetch:globalThis.fetch, document:globalThis.document, createImageBitmap:globalThis.createImageBitmap}
globalThis.Path2D ??= class {}
globalThis.createImageBitmap = async () => ({width:1,height:1})
const {Macchine} = await import('../src/auto.js')
const macchine = new Macchine(new T.Scene())
try {
  globalThis.fetch = async p => new Response(p.endsWith('.webp') ? '' : await readFile(new URL('../public'+p,import.meta.url)))
  globalThis.document = {createElement:()=>({getContext:()=>new Proxy({},{get:(o,k)=>k in o?o[k]:k==='measureText'?()=>({width:100}):/Gradient/.test(String(k))?()=>({addColorStop(){}}):k==='getImageData'?(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}):()=>{},set:(o,k,v)=>(o[k]=v,true)})})}
  macchine.aggiungi([{m:new T.Matrix4(),seme:2}])
  await macchine.aggiorna(0,0)
} finally { Object.assign(globalThis,originali) }

assert.equal(macchine.modelli.length,8)
const file = nome => readFile(new URL('../public/auto/macchine.'+nome,import.meta.url))
const modelli = JSON.parse(await file('json')), datiBin = await file('bin')
let offset=0
for(const m of modelli) {
  const len=m.livelli.reduce((n,{v,i})=>n+20*v+2*(i+i%2),0)
  const bin=datiBin.subarray(offset,offset+len)
  assert(arrotondaAuto(structuredClone(m),bin).equals(bin),m.nome+' arrotondato due volte')
  offset+=len
}
assert.equal(offset,datiBin.length)
let peggiore=0
for (const {nome,assi,ruote,livelli,materiali} of macchine.modelli) {
  const passo=assi[0][1]-assi[1][1]
  assert.equal(livelli.length,3)
  for(const g of livelli) {
    assert(g.index.array.every(i=>i<g.attributes.position.count))
    assert.equal(g.groups.reduce((n,q)=>n+q.count,0),g.index.count)
  }
  // Quaranta settori sul battistrada, anche sulle due ruote posteriori.
  const {position, fatto}=livelli[0].attributes
  for(const [x,y,z,raggio] of ruote) {
    const s=Math.sign(x)
    const angoli=new Set()
    for(let i=0;i<position.count;i++) {
      if(fatto.getZ(i)<=0 || Math.sign(position.getX(i))!==s || Math.sign(position.getZ(i))!==Math.sign(z)) continue
      assert(Math.abs(fatto.getZ(i)-y)<1e-6 && Math.abs(fatto.getW(i)-z)<1e-6)
      const dy=position.getY(i)-y, dz=position.getZ(i)-z
      if(Math.hypot(dy,dz)>.985*raggio) angoli.add((40+Math.round(Math.atan2(dy,dz)*20/Math.PI))%40)
    }
    assert.equal(angoli.size,40,nome+' battistrada')
  }
  const dati=materiali.map(m=>{
    const shader={...T.ShaderLib.physical,uniforms:{}}
    m.onBeforeCompile(shader)
    assert(shader.vertexShader.includes('uniform vec3 avantreno'))
    assert(shader.vertexShader.includes('transformed.xz=vec2(perno,fatto.w)'))
    return shader.uniforms.avantreno.value
  })
  assert.equal(dati[0],dati[1])
  const {x:sx,y:dx,z:inverso}=dati[0]
  assert(Math.abs(inverso*passo-1)<1e-6)
  for(const g of livelli.slice(0,2)) {
    const {position:p,fatto:f}=g.attributes
    for(const s of [-1,1]) {
      const box=new T.Box3()
      for(let i=0;i<p.count;i++){
        if(f.getZ(i)>0 && f.getW(i)>0 && Math.sign(p.getX(i))===s) box.expandByPoint(new T.Vector3().fromBufferAttribute(p,i))
      }
      assert(!box.isEmpty())
      const asse=box.getCenter(new T.Vector3())
      const perno=s<0?sx:dx
      assert(Math.abs(asse.x-perno)<.001,nome+' centro ruota')
      for(let j=-60;j<=60;j++){
        const a=j/100
        const sn=Math.sin(a), cs=Math.cos(a)-sn*perno*inverso, angolo=Math.atan2(sn,cs)
        if(j) assert(Math.abs(perno+passo/Math.tan(angolo)-passo/Math.tan(a))<1e-5)
        assert(Math.abs(2*Math.sin(angolo/2)*(asse.x-perno))<.001)
      }
    }
  }
  const deriva=Math.round(2000*Math.sin(.3)*Math.max(Math.abs(-.68-sx),Math.abs(.68-dx)))
  peggiore=Math.max(peggiore,deriva)
  console.log(nome,Math.round(sx*1000),Math.round(dx*1000),'mm, traslazione eliminata',deriva,'mm')
}
assert(peggiore>=60)
