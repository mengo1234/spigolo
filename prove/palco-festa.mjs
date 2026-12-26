// PORTA=5420 CHROME=... node prove/palco-festa.mjs cartella [piatti mixer palco monitor]
import puppeteer from 'puppeteer-core'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
const [dir='prove/uscite/palco',...nomi]=process.argv.slice(2)
mkdirSync(dir,{recursive:true})
// Origine sul bordo del palco sotto la consolle, lato pubblico in +Z
const viste={
  piatti:[[.49,1.96,.79],[0,.993,.02],31],
  mixer:[[-.13,1.57,-.39],[0,1.021,.02],38],
  palco:[[1.20,1.32,3.54],[0,.57,0],32],
  monitor:[[-1.10,1.04,.55],[-1.9,.95,-.95],55],
  festa:[[2.24,2.2,7.5],[1.3,.9,0],45],
}
// Le nuove viste esplicite usano il centro del banco o il primo tavolo
// della Kalcheralm. La serie predefinita del palco resta invariata.
const serie = nomi.length ? nomi : Object.keys(viste)
Object.assign(viste,{
  banco:[[1.25,1.58,2.88],[0,.8,0],42,'banco'],
  spina:[[-.54,1.51,.94],[-1.03,1.347,.13],42,'banco'],
  ripiano:[[-.84,1.43,.68],[-.50,1.207,-.21],30,'banco'],
  ghiaccio:[[-.34,.69,1.16],[-.78,.74,.27],35,'banco'],
  tavola:[[-.22,1.15,.62],[.15,.934,.05],37,'tavola']
})
const b=await puppeteer.launch({executablePath:process.env.CHROME??'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,
  protocolTimeout:600000,args:['--enable-gpu','--use-angle='+(process.env.ANGOLO??'swiftshader'),'--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
try{
  const p=await b.newPage(),errori=[]
  p.on('pageerror',e=>errori.push(e.message))
  p.on('console',m=>{if(/GL_INVALID|shader error|VALIDATE_STATUS|TypeError/i.test(m.text()))errori.push(m.text())})
  await p.setViewport({width:1152,height:784})
  await p.goto('http://127.0.0.1:'+(process.env.PORTA??5420)+'/prove/marche.html?atlante',{timeout:150000})
  await p.waitForFunction('window.pronto',{timeout:180000})
  await p.evaluate(async richiesta=>{
    const base=document.createElement('base');base.href=location.origin+'/';document.head.prepend(base)
    document.body.replaceChildren()
    const {terrazza}=await import('/src/terrazza.js'), {finito}=await import('/src/fabbrica.js')
    const T=window.THREE
    const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
    r.setSize(innerWidth,innerHeight)
    r.toneMapping=T.ACESFilmicToneMapping
    r.shadowMap.enabled=true
    document.body.append(r.domElement)
    const s=new T.Scene(),l=new T.DirectionalLight(0xffefd9,3.75),k=new T.PerspectiveCamera(42,innerWidth/innerHeight,.016,100)
    l.position.set(6,13,9);l.castShadow=true;l.shadow.mapSize.set(2048,2048)
    Object.assign(l.shadow.camera,{left:-4,right:4,top:4,bottom:-4,far:45})
    l.shadow.camera.updateProjectionMatrix();l.shadow.normalBias=.0018
    s.add(new T.HemisphereLight(0xe4f0ff,0xdbe6ff,1.68),l)
    s.background=new T.Color(0x9ebcdf)
    const scene={}
    for(const tipo of richiesta){
      const tavola=tipo==='tavola'
      const {G,S}=tavola ? terrazza('Kalcheralm',10.5,8.5,()=>-.12) : terrazza("Ratschingser Stub'n",15.5,12.5,()=>-.12)
      scene[tipo]=G
      s.add(G)
      G.position.set(...(tavola?[3.2,0,1.9]:[1.3,-.55,4.30]))
      s.updateMatrixWorld(true)
      S.distanza(1,0,0)
      await finito();S.distanza(1,0,0)
      for(const m of S.mobili)if(m.o.name==='Indicatori del DJ')m.passo({visto:1},0,{mondo:{}},.315)
    }
    window.scattaPalco=async ([da,a,f,tipo])=>{
      const tavola=tipo==='tavola'
      for(const [chi,G] of Object.entries(scene)) G.visible=chi===(tavola?'tavola':'palco')
      if(!tavola)scene.palco.position.set(...(tipo==='banco'?[6.05,0,4.35]:[1.3,-.55,4.30]))
      k.fov=f;k.position.set(...da);k.lookAt(...a);k.updateProjectionMatrix()
      r.render(s,k);await finito();r.render(s,k)
      return [r.info.render.triangles,r.info.render.calls,r.domElement.toDataURL('image/jpeg',.965).split(',')[1]]
    }
  }, [...new Set(serie.map(n=>viste[n][3]==='tavola'?'tavola':'palco'))])
  for(const n of serie){
    const [tri,chiamate,jpeg]=await p.evaluate(v=>window.scattaPalco(v),viste[n])
    writeFileSync(join(dir,n+'.jpg'),Buffer.from(jpeg,'base64'))
    console.log(n,tri,chiamate)
  }
  if(errori.length)throw Error(errori.join('\n'))
}finally{await b.close()}
