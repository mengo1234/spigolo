// node prove/voci.mjs — coda, cancellazioni asincrone, fonti locali e voci di passaggio.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Voce, segmenti } from '../src/voce.js'
import { Incisioni, canaleMusica } from '../src/incisioni.js'
import { coppia, proiezione } from '../src/voci-vicine.js'
import indice from '../src/battute-incise.json' with { type: 'json' }
import { DIFETTI } from '../src/maestro.js'

const ok = s => console.log('ok',s)
const copione = JSON.parse(readFileSync(new URL('./testi-voce.json',import.meta.url)))
const crediti = readFileSync(new URL('../CREDITI_AUDIO.md',import.meta.url),'utf8')
assert.equal(new Set(copione.map(r=>r.id)).size,copione.length)
const scene = indice.scene
const tagli = [...Object.values(indice.frasi).flat(),...Object.values(scene).flat(2)]
assert.equal(tagli.length,copione.length)
for (const k of Object.keys(indice.frasi)) {
  const parti = copione.filter(r=>r.chiave===k)
  assert.deepEqual(parti.map(r=>r.pacco),indice.frasi[k].map(t=>t[0]),k)
}
for (const [zona,l] of Object.entries(scene)) {
  const attori = copione.filter(r=>r.pacco===zona)
  assert.equal(attori.length,2*l.length)
  for(const [i,c] of indice.coppie[zona].entries()) assert.equal(c,attori[i*2].voce[0]+attori[i*2+1].voce[0])
}
ok(copione.length+' tagli, chiavi e ruoli allineati al copione')
const pacchi = new Set()
for (const [k,v] of Object.entries(indice.frasi)) {
  if (/^(maestro|ritmo|aiuto|lode)-/.test(v[0][0])) assert.ok(v.length >= 4,k)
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
  assert.ok(crediti.includes(nome+'.'+ext),nome)
  const b = readFileSync(new URL('../public/voci/' + nome + '.' + ext, import.meta.url))
  assert.equal(ext === 'ogg' ? b.toString('ascii',0,4) : b.toString('ascii',4,8), ext === 'ogg' ? 'OggS' : 'ftyp')
}
ok('Quattro varianti per ogni correzione, due formati per ogni traccia')

const dette = [], partite = []
globalThis.speechSynthesis = { speak(u) { dette.push(u) }, cancel(){}, getVoices(){return []} }
globalThis.SpeechSynthesisUtterance = class { constructor(t){this.text=t} }
const parametro = () => ({ value:1, cancelScheduledValues(){}, setTargetAtTime(v){this.value=v} })
const nodo = () => ({ connect(n) { return n }, disconnect(){}, Q:parametro(), delayTime:parametro(), gain:parametro(), pan:parametro(), frequency:parametro(), playbackRate:parametro() })
const c = {
  currentTime: 0, state:'running',
  createDelay:nodo, createGain:nodo, createBiquadFilter:nodo, createStereoPanner:nodo,
  createBufferSource:() => ({...nodo(), start(t,da,durata){ this.t = t; this.da = da; this.durata = durata; partite.push(this) }, stop(){this.fermata=true} }),
  decodeAudioData:async b => {assert.ok(b.byteLength); return b},
}
const suono = { c, g:nodo(), fine:nodo() }, musica = canaleMusica(c,suono.g)
const v = new Voce(suono)
await v.di('')
await v.di(undefined)
assert.equal(v.ora,undefined)
assert.equal(dette.length,0)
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
assert.equal(v.ora.testo,'Pausa')
assert.equal(dette.length,2)
assert.ok(indice.frasi.Pausa.some(([,da])=>da===partite.at(-1).da))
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
assert.equal(dette.length,2)
v.banca.carica = async()=>null
const manca = v.di(comando)
await new Promise(r=>setImmediate(r))
assert.equal(dette.length,3)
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

const { numeroBanco, chiaveBanco, preparaBanco } = await import('../src/voci-banco.js')
const posti = Array.from({length:10},(_,i)=>({tu:[i*20,0]}))
const vecchio = {posti,oste:{}}
const nuovo = {posti,oste:{parla(){}},qui:posti[2]}
for(const [i,posto] of posti.entries()) {
  assert.equal(numeroBanco(vecchio,posto),2*(i%3))
  assert.equal(numeroBanco(nuovo,posto),i%5)
  const l = {attiva:true,posto,banco:nuovo}
  for (const [testo,k] of [['Ciao! Il solito?','benvenuto'],['Torna presto!','saluto'],['Mahlzeit!','Mahlzeit!']]) {
    assert.equal(chiaveBanco(testo,l,indice.frasi),'banco-'+i%5+'/'+k)
  }
  assert.equal(chiaveBanco('Alza il petto',l,indice.frasi),null)
  l.attiva=false
  assert.equal(chiaveBanco('Ciao! Il solito?',l,indice.frasi),null)
}
const banca = new Incisioni(suono), richieste=[]
banca.carica = nome => richieste.push(nome)
for (const x of [-10,38]) preparaBanco({banco:nuovo},{x,z:0},banca,indice.frasi)
assert.deepEqual(richieste,['banco-2'])
ok('I cinque timbri corrispondono al banco e si preparano solo in zona')

