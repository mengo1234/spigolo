// PORTA=5420 CHROME=… node prove/bosco-studio.mjs cartella [alto stretto largo larice cirmolo piccolo]
import puppeteer from 'puppeteer-core'
import { mkdirSync,writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const [dir='prove/uscite/bosco',...scelte]=process.argv.slice(2)
mkdirSync(dir,{recursive:true})
const b=await puppeteer.launch({executablePath:process.env.CHROME??'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:360000,args:['--use-angle='+(process.env.ANGOLO??'swiftshader'),'--ignore-gpu-blocklist']})
try {
  const p=await b.newPage(),errori=[]
  p.on('pageerror',e=>errori.push(e.message))
  p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404'))errori.push(m.text())})
  await p.setViewport({width:700,height:560})
  await p.goto('http://127.0.0.1:'+(process.env.PORTA??5410)+'/prove/persone-studio.html')
  await p.waitForFunction('window.pronto',{timeout:240000})
  await p.evaluate(async()=>{
    const {THREE:T,s,r}=ST
    s.fog=new T.Fog(0xb9cbdc, 160, 3000) // come all'aperto, anche i materiali del bosco ricevono uGiorno
    const base=document.createElement('base')
    base.href=location.origin+'/'
    document.head.prepend(base)
    await import('/src/luce.js') // installa gli ShaderChunk usati dal bosco come nella scena di gioco
    const {Bosco,ARIA_BOSCO}=await import('/src/alberi.js')
    const {LIVELLI}=await import('/src/qualita.js')
    const {regolaNatura}=await import('/src/natura.js')
    // I cartelli bidimensionali per l'orizzonte non entrano nelle riprese fino a 34 metri.
    class Sala extends Bosco { fotografa(){this.colori=this.normali={texture:new T.Texture()};this.matLontano=this.materialeLontano()} }
    const mondo={scena:s,min:[-80,-80],max:[80,80],nx:1,nz:1,M:{h0:1940}}
    const bosco=mondo.boschi=new Sala(mondo)
    regolaNatura(mondo,LIVELLI.alta.natura)
    ARIA_BOSCO.uVento.value=0
    const m=bosco.ricchi[0].material.map
    for(let i=0;i<1200&&!m.image;i++)await new Promise(r=>setTimeout(r,50))
    if(!m.image) throw Error('Atlante del bosco assente')
    window.vedi=(tipo)=>{
      const n=['alto','stretto','largo','larice','cirmolo','piccolo'].indexOf(tipo)
      if(n<0) throw Error(tipo)
      const piccolo=n===5, h=piccolo?2.45:12
      const modelli=piccolo?[bosco.sotto[0]]:[bosco.ricchi[n],bosco.modelli[n],bosco.leggeri[n]].filter(Boolean)
      for(const o of modelli) {
        o.setMatrixAt(0,new T.Matrix4().makeScale(h,h,h))
        o.count=1
        o.instanceMatrix.needsUpdate=true
      }
      const foto=[]
      for(const [z,d,f] of piccolo ? [[1.82,1.3,36],[1.18,4,42],[1.18,12,35]] : [[9.45,3.8,41],[6,16,46],[6,34,41]]){
        ST.scatta([0,z,0],19,d,.015,f)
        foto.push(r.domElement.toDataURL('image/jpeg',.95).split(',')[1])
      }
      for(const o of modelli)o.count=0
      return foto
    }
  })
  for(const n of scelte.length?scelte:['alto','stretto','largo','larice','cirmolo','piccolo']){
    const foto=await p.evaluate(n=>vedi(n),n)
    assert.deepEqual(errori,[])
    foto.forEach((v,i)=>writeFileSync(dir+'/'+n+'-'+i+'.jpg',Buffer.from(v,'base64')))
    console.log(n,foto.length)
  }
} finally {await b.close()}
