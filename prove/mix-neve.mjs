import puppeteer from 'puppeteer-core'
import assert from 'node:assert/strict'
const b = await puppeteer.launch({protocolTimeout:900000,executablePath:process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--autoplay-policy=no-user-gesture-required',...(process.env.SENZA_SANDBOX ? ['--no-sandbox'] : [])]})
try {
  const page = await b.newPage()
  if (process.env.INCIDI_FESTA) {
    const {writeFileSync}=await import('node:fs')
    const {join}=await import('node:path')
    await page.exposeFunction('salvaFesta',(i,data)=>{
      assert.ok(Number.isInteger(i) && i>=0 && i<6)
      writeFileSync(join(process.env.INCIDI_FESTA,'festa'+i+'.pcm'),Buffer.from(data,'base64'))
    })
  }
  page.on('console',m=>{ if(m.text().startsWith('Brano '))console.log(m.text()) })
  const errori=[]
  const brani = new Set()
  page.on('response', r=>{
    if (/\/ballo26-\d+\.(ogg|m4a)$/.test(r.url()) && r.ok()) brani.add(r.url())
  })
  page.on('pageerror',e=>errori.push(e.message))
  await page.goto('http://localhost:'+(process.env.PORTA??5420)+'/prove/ascolto.html')
  await page.waitForSelector('#effetto option',{timeout:20000})
  await page.click('#senti')
  await page.waitForFunction(()=>document.querySelector('#infoFx').textContent==='Stacco sulla battuta')
  const dati = await page.evaluate(async()=>{
    const {incidi,registra,titoli,BPM}=await import('/src/schlager.js')
    const out=[]
    for(let i=0;i<titoli.length;i++){
      console.log('Brano '+i+' in preparazione')
      const b=await (window.salvaFesta ? registra(i) : incidi(i))
      const y=b.getChannelData(0)
      let max=0, energia=0
      for(const x of y){max=Math.max(max,Math.abs(x)); energia+=x*x}
      if(window.salvaFesta){
        const bytes=new Uint8Array(y.buffer)
        let s=''
        for(let j=0;j<bytes.length;j+=8192)s+=String.fromCharCode(...bytes.subarray(j,j+8192))
        await window.salvaFesta(i,btoa(s))
      }
      console.log('Brano '+i+' picco '+max)
      out.push([titoli[i],Math.round(b.duration*BPM/60),max,Math.sqrt(energia/y.length)])
    }
    const c=new OfflineAudioContext(1,1,24000)
    for(const est of ['ogg','m4a'])for(const [nome,passo,numero] of [['effetti26',.7,6],['salto26',1.7,6],['allegri26',1.7,4]]){
      const f=await fetch('/voci/'+nome+'.'+est)
      const b=await c.decodeAudioData(await f.arrayBuffer())
      const y=b.getChannelData(0)
      for(let i=0;i<numero;i++) {
        const da=Math.round(i*passo*b.sampleRate)
        if(!y.subarray(da,da+2400).some(x=>Math.abs(x)>.03))throw Error(nome+' '+est+' '+i)
      }
    }
    return out
  })
  console.table(dati)
  assert.equal(dati.length,6)
  for(const [nome,battiti,picco,rms] of dati)assert.ok(battiti===64 && picco<=1 && rms>.015,nome)
  if (!process.env.INCIDI_FESTA) assert.equal(brani.size,6)
  assert.deepEqual(errori,[])
} finally { await b.close() }
