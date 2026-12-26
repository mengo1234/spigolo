// PORTA=5420 CHROME=… node prove/inerzia-lana-studio.mjs cartella
// Due fogli alla stessa scala e posa. Il primo isola la geometria a riposo.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const dir=process.argv[2]??'prove/uscite/inerzia-lana'
mkdirSync(dir,{recursive:true})
const browser=await puppeteer.launch({
  executablePath:process.env.CHROME??'C:/Program Files/Google/Chrome/Application/chrome.exe', protocolTimeout:300000,
  args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle='+(process.env.ANGOLO??'swiftshader'),'--enable-unsafe-swiftshader', ...(process.getuid?.()===0?['--no-sandbox']:[])],
})
try {
  const page=await browser.newPage(),errori=[]
  page.on('pageerror',e=>errori.push(e.message))
  page.on('console',m=>{ if(/GL_INVALID|[Ss]hader [Ee]rror|VALIDATE_STATUS/.test(m.text()))errori.push(m.text()) })
  await page.goto('http://127.0.0.1:'+(process.env.PORTA??5410)+'/prove/teste.html')
  await page.waitForFunction('window.pronto',{timeout:140000,polling:200})
  for(const attiva of [false,true]) {
    const foto=await page.evaluate(async (attiva,lato)=>{
      const {copricapo}=await import('/src/copricapi.js')
      const {cappello}=await import('/src/berretti.js')
      const {oscillaLana}=await import('/src/inerzia-lana.js')
      const S=window.chi.tu,acconcia=S.acconcia.bind(S)
      const casco=copricapo('pompon',0).clone(), lana=cappello('norvegese',{},0)
      const passi=[[0,'Riposo'],[12,'Curva'],[31,'Cambio di lato'],[51,'Ritorno']]
      const celle=[casco,lana].flatMap(G=>passi.map(([k,n])=>({
        G,k,n,v:G===casco?[10,.49,.11,30,.109]:[22,1.04,-.05,30,-.063]
      })))
      let i=0,ultimo=null
      S.acconcia=(o)=>{
        const {G,k}=celle[i++]
        if(ultimo!==G) {
          if(ultimo)S.testa.remove(ultimo)
          acconcia(o)
          if(G===lana)S.testa.remove(...S.capo)
          S.testa.add(G)
          ultimo=G
        }
        for(let t=0;t<=k;t++) {
          const s=.15*Math.sin(Math.PI*3*t/60)
          S.gruppo.position.x=s
          S.gruppo.updateMatrixWorld(true)
          if(attiva)oscillaLana(S.testa,t===0?1:1/60,.1)
        }
        return S
      }
      const foto=window.foglio(celle,4,lato,lato)
      S.testa.remove(ultimo)
      S.testa.add(...S.capo)
      S.gruppo.position.x=0
      S.acconcia=acconcia
      lana.userData.libera?.()
      if(i!==celle.length)throw Error('Pose incomplete')
      return foto
    },attiva,Number(process.env.LATO??480))
    const file=dir+'/'+(attiva?'mobile':'fermo')+'.jpg'
    assert.deepEqual(errori,[])
    writeFileSync(file,Buffer.from(foto,'base64'))
    console.log(file)
  }
} finally { await browser.close() }
