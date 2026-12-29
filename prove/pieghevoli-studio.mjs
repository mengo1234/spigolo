// PORTA=5420 CHROME=… node prove/pieghevoli-studio.mjs cartella [bicchiere legno ...]
// Le terrazze vere su un pendio comune. Le inquadrature sono fisse nello spazio del rifugio.
import puppeteer from 'puppeteer-core'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'

const [dir='prove/uscite/pieghevoli',...nomi]=process.argv.slice(2)
const viste = {
  bicchiere:[[5.41,.795,4.718],[5.23,.800,4.303],33],
  legno:[[-4.01,1.006,4.12],[-4.35,.756,4.333],42],
  snodo:[[-4.063,.508,4.535],[-4.492,.702,4.444],38],
  puntone:[[-4.021,.312,4.619],[-4.618,.476,4.438],39],
  panca:[[-3.924,.276,4.727],[-4.464,.361,4.845],40],
  piedini:[[6.60,.142,3.546],[6.02,.079,3.663],34],
  servizio:[[4.84,1.22,5.08],[5.26,.784,4.335],41],
  insieme:[[-3.09,1.508,6.27],[-5.265,.48,4.35],41],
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
    const {Cose}=await import('/src/persone-cose.js')
    metti(livello)
    const T=window.THREE, r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
    r.setSize(innerWidth,innerHeight)
    r.toneMapping=T.ACESFilmicToneMapping
    r.shadowMap.enabled=true
    const s=new T.Scene(), sole=new T.DirectionalLight(0xffefd9,3.75), cielo=new T.HemisphereLight(0xe4f0ff,0xdbe6ff,1.68)
    sole.position.set(-4,6,3);sole.castShadow=true;sole.shadow.mapSize.set(2048,2048)
    Object.assign(sole.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:.1,far:16})
    sole.shadow.camera.updateProjectionMatrix();sole.shadow.normalBias=.0018
    s.add(sole,cielo,sole.target)
    const terreno=(x,z)=>-.36+.012*x-.015*z
    const fondo=new T.PlaneGeometry(90,90).rotateX(-Math.PI/2), pos=fondo.attributes.position
    for(let i=0;i<pos.count;i++) pos.setY(i,terreno(pos.getX(i),pos.getZ(i)))
    fondo.computeVertexNormals()
    const neve=new T.Mesh(fondo,new T.MeshStandardMaterial({color:0xe6edf7}))
    neve.receiveShadow=true
    s.add(neve)
    const camera=new T.PerspectiveCamera(42,innerWidth/innerHeight,.01,60)
    const {G,S}=terrazza("Ratschingser Stub'n",15.5,12.5,terreno)
    s.add(G)
    G.updateMatrixWorld(true)
    const cose=new Cose(G,64)
    for(const q of S.fermi) if(Math.abs(Math.abs(q.x)-5.30)<1.50 && Math.abs(q.z-4.3)<.73) {
      const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(q.su??0,q.giro,q.rollio??0,'YXZ')).setPosition(q.x,q.y,q.z)
      cose.apparecchia(cose.prendi(q.tipo),m,q.pieno??1)
    }
    window.scattaPieghevoli=async ([da,a,f])=>{
      const occhio=new T.Vector3(...da), vicino=livello==='leggera'?0:5
      cose.guarda(occhio,vicino)
      await Promise.all([...cose.vasche.values()].map(q=>q.pronta))
      cose.guarda(occhio,vicino)
      if([...cose.vasche.values()].some(q=>q.pronta&&q.inAttesa)) throw Error('Attrezzo non caricato')
      S.distanza(1,a[0],a[2]);await finito();S.distanza(1,a[0],a[2])
      sole.target.position.set(...a)
      sole.position.copy(sole.target.position).add(new T.Vector3(-3,6,4))
      s.background=new T.Color(0x9ebcdf)
      camera.fov=f;camera.position.set(...da);camera.lookAt(...a);camera.updateProjectionMatrix()
      r.render(s,camera); await finito(); r.render(s,camera)
      const gl=r.getContext()
      if (gl.isContextLost()||gl.getError()!==gl.NO_ERROR) throw Error('Errore WebGL')
      return [r.info.render.triangles,r.info.render.calls,r.domElement.toDataURL('image/jpeg',.965).split(',')[1]]
    }
  },e.LIVELLO||'ultra')
  for (const n of richieste) {
    const [tri,chiamate,jpeg]=await page.evaluate(v=>window.scattaPieghevoli(v),viste[n])
    writeFileSync(join(dir,n+'.jpg'),Buffer.from(jpeg,'base64'))
    console.log(n,tri,chiamate)
    if (errori.length) throw Error(errori.join('\n'))
  }
} finally { await b.close() }
