// PORTA=5420 CHROME=… node prove/pantaloni-sagome-studio.mjs uscita.jpg
// Sulla stessa pista, la stessa inquadratura ingrandita per ogni maglia.
// Da sinistra a destra le sagome sotto 16 m, da 16 m e da 60 m.
import puppeteer from 'puppeteer-core'
import { mkdirSync,writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
const file=process.argv[2]??'prove/uscite/pantaloni-sagome.jpg'
const browser=await puppeteer.launch({executablePath:process.env.CHROME,protocolTimeout:600000,headless:true,
  args:['--use-angle='+(process.env.ANGOLO??'swiftshader'),'--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
try {
  const page=await browser.newPage(),errori=[]
  await page.evaluateOnNewDocument(()=>{
    let seme=127
    Math.random=()=>(seme=seme*16807%2147483647)/2147483647
  })
  page.on('pageerror',e=>errori.push(e.message))
  page.on('console',m=>{if(/GL_INVALID|shader error|VALIDATE_STATUS/i.test(m.text()))errori.push(m.text())})
  await page.goto('http://127.0.0.1:'+(process.env.PORTA??5420)+'/prove/gente.html')
  await page.waitForFunction('window.pronto',{timeout:240000})
  const {jpg,stati}=await page.evaluate(async ()=>{
    const {S,A,x0,y0,z0}=window.palestra
    S.scegli('ultra')
    const w=540,h=624,f=document.createElement('canvas'),g=f.getContext('2d')
    f.width=3*w; f.height=2*h
    const stati=[]
    S.r.setPixelRatio(1); S.r.setSize(w,h,false)
    S.c.fov=30; S.c.near=.04; S.c.aspect=w/h; S.c.updateProjectionMatrix()
    for(const n of A.lista) A.spegni(n)
    for(const [j,[i,az,curva,uovo]] of [[6,-57,.18,.72],[3,52,-.65,.18]].entries()){
      const n=A.lista.find(x=>x.i===i)
      if(!n||!!n.tavola!==!!j)throw Error('Variante assente '+i)
      n.g.visible=n.vivo=true
      A.posa(n,x0,z0,0,n.tavola ? .065 : .035)
      A.muovi(n,curva,0,0,uovo)
      const a=az*Math.PI/180,d=2.24
      const centro=n.g.localToWorld(S.c.position.clone().set(0,.52,.025))
      S.c.position.set(Math.sin(a)*d,.17*d,Math.cos(a)*d).add(centro)
      S.c.lookAt(centro)
      S.mondo.aggiorna(S.c,S.casa,S.t)
      n.maglie[0].parent.autoUpdate=false
      for(const [k,m] of n.maglie.entries()){
        for(const z of n.maglie)z.visible=m===z
        const gl=S.r.getContext(),query=gl.createQuery()
        m.onBeforeRender=()=>gl.beginQuery(gl.ANY_SAMPLES_PASSED,query)
        m.onAfterRender=()=>gl.endQuery(gl.ANY_SAMPLES_PASSED)
        S.r.render(S.s,S.c)
        g.drawImage(S.r.domElement,k*w,j*h)
        if(!gl.isQuery(query))throw Error('Sagoma esclusa '+i+' '+k)
        for(let l=0;l<5000&&!gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE);l++)await new Promise(r=>setTimeout(r,10))
        if(!gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE))throw Error('Scaduta la query '+i+' '+k)
        if(!gl.getQueryParameter(query,gl.QUERY_RESULT))throw Error('Sagoma fuori campo '+i+' '+k)
        gl.deleteQuery(query)
        stati.push([i,k,m.geometry.index.count/3])
      }
      A.spegni(n)
    }
    return {jpg:f.toDataURL('image/jpeg',.965).split(',')[1],stati}
  })
  if(errori.length)throw Error(errori.join('\n'))
  console.table(stati)
  mkdirSync(dirname(file),{recursive:true})
  writeFileSync(file,Buffer.from(jpg,'base64'))
} finally { await browser.close() }
