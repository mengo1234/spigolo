// PORTA=5420 CHROME=… node prove/urto-caduta-studio.mjs uscita.jpg
import puppeteer from 'puppeteer-core'
import { mkdirSync,writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
const file=process.argv[2]??'prove/uscite/urto-caduta.jpg'
const browser=await puppeteer.launch({executablePath:process.env.CHROME,protocolTimeout:600000,headless:true,
  args:['--use-angle='+(process.env.ANGOLO??'swiftshader'),'--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
try {
  const page=await browser.newPage(),errori=[]
  page.on('pageerror',e=>errori.push(e.message))
  page.on('console',m=>{if(/GL_INVALID|shader error|VALIDATE_STATUS/i.test(m.text()))errori.push(m.text())})
  await page.evaluateOnNewDocument(()=>{ window.__gente="ultra"; let seed=127; Math.random=()=> (seed=seed*16807%2147483647)/2147483647 })
  await page.goto('http://127.0.0.1:'+(process.env.PORTA??5420)+'/prove/gente.html')
  await page.waitForFunction('window.pronto',{timeout:240000})
  const quadri=await page.evaluate(async ruzzola=>{
    const {S,A,x0,y0,z0}=window.palestra
    const {posaCaduta,cadi,aTerra}=await import('/src/caduta.js')
    const {posaIdeale}=await import('/src/sciatore.js')
    for(const n of A.lista) A.spegni(n)
    const tu=S.tu
    tu.gruppo.visible=true
    const d={v:17, rotta:0, cade:true, eventi:[], x:0,z:0,spigolo:0,modo:'tronco',mondo:{altezza:(x,z)=>.48*z}}
    if(ruzzola)cadi(d,'veloce',1)
    const c=d.caduta??{causa:'scontro',modo:'trottola',rialzo:'bastoni',sci:[],asta:[],rotta:0,lato:1,v0:12,seme:.06,resta:0}
    const foto=[]
    const w=720,h=540
    S.r.setPixelRatio(1); S.r.setSize(w,h,false)
    S.c.fov=38; S.c.near=.04; S.c.aspect=w/h; S.c.updateProjectionMatrix()
    S.c.position.set(x0+.75,y0+3.45,z0+1.98)
    S.c.lookAt(x0,y0+.1,z0+.61)
    S.mondo.aggiorna(S.c,S.casa,S.t)
    let passi=0
    for(const t of ruzzola?[.68,1.1,1.55,2.1]:[.22,.44,.68,1.08]){
      if(ruzzola){
        while(passi<Math.round(t*60)){
          if(passi===54)d.v=0
          aTerra(d,1/60)
          d.z-=d.v/60
          passi++
        }
      } else c.t=t
      tu.applica({...posaCaduta(posaIdeale(0),c),tempo:t})
      tu.colloca(x0,z0,S.mondo,0)
      S.r.render(S.s,S.c)
      foto.push(S.r.domElement.toDataURL('image/jpeg',.98).split(',')[1])
    }
    return foto
  },process.env.RUZZOLA==='1')
  if(errori.length)throw Error(errori.join('\n'))
  mkdirSync(dirname(file),{recursive:true})
  quadri.forEach((jpg,i)=>writeFileSync(file.replace('.jpg','-'+i+'.jpg'),Buffer.from(jpg,'base64')))
} finally { await browser.close() }