a.stoffa = { donna:true }
b.stoffa = {}
v.vicine.ritardo=0
v.vicine.ultime.clear()
assert.equal(coppia(S).timbri,'MF')
v.intorno(S,camera,1)
const primo = v.vicine.inVoce.p
const quale = indice.scene.pista.findIndex(s=>s[0][1]===partite.at(-1).da)
assert.equal(indice.coppie.pista[quale],primo===a?'FM':'MF')
v.zitto()
const ospite=(x,donna)=>({spec:{donna},rif:{x,z:-2,stato:'festa'},d:{fa:'parla'}})
const gruppo={pronto:true,gente:[ospite(-3,false),ospite(-2,false)]}
S.R.extra.festa={posti:[{x:0,z:-2,scena:{gruppo}}]}
assert.equal(coppia(S).zona,'terrazza')
assert.equal(coppia(S).timbri,'MM')
gruppo.spaventati=true
assert.equal(coppia(S).zona,'pista')
ok('I timbri corrispondono alle persone presenti e la festa si ferma se scappano')

const { Vivo } = await import('../src/vivo.js')
const { ascoltaEventi } = await import('../src/voci-eventi.js')
const { SuoniAzione } = await import('../src/armi-suoni.js')
const mondo = new Vivo(), ordini=[]
const ricevi = {di:(testo,o)=>ordini.push([testo,o.ambiente])}
const esci = ascoltaEventi(ricevi,mondo)
for(const stelle of [1,2,3,4,5,4,3]) mondo.manda('ricercato',{stelle})
mondo.manda('manette')
mondo.manda('arresto',{multa:10})
mondo.manda('ricercato',{stelle:0})
mondo.manda('brindisi')
esci()
mondo.manda('ricercato',{stelle:1})
assert.deepEqual(ordini,[
  ['Controllo in pista','radio'],['Servono rinforzi','radio'],
  ['Lei viene con noi','valle'],['Pattuglia a valle','radio'],['Prost! Offre la casa','valle'],
])
const fineEventi=ascoltaEventi(ricevi)
new SuoniAzione({}).manette()
fineEventi()
assert.equal(ordini.length,6)
ok('Una sola radio al cambio di livello, manette sincronizzate e brindisi')

const { Oste } = await import('../src/oste.js')
const { Locanda } = await import('../src/locanda.js')
const { B } = await import('../src/movimenti.js')
const oste = Object.create(Oste.prototype)
const l = Object.assign(Object.create(Locanda.prototype), { attiva:true, posto:posti[2], banco:{posti,oste} })
const alBanco = new Voce(suono,()=>l)
l.A={voce:alBanco}
const bocca = () => {
  const corpo={T:new Float32Array(256),s:7}
  oste.parlaOra(corpo,.4)
  return corpo.T[B.bocca]
}
let pronto
alBanco.banca.carica = () => new Promise(r=>{ pronto=r })
l.dici('Ciao! Il solito?')
assert.equal(bocca(),0)
assert.equal(alBanco.ora.banco,'banco-2/benvenuto')
const dati = new Float32Array(24000*120).fill(.15)
alBanco.banca.pronte.set('banco-2',{sampleRate:24000,getChannelData:()=>dati})
pronto()
await new Promise(r=>setImmediate(r))
c.currentTime+=.2
assert.ok(bocca()>.02)
oste.parole=-1
assert.ok(bocca()>.02)
l.dici('Torna presto!')
c.currentTime+=.2
assert.ok(bocca()>.02)
alBanco.zitto()
assert.equal(bocca(),0)
alBanco.accesa=false
l.dici('Ciao! Il solito?')
assert.ok(bocca()>0)
ok('Al banco si attende il suono, si seguono pause e interruzioni e si conserva il gesto in modalità muta')

const { RIVALI, DETTI } = await import('../src/sfide-gente.js')
for (const chi of RIVALI) for (const t of Object.values(chi.detti).flat()) {
  assert.equal(indice.frasi[t]?.[0]?.[0],'rivali-'+chi.id.slice(2),chi.nome+' '+t)
}
const inGara = new Voce(suono)
inGara.banca.pronte.set('rivali-pista',{sampleRate:24000,getChannelData:()=>dati})
for(const donna of [true,false]) for(const testo of Object.values(DETTI).flat()){
  const C = { chi:{donna}, detto:{testo,t:0} }
  inGara.intorno({giro:{},R:{extra:{giochi:{sfide:{C}}}},d},camera,.05)
  const p = inGara.di(testo,{forza:false})
  const nome = 'sfida-' + (donna?'F':'M') + '/' + testo
  assert.equal(inGara.ora.sfida,nome)
  assert.equal(partite.at(-1).da,indice.frasi[nome][0][1])
  assert.ok(labbra(C.detto).apertura === 1 || labbra(C.detto).forma) // con la bocca nuova dipende dalla lettera
  partite.at(-1).onended()
  await p
  assert.equal(labbra(C.detto),null)
}
ok('Sfide, voci di tutti i rivali, timbro e bocca di chi accetta dalla pista')

