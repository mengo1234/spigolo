// node prove/giacche-pista.mjs. Usa le due giacche cucite dai file del gioco,
// la tavolozza delle sagome leggere e gli shader con le ferite già collegate.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { ShaderLib } from 'three'
import { officina as F, materialeGente } from '../src/folla.js'
import { vesti, tinteggia } from '../src/persone-guardaroba.js'
import { coloriPista, rinforziSagoma } from '../src/giacche-pista.js'
import * as K from '../src/persone-corpo.js'
import '../src/ferite-ossa.js'

const rete=globalThis.fetch
try {
  globalThis.fetch=async f=>new Response(await readFile('public'+f))
  await K.carica()
} finally { globalThis.fetch=rete }

const posto=K.POSTO
const t=slot=>K.datiTinte.subarray(4*slot,4*(slot+1))
const rgb=slot=>t(slot)[0]*65536+t(slot)[1]*256+t(slot)[2]
const fantasie=new Set()
let perdute=0
for(let i=0;i<997;i++){
  const p=F.vestito(i*5+2)
  const s=vesti('sciatore',i*7+3,{casco:true})
  const busto=k=>F.tinta(p,F.PARTE.busto*64+k).getHex()
  const a=busto(4), b=busto(10), c=busto(8)
  for(const [k,h] of [a,b,c,c].entries())s.tinte.push([posto.sopra+k,h,.62])
  // Prima dell'aggancio erano disponibili soltanto le tre tinte
  // ricavate da un campione di petto, giromanica e sprone.
  if(Array.from({length:10},(_,k)=>busto(k+2)).some(x=>![a,b,c].includes(x)))perdute++
  tinteggia(s,0)
  // alle feste la giacca ha già il suo modello: in pista vince quello della persona
  const prima=K.datiTinte.slice(0,256)
  coloriPista(s,p,posto)
  tinteggia(s,0)
  const firma=t(posto.viso+4)[3]-1
  assert.equal(firma,p.fantasia+(p.stampa?7:0)) // da 7 in su: lo stesso modello, stampato
  fantasie.add(firma)
  for(const [k,h] of [[0,p.giacca],[1,p.secondo],[3,p.terzo]])
    assert.equal(rgb(posto.sopra+k),parseInt(h.slice(1),16))
  for(let k=0;k<256;k++)if(![15,16,18,29].includes(k>>2)&&k!==239)
    assert.equal(K.datiTinte[k],prima[k],'cambiato un canale estraneo alla giacca')
  assert.equal(t(posto.gambe+4)[3]-1,p.calzone) // 29: il taglio dei calzoni, e solo quello
}
assert.equal(fantasie.size,14)
assert(perdute>0)
console.log('997 tavolozze. Fantasie ricostruibili',fantasie.size,'campioni incompleti prima',perdute)

const misure=[]
for(const n of ['giacca','piumino']) for(const l of [0,1]){
  const disegno=n==='piumino'?K.DISEGNO.trapunta:K.DISEGNO.liscio
  const forma=vesti('sciatore',0,{casco:true}).forma
  const g=K.cuci([{riga:0,capi:[{n,posto:posto.sopra,disegno}],forma}],l)
  const {uvp,chi,position}=g.attributes
  let maniche=0,busto=0,zip=0,misti=0
  for(let i=0;i<position.count;i++){
    const strato=chi.getZ(i)%16
    if(strato===13) { zip++; continue }
    assert(strato===0||strato===1)
    assert.equal(chi.getX(i),posto.sopra)
    const v=uvp.getY(i)
    assert(v<.635||v>.664)
    if(v>.645)maniche++
    else busto++
  }
  for(let i=0;i<g.index.count;i+=3){
    const j=g.index.getX(i)
    if(chi.getZ(j)%16===13)continue
    for(let k=1;k<3;k++)if((uvp.getY(j)>.645)!==(uvp.getY(g.index.getX(i+k))>.645))misti++
  }
  assert.equal(misti,0,'triangolo fra una manica e il busto')
  assert(maniche>350 && busto>700 && (l || zip>2000))
  misure.push({n,l,busto,maniche,zip,triangoli:g.index.count/3})
  g.dispose()
}
console.table(misure)
function shader(m){
  const s={...ShaderLib.standard,uniforms:{}}
  m.onBeforeCompile(s)
  assert(!s.vertexShader.includes('undefined')&&!s.fragmentShader.includes('undefined'))
  return s
}
const s=shader(K.materiale().m), corpo=s.fragmentShader
assert(corpo.includes('strato < 2 && vChi.x == 15. && (tipo == 0 || tipo == 15)'))
assert(corpo.indexOf('giaccaNeve(col')>0)
assert(corpo.indexOf('ferite(vRest)')>corpo.indexOf('giaccaNeve(col'))
assert(corpo.includes('gOcc, .35)')&&corpo.includes('vec3 su = normalize((viewMatrix'))
const lontano=shader(F.materialePersona(F.vestito(42)))
assert(lontano.vertexShader.includes('abito && lucido==0.'))
const f=lontano.fragmentShader
assert(f.includes('ferite(vRiposo)') && f.includes('roughnessFactor=.834'))
assert(f.indexOf('roughnessFactor=.834')<f.indexOf('roughnessFactor=mix(roughnessFactor'))
assert(f.includes('metalnessFactor=vL>1.5?.75:0.'))
const statica=shader(materialeGente)
assert(statica.fragmentShader.includes('roughnessFactor=.834'))
assert(!statica.fragmentShader.includes('fer.x'))
for(const shader of [s,statica,lontano]){
  assert.equal(shader.fragmentShader.split('void luceStoffa(').length,2)
  assert.equal(shader.fragmentShader.split('luceStoffa(reflectedLight,').length,2)
}
// Nessuna trasformazione dell'atlante deve rimanere attiva per le
// sezioni successive, comprese le lenti e i disegni di sci e tavole.
let pil = 0, gradienti=0
const ok=(...args)=>assert(args.every(Number.isFinite))
const ctx={save(){pil++},restore(){assert(pil-->0)},translate:ok,scale:ok,rotate:ok,fillRect:ok,
  createRadialGradient(...a){ok(...a);gradienti++;return {addColorStop(){}}}}
for(const manica of [false,true]){rinforziSagoma(ctx,manica);assert.equal(pil,0)}
assert(gradienti>0&&gradienti<=100)
console.log('Gradienti in fase di preparazione',gradienti,'nessuna nuova mappa')
