// PORTA=5420 CHROME=… node prove/chioma-lunga-studio.mjs cartella
// Stessa inquadratura e posa, due profili e la nuca nello studio degli attori.
import puppeteer from 'puppeteer-core'
import { mkdirSync,writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const dir=process.argv[2]??'prove/uscite/chioma-lunga'
mkdirSync(dir,{recursive:true})
const browser=await puppeteer.launch({
  executablePath:process.env.CHROME??'C:/Program Files/Google/Chrome/Application/chrome.exe', protocolTimeout:300000,
  args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle='+(process.env.ANGOLO??'swiftshader'),'--enable-unsafe-swiftshader', ...(process.getuid?.()===0?['--no-sandbox']:[])],
})
try {
  const page=await browser.newPage(),errori=[]
  page.on('pageerror',e=>errori.push(e.message))
  page.on('console',m=>{ if(/GL_INVALID|[Ss]hader [Ee]rror|VALIDATE_STATUS/.test(m.text()))errori.push(m.text()) })
  for(const coperta of [true,false]) {
    await page.goto('http://127.0.0.1:'+(process.env.PORTA??5410)+'/prove/facce.html?studio')
    await page.waitForFunction('window.pronto',{timeout:140000,polling:200})
    const foto=await page.evaluate(async (coperta,lato)=>{
      const {PASSANTI}=await import('/src/personaggi.js')
      const m=PASSANTI.find(x=>x.id==='p1')
      if(!coperta)m.addosso=m.addosso.filter(([n])=>n!=='testa')
      const celle=[171,90,250,20].map(az=>['p1',{bastoni:'no',umore:{sorriso:.72}},null,'Vieni, ti aspetto su!',[1.1,.026,26,1.63,1],az])
      return window.azioni(celle,2,lato,lato)
    },coperta,Number(process.env.LATO??540))
    assert.deepEqual(errori,[])
    const file=dir+'/'+(coperta?'berretto':'libera')+'.jpg'
    writeFileSync(file,Buffer.from(foto.split(',')[1],'base64'))
    console.log(file)
  }
} finally { await browser.close() }