const vociPista = new Voce(suono)
const rimuovi = ascoltaEventi(vociPista,mondo)
for (let i=0;i<4;i++) vociPista.banca.pronte.set('dintorni-'+i,{sampleRate:24000,getChannelData:()=>dati})
const istruttore = {vivo:true,ruolo:'maestro',parla:2.4,x:2,z:-1}
const scolaro = {vivo:true,ruolo:'allievo',capo:istruttore,i:5,x:1,z:-1}
const dintorni = {d,giro:{},R:{extra:{}},gente:{allievi:[scolaro]}}
const passo = () => vociPista.intorno(dintorni,camera,.5)
const richiama = (n,testo) => mondo.manda('fumetto',{n,testo})
const vicine = vociPista.vicine
richiama(istruttore,'Pizza! Pizza!')
passo()
assert.equal(vicine.inVoce.p,istruttore)
assert.ok(labbra(istruttore).apertura === 1 || labbra(istruttore).forma) // con la bocca nuova dipende dalla lettera
partite.at(-1).onended()
passo()
assert.equal(vicine.inVoce.p,scolaro)
assert.equal(labbra(istruttore),null)
vociPista.zitto()
assert.equal(labbra(scolaro),null)
c.currentTime+=6
scolaro.x=52
richiama(istruttore,'Tutti dietro di me!')
passo()
assert.equal(vicine.risposta,null)
// Il maestro ha frasi in molti pacchetti, gli allievi in uno solo: se manca lo si chiede, e senza si resta zitti.
{
  const banca = vociPista.banca, vera = banca.carica, ora = c.currentTime, silenzio = vicine.silenzio, traccia = {sampleRate:24000,getChannelData:()=>dati}
  const frase = 'Mani avanti, come sul manubrio.', suo = indice.frasi['istruttore/'+frase][0][0], loro = indice.frasi['allievo/1'][0][0]
  assert.notEqual(suo,loro)
  vociPista.zitto()
  for (const arriva of [false,true]) {
    const chiesti = []
    banca.carica = async nome => { chiesti.push(nome); if (arriva) banca.pronte.set(nome,traccia); return arriva ? traccia : null }
    banca.pronte.delete(loro)
    banca.pronte.set(suo,traccia)
    c.currentTime+=6
    scolaro.x=1
    richiama(istruttore,frase)
    passo()
    assert.equal(vicine.inVoce.p,istruttore)
    partite.at(-1).onended()
    passo()
    assert.deepEqual(chiesti,[loro])
    assert.equal(vicine.risposta,null)
    assert.equal(vicine.inVoce?.p ?? null,arriva ? scolaro : null)
    vociPista.zitto()
  }
  banca.carica = vera
  banca.pronte.delete(suo)
  banca.pronte.set(loro,traccia)
  Object.assign(vicine,{ultimoTesto:null,silenzio})
  c.currentTime = ora
}
const agente={preso:{},parla:2.2,x:-2,z:-2,vivo:true}
dintorni.R.extra.azione={carabinieri:{caccia:{stelle:2}}}
richiama(agente,'Alt! Carabinieri!')
passo()
assert.equal(vicine.inVoce.p,agente)
assert.ok(vicine.inVoce.stereo.pan.value<0)
agente.x=2
passo()
assert.ok(vicine.inVoce.stereo.pan.value>0)
vociPista.zitto()
richiama(agente,'Lei viene con noi')
assert.equal(vicine.avviso,null)
delete dintorni.R.extra.azione
c.currentTime+=6
const sciatore={stoffa:{donna:true},vivo:true,parla:2.6,x:0,z:-5}
richiama(sciatore,'Che neve oggi!')
passo()
assert.equal(partite.at(-1).buffer,vociPista.banca.pronte.get('dintorni-2'))
sciatore.x=40
passo()
assert.equal(vicine.inVoce,null)
vociPista.accesa=false
richiama(agente,'Fermo lì!')
assert.equal(vicine.avviso,null)
rimuovi()
ok('Risposta di un allievo vicino, ordini durante la caccia, direzione, distacco e silenzio')

