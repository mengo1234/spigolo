// PORTA=5420 CHROME=… node prove/cavalletto-studio.mjs cartella [sella trave ...]
// Le terrazze vere su un pendio comune. Le inquadrature sono fisse nello spazio del rifugio.
import puppeteer from 'puppeteer-core'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'

const [dir='prove/uscite/cavalletto',...nomi]=process.argv.slice(2)
const viste = {
  sella:[0,[-1.36,.74,7.77],[-1.845,.43,7.45],39],
  trave:[0,[-1.28,.47,7.02],[-1.86,.445,7.45],36],
  sci:[0,[-4.82,.625,7.02],[-4.45,.464,7.50],41],
  bastoni:[0,[-3.148,.65,7.89],[-3.41,.462,7.53],37],
  tavole:[0,[5.48,1.095,6.40],[6.36,.28,7.41],55],
  piedi:[1,[.045,-.168,6.21],[-.60,-.245,5.75],45],
  rovescio:[2,[.882,.834,4.27],[-.565,.27,5.36],57],
  fila:[0,[-2.15,1.30,11.06],[-4.4,.285,7.45],52],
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
    const camera=new T.PerspectiveCamera(42,innerWidth/innerHeight,.02,60), scene=[]
    window.scattaCavalletto=async ([i,da,a,f])=>{
      if (!scene[i]) {
        const {G,S}=scene[i]=terrazza(["Ratschingser Stub'n",'Saxnerhütte','Kalcheralm'][i],i?10.5:15.5,i?8.5:12.5,terreno)
        s.add(G);G.updateMatrixWorld(true)
        const cose=scene[i].cose=new Cose(G,64)
        for(const q of S.fermi) if(/^(snow|sci[0-7]|tavola[0-3]|bastoncini[0-2])$/.test(q.tipo)) {
          const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(q.su,q.giro,q.rollio,'YXZ')).setPosition(q.x,q.y,q.z)
          cose.apparecchia(cose.prendi(q.tipo),m,q.pieno??1)
        }
      }
      const {S,cose}=scene[i], occhio=new T.Vector3(...da), vicino=livello==='leggera'?0:5
      cose.guarda(occhio,vicino)
      await Promise.all([...cose.vasche.values()].map(q=>q.pronta))
      cose.guarda(occhio,vicino)
      if([...cose.vasche.values()].some(q=>q.pronta&&q.inAttesa)) throw Error('Attrezzo non caricato')
      S.distanza(1,a[0],a[2]);await finito();S.distanza(1,a[0],a[2])
      sole.target.position.set(...a)
      sole.position.copy(sole.target.position).add(new T.Vector3(-3,6,4))
      scene.forEach((q,k)=>{q.G.visible=k===i})
      s.background=new T.Color(0x9ebcdf)
      camera.fov=f;camera.position.set(...da);camera.lookAt(...a);camera.updateProjectionMatrix()
      r.render(s,camera); await finito(); r.render(s,camera)
      const gl=r.getContext()
      if (gl.isContextLost()||gl.getError()!==gl.NO_ERROR) throw Error('Errore WebGL')
      return [r.info.render.triangles,r.info.render.calls,r.domElement.toDataURL('image/jpeg',.965).split(',')[1]]
    }
  },e.LIVELLO||'ultra')
  for (const n of richieste) {
    const [tri,chiamate,jpeg]=await page.evaluate(v=>window.scattaCavalletto(v),viste[n])
    writeFileSync(join(dir,n+'.jpg'),Buffer.from(jpeg,'base64'))
    console.log(n,tri,chiamate)
    if (errori.length) throw Error(errori.join('\n'))
  }
} finally { await b.close() }
