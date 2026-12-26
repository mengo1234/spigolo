// node prove/voci.mjs — coda, cancellazioni asincrone, fonti locali e voci di passaggio.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Voce, segmenti } from '../src/voce.js'
import { Incisioni, canaleMusica } from '../src/incisioni.js'
import { coppia, proiezione } from '../src/voci-vicine.js'
import indice from '../src/battute-incise.json' with { type: 'json' }
import { DIFETTI } from '../src/maestro.js'

const ok = s => console.log('ok',s)
const scene = indice.scene
const pacchi = new Set()
for (const [k,v] of Object.entries(indice.frasi)) {
  if (/^(maestro|ritmo)-/.test(v[0][0])) assert.ok(v.length >= 4,k)
  assert.equal(new Set(v.map(t => t.join('|'))).size,v.length)
  for (const [nome, da, durata] of v) { assert.ok(da >= 0 && durata > .18); pacchi.add(nome) }
}
for (const difetto of Object.values(DIFETTI)) for (const s of [-1,0,1]) {
  const chiave = difetto.voce(s,{manoS:{alta:s},manoD:{alta:0}})
  assert.ok(indice.frasi[chiave],chiave)
}
for (const z of ['pista','terrazza']) {
  assert.ok(scene[z].length >= 4)
  for (const coppia of scene[z]) {
    assert.equal(coppia.length,2)
    for (const [nome] of coppia) assert.equal(nome,z)
  }
  pacchi.add(z)
}
for (const nome of pacchi) for (const ext of ['ogg','m4a']) {
  const b = readFileSync(new URL('../public/voci/' + nome + '.' + ext, import.meta.url))
  assert.equal(ext === 'ogg' ? b.toString('ascii',0,4) : b.toString('ascii',4,8), ext === 'ogg' ? 'OggS' : 'ftyp')
}
ok('Quattro varianti per ogni correzione, due formati per ogni traccia')

const dette = [], partite = []
globalThis.speechSynthesis = { speak(u) { dette.push(u) }, cancel(){}, getVoices(){return []} }
globalThis.SpeechSynthesisUtterance = class { constructor(t){this.text=t} }
const parametro = () => ({ value:1, cancelScheduledValues(){}, setTargetAtTime(v){this.value=v} })
const nodo = () => ({ connect(n) { return n }, disconnect(){}, gain:parametro(), pan:parametro(), frequency:parametro(), playbackRate:parametro() })
const c = {
  currentTime: 0, state:'running',
  createGain:nodo, createBiquadFilter:nodo, createStereoPanner:nodo,
  createBufferSource:() => ({...nodo(), start(t,da,durata){ this.t = t; this.da = da; this.durata = durata; partite.push(this) }, stop(){this.fermata=true} }),
  decodeAudioData:async b => {assert.ok(b.byteLength); return b},
}
const suono = { c, g:nodo(), fine:nodo() }, musica = canaleMusica(c,suono.g)
const v = new Voce(suono)
const comando = 'Alza il petto'
for (const nome of pacchi) v.banca.pronte.set(nome,{})
for(const [inizio,k] of [['Ultime forze: ','Ultime forze'],['Toh, una caramella in tasca! Ancora due minuti: ','Caramella']]){
  for (const dove of ['il rifugio è a 50 metri','il rifugio è a 950 metri','il rifugio è a 1 chilometri','il rifugio è a 4,9 chilometri','cerca un rifugio']) {
    assert.deepEqual(segmenti(inizio+dove),[k,dove])
    const p = v.di(inizio+dove)
    const [prima,seconda]=partite.slice(-2)
    assert.equal(seconda.t,prima.t+prima.durata+.075)
    prima.onended()
    assert.ok(v.ora)
    seconda.onended()
    await p
    assert.equal(v.ora,null)
  }
}
assert.deepEqual(segmenti('Ultime forze: il rifugio è a 12345 metri'),[])
const interruzione=v.di('Ultime forze: il rifugio è a 300 metri')
v.zitto()
await interruzione
assert.ok(partite.slice(-2).every(t=>t.fermata))
ok('Distanze composte, orologio audio, stop anche della parte programmata')
let precedente
for (let i=0;i<32;i++) {
  const p = v.di(comando), s=partite.at(-1)
  assert.notEqual(s.da,precedente)
  precedente = s.da
  assert.equal(musica.gain.value,.3)
  s.onended()
  await p
  assert.equal(musica.gain.value,1)
}
assert.equal(dette.length,0)
ok('Attacco immediato senza sintesi, mai due varianti identiche di fila, musica attenuata e ripristinata')
const prima = v.di('Ehi!',{forza:false}), seconda = v.di(comando)
await prima
const interrotta = partite.at(-1)
const terza = v.di('Valanga! Attento!')
await seconda
assert.ok(interrotta.fermata)
interrotta.onended()
assert.equal(v.ora.testo,'Valanga! Attento!')
const quarta = v.di('Pausa',{forza:false})
assert.equal(dette.length,2)
dette.at(-1).onend()
await terza
assert.equal(dette.at(-1).text,'Pausa')
v.accesa = false
await quarta
assert.equal(v.ora,null)
assert.equal(v.coda.length,0)
v.accesa = true
ok('Priorità, annullamento, coda e silenzio chiudono anche le promesse dei dialoghi')

