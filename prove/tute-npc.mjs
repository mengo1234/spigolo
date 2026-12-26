// PORTA=5420 node prove/tute-npc.mjs cartella [sciatore sciatrice piumino maestro]
// Trame e livello di prossimità usati sugli sciatori a distanza di dialogo in Ultra.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const [dir='prove/uscite/tute-npc',...nomi]=process.argv.slice(2)
mkdirSync(dir,{recursive:true})
const b=await puppeteer.launch({executablePath:process.env.CHROME??'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:600000,args:['--use-angle='+(process.env.ANGOLO??'swiftshader'),'--enable-unsafe-swiftshader']})
try {
  const p=await b.newPage(),errori=[]
  p.on('pageerror',e=>errori.push(e.message))
  p.on('console',m=>{ if(m.type()==='error'&&!m.text().includes('404')) errori.push(m.text()) })
  await p.setViewport({width:980,height:1120})
  await p.goto('http://127.0.0.1:'+(process.env.PORTA??5410)+'/prove/persone-studio.html')
  await p.waitForFunction('window.pronto',{timeout:240000})
  await p.evaluate(async()=>{
    const {K}=ST
    K.misure({tessuto:2048,maschere:1024,pelli:1024,filo:16})
    await K.caricaTrame()
    window.ritratto=(chi)=>{
      const [seme,az]={sciatore:[38,32],sciatrice:[14,-32],piumino:[42,25],maestro:[19,-58]}[chi]
      ST.pulisci()
      const {o,posa,spec}=ST.aggiungi(chi,seme,0,0,0,0,{casco:false})
      posa.metti('L_Forearm',-38,0,0)
      posa.metti('R_Forearm',-22,0,0)
      posa.avanti(); posa.avanti(); posa.scrivi(0)
      const k=spec.scala
      ST.scatta([0,.9*k,0],az,2.52*k,.042,31)
      return {png:ST.r.domElement.toDataURL('image/png').split(',')[1],tri:o.geometry.index.count/3}
    }
  })
  for(const n of nomi.length?nomi:['sciatore','sciatrice','piumino','maestro']){
    const {png,tri}=await p.evaluate(k=>ritratto(k),n)
    assert.deepEqual(errori,[])
    writeFileSync(dir+'/'+n+'.png',Buffer.from(png,'base64'))
    console.log(n,tri)
  }
} finally { await b.close() }
