// node prove/inerzia-lana.mjs — attacchi, velocità, pausa, cambio dettaglio e materiali
import { strict as assert } from 'node:assert'
import * as T from 'three'
import { oscillaLana } from '../src/inerzia-lana.js'
import '../src/luce.js'
import { cappello, cappelloDialogo } from '../src/berretti.js'
import { copricapo } from '../src/copricapi.js'
import { trame } from '../src/sostanze.js'

const immagine = (w,h)=>({data:new Uint8ClampedArray(w*h*4)})
const tela=new Proxy({getImageData:(_,__,w,h)=>immagine(w,h),createImageData:immagine},{get:(t,k)=>t[k]??(()=>{})})
globalThis.document={createElement:()=>({getContext:()=>tela})}
const avviso=console.warn
console.warn=(...a)=>{if(a[0]!=='[sostanze]'||!String(a[1]).includes('BASE_URL'))avviso(...a)}
await trame().userData.pronto
console.warn=avviso

function uniformi(m) {
  const {vertexShader,fragmentShader} = T.ShaderLib[m.isMeshDepthMaterial?'depth':'physical']
  const s={vertexShader,fragmentShader,uniforms:{}}
  m.onBeforeCompile(s)
  assert(s.vertexShader.includes('chinaLana(transformed'))
  assert(s.uniforms.uMateria && s.uniforms.uPiegata)
  return s.uniforms
}
const avanza=(testa,dt,vento=0)=>{
  testa.updateMatrixWorld(true)
  const prima=testa.matrixWorld.clone()
  oscillaLana(testa,dt,vento)
  assert(testa.matrixWorld.equals(prima),'la fisica del filo non deve muovere la testa')
}
const mm=x=>Math.round(x*10000)/10
function prova(capo,hz) {
  const testa=new T.Group(), g=capo.isLOD?capo.levels[0].object:capo
  testa.add(capo)
  const dt=1/hz
  const p=g.children.find(o=>o.isMesh&&o.castShadow)
  const m=p.material, geometria=p.geometry
  avanza(testa,dt)
  assert.notEqual(p.material,m)
  assert.equal(p.geometry,geometria)
  const U=uniformi(p.material), f=U.uPiegata.value, sx=U.uNappaS?.value, dx=U.uNappaD?.value
  assert.equal(uniformi(p.customDepthMaterial).uPiegata.value,f)
  const r=U.uRaggioLana.value
  assert(Number.isFinite(U.uCimaLana.value.y) && r>.02)
  if(g.userData.tipo==='norvegese')assert(sx&&dx)
  let picco=0,stacco=0,diverse=0
  for(let i=0;i<2*hz;i++) {
    const t=i/hz
    testa.position.x=.17*Math.sin(2*Math.PI*1.1*t)
    testa.rotation.y=.35*Math.sin(2*Math.PI*1.5*t)
    avanza(testa,dt)
    picco=Math.max(picco,f.length())
    assert(f.length()<=.430001)
    if(sx) {
      stacco=Math.max(stacco,dx.length(),sx.length())
      diverse=Math.max(diverse,Math.abs(sx.y-dx.y))
    }
  }
  assert(picco>.08)
  if(sx)assert(stacco>.08 && stacco<=.310001 && diverse>.02)
  const pausa=f.clone()
  avanza(testa,0)
  assert(f.equals(pausa))
  for(let i=0;i<hz*2;i++)avanza(testa,dt)
  assert(f.length()<.001)
  if(sx)assert(Math.max(sx.length(),dx.length())<.005)
  for(let i=0;i<hz;i++)avanza(testa,dt,1)
  assert(f.y>.09,'il vento spinge verso la nuca')
  testa.position.x+=25
  avanza(testa,dt)
  assert.equal(f.length(),0,'teletrasporto')
  if(capo.isLOD) {
    const lontano=capo.levels.at(-1).object.children[0]
    assert(!lontano.material.customProgramCacheKey().includes('lana-mobile'))
    g.visible=false
    avanza(testa,dt,1)
    assert.equal(f.length(),0)
    g.visible=true
  }
  testa.remove(capo)
  assert.equal(p.material,m)
  assert.equal(p.customDepthMaterial,undefined)
  return [mm(picco*.75*r),mm(stacco*.17)]
}
for(const [nome,G] of [
  ['casco',copricapo('pompon',0).clone()],
  ['pompon',cappello('pompon',{},1)],
  ['trecce',cappello('trecce',{},1)],
  ['norvegese',cappelloDialogo({cappello:'norvegese'})]
]) {
  const numeri=[30,60,120].map(hz=>prova(G,hz))
  console.log(nome,'mm al centro del pompon e alla nappa a 30, 60 e 120 Hz',numeri)
  for(const k of [0,1]) {
    const a=numeri.map(r=>r[k])
    assert(Math.max(...a)-Math.min(...a)<2.5,'dipendenza dal passo temporale')
  }
}