for (const {aiuto,lode} of Object.values(DIFETTI)) {
  assert.equal(indice.frasi[aiuto].length,4)
  assert.ok(v.banca.fisse.has(indice.frasi[aiuto][0][0]))
  assert.equal(indice.frasi[lode].length,4)
}
for(const t of ['3','2','1','Via!','Atterra piegando le ginocchia']) assert.ok(v.banca.fisse.has(indice.frasi[t][0][0]))
for(const medaglia of ['', 'Bronzo', 'Argento', 'Oro']) {
  for(const [extra,chiave] of [['',''],[', nuovo record','Nuovo record gara'],[', hai battuto il rivale','Hai battuto il rivale']]) {
    for(const gesto of ['', 'Alza una mano per rifarla']) {
      const t=medaglia+extra+(gesto?'. '+gesto:'')
      assert.deepEqual(segmenti(t),[medaglia,chiave,gesto].filter(Boolean))
    }
  }
}
ok('Quattro aiuti e lodi per difetto, conto alla rovescia e 24 combinazioni del traguardo')

const telefono = {
  ...suono, c:null,
  avvia(){this.c={...c,state:'suspended',async resume(){this.state='running'}}},
}
const attiva = new Voce(telefono)
const riservaPrima = dette.length
attiva.banca.carica = async nome => attiva.banca.pronte.set(nome,{})
await attiva.prepara()
const inizio = attiva.di(Object.values(DIFETTI)[0].aiuto)
await new Promise(r=>setImmediate(r))
assert.ok(attiva.ora?.ferma)
assert.equal(telefono.c.state,'running')
assert.equal(dette.length,riservaPrima)
partite.at(-1).onended()
await inizio
assert.ok(!attiva.banca.fisse.has('podio'))
await attiva.banca.carica('podio')
const arrivo = attiva.di('Oro, nuovo record. Alza una mano per rifarla')
const finale = partite.slice(-3)
for(const [i,s] of finale.entries()) if(i) assert.ok(Math.abs(s.t-finale[i-1].t-finale[i-1].durata-.075)<1e-9)
finale.at(-1).onended()
await arrivo
let riattiva
telefono.c.state='suspended'
telefono.c.resume=()=>new Promise(r=>{riattiva=r})
const primaDelSuono=partite.length
const annullata=attiva.di('Via!')
attiva.zitto()
riattiva()
await annullata
await new Promise(r=>setImmediate(r))
assert.equal(partite.length,primaDelSuono)
assert.equal(dette.length,riservaPrima)
ok('Primo tocco, contesto sospeso, tre pezzi sullo stesso orologio e annullamento prima della ripresa')

const chiusure = [
  'Posizione solida. Puoi passare alla pista.',
  'Troppo breve per giudicare. Riprova una discesa intera.',
  'Discesa pulita. Nessun difetto da correggere.',
  ...Object.values(DIFETTI).map(d=>'Da migliorare per prima cosa: '+d.titolo.toLowerCase()+'.'),
  ...Array.from({length:21},(_,i)=>'Hai tenuto la posizione giusta per '+i+' secondi di fila. Il traguardo è venti.'),
]
for (let i=0;i<=100;i++) for (const frase of chiusure) {
  const chiave='Voto '+i
  assert.deepEqual(segmenti(chiave+'. '+frase),[chiave,frase])
}
assert.deepEqual(segmenti('Voto 101. '+chiusure[1]),[])
assert.deepEqual(segmenti('Voto 18. toString'),[])
ok('Voti da zero a cento, tutti i difetti e tempi da zero a venti secondi')

