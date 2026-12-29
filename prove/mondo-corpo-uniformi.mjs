// Node 24, nessun contesto grafico. Esponiamo le funzioni private del bundle
// installato e saltiamo solo il download dei modelli, senza riscrivere vesti.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {presidia,installa} from './mondo-corpo-presidio.mjs'
import {registerHooks} from 'node:module'

const hook=registerHooks({load(url,c,next){
 const r=next(url,c)
 if(url.endsWith('/build/three.module.js')) r.source=String(r.source)+'\nexport {WebGLUniforms, WebGLPrograms}\n'
 if(url.endsWith('/src/atleta.js'))r.source=String(r.source).replace(/^export const atletiPronti = .*$/m,'export const atletiPronti = null')
 return r
}})
const T=await import('three')
const {WebGLPrograms,WebGLUniforms}=T
const {Atleta}=await import('../src/atleta.js')
hook.deregister()

function corpo(name='corpo',Materiale=T.MeshStandardMaterial){
 const m=new Materiale({name,vertexColors:true,side:T.DoubleSide,map:new T.Texture(),normalMap:new T.Texture(),metalnessMap:new T.Texture(),roughnessMap:new T.Texture()})
 const o=new T.SkinnedMesh(new T.BufferGeometry(),m)
 o.geometry.setAttribute('color',new T.Float32BufferAttribute([1,1,1,1],4))
 o.geometry.setAttribute('normal',new T.Float32BufferAttribute([0,1,0],3))
 o.skeleton={bones:[new T.Bone()]}
 o.geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute([0,0,0,0],4))
 o.geometry.setAttribute('skinWeight',new T.Float32BufferAttribute([1,0,0,0],4))
 Atleta.prototype.vesti.call({sciarpaGiu:{value:0},bocca:{value:0}},o,{})
 return o
}
// Controfattuale controllato: callback proprio prima del setter sul prototipo.
const a=corpo(), riparato=corpo(), soloChiave=corpo(), soloGancio=corpo()
const {LUCE,aggancia}=await import('../src/luce.js')
const b=corpo(), sano=corpo()
assert.equal(T.REVISION,'188')
assert(Object.hasOwn(a.material,'onBeforeCompile'))
assert(!Object.hasOwn(b.material,'onBeforeCompile'))
presidia(riparato.material,aggancia)
presidia(sano.material,aggancia)
soloChiave.material.customProgramCacheKey=()=> 'testa:isolata'
presidia(soloGancio.material,aggancia)
soloGancio.material.customProgramCacheKey=()=> 'testa'
const sorgenti=[]
const s=new T.Scene();s.fog=new T.FogExp2()
const env=new T.Texture({height:256},T.CubeUVReflectionMapping)
env.isPMREMTexture=true;env.mipmaps=[{width:256},1,2,3,4,5,6,7,8]
const lights={sun:[],directional:[1,2],point:[],spot:[],spotLightMap:[],rectArea:[],hemi:[1],sunShadowMap:[],directionalShadowMap:[1,2],pointShadowMap:[],spotShadowMap:[],numSpotLightShadowsWithMaps:0}
const gl={createProgram:()=>({}),createShader:()=>({}),shaderSource:(_,x)=>sorgenti.push(x),compileShader(){},attachShader(){},linkProgram(){}}
const r={getContext:()=>gl,getRenderTarget:()=>null,state:{buffers:{depth:{getReversed:()=>false}}},shadowMap:{enabled:true,type:T.PCFShadowMap},toneMapping:T.CustomToneMapping,outputColorSpace:T.SRGBColorSpace}
const P=WebGLPrograms(r,{get:()=>env},{has:()=>false},{precision:'highp'},{},{numPlanes:0,numIntersection:0})

const sei=['uMonti','uSuolo','uPolvere','uOrme','uCieloT','uNubi']
const standard=['dfgLUT','normalMap','roughnessMap','metalnessMap']
const ombra='directionalShadowMap'
const nomi=['boneTexture','map','envMap',...sei,...standard.slice(0,1),ombra+'[0]',ombra+'[1]',...standard.slice(1)]
const attesi=[2,3,4,0,0,0,0,0,0,5,0,1,6,7,8]
for(const path of process.argv.slice(2)){
  const d=JSON.parse(readFileSync(path,'utf8'))
  assert.equal(d.metodo,'drawElements')
  for(const v of d.valori) assert.equal(v.tipo,v.nome.startsWith(ombra)?'SAMPLER_2D_SHADOW':v.nome==='envMap'?'SAMPLER_CUBE':'SAMPLER_2D')
  assert.deepEqual(d.valori.map(v=>v.nome),nomi)
  assert.deepEqual(d.valori.map(v=>v.posto),attesi)
  assert.deepEqual(d.sorgenti.map(s=>s.lunghezza),[21583,107693])
  for(const s of d.sorgenti)assert(s.nomi.includes('#define SHADER_NAME corpo'))
  console.log('Traccia verificata',path)
}

