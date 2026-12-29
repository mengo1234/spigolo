// PORTA=5420 CHROME=… node prove/flessione-pista-studio.mjs percorso.jpg
// Usare lo stesso copione sulle due revisioni. L'istante 0 è la scelta di fermarsi.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

const file=process.argv[2]??'prove/uscite/flessione-pista.jpg'
const browser=await puppeteer.launch({
  executablePath:process.env.CHROME,headless:true,protocolTimeout:600000,
  args:['--use-angle='+(process.env.ANGOLO??'swiftshader'),'--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],
})
try {
  const page=await browser.newPage(),errori=[]
  await page.evaluateOnNewDocument(()=>{
    let seme=127
    Math.random=()=>(seme=seme*16807%2147483647)/2147483647
  })
  page.on('pageerror',e=>errori.push(e.message))
  page.on('console',m=>{if(/GL_INVALID|shader error|VALIDATE_STATUS/i.test(m.text()))errori.push(m.text())})
  await page.goto('http://127.0.0.1:'+(process.env.PORTA??5420)+'/prove/marche.html?atlante')
  await page.waitForFunction('window.pronto')
  const {jpg,stati}=await page.evaluate(async ()=>{
    const T=window.THREE, base=document.createElement('base')
    base.href=location.origin+'/'; document.head.prepend(base)
    const {metti}=await import('/src/qualita.js')
    metti('ultra')
    const {AltriSciatori}=await import('/src/gente-pista.js')
    const K=await import('/src/persone-corpo.js')
    const {QUALITA}=await import('/src/persone.js')
    K.misure(QUALITA.ultra)
    await Promise.all([K.caricaTrame(),K.carica()])
    const {luceStudio}=await import('/prove/luce-studio.js')
    const w=500,h=656,f=document.createElement('canvas'),g=f.getContext('2d')
    const tempi=[-1,0,9,21],stati=[]
    f.width=tempi.length*w; f.height=h
    const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
    r.setSize(w,h)
    r.toneMapping=T.ACESFilmicToneMapping
    r.shadowMap.enabled=true
    const scena=new T.Scene(), {sole,volta}=luceStudio({scena,r})
    volta.visible=false
    scena.background=new T.Color(0xb9cbdc)
    scena.fog=new T.Fog(0xb9cbdc,16,56)
    sole.position.set(-3.2,4.1,3.6)
    Object.assign(sole.shadow.camera,{left:-2,right:2,top:2.1,bottom:-1.6,near:1,far:10})
    sole.shadow.camera.updateProjectionMatrix()
    sole.shadow.normalBias=.001
    const neve=new T.Mesh(new T.PlaneGeometry(24,24),new T.MeshStandardMaterial({color:0xe9f3ff,roughness:.8}))
    neve.rotation.x=-Math.PI/2; neve.receiveShadow=true; scena.add(neve)
    const c=new T.PerspectiveCamera(34,w/h,.03,32)
    c.position.set(-1.55,1.25,2.77); c.lookAt(0,.82,.06)
    const A=new AltriSciatori({scena,altezza:()=>0,percorsi:[{p:s=>[0,s],lunga:400,w:14}],quanti:7})
    for(let i=0;i<12000&&!A.pronti;i++) await new Promise(r=>setTimeout(r,10))
    const n=A.lista[6],C=A.corpi
    if(!n||n.tavola)throw Error('Figurante assente')
    C.qualita('ultra')
    A.parte(n,0,10,1)
    n.g.visible=true
    Object.assign(n,{vc:3.2,v:3.2,curva:0,amp:0,spinta:0,plow:0,frenata:0,ritmo:1})
    n.stoffa=A.F.corporatura(n.i,n.taglia)
    await C.cuci(n)
    C.giro=0
    // La neve resta fissa nell'inquadratura. Il corpo avanza davvero rispetto ai puntali.
    const carrello=new T.Group()
    scena.add(carrello); carrello.add(n.g)
    for(let j=-128;j<=tempi.at(-1);j++){
      if(j===0)n.stato='arriva'
      const z=j*n.vc/60
      A.posa(n,0,z,0,.03); carrello.position.z=-z
      A.muovi(n,0,0,0,0)
      C.veste(n,n.stoffa,3.2,1/60); C.fine()
      if(!tempi.includes(j))continue
      const o=n.corpoVero,corpo=o.maglie[0]
      if(o.L!==0||!corpo.visible||!o.P.P.every(Number.isFinite))throw Error('Corpo non pronto')
      const gl=r.getContext(),query=gl.createQuery()
      corpo.onBeforeRender=()=>gl.beginQuery(gl.ANY_SAMPLES_PASSED,query)
      corpo.onAfterRender=()=>gl.endQuery(gl.ANY_SAMPLES_PASSED)
      r.render(scena,c)
      const x=tempi.indexOf(j)*w
      g.drawImage(r.domElement,x,0)
      g.fillStyle='#153144';g.font='600 18px sans-serif'
      g.fillText((j>0?'+':'')+Math.round(j*1000/60)+' ms',x+14,28)
      if(!gl.isQuery(query))throw Error('Corpo escluso '+j)
      for(let i=0;i<5000&&!gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE);i++)await new Promise(r=>setTimeout(r,10))
      if(!gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE))throw Error('Query scaduta '+j)
      if(!gl.getQueryParameter(query,gl.QUERY_RESULT))throw Error('Corpo fuori campo '+j)
      gl.deleteQuery(query)
      stati.push([j,n.stato,o.passo.w.toFixed(3),Math.round(1000*(o.X[45]-o.X[48]))])
    }
    return {jpg:f.toDataURL('image/jpeg',.965).split(',')[1],stati}
  })
  if(errori.length)throw Error(errori.join('\n'))
  console.table(stati)
  mkdirSync(dirname(file),{recursive:true})
  writeFileSync(file,Buffer.from(jpg,'base64'))
} finally { await browser.close() }