const { Comparsa } = await import('../src/comparse.js')
const { Dialogo } = await import('../src/dialogo.js')
const { PASSANTI } = await import('../src/personaggi.js')
const { TIPI } = await import('../src/incontri.js')
const incontro = new Voce(suono)
const interpreti = PASSANTI.filter(p=>indice.frasi[p.id+'/Io ero FERMO. Fermo!'])
assert.ok(interpreti.length)
const primaIncontro = dette.length
for(const chi of interpreti) {
  const C = new Comparsa(chi)
  const parti = copione.filter(r=>r.pacco.startsWith('incontri-'+chi.nome.toLowerCase()+'-'))
  assert.equal(parti.filter(r=>!r.pacco.includes('-neve26-')).length,68)
  assert.equal(parti.filter(r=>r.pacco.includes('-neve26-')).length,57)
  for(const r of parti) {
    assert.ok(r.chiave.startsWith(chi.id+'/'))
    incontro.banca.pronte.set(r.pacco,{sampleRate:24000,getChannelData:()=>dati})
  }
  const copioneDE = TIPI.tedesco.copione.filter(b=>Array.isArray(b))
  const D = new Dialogo([['p','Io ero FERMO. Fermo!'], ...copioneDE],{persone:{p:C}})
  while(D.riga){
    const r=D.riga, testo=r.suona.replace(/[«»“”]/g,'')
    const presa=parti.find(t=>t.chiave===chi.id+'/'+testo)
    assert.ok(presa,testo)
    const sottotitolo=incontro.sottotitolo(chi.id,r)
    assert.equal(sottotitolo,r.voce.lingua==='de'?r.testo:presa.testo)
    if(testo.startsWith('Io ero'))assert.equal(sottotitolo,chi.donna?'Io ero ferma! Ferma!':'Io ero fermo! Fermo!')
    const fine=incontro.di(testo,{...r.voce,interprete:chi.id,detto:C.detto})
    assert.equal(partite.at(-1).buffer,incontro.banca.pronte.get(presa.pacco))
    assert.equal(labbra(C.detto).pronunciato,presa.testo)
    partite.at(-1).onended()
    await fine
    assert.equal(labbra(C.detto),null)
    D.avanti()
  }
}
incontro.banca.pronte.clear()
let rifiuta
incontro.banca.carica=()=>new Promise((_,no)=>{rifiuta=no})
const tardi=incontro.di('Io ero FERMO. Fermo!',{interprete:interpreti[0].id})
incontro.zitto()
rifiuta(new Error('rete persa'))
await tardi
await new Promise(r=>setImmediate(r))
assert.equal(dette.length,primaIncontro)
ok(interpreti.length+' passanti, genere, battute in tedesco, sottotitoli, labbra e annullamento senza sintesi tardiva')

const { legaSequenza } = await import('../src/labbra-voce.js')
const fraseDoppia = { t:.2, dura:1.6 }
const saluto = new Incisioni(suono)
for (const k of ['numero','commento']) saluto.pronte.set(k,{sampleRate:24000,getChannelData:()=>dati})
const due = saluto.sequenza([['numero',1,1],['commento',2,2]],suono.fine,()=>{})
const termina = legaSequenza(fraseDoppia,c,due.tratti,['Quindici gradi.','Prova con dieci in più.'])
assert.ok(Math.abs(fraseDoppia.dura-3.625)<1e-9)
assert.equal(labbra(fraseDoppia).pronunciato,'Quindici gradi.')
c.currentTime = partite.at(-1).t-.04
assert.ok(labbra(fraseDoppia).apertura<.2) // si prepara già
c.currentTime = partite.at(-1).t+1
assert.equal(labbra(fraseDoppia).pronunciato,'Prova con dieci in più.')
assert.equal(labbra(fraseDoppia).fase,.5)
termina()
due.ferma()
assert.equal(labbra(fraseDoppia),null)
ok('La mascella si ferma nella pausa e riparte a tempo anche dalla seconda traccia')

const solo = { ...a, x:0, z:0 }
const amici = [ { ...a, x:7 }, { ...b, x:9 } ]
const fuori = {d, giro:{}, R:{extra:{}}, gente:{lista:[solo,...amici]}}
assert.equal(coppia(fuori).a,amici[0])
amici[0].gruppo={}
assert.equal(coppia(fuori),null)
amici[1].gruppo=amici[0].gruppo
assert.equal(coppia(fuori).b,amici[1])
const tavolo = { pronto:true, visto:8, gente:[ospite(5,true),ospite(4,false)] }
fuori.R.extra.festa = { posti:[], persone:{gruppi:[tavolo]} }
for (const p of tavolo.gente) p.d={fa:'siede',fa2:'parla'}
assert.equal(coppia(fuori).zona,'terrazza')
tavolo.gente[0].d.fa2='dorme'
assert.equal(coppia(fuori).zona,'pista')
tavolo.gente[0].d.fa2='ride'
const terrazza = new Voce(suono)
terrazza.banca.pronte.set('terrazza',{sampleRate:24000,getChannelData:()=>dati})
terrazza.intorno(fuori,camera,1)
const chiParla = terrazza.vicine.inVoce.p
assert.ok(tavolo.gente.some(p=>p.rif===chiParla))
assert.ok(labbra(chiParla).apertura === 1 || labbra(chiParla).forma) // con la bocca nuova dipende dalla lettera
tavolo.spaventati=true
terrazza.intorno(fuori,camera,.1)
assert.equal(labbra(chiParla),null)
assert.ok(partite.at(-1).fermata)
assert.equal(terrazza.vicine.risposta,null)
tavolo.spaventati=false
terrazza.intorno(fuori,camera,2)
partite.at(-1).onended()
const primaDellaFuga=partite.length
terrazza.vicine.risposta.b.stato='fugge'
terrazza.intorno(fuori,camera,1)
assert.equal(partite.length,primaDellaFuga)
ok('Gruppi dietro un passante solo, tavoli fuori dalle feste e silenzio quando gli ospiti scappano')

