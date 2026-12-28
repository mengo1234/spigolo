// node prove/voci-fuori.mjs. Nessun dispositivo audio né browser.
// Gli eventi, i ritardi, i tagli, la regia e il movimento labiale sono quelli del gioco.
import assert from 'node:assert/strict'
import { SCAMBI } from '../src/frasi.js'
import { VociVicine, proiezione } from '../src/voci-vicine.js'
import { Incisioni } from '../src/incisioni.js'
import { labbra } from '../src/labbra-voce.js'
import { accento, interprete, registro } from '../src/cast-voci.js'
import dati from '../src/battute-incise.json' with {type:'json'}
import testi from './testi-voce.json' with {type:'json'}

const param = () => ({
  setTargetAtTime(v){ this.value=v },
  cancelScheduledValues(){},
  setValueCurveAtTime(curva,t,durata){ Object.assign(this,{curva,t,durata}) }
})
const nodo = () => ({
  connect(n){return n}, disconnect(){},
  gain:param(), frequency:param(), Q:param(), pan:param(), delayTime:param(),
  playbackRate:param(), detune:param(),
  start(t,da,durata){Object.assign(this,{t,da,durata})}, stop(){this.ferma=true}
})
const c = {
  currentTime:10, state:'running',
  createGain:nodo, createDelay:nodo, createBiquadFilter:nodo,
  createStereoPanner:nodo, createBufferSource:nodo
}
const onda = new Float32Array(24000*60)
onda.fill(.12)
const buffer = {sampleRate:24000,getChannelData:()=>onda}
const d = {x:0,z:0}, camera = {position:d,matrixWorld:{elements:[1,0,0,0,0,1,0,0,0,0,1]}}
const S = {giro:{},d,R:{extra:{}}}
const voci = new Incisioni({c,fine:nodo()})
function prepara([nome]){
  if (!voci.pronte.has(nome)) voci.pronte.set(nome,{...buffer,nome})
  voci.ricorda(nome)
}
function attore(rango,donna,gruppo){
  return {rango,gruppo,stoffa:{donna},vivo:true,stato:'fermo',parla:2.5,g:{visible:false},x:rango?1:-1,z:12}
}
const F = dati.frasi
let contati=0
for(const [,domanda,risposta] of [...SCAMBI.amici,...SCAMBI.coppia]){
  if(!F['compagno-M/'+domanda])continue
  for(const lato of ['M','F']) for(const rango of [0,1]){
    const gruppo={}
    const a=attore(rango,lato==='F',gruppo), b=attore(1-rango,lato==='F',gruppo)
    const v=new VociVicine(voci,dati.scene,{},F)
    const primo=F[(rango?'compagno-':'pista-')+lato+'/'+domanda][0]
    const secondo=F[(rango?'pista-':'compagno-')+lato+'/'+risposta][0]
    prepara(primo);prepara(secondo)
    v.fumetto(a,domanda)
    gruppo.battute=[{n:b,testo:risposta,t:2.4}]
    v.passo(S,camera,.016,false)
    const f=v.inVoce.fonte
    assert.equal(f.s.buffer.nome,primo[0])
    assert.equal(f.s.da,primo[1])
    assert.equal(v.prossima.n,b)
    c.currentTime+=.2
    assert.ok(Math.abs(labbra(a).fase-.2/f.durata)<1e-5)
    v.fumetto({...b},risposta)
    assert.equal(v.avviso,null,'nessun altro può intromettersi')
    c.currentTime+=2.2
    if(!rango) f.s.onended()
    gruppo.battute=null
    v.fumetto(b,risposta)
    v.passo(S,camera,.016,false)
    if(rango)assert.equal(f.s.ferma,true,'la presa lunga sfuma quando arriva la replica')
    assert.equal(v.inVoce.p,b)
    const g=v.inVoce.fonte
    assert.equal(g.s.buffer.nome,secondo[0])
    assert.equal(g.s.da,secondo[1])
    assert.notEqual(f.ritmo,g.ritmo)
    assert.equal(labbra(a),null)
    v.passo(S,camera,.016,true)
    assert.equal(v.inVoce,null,'il maestro può interrompere entrambi')
    assert.equal(labbra(b),null)
    contati++
  }
}
assert.equal(contati,36)
const dietro=proiezione({x:0,z:20},d,camera)
assert.ok(dietro.volume>0 && dietro.taglio>2450)
assert.ok(dietro.taglio<proiezione({x:0,z:-20},d,camera).taglio)
for(const testo of ['Via dalla strada! Andate a est!','Liberate la strada! Verso ovest!']){
  const ordini=F['agente/'+testo]
  assert.equal(new Set(testi.filter(r=>r.chiave==='agente/'+testo).map(r=>r.voce)).size,2)
  S.R.extra.azione={carabinieri:{caccia:{stelle:2}}}
  for(const rango of [0,1]){
    const p={...attore(rango,false),ruolo:'pattuglia',z:31}
    const v=new VociVicine(voci,dati.scene,{},F)
    prepara(ordini[rango])
    v.fumetto(p,testo)
    v.passo(S,camera,.016,false)
    assert.equal(v.inVoce.fonte.s.da,ordini[rango][1])
    v.ferma()
  }
}
const ruoli=new Set()
for(let i=0;i<6;i++){
  const parte=registro({i})
  const {curva,ritmo}=accento(buffer,['voce',0,1],'Tutto bene?',parte)
  const media=curva.reduce((s,v,j)=>s+2**(v/1200)*(j===0||j===48?.5:1),0)/48
  assert.ok(Math.abs(media-ritmo)<.00001)
  assert.ok(curva[40]>curva[20])
  assert.ok(accento(buffer,['voce',0,1],'Via!',parte).curva[40]<curva[20])
  ruoli.add(ritmo)
}
assert.equal(ruoli.size,6)
assert.notEqual(interprete('incarichi-toni-1'),interprete('incarichi-otto-1'))
const t=['banco-0',0,1]
prepara(t)
const {tratti}=voci.sequenza([t,t],nodo(),()=>{},'Benvenuto!')
assert.ok(Math.abs(tratti[1].quando-tratti[0].quando-1/tratti[0].ritmo-.075)<1e-5)
console.log('OK · 36 dialoghi alle spalle, 4 ordini a 31 m, 6 profili, labbra, accenti e cambio turno')
