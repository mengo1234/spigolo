// Con Vite e il Chrome di giro-fluido.mjs apri già pronti.
// POSTI=bosco PORTA=5410 node prove/ultra63.mjs   (oppure POSTI=festa)
// SERIE=3 SECONDI=10 ATTESA=3 CAMPIONI=3. La lettura RGBA è fuori dai tempi dei giri.
import puppeteer from 'puppeteer-core'
import { execFile } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync, appendFileSync } from 'node:fs'
import { promisify } from 'node:util'
import { conti } from './conti-giro.mjs'
import { cadenza } from './cadenza62.mjs'

const env = { ...process.env, MISURA:'1920x1080', LIVELLO:'ultra', SU:'spento', ATTESA:process.env.ATTESA??'3', SPRECHI:'', TRATTO62:'', NEVE62:'' }
const posto = env.POSTI, serie = Number(env.SERIE??3), secondi = Number(env.SECONDI??10)
if (!['bosco','festa'].includes(posto)) throw Error('Scegli POSTI=bosco oppure POSTI=festa')
if (!Number.isInteger(serie) || serie<1 || !Number.isFinite(secondi) || secondi<2) throw Error('Controlla SERIE e SECONDI')
const dir='prove/uscite/fluido/', nome='ultra63-'+posto, base=dir+nome
mkdirSync(dir,{recursive:true})
const leggi = file => JSON.parse(readFileSync(file+'.json','utf8'))
const salva = dati => writeFileSync(base+'.json',JSON.stringify(dati,null,1))
const log = riga => { appendFileSync(base+'.log',riga+'\n'); console.log(riga) }
const esegui = async (...arg) => {
  const { stdout,stderr } = await promisify(execFile)(process.execPath,arg,{env})
  log(stdout.trimEnd())
  if (stderr) log(stderr.trimEnd())
}
const url = porta => 'http://127.0.0.1:'+Number(porta)
const b = await puppeteer.connect({browserURL:url(env.SPIA??9333),defaultViewport:null,protocolTimeout:1200000})
try {
  const p = (await b.pages()).find(x=>new URL(x.url()).origin === url(env.PORTA??5410))
  if (!p || !await p.evaluate(()=>!!window.__giro?.conta)) throw Error('Avvia prima giro-fluido.mjs apri')
  await p.bringToFront()
  const modalita = (prima,pose=env.POSE63==="1") => p.evaluate(async (prima,pose)=>{
    const { variante63 } = await import('/prove/variante63.js')
    const s=window.__s.scena
    if (window.__giro.via || document.hidden || s.r.getContext().isContextLost()) throw Error('Finestra inattiva, occupata o contesto perso')
    variante63(s,prima,pose)
  },prima,pose)
  const nativa = d => d.tela.join()==='1920,1080' && d.disegna.join()==='1920,1080' && d.dpr===1
  const out={posto,serie,secondi,pose:env.POSE63==="1",giri:[]}
  writeFileSync(base+'.log','')
  async function tratto(i,etichetta) {
    await modalita(etichetta[0]==='A')
    const id=nome+'-'+i+'-'+etichetta
    const {dati,fine,intervalli}=await p.evaluate(async (posto,attesa,durata)=>{
      const F=window.__giro
      await F.vai(posto)
      await new Promise(r=>setTimeout(r,attesa*1000))
      const dati=F.dati()
      const intervalli=await F.conta(durata)
      return {dati,fine:{...F.dati(),fase:window.__s.S.fase,nascosta:document.hidden,perso:window.__s.scena.r.getContext().isContextLost()},intervalli}
    },posto,Number(env.ATTESA),secondi)
    const c=conti(intervalli), q=intervalli.slice(2).filter(o=>o.t>0)
    if (!nativa(dati) || !nativa(fine)) throw Error('Dimensioni diverse in '+id+JSON.stringify({dati,fine}))
    writeFileSync(dir+id+'-'+env.MISURA+'.json',JSON.stringify({dati,fine,intervalli}))
    if (q.length < 2) throw Error(id+" intervalli insufficienti "+JSON.stringify(fine))
    const ritmo=cadenza(q.map(o=>o.t)), lettureGPU=q.filter(o=>o.g>0).length
    const gpuValida=!!c.gpu && lettureGPU>=.8*c.quadri
    if (!gpuValida) { c.gpu=null; c.gpu99=null }
    const pause=q.filter(o=>o.t>=200).map(o=>o.t)
    const r={etichetta,...c,ritmo,pause,lettureGPU}
    log(id+' '+JSON.stringify(r))
    if (!c.cpu || !c.fps) throw Error('Manca il cronometro dei fotogrammi in '+id)
    return r
  }
  try {
    // Le terne a inquadratura ferma e in moto scaldano entrambe le versioni.
    await modalita(false)
    if (env.SOLO_TEMPI !== '1') {
      env.VARIANTE63='1'
      await esegui('prove/contrasto55.mjs')
      const foto=leggi(base+'-foto')
      for (const {dati,moto,terne} of foto) {
        if (!nativa(dati)) throw Error('Foto fuori misura')
        for (const t of terne) {
          const {rgba,misure:[a,b,c]}=t
          const ripetibile=a.chiamate===c.chiamate && a.triangoli===c.triangoli
          log((moto?'moto':'fermo')+' '+JSON.stringify({ripetibile,rgba,triangoli:[a.triangoli,b.triangoli,c.triangoli]}))
        }
      }
    }
    // Chiudendo una sessione CDP Chrome può tornare alla misura della
    // finestra. Per tutti i tratti mantieni un solo viewport e ridimensiona
    // anche la tela già allocata prima della prima misurazione.
    const cd=await p.createCDPSession()
    await cd.send('Emulation.setDeviceMetricsOverride',{width:1920,height:1080,deviceScaleFactor:1,mobile:false})
    await p.waitForFunction(()=>innerWidth===1920 && innerHeight===1080)
    await p.evaluate(()=>{
      window.__giro.regola('ultra','spento')
      window.__s.scena.dimensiona()
    })
    if (env.SOLO_TEMPI === '1') {
      await p.evaluate(async posto=>{
        await window.__giro.vai(posto)
        await new Promise(r=>setTimeout(r,12000))
      },posto)
    }
    out.dati=await p.evaluate(()=>window.__giro.dati())
    if (!nativa(out.dati)) throw Error('Riscaldamento fuori misura')
    salva(out)
    for (let i=1;i<=serie;i++) {
      const tratti=[]
      for (const k of ['A1','B1','B2','A2']) tratti.push(await tratto(i,k))
      const [a,b,c,d]=tratti
      const delta={}
      for (const k of ['gpu','cpu','fps','peggio1','triangoli','chiamate','max']) {
        delta[k]=tratti.every(t=>Number.isFinite(t[k])) ? +((b[k]+c[k]-a[k]-d[k])/2).toFixed(3) : null
      }
      out.giri.push({i,tratti,delta})
      salva(out)
      log(nome+' serie '+i+' B meno A '+JSON.stringify(delta))
    }
  } catch(e) {
    log(String(e))
    throw e
  } finally { await modalita(false,false) }
} finally { b.disconnect() }
