import puppeteer from 'puppeteer-core'
import assert from 'node:assert/strict'
const b = await puppeteer.launch({executablePath:process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--autoplay-policy=no-user-gesture-required',...(process.env.SENZA_SANDBOX ? ['--no-sandbox'] : [])]})
try {
  const page = await b.newPage()
  const errori=[]
  page.on('pageerror',e=>errori.push(e.message))
  await page.goto('http://localhost:'+(process.env.PORTA??5420)+'/prove/ascolto.html')
  await page.waitForSelector('#effetto option',{timeout:20000})
  await page.click('#senti')
  await page.waitForFunction(()=>document.querySelector('#infoFx').textContent==='Stacco sulla battuta')
  const dati = await page.evaluate(async()=>{
    const {incidi,titoli,BPM}=await import('/src/schlager.js')
    const out=[]
    for(let i=0;i<titoli.length;i++){
      const b=await incidi(i)
      const y=b.getChannelData(0)
      let max=0, energia=0
      for(const x of y){max=Math.max(max,Math.abs(x)); energia+=x*x}
      out.push([titoli[i],Math.round(b.duration*BPM/60),max,Math.sqrt(energia/y.length)])
    }
    const c=new OfflineAudioContext(1,1,24000)
    for(const est of ['ogg','m4a'])for(const [nome,passo] of [['effetti26',.7],['salto26',1.7]]){
      const f=await fetch('/voci/'+nome+'.'+est)
      const b=await c.decodeAudioData(await f.arrayBuffer())
      const y=b.getChannelData(0)
      for(let i=0;i<6;i++) {
        const da=Math.round(i*passo*b.sampleRate)
        if(!y.subarray(da,da+2400).some(x=>Math.abs(x)>.03))throw Error(nome+' '+est+' '+i)
      }
    }
    return out
  })
  console.table(dati)
  assert.equal(dati.length,6)
  for(const [nome,battiti,picco,rms] of dati)assert.ok(battiti===64 && picco<=1 && rms>.015,nome)
  assert.deepEqual(errori,[])
} finally { await b.close() }