const attesa = new Voce(suono), richiesteZona = []
attesa.banca.carica=async nome=>{richiesteZona.push(nome)}
for (const chi of interpreti) {
  for (const [tipo,T] of Object.entries(TIPI)) {
    if (tipo==='veloce') continue
    const C = new Comparsa(chi,{x:60}), incontri={C,q:{tipo,T}}
    const pista={giro:{},d,R:{extra:{vivi:{H:{incontri}}}}}
    richiesteZona.length=0
    attesa.intorno(pista,camera,.1)
    assert.equal(richiesteZona.length,0)
    C.x=45
    for(let i=0;i<10;i++)attesa.intorno(pista,camera,.1)
    const attese = new Set()
    for (const caso of [0,.0011]) {
      const D=new Dialogo(T.copione,{persone:{p:C},x:{caso,tu:{cadute:1}}})
      const chiave=chi.id+'/'+D.riga.suona.replace(/[«»“”]/g,'')
      attese.add(indice.frasi[chiave][0][0])
    }
    assert.deepEqual(richiesteZona,[...attese],tipo)
  }
}
ok('Solo le tracce delle aperture effettive di ciascun passante')

for (const chi of PASSANTI) for(const testo of Object.values(DETTI).flat()){
  const C = new Comparsa(chi)
  C.dice(testo)
  inGara.intorno({giro:{},R:{extra:{giochi:{sfide:{C}}}},d},camera,.05)
  const chiave=indice.frasi[chi.id+'/'+testo] ? chi.id+'/'+testo : 'sfida-'+(chi.donna?'F':'M')+'/'+testo
  const presa=copione.find(q=>q.chiave===chiave)
  if (interpreti.includes(chi))assert.equal(presa.voce,copione.find(r=>r.personaggio===chi.nome.toLowerCase() && r.pacco.startsWith('incontri-')).voce)
  inGara.banca.pronte.set(presa.pacco,{sampleRate:24000,getChannelData:()=>dati})
  const fine=inGara.di(testo,{forza:false})
  assert.equal(partite.at(-1).buffer,inGara.banca.pronte.get(presa.pacco))
  assert.equal(labbra(C.detto).pronunciato,presa.testo)
  partite.at(-1).onended()
  await fine
}
ok('Sei sfidanti conservano la voce anche dopo un incontro')

const { esempiMisure } = await import('../src/misure-voci.js')
const misurano=PASSANTI.filter(p=>indice.frasi[p.id+'/aumenta'])
assert.ok(misurano.length)
for(const chi of misurano){
  const n=chi.id+'/'
  const casi=esempiMisure(chi.id,indice.frasi)
  assert.equal(casi.length,123)
  const parla=new Voce(suono)
  for(const [tipo,campo,a,b] of [['consiglio','spigolo',0,24],['complimento','spigolo',32,64],['veloce','kmh',52,97],['sfotto','cadute',3,21]]){
    const T=TIPI[tipo]
    for(let i=a;i<=b;i++){
      const C=new Comparsa(chi)
      const tu={[campo]:i}
      // Conserva la verifica dei vecchi numeri anche dopo la riscrittura
      // delle aperture di complimento e sfotto, oggi senza cifre.
      const storico = tipo==='complimento' ? i+' gradi di lamina! Dove hai imparato?' :
        tipo==='sfotto' ? 'Sono '+i+', oggi. Fai la collezione?' : null
      const D=new Dialogo(storico ? [['p',storico]] : T.copione,{persone:{p:C},x:{tu}})
      if(tipo==='consiglio'){D.avanti();D.scelte(D.scelta.opzioni[1])}
      const r=D.riga
      if (storico) assert.ok(casi.includes(n+r.suona),n+r.suona)
      else assert.ok(r.suona.includes(String(i)),r.suona)
      const pezzi=segmenti(n+r.suona)
      assert.equal(pezzi.length,2)
      const nomi=pezzi.map(k=>indice.frasi[k][0][0])
      assert.ok(nomi.every(nome=>nome.startsWith('misure-'+chi.nome.toLowerCase()+'-')))
      if(tipo==='veloce'){
        richiesteZona.length=0
        attesa.intorno({giro:{},d,R:{extra:{vivi:{H:{incontri:{C,q:{tipo,T}},tu}}}}},camera,.05)
        assert.deepEqual(richiesteZona,nomi)
      }
      for(const nome of nomi)parla.banca.pronte.set(nome,{sampleRate:24000,getChannelData:()=>dati})
      const fine=parla.di(r.suona,{...r.voce,interprete:chi.id,detto:C.detto})
      assert.equal(labbra(C.detto).pronunciato,indice.sottotitoli[pezzi[0]])
      const sottotitolo=parla.sottotitolo(chi.id,r)
      assert.equal(sottotitolo,pezzi[0]===n+'tante'?r.testo:pezzi.map(k=>indice.sottotitoli[k]).join(' '))
      c.currentTime=partite.at(-1).t+.02
      assert.equal(labbra(C.detto).pronunciato,indice.sottotitoli[pezzi[1]])
      partite.at(-1).onended()
      await fine
    }
  }
  for(const t of ['0 gradi di lamina! Dove hai imparato?','Sono 2, oggi. Fai la collezione?','Ehi! Facevi i 98! Qui c’è gente che impara!']){
    assert.deepEqual(segmenti(n+t),[])
  }
}
ok(misurano.length*123+' incontri numerici dal copione, con due tracce dello stesso interprete, anticipo e sottotitoli')