// Lo shader MOSSO esclude le due letture di uOrme col preprocessore.
// La lista attiva è simulata. Parsing, filtro e setter sono quelli di Three.
function carica(q,mosso){
  const scritti=new Map(), attivi=nomi.filter(n=>n!==ombra+'[1]' && !(mosso && n==='uOrme'))
  let posto=0
  const g={
    SAMPLER_2D:0x8b5e,SAMPLER_CUBE:0x8b60,SAMPLER_2D_SHADOW:0x8b62,
    getProgramParameter:()=>attivi.length,
    getActiveUniform(_,i){
      const name=attivi[i], shadow=name===ombra+'[0]'
      return {name,size:shadow?2:1,type:shadow?this.SAMPLER_2D_SHADOW:name==='envMap'?this.SAMPLER_CUBE:this.SAMPLER_2D}
    },
    getUniformLocation:(_,n)=>n,
    uniform1i:(n,v)=>scritti.set(n,v),
    uniform1iv:(n,v)=>v.forEach((x,i)=>scritti.set(n.replace('[0]','['+i+']'),x))
  }
  const u=new WebGLUniforms(g,{}), t={allocateTextureUnit:()=>posto++,setTexture2D(){},setTextureCube(){}}
  u.setValue(g,ombra,[new T.Texture(),new T.Texture()],t)
  u.setValue(g,'boneTexture',new T.Texture(),t)
  const seq=WebGLUniforms.seqWithValue(u.seq,q.uniforms)
  WebGLUniforms.upload(g,seq,q.uniforms,t)
  for(const n of sei) assert.equal(scritti.has(n),!!q.uniforms[n] && !(mosso && n==='uOrme'))
  assert.equal(posto, q.uniforms.uMonti ? (mosso ? 14 : 15) : 9)
  return nomi.map(n=>mosso && n==='uOrme'?null:scritti.get(n)??0)
}

function prepara(o){
  const m=o.material, q=P.getParameters(m,lights,[1,2],s,o,[])
  const key=P.getProgramCacheKey(q)
  q.uniforms=P.getUniforms(m)
  m.onBeforeCompile(q,r)
  assert(q.uniforms.uFer && q.uniforms.uGiu && q.uniforms.uBocca)
  return {key,q}
}
const err=prepara(a), ok=prepara(b), fix=prepara(riparato), normale=prepara(sano)
assert.equal(err.key,ok.key)
assert.notEqual(fix.key,err.key)
assert.equal(fix.key,normale.key)
for(const k of ['vertexShader','fragmentShader']){
  assert.equal(fix.q[k],ok.q[k])
  assert.equal(normale.q[k],ok.q[k])
}
for(const k of sei){
  assert(!(k in err.q.uniforms))
  assert.equal(fix.q.uniforms[k],LUCE[k])
  assert.equal(normale.q.uniforms[k],LUCE[k])
}
function programma({q,key}){
  sorgenti.length=0
  const program=P.acquireProgram(q,key)
  return {program,lunghezze:sorgenti.map(x=>x.length)}
}
const primo=programma(err)
assert.deepEqual(primo.lunghezze,[21583,107693])
assert.deepEqual(carica(err.q,false),attesi)
assert.equal(programma(ok).program,primo.program)
assert.equal(programma(prepara(soloGancio)).program,primo.program)
assert.deepEqual(carica(prepara(soloChiave).q,false),attesi)
const nuovo=programma(fix)
assert.notEqual(nuovo.program,primo.program)
assert.deepEqual(nuovo.lunghezze,[21597,107741])
assert.equal(programma(normale).program,nuovo.program)
const posti=carica(fix.q,true)
assert.deepEqual(posti,[2,3,4,5,6,7,null,8,9,10,0,1,11,12,13])
// Anche con programma sano già in cache, il materiale privo dei valori
// continua a saltare le scritture (qui si simula lo stato GL iniziale).
const inversa=WebGLPrograms(r,{get:()=>env},{has:()=>false},{precision:'highp'},{},{numPlanes:0,numIntersection:0})
const sanoPrima=inversa.acquireProgram(ok.q,ok.key)
assert.equal(inversa.acquireProgram(err.q,err.key),sanoPrima)
assert.notEqual(inversa.acquireProgram(fix.q,fix.key),sanoPrima)
console.log('Senza aggancio',primo.lunghezze,attesi,'con presidio',nuovo.lunghezze,posti)

// Il clone conserva il costruttore esterno. Qui il setter è già installato.
// Una seconda gerarchia di Three basta a produrre la stessa omissione.
const {MeshStandardMaterial:Esterno}=await import('three/src/materials/MeshStandardMaterial.js')
for(const correggi of [false,true]){
  const disinstalla=installa(Atleta,T,aggancia,correggi)
  try {
    for(const nome of ['corpo','testa']){
      const altro=corpo(nome,Esterno)
      assert(!T.Material.prototype.isPrototypeOf(altro.material))
      const x=prepara(altro)
      assert.equal(x.key,correggi?fix.key:err.key)
      assert.equal(x.q.fragmentShader,(correggi?fix:err).q.fragmentShader)
      assert.deepEqual(carica(x.q,correggi),correggi?posti:attesi)
    }
  } finally { disinstalla() }
}
