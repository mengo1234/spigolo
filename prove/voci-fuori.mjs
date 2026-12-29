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
    assert.ok(Math.abs(labbra(a).fase-.2/f.durata)<.005) // non esatta: la bocca segue la cadenza della voce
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

// Il palco è lontano dall'origine e ruotato. Le stesse coordinate locali sul
// palco sbagliato non devono far parlare il commensale del rifugio vicino.
delete S.R.extra.azione
const G={matrixWorld:{elements:[0,0,-1,0,0,1,0,0,1,0,0,0,2340,1840,840,1]}}
Object.assign(d,{x:2340,z:831})
const fum={visible:true,userData:{fino:2},parent:G}
const chi={ruolo:'festa',fum,x:2,z:3}
const corpo={x:2,z:3}, rif={x:2343,z:838,stato:'festa'}
const ospite={corpo,rif,spec:{}}
const gruppo={G,pronto:true,gente:[ospite]}
S.R.extra.festa={persone:{gruppi:[{G:{},gente:[{corpo,rif:{x:0,z:0},spec:{}}]},gruppo]}}
const tavolo=testi.filter(t=>t.chiave?.startsWith('festa/') && !t.pacco.startsWith('storia26-'))
assert.equal(tavolo.length,12)
for(const [id,donna,ruolo] of [[0,false,'tavolo-M5'],[1,false,'tavolo-M4'],[2,true,'festa'],[3,true,'tavolo-F1']]){
  rif.id=id;ospite.spec.donna=donna
  for(const {testo} of tavolo){
    const taglio=F[ruolo+'/'+testo][0]
    prepara(taglio)
    const v=new VociVicine(voci,dati.scene,{},F)
    v.fumetto(chi,testo)
    v.passo(S,camera,.016,false)
    const q=v.inVoce
    assert.equal(q.fonte.s.buffer.nome,taglio[0])
    assert.equal(q.fonte.s.da,taglio[1])
    assert.equal(q.r,Math.hypot(3,7))
    assert.ok(labbra(rif)?.apertura>0)
    rif.x-=6
    v.passo(S,camera,.016,false)
    assert.ok(q.stereo.pan.value<0)
    rif.x+=6
    v.ferma()
    assert.equal(labbra(rif),null)
    assert.equal(chi.x,2)
  }
}
const allerta=testi.filter(t=>t.pacco==='servizio-M3')
assert.equal(allerta.length,16)
S.R.extra.azione={carabinieri:{caccia:{stelle:2}}}
for(const {testo} of allerta) for(const [i,timbro] of [[0,'M3'],[1,'M4']]){
  const n={i,preso:{},servizio:true,x:2340,z:842,parla:2,vivo:true}
  const v=new VociVicine(voci,dati.scene,{},F), taglio=F['servizio-'+timbro+'/'+testo][0]
  prepara(taglio)
  v.fumetto(n,testo)
  v.passo(S,camera,.016,false)
  const {s,durata}=v.inVoce.fonte
  assert.equal(s.buffer.nome,taglio[0])
  assert.equal(s.da,taglio[1])
  assert.ok(durata < (testo==='Basta, si fermi.' || testo==='Si fermi!' ? 1.4 : 2.2),testo)
  assert.ok(Math.max(...s.detune.curva)-Math.min(...s.detune.curva)>125)
  v.ferma()
}
console.log('OK · 48 battute al rifugio, labbra e posizione reale, 32 interventi in servizio')
