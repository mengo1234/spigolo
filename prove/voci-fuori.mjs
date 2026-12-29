// node prove/voci-fuori.mjs. Nessun dispositivo audio né browser.
// Gli eventi, i ritardi, i tagli, la regia e il movimento labiale sono quelli del gioco.
import assert from 'node:assert/strict'
import { alTavolo, proiezione } from '../src/voci-vicine.js'
import { Incisioni } from '../src/incisioni.js'
import { voceDi } from '../src/voci-gente.js'
import { accento, interprete, registro } from '../src/cast-voci.js'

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
const voci = new Incisioni({c,fine:nodo()})
function prepara([nome]){
  if (!voci.pronte.has(nome)) voci.pronte.set(nome,{...buffer,nome})
  voci.ricorda(nome)
}
const dietro=proiezione({x:0,z:20},d,camera)
assert.ok(dietro.volume>0 && dietro.taglio>2450)
assert.ok(dietro.taglio<proiezione({x:0,z:-20},d,camera).taglio)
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
console.log('OK · davanti e dietro, 6 profili, accenti e pause fra due pezzi')

// Il palco è lontano dall'origine e ruotato. Le stesse coordinate locali sul
// palco sbagliato non devono far parlare il commensale del rifugio vicino.
const G={matrixWorld:{elements:[0,0,-1,0,0,1,0,0,1,0,0,0,2340,1840,840,1]}}
Object.assign(d,{x:2340,z:831})
const chi={ruolo:'festa',fum:{visible:true,userData:{fino:2},parent:G},x:2,z:3}
const corpo={x:2,z:3}, rif={x:2343,z:838,stato:'festa'}
const ospite={corpo,rif,spec:{},d:{},seme:3}
const festa={persone:{gruppi:[{G:{},gente:[{corpo,rif:{x:0,z:0},spec:{}}]},{G,pronto:true,gente:[ospite]}]}}
for(const [seme,donna] of [[0,false],[1,false],[2,true],[3,true]]){
  ospite.spec={donna};ospite.seme=seme
  const p=alTavolo(chi,festa), voce=voceDi({...p,persona:{...ospite}})
  assert.equal(p.persona,ospite)
  assert.ok(/^g[13][mf]$/.test(voce)&&voce.endsWith(donna?'f':'m'),voce)
  assert.equal(proiezione(p,d,camera).r,Math.hypot(3,7))
  assert.ok(proiezione(p,d,camera).pan>0)
  rif.x-=6
  assert.ok(proiezione(p,d,camera).pan<0,'segue il corpo')
  rif.x+=6
  assert.equal(chi.x,2)
}
console.log('OK · al rifugio parla il commensale giusto, dal suo posto e con la sua voce')