// Verifica il cambio effettivo di livello con lo stesso modello dei dialoghi.
const { metti }=await import('../src/qualita.js')
for(const [qualita,livelli] of [['ultra',3],['media',2]]) {
  metti(qualita)
  const testa=new T.Group(), g=cappelloDialogo({cappello:'norvegese'}), camera=new T.PerspectiveCamera()
  assert.equal(g.levels.length,livelli)
  testa.add(g)
  const materiali=g.levels.map(l=>l.object.children[0].material)
  for(const [d,scelto] of [[1,0],[12,livelli-2],[40,livelli-1],[1,0]]) {
    camera.position.z=d
    camera.updateMatrixWorld(true)
    testa.updateMatrixWorld(true)
    g.update(camera)
    avanza(testa,1/60)
    assert.equal(g.getCurrentLevel(),scelto)
    assert.notEqual(g.levels[0].object.children[0].material,materiali[0])
    for(let i=1;i<livelli;i++) assert.equal(g.levels[i].object.children[0].material,materiali[i])
  }
  testa.remove(g)
  assert.equal(g.levels[0].object.children[0].material,materiali[0])
  g.userData.libera()
}
metti('ultra')
const {tu,posaIdeale}=await import('./giocatore-nodo.mjs')
const {vestiTesta}=await import('../src/guardaroba.js')
const mondo={altezza:()=>0,normale:()=>new T.Vector3(0,1,0)}
const dt=1/60, posizioni=[]
function scia(i,t) {
  const e=42*Math.sin(i/15)
  tu.applica({...posaIdeale(e),tempo:t,vento:.6,rotta:0})
  tu.colloca(Math.sin(i/15),-i*.15,mondo,0)
  return [tu.testa,...tu.piedi,...tu.guanti.map(g=>g.mano)].flatMap(o=>o.matrixWorld.toArray())
}
for(let i=0;i<96;i++)posizioni.push(scia(i,i*dt))
vestiTesta(tu,{testa:{id:'pompon'}})
assert.notEqual(tu.cappello,copricapo('pompon',0))
let piega, min=Infinity, max=-Infinity
for(let i=0;i<96;i++) {
  const pos=scia(i,2+i*dt)
  assert(pos.every((x,j)=>Math.abs(x-posizioni[i][j])<1e-8),'la posa deve restare identica')
  if(i===1)piega=uniformi(tu.cappello.children[0].material).uPiegata.value
  if(piega) { min=Math.min(min,piega.x); max=Math.max(max,piega.x) }
}
assert(min<-.03 && max>.03)
assert(!copricapo('pompon',0).children[0].material.customProgramCacheKey().includes('lana-mobile'))
vestiTesta(tu,{testa:{id:'monte'}})
scia(96,4)
console.log('96 pose di discesa invariate, spostamento laterale del centro',mm(min*.03),mm(max*.03),'mm')
