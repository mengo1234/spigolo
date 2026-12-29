// PORTA=5420 CHROME=… ANGOLO=swiftshader node prove/attacco-tavola-foto.mjs cartella [t-cresta t-gomma …]
// Usa i file del server, così funziona anche sulla versione precedente.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [dir='prove/uscite/attacchi-tavola', ...scelti] = process.argv.slice(2)
const {PORTA=5420,CHROME='C:/Program Files/Google/Chrome/Application/chrome.exe',ANGOLO='d3d11',L=620,A=480,FINE=0} = process.env
mkdirSync(dir,{recursive:true})
const b=await puppeteer.launch({
  executablePath:CHROME,headless:true,protocolTimeout:300000,
  args:['--enable-gpu','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--use-angle='+ANGOLO]
})
try {
  const page=await b.newPage(), errori=[]
  page.on('pageerror',e=>errori.push(e.message))
  page.on('console',m=>{if(m.type()==='error'&&!/404/.test(m.text()))errori.push(m.text())})
  await page.goto('http://127.0.0.1:'+PORTA+'/prove/marche.html?atlante')
  await page.waitForFunction('window.pronto',{timeout:120000})
  for(const id of scelti.length?scelti:['t-cresta','t-gomma','t-marmotta']) {
    const risultato=await page.evaluate(async(id,w,h,l)=>{
      // Stessa istanza di three e stesso modulo compilato da Vite su entrambe le versioni.
      const T=window.THREE
      const {attaccoTavola,SOTTOPIEDE,geometriaAttrezzo}=await import('/src/attacchi.js')
      const {TAVOLE,formaTavola,foglioAttrezzo}=await import('/src/attrezzi-grafiche.js')
      const {geometriaScarpone,foglioScarpone}=await import('/src/scarponi.js')
      const {materiaAttrezzi}=await import('/src/attrezzi-materia.js')
      const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
      r.toneMapping=T.ACESFilmicToneMapping
      r.toneMappingExposure=1.08
      r.setSize(w,h)
      r.shadowMap.enabled=true
      r.shadowMap.type=T.PCFShadowMap
      const s=new T.Scene(), c=new T.PerspectiveCamera(31,w/h,.008,10)
      s.background=new T.Color(0xc0ccd6)
      const studio=new T.Scene()
      studio.background=new T.Color(0x9ca6b5)
      const pannello=(x,y,z,lum)=>{
        const m=new T.Mesh(new T.PlaneGeometry(4,6),new T.MeshBasicMaterial({color:new T.Color().setScalar(lum)}))
        m.position.set(x,y,z)
        m.lookAt(0,0,0)
        studio.add(m)
      }
      pannello(2,3,-2,3.8)
      pannello(-4,1,1,1.9)
      pannello(0,0,4,.065)
      const pm=new T.PMREMGenerator(r), env=pm.fromScene(studio,.025)
      s.environment=env.texture
      s.environmentIntensity=.83
      const luce=new T.DirectionalLight(0xfff0db,2.4)
      luce.position.set(.9,1.5,-.4)
      luce.castShadow=true
      luce.shadow.mapSize.set(1024,1024)
      Object.assign(luce.shadow.camera,{left:-.37,right:.37,top:.37,bottom:-.37,near:.1,far:4})
      luce.shadow.normalBias=.00065
      luce.shadow.bias=-.00015
      s.add(luce)
      const posa=(g,m,y)=>{
        const o=new T.Mesh(g,m)
        o.position.y=y
        o.castShadow=o.receiveShadow=true
        s.add(o)
        return o
      }
      const stivale=({'t-larice':'m-larice','t-gomma':'m-gomma','t-lampo':'m-notte','t-notturna':'m-notte','t-fiocco':'m-ghiaccio'})[id]??'m-duna'
      const D=TAVOLE[id], F=formaTavola(id), d=F.alto*1.025
      const mat=materiaAttrezzi(foglioAttrezzo(id,1024),{neve:.04,consumo:.4})
      const tav=posa(geometriaAttrezzo(id,l),mat,-d)
      tav.rotation.y=75*Math.PI/180
      tav.position.z=-.014
      tav.translateZ(.275)
      const a=posa(attaccoTavola(1,l,D.c1,D.c2,F.alto<.01),mat,0)
      const piede=posa(geometriaScarpone(stivale,1,l),materiaAttrezzi(foglioScarpone(stivale),{neve:.04,consumo:.4}),SOTTOPIEDE)
      const foglio=document.createElement('canvas')
      foglio.width=2*w
      foglio.height=2*h
      const g=foglio.getContext('2d')
      // Sede aperta, retro, cricchetto della caviglia e piede allacciato.
      const viste=[[127,32,.608,-.015,.13,0,1],[32,14,.536,0,.148,.078,0],
        [109,23,.206,.049,.156,.016,0],[125,12,.697,0,.17,-.017,0]]
      for(const [i,[az,al,cam,x,y,z,apri]] of viste.entries()) {
        a.morphTargetInfluences[2]=apri
        piede.visible=!apri
        const p=az*Math.PI/180,q=al*Math.PI/180
        c.position.set(x+Math.sin(p)*Math.cos(q)*cam,y+Math.sin(q)*cam,z+Math.cos(p)*Math.cos(q)*cam)
        c.lookAt(x,y,z)
        r.render(s,c)
        g.drawImage(r.domElement,(i%2)*w,(i>>1)*h)
      }
      const foto=foglio.toDataURL('image/jpeg',.95)
      env.dispose()
      pm.dispose()
      r.dispose()
      r.forceContextLoss()
      return foto
    },id,+L,+A,+FINE)
    if(errori.length)throw Error(errori.join('\n'))
    writeFileSync(join(dir,id+'-'+FINE+'.jpg'),Buffer.from(risultato.split(',')[1],'base64'))
    console.log(id)
  }
} finally { await b.close() }
