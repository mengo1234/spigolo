// node prove/identita-voci.mjs
import assert from 'node:assert/strict'
import { registro, interprete, profilo, timbro, presaScena } from '../src/profili-voci.js'
import { cadenza } from '../src/cadenza-voci.js'
import { coppia, VociVicine } from '../src/voci-vicine.js'
import { Incisioni } from '../src/incisioni.js'
import { labbra } from '../src/labbra-voce.js'
import dati from '../src/battute-incise.json' with {type:'json'}
import testi from './testi-voce.json' with {type:'json'}

const identita = new Set(), toni = new Set(), passi = new Set(), colori = new Set()
function verifica(id){
  const p = profilo(id)
  assert.ok(Math.abs(p.tono)<130 && Math.abs(p.passo-1)<.056)
  assert.ok(Math.abs(p.calore)<3.6 && Math.abs(p.presenza)<3)
  identita.add(id); toni.add(p.tono); passi.add(p.passo); colori.add(p.centro)
}
for (let i=0;i<1000;i++) {
  const id=registro({i,ruolo:'gruppo',rango:i%2})
  assert.equal(id,registro({i,ruolo:'scia',rango:3,x:31,z:800,gruppo:{capo:{i:17}}}))
  verifica(id)
}
for (let i=0;i<10;i++) verifica(registro({i,servizio:true}))
for (let i=0;i<15;i++) verifica(interprete('banco-'+i%5,0,'locale-'+i))
for (const v of [identita,toni,passi,colori]) assert.equal(v.size,1025)
for (const nome of ['maestro-0','ritmo-1','aiuto-1','voto','lezioni','partenza','piste-gara']) assert.equal(interprete(nome),undefined)
const attori=new Map(), sei=new Set()
for(const r of testi) {
  // i sei passanti hanno già il timbro nella presa: il gioco non deve ritoccarlo, o parlerebbero con due voci
  if (/^(incontri|incarichi|misure|inviti)-(luca|marta|samuel|otto|nives|jonas)\b/.test(r.pacco)) { assert.equal(interprete(r.pacco),undefined,r.chiave); sei.add(r.personaggio); continue }
  if (!/^(incontri-|incarichi-|misure-|inviti-|rivali-|riprese|soccorritori|imprevisti|toni-|greta-|fumagalli-|sepp-|milo-|volpe-|cardamone-|rudi-)/.test(r.pacco) || r.pacco==='rivali-pista') continue
  for (const [nome,da] of dati.frasi[r.chiave]){
    const id=interprete(nome,da)
    assert.notEqual(id,undefined,r.chiave)
    if (attori.has(r.personaggio)) assert.equal(id,attori.get(r.personaggio),r.chiave)
    attori.set(r.personaggio,id)
  }
}
assert.equal(new Set(attori.values()).size,attori.size)
assert.equal(sei.size,6)
console.log('OK · 1025 profili individuali,',attori.size,'personaggi riconosciuti tra incontri, missioni, numeri e gare')

const param=()=>({setValueCurveAtTime(curva,t,durata){Object.assign(this,{curva,t,durata})},setTargetAtTime(v){this.value=v},cancelScheduledValues(){}})
const nodo=()=>({set buffer(x){assert.ok(!this.b);this.b=x},get buffer(){return this.b},connect(n){return n},disconnect(){},gain:param(),pan:param(),frequency:param(),Q:param(),delayTime:param(),detune:param(),playbackRate:param(),start(t,da,durata){Object.assign(this,{t,da,durata})},stop(){}})
const c={state:'running',currentTime:3,createBufferSource:nodo,createGain:nodo,createBiquadFilter:nodo,createDelay:nodo,createStereoPanner:nodo,
  createBuffer(_,n,sampleRate){const y=new Float32Array(n);return {getChannelData:()=>y,sampleRate}}}
const b=c.createBuffer(1,24000*80,24000), onda=b.getChannelData(0)
for(let i=0;i<onda.length;i++) onda[i]=.16*Math.sin(i*Math.PI*2*203/24000)
const prec=onda.slice()
for (const passo of [.91,.955,1.04,1.09]){
  const reso=cadenza(c,b,['prova',4,2],passo), y=reso.buffer.getChannelData(0)
  assert.ok(Math.abs(y.length*passo-48000)<1)
  let cime=0
  for(let i=1;i<y.length;i++){
    if(y[i-1]<0&&y[i]>=0)cime++
    assert.ok(Math.abs(y[i]-y[i-1])<.012)
  }
  assert.ok(Math.abs(cime*24000/y.length-203)<1.6,'una cadenza diversa mantiene la nota')
}
assert.deepEqual(prec,onda,'il campione aggregato resta intatto')
console.log('OK · cadenza indipendente tra 91 e 109%, altezza a 203 Hz, nessuno stacco')
const banca=new Incisioni({c,fine:nodo()})
banca.pronte.set('toni-0',b)
const f=banca.crea(['toni-0',8,2],interprete('toni-0'),'Una pista?')
assert.equal(f.taglio[1],0)
assert.notEqual(f.s.buffer,b)
assert.equal(f.s.detune.durata,f.durata)

let verifiche=0
for(const zona of ['pista','terrazza']){
  const originali=testi.filter(t=>t.pacco===zona)
  for(const [i,r] of originali.entries()) for(const parte of [0,1]){
    const taglio=presaScena(dati.frasi,zona,i,r.voce[0],parte,dati.scene[zona][i>>1][i%2])
    const presa=taglio[0]===zona?r:testi.find(t=>t.chiave===taglio[0]+'/'+i)
    assert.equal(presa.testo,r.testo)
    assert.equal(presa.lingua,r.lingua)
    assert.equal(presa.voce,timbro(zona,r.voce[0],parte),zona+' '+r.testo)
    verifiche++
  }
}
assert.equal(verifiche,112)
function costruisci(id){
  const g={pronto:true,gente:[]}
  for(let i=0;i<2;i++)g.gente.push({gruppo:g,seme:i+427,spec:{donna:i===1},d:{fa:'parla'},
    corpo:{x:i,z:0},rif:{rifugio:'stube',stato:'festa',id:id+i,x:i+1,z:-2}})
  return g
}
const d={x:0,z:0}, camera={position:d,matrixWorld:{elements:[1,0,0,0,0,1,0,0,0,0,1]}}
function stanza(g){return {giro:{},d,R:{extra:{festa:{persone:{gruppi:[g]}}}}}}
const S=stanza(costruisci(100)), p=coppia(S)
assert.deepEqual(coppia(stanza(costruisci(243))).parti,p.parti,'ricaricando la zona la voce resta identica')
const v=new VociVicine(banca,dati.scene,dati.coppie,dati.frasi)
banca.carica=async nome=>{banca.pronte.set(nome,b)}
for(let i=0;i<12;i++){
  v.ritardo=0; v.passo(S,camera,1,false)
  if(!v.inVoce)v.passo(S,camera,1,false)
  const {fonte,p:chi}=v.inVoce
  const parte=p.parti[chi===p.a?0:1]
  assert.equal(fonte.ritmo,2**(profilo(parte).tono/1200))
  assert.equal(v.risposta.parte,p.parti[chi===p.a?1:0])
  c.currentTime+=fonte.durata/2
  assert.ok(Math.abs(labbra(chi).fase-.5)<.015) // la bocca segue la cadenza della voce: a metà tempo è a metà frase, meno dell'1%
  fonte.s.onended()
  v.passo(S,camera,1,false)
  v.inVoce.fonte.s.onended()
}
console.log('OK · 112 ruoli dei 28 scambi, 12 conversazioni e labbra sincronizzate dopo la ricarica')
