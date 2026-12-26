// PORTA=5420 CHROME=… node prove/braciere-studio.mjs cartella [catino cenere ...]
// Stesse pedane del copione. Il centro della ripresa segue S.fuoco nei due rifugi.
import puppeteer from 'puppeteer-core'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'

const [dir='prove/uscite/braciere',...nomi]=process.argv.slice(2)
const viste = {
  catino:[0,[.90,.87,1.31],[0,.418,0],42],
  cenere:[0,[-.27,1.46,.33],[0,.54,0],53],
  treppiede:[0,[-.57,.14,.84],[0,.237,.03],46],
  tizzoni:[1,[-.23,.84,.645],[0,.595,.062],38],
  riflesso:[1,[.67,.67,.67],[.13,.53,.18],38],
  sera:[1,[.58,1.14,.91],[0,.55,0],49,true],
  terrazza:[1,[2.32,1.57,2.38],[0,.64,0],43],
}
const richieste = nomi.length ? nomi : Object.keys(viste)
if (dir==='--elenca') { console.log(richieste.join(' ')); process.exit(0) }
for (const n of richieste) if (!viste[n]) throw Error('Vista sconosciuta '+n)
mkdirSync(dir,{recursive:true})
const e = process.env
const b = await puppeteer.launch({executablePath:e.CHROME??'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,
  protocolTimeout:600000,args:['--no-sandbox','--use-angle='+(e.ANGOLO??'swiftshader'),'--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
try {
  const page = await b.newPage(), errori=[]
  page.on('pageerror',m=>errori.push(m.message))
  page.on('console',m=>{ if (/GL_INVALID|shader error|VALIDATE_STATUS|TypeError|\[fabbrica\]/i.test(m.text())) errori.push(m.text()) })
  await page.setViewport({width:+(e.L||960),height:+(e.A||640)})
  await page.goto('http://127.0.0.1:'+(e.PORTA||5420)+'/prove/marche.html?atlante')
  await page.waitForFunction('window.pronto',{timeout:180000})
  await page.evaluate(async livello=>{
    const base=document.createElement('base');base.href=location.origin+'/';document.head.prepend(base)
    document.body.replaceChildren()
    const {terrazza}=await import('/src/terrazza.js'), {finito}=await import('/src/fabbrica.js')
    const {metti}=await import('/src/qualita.js')
    metti(livello)
    const T=window.THREE, r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
    r.setSize(innerWidth,innerHeight)
    r.toneMapping=T.ACESFilmicToneMapping
    r.shadowMap.enabled=true
    const s=new T.Scene(), sole=new T.DirectionalLight(0xffefd9,3.75), cielo=new T.HemisphereLight(0xe4f0ff,0xdbe6ff,1.68)
    sole.position.set(-4,6,3);sole.castShadow=true;sole.shadow.mapSize.set(2048,2048)
    Object.assign(sole.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:.1,far:16})
    sole.shadow.camera.updateProjectionMatrix();sole.shadow.normalBias=.0018
    s.add(sole,cielo)
    const camera=new T.PerspectiveCamera(42,innerWidth/innerHeight,.02,60), scene=[]
    window.scattaBraciere=async ([i,da,a,f,sera])=>{
      if (!scene[i]) {
        const q=scene[i]=terrazza(i?'Saxnerhütte':"Ratschingser Stub'n",i?10.5:15.5,i?8.5:12.5,()=>-.18)
        const {G,S}=q
        G.position.set(-S.fuoco.x,0,-S.fuoco.z);s.add(G);G.updateMatrixWorld(true)
        S.distanza(1,0,0);await finito();S.distanza(1,0,0)
      }
      scene.forEach((q,k)=>{q.G.visible=k===i})
      s.background=new T.Color(sera?0x283650:0x9ebcdf)
      sole.intensity=sera ? .37 : 3.75;cielo.intensity=sera ? .48 : 1.68
      camera.fov=f;camera.position.set(...da);camera.lookAt(...a);camera.updateProjectionMatrix()
      r.render(s,camera); await finito(); r.render(s,camera)
      const gl=r.getContext()
      if (gl.isContextLost()||gl.getError()!==gl.NO_ERROR) throw Error('Errore WebGL')
      return [r.info.render.triangles,r.info.render.calls,r.domElement.toDataURL('image/jpeg',.965).split(',')[1]]
    }
  },e.LIVELLO||'ultra')
  for (const n of richieste) {
    const [tri,chiamate,jpeg]=await page.evaluate(v=>window.scattaBraciere(v),viste[n])
    writeFileSync(join(dir,n+'.jpg'),Buffer.from(jpeg,'base64'))
    console.log(n,tri,chiamate)
    if (errori.length) throw Error(errori.join('\n'))
  }
} finally { await b.close() }
