// node prove/passo-scarponi-studio.mjs --nodo
// PORTA=5420 CHROME=… node prove/passo-scarponi-studio.mjs cartella [sci-fresca tavola-fresca sci-battuta tavola-battuta]
// SEQUENZA=16 per esportare 16 fotogrammi equidistanti anziché le tre fasi principali.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import assert from 'node:assert/strict'
const [dir='prove/uscite/passo-studio',...richieste] = process.argv.slice(2)
const nomi = ['sci-fresca','tavola-fresca','sci-battuta','tavola-battuta']
const scelte = richieste.length ? richieste : nomi
for (const n of scelte) assert(nomi.includes(n))
const larghezza = Number(process.env.L ?? 760), n = Number(process.env.SEQUENZA ?? 0)
assert([0,4,8,16,32,64].includes(n))
const scatti = n ? Object.fromEntries(Array.from({length:n},(_,k)=>[k*64/n,String(k).padStart(3,'0')]))
  : {2:'01-tacco',36:'02-spinta',54:'03-recupero'}
const passi = existsSync('src/posa-piedi.js') ? 'src/posa-piedi.js' : 'prove/uscite/posa-piedi.js'

if (dir==='--nodo') {
  const T = await import('three')
  const { tu, posaIdeale } = await import('./giocatore-nodo.mjs')
  const { camminata } = await import('./pose-scarponi.mjs')
  const scena = new T.Scene(), camera = new T.PerspectiveCamera(32,4/3,.025,32)
  const A = { T, tu, posaIdeale, scena, camera, materia:new T.MeshStandardMaterial(),
    ...await import('../src/impronta.js'), ...await import('../src/tavola-posa.js'),
    ...await import('../src/passo-scarponi.js'), ...await import('../'+passi) }
  tu.dettaglio(0)
  A.tav = new A.Posa(tu).T
  await (await import('../src/attrezzatura.js')).caratteri
  scena.add(tu.gruppo)
  for (const nome of scelte) {
    const prima = [], luce = []
    let bordo = 0, cambiati = 0
    for (const dopo of [false,true]) for (const p of camminata(A,nome,dopo)) {
      if (!dopo) prima.push(p)
      else {
        const q = prima[p.f]
        assert.equal(q.impronte,p.impronte)
        assert.deepEqual(q.mira,p.mira)
        if (q.caviglie.some((xyz,i)=>Math.abs(xyz[1]-p.caviglie[i][1])>.001)) cambiati++
      }
      assert(A.orme.m.visible && !A.tav.gruppo.visible)
      for (let i=0;i<2;i++) {
        const piede = tu.piedi[i]
        assert(!piede.userData.sci.visible)
        const scarpa = A.tav.addosso ? A.tav.scarponi[i] : piede.userData.scarpa
        assert(scarpa.visible && scarpa.maglia.visible && scarpa.parent===piede)
        assert.equal(piede.userData.scarpa.visible,!A.tav.addosso)
        const punti = scarpa.maglia.geometry.attributes.position, v = new T.Vector3()
        let minimo = Infinity
        for (let k=0;k<punti.count;k+=7) {
          v.fromBufferAttribute(punti,k).applyMatrix4(scarpa.maglia.matrixWorld)
          // La parte sotto la neve non è visibile.
          const h = v.y-(.082*v.x-.089*v.z)
          minimo = Math.min(minimo,h)
          if (h<-.005) continue
          v.project(camera)
          bordo = Math.max(bordo,Math.abs(v.x),Math.abs(v.y))
        }
        if (p.f===54 && i===0) luce.push(minimo)
      }
    }
    console.log(nome,'coppie',prima.length,'diverse',cambiati,'estremo in camera',bordo.toFixed(3))
    console.log('aria sotto lo scarpone sinistro al recupero in mm',luce.map(x=>(x*1000).toFixed(1)))
    assert(prima.length===64 && cambiati>48 && bordo<.98)
  }
} else {
  mkdirSync(dir,{recursive:true})
  const puppeteer = (await import('puppeteer-core')).default
  const b = await puppeteer.launch({executablePath:process.env.CHROME??'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless:true,protocolTimeout:600000,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle='+(process.env.ANGOLO??'swiftshader'),'--enable-unsafe-swiftshader']})
  try {
    const p = await b.newPage(), errori = []
    p.on('pageerror',e=>errori.push(e.message))
    p.on('console',m=>{ if(m.type()==='error'&&!m.text().includes('404')) errori.push(m.text()) })
    const origine = 'http://127.0.0.1:'+(process.env.PORTA??5410)
    await p.goto(origine+'/prove/marche.html?atlante')
    await p.waitForFunction('window.pronto')
    // Anche se la camminata di Claude è ancora su un ramo separato, usiamo
    // il suo sorgente senza modificarlo. Gli import si risolvono sul server.
    const sorgente = readFileSync(passi,'utf8').replace(/from ['"](?:\.\/|\.\.\/\.\.\/src\/)/g,"from '"+origine+'/src/')
    await p.evaluate(async ({larghezza,cammino})=>{
      const T=window.THREE, base=document.createElement('base')
      base.href=location.origin+'/'; document.head.prepend(base)
      await import('/src/luce.js')
      const {metti}=await import('/src/qualita.js')
      metti('ultra')
      const {Sciatore,posaIdeale}=await import('/src/sciatore.js')
      const {luceStudio}=await import('/prove/luce-studio.js')
      const {camminata}=await import('/prove/pose-scarponi.mjs')
      const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
      r.setSize(larghezza,Math.round(larghezza*.75))
      r.toneMapping=T.ACESFilmicToneMapping
      r.shadowMap.enabled=true
      const scena=new T.Scene(), {sole,volta}=luceStudio({scena,r})
      volta.visible=false
      scena.background=new T.Color(0xb9cbdc)
      Object.assign(sole.shadow.camera,{left:-1.6,right:1.6,top:2.1,bottom:-1.1,near:1,far:10})
      sole.shadow.camera.updateProjectionMatrix()
      sole.shadow.bias=-.000045; sole.shadow.normalBias=.001
      const materia = new T.MeshStandardMaterial({color:0xe9f3ff,roughness:.8})
      const neve=new T.Mesh(new T.PlaneGeometry(24,24),materia)
      neve.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(-.082,1,.089).normalize())
      neve.receiveShadow=true
      const camera=new T.PerspectiveCamera(32,4/3,.025,32)
      const tu=new Sciatore('tu')
      await tu.pronto
      tu.dettaglio(0)
      scena.add(neve,tu.gruppo)
      const A = { T, tu, posaIdeale, scena, camera, materia,
        ...await import('/src/impronta.js'), ...await import('/src/tavola-posa.js'),
        ...await import('/src/passo-scarponi.js'), ...await import('data:text/javascript;base64,'+cammino) }
      A.tav = new A.Posa(tu).T
      await (await import('/src/attrezzatura.js')).caratteri
      window.inizia = (nome,dopo) => { window.sequenza = camminata(A,nome,dopo) }
      window.scattapasso = f => {
        let q
        do { q = window.sequenza.next() } while(!q.done&&q.value.f<f)
        if (q.done || q.value.f!==f) throw Error('Fotogramma mancante')
        const {mira,impronte}=q.value
        sole.target.position.copy(mira)
        sole.position.copy(mira).add(new T.Vector3(-3.2,4.1,-3.6))
        r.render(scena,camera)
        const err=r.getContext().getError()
        if(err)throw Error('Errore WebGL '+err)
        return {impronte,png:r.domElement.toDataURL('image/png').split(',')[1]}
      }
    },{larghezza,cammino:Buffer.from(sorgente).toString('base64')})
    for (const nome of scelte) {
      const prima = new Map()
      for (const dopo of [false,true]) {
        await p.evaluate((nome,dopo)=>window.inizia(nome,dopo),nome,dopo)
        for (const [k,fase] of Object.entries(scatti)) {
          const {png,impronte} = await p.evaluate(f=>window.scattapasso(f),Number(k))
          assert.deepEqual(errori,[])
          if (!dopo) prima.set(k,impronte)
          else assert.equal(prima.get(k),impronte)
          const file=dir+'/'+nome+'-'+fase+'-'+(dopo?'dopo':'prima')+'.png'
          writeFileSync(file,Buffer.from(png,'base64'))
          console.log(file)
        }
      }
    }
  } finally { await b.close() }
}