const { Incontri } = await import('../src/incontri.js')
const H = {
  d:{x:0,z:0,rotta:0}, tu:{kmh:65.9,spigolo:37.7,cadute:4,curve:11},
  caso:()=>.01, tutte:()=>[], occupato:()=>false, rifugi:[], filo:{occupa:()=>true},
  vie:{test:{w:25,lunga:1800,p:s=>[0,-s]}}, storia:{datori:[],T:{gente:{}}},
  apri(copione,persone,x){ this.dialogo=new Dialogo(copione,{persone,x}) },
}
H.incontri=new Incontri(H)
assert.ok(H.incontri.prepara('veloce'))
H.tu.kmh=24
H.incontri.C.x=1;H.incontri.C.z=0
richiesteZona.length=0
attesa.intorno({giro:{},d,R:{extra:{vivi:{H}}}},camera,.05)
assert.ok(H.incontri.parla('veloce'))
assert.equal(H.dialogo.riga.suona,'Andavi ai 66 all’ora. Qui c’è gente che impara.')
assert.deepEqual(richiesteZona,segmenti('p0/'+H.dialogo.riga.suona).map(k=>indice.frasi[k][0][0]))
ok('Il passante ricorda la velocità prima della frenata e prepara la stessa traccia che poi usa')

const { TRICK } = await import('../src/trick.js')
const { TRICK_TAVOLA } = await import('../src/trick-tavola.js')
const { PERCHE } = await import('../src/caduta.js')
for(const k of [...Object.values(PERCHE),'Contro-lamina!','Un bicchiere di troppo','Doppio!']) {
  assert.ok(indice.frasi[k]?.length>=4,k)
}
const pericoli = new Voce(suono)
for (const nome of pericoli.banca.fisse) pericoli.banca.pronte.set(nome,{})
for (const k of ['Giù!', 'Lo yeti! Scappa!', 'Valanga! Scappa, giù a uovo!']) {
  assert.equal(indice.frasi[k].length,4)
  assert.ok(pericoli.banca.fisse.has(indice.frasi[k][0][0]))
  const p = pericoli.di(comando), fonte = partite.at(-1), allarme = pericoli.di(k)
  assert.ok(fonte.fermata)
  assert.equal(pericoli.ora.priorita,5)
  partite.at(-1).onended()
  await Promise.all([p,allarme])
}
ok('Quattro varianti per caduta, priorità assoluta e memoria riservata per i tre pericoli')

const salti = new Voce(suono), richiesteSalti = []
salti.banca.carica = async nome=>{ richiesteSalti.push(nome); salti.banca.pronte.set(nome,{}) }
const scende = {giro:{}, m:{leva:true}, d:{...d,attrezzo:'sci'}}
salti.intorno(scende,camera,.016)
assert.deepEqual(richiesteSalti,[])
scende.m.leva=false
for(const [attrezzo,lista] of [['sci',TRICK],['tavola',TRICK_TAVOLA]]) {
  scende.d.attrezzo=attrezzo
  const pacco='evoluzioni-'+attrezzo
  salti.intorno(scende,camera,.016)
  salti.intorno(scende,camera,.016)
  assert.deepEqual(richiesteSalti.splice(0),[pacco])
  assert.deepEqual([...salti.banca.pronte.keys()],[pacco])
  for(const t of lista){
    const k=t.nome+'! '+t.come
    assert.equal(indice.frasi[k].length,4,k)
    for (const [file,,sec] of indice.frasi[k]) {
      assert.equal(file,pacco)
      assert.ok(sec>.4 && sec<1.65,k+' '+sec)
    }
    const prima=partite.length
    await salti.di(k,{forza:false,ciglio:.15})
    assert.equal(partite.length,prima)
    const p=salti.di(k,{forza:false,ciglio:1.8})
    assert.equal(salti.ora.priorita,4)
    assert.equal(partite.length,prima+1)
    partite.at(-1).onended()
    await p
  }
}
salti.zitto()
assert.equal(salti.banca.pronte.size,0)
const inizioSalti=partite.length, dettePrima=dette.length
let sbloccaSalto
salti.banca.carica=()=>new Promise(f=>{sbloccaSalto=f})
await salti.di('STELLA! Braccia larghe',{forza:false,ciglio:1.8})
assert.equal(salti.ora,null)
sbloccaSalto()
await new Promise(f=>setTimeout(f,0))
assert.equal(partite.length,inizioSalti)
assert.equal(dette.length,dettePrima)
ok('Undici salti, un solo attrezzo pronto, nessun richiamo tardivo anche a rete ferma')

