// Verifica del rilevatore, senza browser. Il rendering reale è separato.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Matrix4, PerspectiveCamera, Group, Vector3} from 'three'

const s=readFileSync(new URL('./mondo-banco.mjs',import.meta.url),'utf8')
const frammento=s.slice(s.indexOf('async function riprendi()'),s.indexOf('function statoBanco()'))
const esegui=Function('window','document',frammento+'\nreturn riprendi()')
async function prova({canvas=901,gpu=901,salta=false,attesa=0,errore=0,perso=false}={}){
  const c=new PerspectiveCamera(55,16/9,.1,1000), gruppo=new Group()
  const testa=new Group(), originale=testa.onAfterRender
  gruppo.add(testa)
  testa.morphTargetInfluences=[.1]
  testa.skeleton={bones:[{name:'Head',matrixWorld:new Matrix4()}],boneInverses:[new Matrix4()]}
  testa.bindMatrix=new Matrix4()
  const A={bocca:{value:1}}, v={A,pronto:true,scopre:true,nome:'mastica',v:[.1],teste:[testa],t:.25,
    labbra:()=>new Vector3(0,1.64,.092)}
  const tu={gruppo,atleta:A,viso:v}
  const dati=(n,a)=>{
    if(testa.visible)for(let j=0;j<n;j++)a[4*j]=46
    return a
  }
  const ctx={canvas:{},clearRect(){},drawImage(){},getImageData(){return {data:dati(canvas,new Uint8ClampedArray(96*96*4))}}}
  const document={createElement:()=>({getContext:()=>ctx})}
  const gl={getParameter:()=>null,getError:()=>errore,isContextLost:()=>perso,
    readPixels(x,y,w,h,format,type,a){assert.equal(w*h,9216);dati(gpu,a)}}
  const r={getContext:()=>gl,getRenderTarget:()=>null,domElement:{width:1600,height:900,toDataURL:()=>',YQ=='}}
  let frame=0
  r.info={render:{calls:0}}
  const diretto=r.renderBufferDirect=()=>{if(frame>attesa && !salta)r.info.render.calls++}
  const guardia={viva:true,ora:{},dove:null,fila:[],corso:[]}
  const scena={tu,r,c,guardia,modo:'libero',nomeQualita:'ultra',nitida:{},disegna(){
    frame++
    if(testa.visible)r.renderBufferDirect(c,guardia.ora,null,null,testa)
  }}
  const window={requestAnimationFrame:f=>f(),__s:{S:{fase:'scia'},scena},fermaBanco:true,merenda:{tu,viso:v,ora:{morsi:1,t:1.7},
    mano:{visible:true},pezzi:new Map([['barretta',{visible:true}]])}}
  try{return await esegui(window,document)}
  finally{
    assert(testa.visible)
    assert.equal(testa.onAfterRender,originale)
    assert.equal(c.fov,55)
    assert.equal(c.near,.1)
    assert.equal(c.position.length(),0)
    assert.equal(r.renderBufferDirect,diretto)
  }
}
const d=await prova({canvas:900,gpu:900})
assert.deepEqual(d.viste.map(v=>[v.nome,v.pixel,v.pixelGPU]),[['fronte',900,900],['tre-quarti',900,900]])
assert.equal((await prova({attesa:4})).viste[0].passate,6)
for(const q of [{gpu:899},{canvas:899},{gpu:0,canvas:0},{salta:true},{errore:1282}])
  await assert.rejects(()=>prova(q),/Visibilità insufficiente/)
await assert.rejects(()=>prova({perso:true}),/Contesto perso/)
console.log('Due angoli, soglia 900, sei casi negativi e ripristino verificati con letture simulate')
