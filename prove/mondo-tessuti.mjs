// node prove/mondo-tessuti.mjs · campioni su una pezza frontale a riposo.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {spawnSync} from 'node:child_process'
import {runInNewContext} from 'node:vm'
import {caricaPezze} from '../src/tute-dettagli.js'
import {IMPUNTURE} from '../src/tute-tessuto.js'

const input=`#version 300 es
precision highp float;
${IMPUNTURE}
in vec2 uv;
out vec4 colore;
void main(){
  float h=0., r;
  vec3 c=tessutoCucito(uv,vec3(.3),vec3(.6),vec3(.2),h,r);
  colore=vec4(c,r+h);
}`
const esito=spawnSync('glslangValidator',['--stdin','-S','frag'],{input,encoding:'utf8'})
if(esito.error?.code==='ENOENT')console.log('glslangValidator assente, controllo GLSL omesso')
else assert.equal(esito.status,0,esito.stdout+esito.stderr)

// Le due funzioni scalari del frammento vengono campionate in doppia
// precisione, senza riscrivere le equazioni del filo nel test.
const {abs,min,max,sin,floor,tan,PI}=Math
const smoothstep=(a,b,x)=>{
  assert(b>a)
  const t=min(1,max(0,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
const glsl=IMPUNTURE.slice(0,IMPUNTURE.indexOf('vec3 tessutoCucito('))
const js=glsl.replace(/^(?:vec3|float) (\w+)\((.*)\) \{/gm,
  (_,nome,args)=>'function '+nome+'('+args.replace(/(?:bool|float) /g,'')+'){')
  .replace(/\bfloat /g,'const ')
const {passoTuta,puntoTuta,intreccioTuta}=runInNewContext(js+'\n;({passoTuta,puntoTuta,intreccioTuta})',{
  abs,min,max,sin,smoothstep,fract:x=>x-floor(x),mix:(a,b,t)=>a+(b-a)*t,vec3:(...v)=>v,
},{timeout:1000})

const rete=globalThis.fetch
let p
try {
  globalThis.fetch=async f=>new Response(await readFile(f))
  p=(await caricaPezze('public/atleti/')).atleta
} finally {globalThis.fetch=rete}
const uv=new Uint16Array(p.dati.buffer,p.dati.byteOffset,16*p.n)
const anelli=[[],[]]
for(let i=14;i<uv.length;i+=16){
  const u=uv[i]*8/65535, tipo=floor(u)
  if(tipo===6 || (tipo===4 && uv[i+1]*2000/65535<180))
    anelli[tipo===4?0:1].push(max(0,min(1,(u-tipo-.02)/.96)))
}
assert.equal(passoTuta(true,false),3.6,'La linguetta non chiude il giro')
for(const [i,larghezza,n] of [[0,355,99],[1,540,150]]){
  const passo=passoTuta(i===0,true)
  const xs=anelli[i]
  assert(xs.length>0)
  const giro=(max(...xs)-min(...xs))*larghezza
  assert(abs(giro-n*passo)<.03,'Chiusura anello in mm')
}

// FOV verticale 30°, 1080 pixel. L'impronta cresce con la distanza.
// La copertura integrata deve rimanere stabile mentre si perdono i dettagli.
for(const distanza of [.2,2]){
  const px=2000*distanza*tan(15*PI/180)/1080
  const misura=(d,y)=>puntoTuta(d,y,3.6,px,px)
  const centro=misura(0,1.8), foro=misura(0,0)
  const ordito=intreccioTuta(.25,px)
  let area=0
  for(let j=0;j<100;j++)for(let k=0;k<100;k++){
    const [filo,dorso,ago]=misura((j+.5)/100,3.6*(k+.5)/100)
    assert(filo>=0 && filo<=1 && dorso>=0 && dorso<=filo && ago>=0 && ago<=1)
    area+=2*filo/10000
  }
  console.log({distanza,pixelMm:px,areaMm:area,contrasto:centro[0]-foro[0],ago:foro[2],ordito})
  assert(abs(area-.60*.74)<.002)
  if(distanza===.2){
    assert(centro[1]>.99 && foro[2]>.99 && ordito>.99)
    assert(misura(0,.82)[1]<centro[1],'Dorso piatto')
  }else{
    assert(foro[2]===0 && ordito===0)
    assert(centro[0]-foro[0]>.25 && centro[0]-foro[0]<.65)
  }
}
// Proiezione obliqua: la fase scompare lungo il filo senza cancellare la fila.
assert.deepEqual(puntoTuta(0,0,3.6,.15,2),puntoTuta(0,1.8,3.6,.15,2))
assert.equal(puntoTuta(0,0,3.6,.15,2)[0],.74)
assert.equal(puntoTuta(0,1.8,3.6,4,.15)[0],0)
