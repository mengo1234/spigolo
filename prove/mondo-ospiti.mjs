// Solo su Mac, gioco reale, nessuna posa imposta. Sonda prima del caricamento della terrazza.
import assert from 'node:assert/strict'
import { mkdirSync,writeFileSync } from 'node:fs'
import { OROLOGIO } from './orologio.js'

async function traccia(){
  const {Corpo}=await import('/src/movimenti.js')
  const {Posa}=await import('/src/persone-ossa.js')
  const {Persone}=await import('/src/persone.js')
  const primi=new Map(), storie=new Map(), visite=new Map()
  const indice=a=>a.findIndex(v=>!Number.isFinite(v))
  let p,dt
  const guasti=()=>Object.fromEntries(['q','P','R','r'].map(k=>[k,indice(p.corpo.posa[k])]))
  function registra(dove,args,forza=false){
    if(!p||primi.has(p.seme))return
    const c=p.corpo, ossa=guasti()
    if(!forza&&Object.values(ossa).every(v=>v<0))return
    const dati={}
    for(const k of ['T','X','A1','A2','O','V'])dati[k]=indice(c[k])
    const r=p.raccordo
    const vettore=v=>Array.from(v.slice(0,12),String)
    const intervallo=r&&{tempo:String(r.t),durata:String(r.durata),attivo:r.attivo,
      prima:vettore(r.prima),dopo:vettore(r.dopo),risultato:vettore(c.posa.q)}
    primi.set(p.seme,{dt:String(dt),fase:String(p.fasePose),distanza:p.dist,liv:p.liv,intervallo,dove,args:Array.from(args).map(x=>typeof x==='number'?String(x):typeof x),
      ossa,dati,seme:p.seme,fa:p.d.fa,tipo:p.d.tipo,passo:visite.get(p.seme),
      piedi:c.piedi.map(f=>({...f})),pos:[c.x,c.y,c.z,c.giro,c.k],nuovo:c.nuovo,tempo:p.t,
      genitori:storie.get(p.seme),traccia:new Error().stack.split('\n').slice(1,8)})
  }
  const muovi=Persone.prototype.muovi
  Persone.prototype.muovi=function(persona,...resto){
    if(!persona?.corpo||(persona.gruppo!==window.posto?.scena?.gruppo && (persona.seme<10090||persona.seme>10668)))return muovi.call(this,persona,...resto)
    p=persona;dt=resto[0]
    const n=(visite.get(p.seme)||0)+1
    visite.set(p.seme,n)
    if(!primi.has(p.seme))storie.set(p.seme,[])
    registra('inizio muovi',resto)
    try{return muovi.call(this,persona,...resto)}
    finally{registra('fine muovi',resto);p=null}
  }
  for(const [classe,nomi] of [[Corpo,['quadro']],[Posa,['avanti','due','_punta','scrivi']]]){
    for(const nome of nomi){
      const f=classe.prototype[nome]
      if(!f)throw Error(nome)
      classe.prototype[nome]=function(...args){
        if(!p||primi.has(p.seme))return f.apply(this,args)
        const storia=storie.get(p.seme)
        storia.push([nome,...args.filter(x=>typeof x==='number').map(x=>+x.toFixed(5))])
        if(storia.length>10)storia.shift()
        registra('prima '+nome,args,args.some(x=>typeof x==='number'&&!Number.isFinite(x)))
        const esito=f.apply(this,args)
        registra('dopo '+nome,args)
        return esito
      }
    }
  }
  window.resoconto=()=>({primi:[...primi.values()],visite:[...visite]})
}
function vai(){
  const {scena:s,S}=window.__s
  s.bloccaQualita=true
  s.scegli('ultra')
  s.ingrandimento('spento')
  s.ap.cielo.auto=false
  s.ap.cielo.meteo('sereno',0)
  s.ap.cielo.ora(11,0)
  const q=window.posto=S.R.extra.festa.posti.find(p=>p.nome==='Saxnerhütte')
  const pilota=S.pilota
  S.durata=1e9
  S.giro.vai(q.x+9,q.z-9,Math.PI*1.25)
  S.pilota=(d,t)=>{d.v=0;return {...pilota(d,t),gambe:0,busto:0,angolazione:0}}
  S.giro.riposo=1e9
  s.salta=true
  s.ap.prepara(S.d.x,S.d.z)
}
const E=process.env, fase=process.argv[2]
assert(['prima','dopo'].includes(fase))
if(process.argv.includes('--secco')){
  for(const f of [traccia,vai])Function('return ('+f.toString()+')')()
  process.exit(0)
}
assert.equal(process.platform,'darwin')
const out='prove/uscite/mondo/'
mkdirSync(out,{recursive:true})
const {default:puppeteer}=await import('puppeteer-core')
const browser=await puppeteer.launch({executablePath:E.CHROME,headless:true,protocolTimeout:300000,
  args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal','--autoplay-policy=no-user-gesture-required']})
try{
  const page=await browser.newPage(),errori=[]
  page.setDefaultTimeout(220000)
  page.on('pageerror',e=>errori.push(e.message))
  await page.setViewport({width:1600,height:900,deviceScaleFactor:1})
  await page.evaluateOnNewDocument(OROLOGIO)
  await page.evaluateOnNewDocument(()=>localStorage.setItem('spigolo',JSON.stringify({
    pratico:true,scelto:true,modo:'joystick',attrezzo:'sci',voce:false,qualita:'ultra',opz:{upscaling:'spento'}
  })))
  await page.goto('http://127.0.0.1:'+(E.PORTA||5410)+'/',{waitUntil:'domcontentloaded'})
  await page.waitForFunction('document.body.dataset.vivo')
  await page.evaluate(traccia)
  await page.evaluate(()=>document.getElementById('giretto').click())
  await page.waitForFunction(()=>window.__s?.S?.fase==='scia' && __s.S.gente?.pronti && !document.body.classList.contains('sipario'))
  await page.evaluate(vai)
  await page.waitForFunction(()=>window.posto.scena?.gruppo?.pronto && __s.scena.modo==='libero')
  await page.evaluate(()=>{window.unPasso(window.__s.S.R.extra.festa.prima);window.corri(4);window.unPasso()})
  const d=await page.evaluate(()=>window.resoconto())
  writeFileSync(out+fase+'-ospiti.json',JSON.stringify(d,null,2))
  console.log(fase,d.visite.length,d.primi.length,d.primi[0])
  assert(d.visite.length>=10)
  assert.deepEqual(errori,[])
}finally{await browser.close()}