let sblocca
const banco = new Incisioni(suono)
let chiamate = 0
globalThis.fetch = async () => ({ ok: ++chiamate>1, arrayBuffer: async () => new ArrayBuffer(4) })
const b1 = banco.carica('pista'), b2 = banco.carica('pista')
assert.equal(b1,b2)
await b1
assert.equal(chiamate,2)
assert.ok(banco.pronte.get('pista'))
v.banca.pronte.clear()
v.banca.carica = () => new Promise(r=>{sblocca=r})
const primaDelCambio = v.di(comando)
v.zitto()
await primaDelCambio
sblocca()
await Promise.resolve()
assert.equal(v.ora,null)
assert.equal(dette.length,3)
v.banca.carica = async()=>null
const manca = v.di(comando)
await new Promise(r=>setImmediate(r))
assert.equal(dette.length,4)
dette.at(-1).onend()
await manca
ok('Download unico, cambio di formato, nessuna voce tardiva dopo uscita e riserva telefonica')
const camera = { position:{x:0,z:0}, matrixWorld:{elements:[1,0,0,0,0,1,0,0,0,0,1]} }
const d={x:0,z:0}, a={x:-3,z:-2,stato:'fermo',vivo:true}, b={...a,x:-2}
const S={d,giro:{},R:{extra:{}},gente:{lista:[a,b]}}
assert.ok(proiezione(a,d,camera).pan<0)
assert.ok(proiezione({...a,x:13},d,camera).pan>0)
assert.equal(proiezione({...a,x:31},d,camera).volume,0)
assert.ok(proiezione(a,d,camera).taglio>proiezione({...a,z:2},d,camera).taglio)
assert.equal(coppia(S).zona,'pista')
a.bimbo=true
assert.equal(coppia(S),null)
a.bimbo=false
a.parla=-.02
assert.equal(coppia(S).zona,'pista')
v.banca.pronte.set('pista',{})
v.intorno(S,camera,1)
const conversazione = partite.at(-1)
conversazione.onended()
v.intorno(S,camera,1)
assert.notEqual(partite.at(-1),conversazione)
const risposta = partite.at(-1)
v.di('Pausa')
assert.ok(risposta.fermata)
assert.equal(v.vicine.risposta,null)
v.zitto()
ok('Due persone, domanda e risposta, direzione, distanza e interruzione')

const memoria = new Incisioni(suono)
memoria.fisse.add('maestro-0')
await memoria.carica('maestro-0')
for(let i=0;i<5;i++) await memoria.carica('distanza-'+i)
assert.equal(memoria.pronte.size,5)
assert.equal(memoria.pronte.has('distanza-0'),false)
assert.equal(memoria.pronte.has('maestro-0'),true)
ok('Le zone più vecchie escono dalla RAM, le correzioni restano')

const { legaLabbra, labbra } = await import('../src/labbra-voce.js')
const detto = { t:.1, dura:1.6, testo:'Ah, sì!' }
const onda = new Float32Array(48000)
onda.fill(.14,24000,30000)
const stacca = legaLabbra(detto,c,{sampleRate:24000,getChannelData:()=>onda},['prova',1,1])
assert.equal(labbra(detto).apertura,1)
c.currentTime=.5
assert.equal(labbra(detto).apertura,0)
assert.equal(labbra(detto).fase,.5)
stacca()
assert.equal(labbra(detto),null)
ok('Le labbra seguono il taglio audio e si chiudono nelle pause')