const { MISSIONI, FINALI } = await import('../src/trama.js')
for (const {titolo} of [...MISSIONI.filter(m=>!m.capitolo && !m.tappe.some(t=>t.finale)), ...Object.values(FINALI)]) {
  const chiave = titolo + '. Fatta!'
  assert.deepEqual(segmenti(chiave),[chiave])
  assert.ok(['premi','storia26-premi'].includes(indice.frasi[chiave][0][0]),chiave)
}
assert.equal(indice.frasi['Ben fatto'].length,4)
ok('Annunci delle missioni, finali alternativi e quattro varianti per lavoretti e ripetizioni')

const { LAVORETTI } = await import('../src/trama.js')
const { PISTE } = await import('../src/piste.js')
const { PERSONE } = await import('../src/personaggi.js')
for (const p of PISTE) {
  const chiave=p.nome+'. Raccogli i gettoni, passa fra le porte. Sulle rampe salta davvero, e atterra piegando le ginocchia.'
  assert.deepEqual(segmenti(chiave),[chiave])
  assert.equal(indice.frasi[chiave][0][0],'piste-gara')
}
const accompagna = new Voce(suono)
const domande = Object.values(LAVORETTI).flatMap(q=>[...q.chiede,...q.grazie])
const rifiuto = ['Va bene, non importa.', 'Ok. Chiedo a qualcun altro.', 'Capisco. Buona discesa.']
const ripresa = ['Riprendiamo da dove eravamo?', 'Quando vuoi. Sono qui.']
const radio = [
  'Più piano, per favore. Così non le sto dietro.', 'Sto bene. Però andiamo più piano.', 'Mi aspetta? Non la vedo più.',
  'Ehi, la birra.', 'Ahi. Piano, c’è gente.', 'Guarda dove vai, no?', 'Me l’hai rovesciata addosso.',
  'Ti ha sentito. Si è spostato più giù.', 'Hai frenato tardi, è scappato. Riprova più giù.',
  'Ahi, la gamba.', 'Più piano, per favore.', 'Curve più larghe.', 'Ma mi tiri le palle di neve?',
  'Caduta. Questa non la conto.', 'Tutto a posto? Riprova con calma.', 'Il ginocchio! Fermati!', 'Ma non ti fermi?',
]
// L'elenco non deve restare indietro: ogni battuta qui sopra è ancora scritta nel gioco.
const scritte = ['storia','imprese'].map(f=>readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8')).join('')
for (const t of [...rifiuto,...ripresa,...radio]) assert.ok(scritte.includes("'"+t+"'"),'non è più nel gioco: '+t)
const castStoria=[...new Set(MISSIONI.filter(m=>!m.capitolo).map(m=>m.chi))].map(id=>PERSONE[id])
const incaricati = PASSANTI.filter(chi=>indice.frasi[chi.id+'/'+domande[0]])
assert.ok(incaricati.length)
let nIncarichi=0
for(const chi of [...castStoria,...incaricati]){
  const nome=incaricati.includes(chi) ? chi.nome.toLowerCase() : chi.id
  const timbro=copione.findLast(q=>q.personaggio===nome && (incaricati.includes(chi) || q.pacco.startsWith('storia26-'))).voce // la voce della storia
  const frasi=incaricati.includes(chi)?[...domande,...rifiuto,...radio]:ripresa
  for(const testo of frasi) {
    const chiave=chi.id+'/'+testo
    const presa=copione.find(r=>r.chiave===chiave)
    assert.equal(presa?.voce,timbro,chiave)
    const C=new Comparsa(chi)
    const D=new Dialogo([[chi.id,testo]],{persone:{[chi.id]:C}})
    assert.equal(accompagna.sottotitolo(chi.id,D.riga),presa.testo,chiave)
    const chiamata=radio.includes(testo)
    accompagna.banca.pronte.set(presa.pacco,{sampleRate:24000,getChannelData:()=>dati})
    const p=accompagna.di(D.riga.suona,{...D.riga.voce,interprete:chi.id,...(chiamata?{ambiente:'radio'}:{detto:C.detto})})
    assert.equal(accompagna.ora.incontro,chiave)
    if(!chiamata)assert.equal(labbra(C.detto).pronunciato,presa.testo,chiave)
    assert.equal(partite.at(-1).da,indice.frasi[chiave][0][1])
    partite.at(-1).onended()
    await p
    nIncarichi++
  }
}
ok(PISTE.length+' piste di gara e '+nIncarichi+' battute di ripresa, lavoretti e radio con l’interprete della scena')
