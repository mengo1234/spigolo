// Eseguito dal checkout dopo, anche quando il server espone la base.
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'

const [dir, opzione] = process.argv.slice(2), e = process.env
assert(dir && (!opzione || opzione === '--secco'))
const url = 'http://127.0.0.1:' + (e.PORTA || 5410)
const luci = [12, 17.5], piano = []
for (const ambiente of ['gioco','studio']) for (const tema of ['pedana','ciglio']) {
  for (const ora of luci) {
    const nome = [ambiente,tema,ora].join('-')
    piano.push({ambiente,tema,ora,nome,t:0,misura:true})
    if (ambiente==='gioco' && ora===12) {
      for (let i=0;i<16;i++) piano.push({ambiente,tema,ora,t:i/15,misura:false,
        nome:join(nome+'-sequenza',String(i).padStart(3,'0'))})
    }
  }
}
assert.equal(new Set(piano.map(v=>v.nome)).size,40)
if (opzione==='--secco') {
  console.log(dir,url,e.ANGOLO,e.LIVELLO,e.SU,piano.length,'JPG previsti')
  console.log(piano.filter(v=>v.misura).map(v=>v.nome))
  process.exit(0)
}

const {default:puppeteer} = await import('puppeteer-core')
const browser = await puppeteer.launch({executablePath:e.CHROME,headless:true,protocolTimeout:600000,
  args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle='+(e.ANGOLO||'metal')]})
const risultati = []
try {
  for (const ambiente of ['gioco','studio']) {
    const p = await browser.newPage(), errori = []
    p.on('pageerror',err=>errori.push(err.message))
    p.on('console',m=>{ if (/GL_INVALID|shader error|VALIDATE_STATUS|CONTEXT_LOST/i.test(m.text())) errori.push(m.text()) })
    await p.setViewport({width:1920,height:1080,deviceScaleFactor:1})
    await p.evaluateOnNewDocument(()=>localStorage.setItem('spigolo',JSON.stringify({
      pratico:true,scelto:true,modo:'joystick',attrezzo:'sci',voce:false,qualita:'ultra',opz:{upscaling:'spento'}
    })))
    if (ambiente==='gioco') {
      await p.goto(url+'/')
      await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'",{timeout:200000})
      await p.evaluate(()=>{
        const sc = window.__s.scena
        sc.ingrandimento('spento')
        sc.scegli('ultra')
        sc.bloccaQualita = true
        sc.disegna = ()=>{}
        document.getElementById('giretto').click()
      })
      await p.waitForFunction("document.body.dataset.schermo === 'sci'",{timeout:300000})
      await p.evaluate(gioco)
    } else {
      await p.goto(url+'/prove/marche.html?atlante')
      await p.waitForFunction('window.pronto',{timeout:180000})
      await p.evaluate(studio)
    }
    for (const vista of piano.filter(v=>v.ambiente===ambiente)) {
      const {jpeg,...dati} = await p.evaluate(async v=>{
        const {r,disegna,camera,extra} = await window.inquadra(v)
        const gl = r.getContext(), pixel = new Uint8Array(4), ms = []
        const sincronizza = ()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
        if (v.misura) {
          disegna(); disegna(); sincronizza()
          for (let k=0;k<7;k++) {
            const inizio = performance.now()
            disegna(); sincronizza()
            ms.push(+(performance.now()-inizio).toFixed(3))
          }
        }
        disegna()
        if (gl.isContextLost() || gl.getError()!==gl.NO_ERROR) throw Error('Errore WebGL '+v.nome)
        const {width,height} = r.domElement
        return {width,height,ms,triangoli:r.info.render.triangles,chiamate:r.info.render.calls,
          occhio:camera.position.toArray(),rotazione:camera.quaternion.toArray(),fov:camera.fov,...extra,
          jpeg:r.domElement.toDataURL('image/jpeg',.965).split(',')[1]}
      },vista)
      if (errori.length) throw Error(errori.join('\n'))
      const file = join(dir,vista.nome+'.jpg'), bytes = Buffer.from(jpeg,'base64')
      assert(bytes.length>10000 && bytes.readUInt16BE()===0xffd8,file)
      mkdirSync(dirname(file),{recursive:true})
      writeFileSync(file,bytes)
      risultati.push({...vista,...dati})
      writeFileSync(join(dir,'campioni.json'),JSON.stringify(risultati,null,2))
      if (vista.misura) console.log(vista.nome,dati)
    }
    await p.close()
  }
} finally { await browser.close() }

if (dir.endsWith('/dopo-edifici')) {
  const prima = JSON.parse(readFileSync(join(dirname(dir),'prima-edifici','campioni.json'),'utf8'))
  const viste = elenco=>elenco.map(({nome,width,height,occhio,rotazione,fov,livello,upscaling})=>
    ({nome,width,height,occhio,rotazione,fov,livello,upscaling}))
  assert.deepEqual(viste(risultati),viste(prima),'Inquadrature diverse tra prima e dopo')
}

async function gioco() {
  const {S,scena:sc} = window.__s, M = sc.ap, camera = sc.c
  S.fase = 'foto'
  sc.passo = ()=>{}
  sc.tu.gruppo.visible = false
  M.persone.fretta = true
  const {qualita} = await import('/src/qualita.js')
  const {passoLumi} = await import('/src/lumi.js')
  const q = S.R.extra.festa.posti.find(f=>f.grande)
  const cos = Math.cos(q.rot), sin = Math.sin(q.rot)
  const locale = (u,h,v)=>[q.x+u*cos+v*sin,q.y+h,q.z-u*sin+v*cos]
  let tema, bordo
  window.inquadra = async v=>{
    if (qualita.livello!=='ultra' || sc.ingrandisce!=='spento' || sc.ingrandita)
      throw Error('Profilo diverso da Ultra nativo')
    const pedana = v.tema==='pedana', cambio = tema!==v.tema
    if (cambio) {
      tema = v.tema
      const x = pedana?q.x:330, z = pedana?q.z:-1405
      M.prepara(x,z); await M.pronto; M.prepara(x,z)
      M.paesaggio.filari?.aggiorna(x,z,true)
      if (!pedana) {
        // Stesso settore di 15-strada-paese. La camera segue il segmento
        // della strada reale, indipendente dalle posizioni dei grumi.
        M.paese.aggiorna(x,z,true)
        let minimo = Infinity
        for (const cella of M.paese.grumi.celle.values()) for (const [a,b] of cella) {
          const d = Math.hypot(a.x-x,a.z-z)
          if (a.da===0 && a.P[1][0]>.23 && Math.hypot(b.x-a.x,b.z-a.z)>1 && d<minimo) {
            minimo = d
            bordo = [a,b]
          }
        }
        if (!bordo || minimo>100) throw Error('Ciglio assente in paese')
      }
    }
    if (v.misura) M.cielo.ora(v.ora,0)
    let da, mira
    if (pedana) {
      da = locale(-.9+1.8*v.t,1.58,2.4-1.1*v.t)
      mira = locale(.1,.03,-.25)
    } else {
      const [a,b] = bordo
      const sulBordo = (t,h,d)=>[a.x+(b.x-a.x)*t+d*a.nx,a.y+(b.y-a.y)*t+h,a.z+(b.z-a.z)*t+d*a.nz]
      da = sulBordo(.1+.6*v.t,1.35,-1.45)
      mira = sulBordo(.67+.25*v.t,.12,.17)
    }
    camera.position.set(...da)
    camera.up.set(0,1,0)
    camera.fov = 54
    camera.near = .15
    camera.far = 70000
    camera.lookAt(...mira)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    const [x,y,z] = mira, qui = {x,y,z}
    if (v.misura) {
      for (let k=0;k<6 || (M.boschi?.coda?.length && k<900);k++) M.aggiorna(camera,qui,40+k/60)
      for (let k=0;pedana && !q.scena?.gruppo?.pronto && k<300;k++) {
        M.aggiorna(camera,qui,sc.t+=1/30)
        await new Promise(resolve=>setTimeout(resolve,40))
      }
      if (pedana && !q.scena?.gruppo?.pronto) throw Error('Pedana non pronta')
      if (!pedana && !M.paese.grumi.maglie?.some(o=>o.count)) throw Error('Grumi assenti')
      for (let i=0;i<30;i++) passoLumi(.05,camera)
      M.ombre?.aggiorna(camera,x,y,z,true)
      M.suolo?.aggiorna(x,z,true)
      for (let i=0;i<260;i++) M.contatti.aggiorna(x,z)
      M.contatti.aggiorna(x,z,true)
    }
    return {r:sc.r,camera,disegna:()=>sc.ritrae(),extra:{livello:qualita.livello,upscaling:sc.ingrandisce,mira}}
  }
}

async function studio() {
  const base = document.createElement('base')
  base.href = location.origin+'/'
  document.head.prepend(base)
  document.body.replaceChildren()
  const {metti} = await import('/src/qualita.js')
  metti('ultra')
  const {terrazza} = await import('/src/terrazza.js'), {finito} = await import('/src/fabbrica.js')
  const {Tela,strade,materialiStrade} = await import('/src/strade.js')
  const {Grumi} = await import('/src/ciglio.js')
  const T = window.THREE, r = new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
  r.setSize(innerWidth,innerHeight)
  r.toneMapping = T.ACESFilmicToneMapping
  r.shadowMap.enabled = true
  const s = new T.Scene(), camera = new T.PerspectiveCamera(48,innerWidth/innerHeight,.015,80)
  const sole = new T.DirectionalLight(), cielo = new T.HemisphereLight(0xe4f0ff,0xdbe6ff,1.5)
  sole.castShadow = true
  sole.shadow.mapSize.set(2048,2048)
  Object.assign(sole.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:.1,far:16})
  sole.shadow.camera.updateProjectionMatrix()
  sole.shadow.normalBias = .0018
  s.add(sole,cielo,sole.target)
  s.background = new T.Color(0x9ebcdf)
  const {G,S} = terrazza("Ratschingser Stub'n",15.5,12.5,(x,z)=>-.36+.012*x-.015*z)
  const strada = new T.Group(), A = new Tela(), mat = materialiStrade().via
  const neve = new Grumi(strada,mat)
  const p = Array.from({length:21},(_,i)=>[(i-10)*3,-1200+3*Math.sin(i*.48)])
  const quota = (x,z)=>12+.04*x+.03*(z+1200)
  strade([{p,largo:7}],{
    margine:()=>-100,suolo:quota,grezza:quota,fianco:()=>'piano',
    piazza:()=>false,zona:()=>({A}),occupa(){},palo(){},steccato(){},
    grumo:(a,b)=>neve.passo(a,b)
  })
  A.insu()
  strada.add(A.maglia(mat))
  neve.aggiorna(0,-1200)
  s.add(G,strada)
  G.updateMatrixWorld(true)
  S.distanza(1,0,0); await finito(); S.distanza(1,0,0)
  window.inquadra = async v=>{
    const pedana = v.tema==='pedana', sera = v.ora>15
    G.visible = pedana
    strada.visible = !pedana
    const mira = pedana?[0,0,0]:[-.36,12.36,-1199.35]
    camera.position.set(...(pedana?[.32,.49,.59]:[-.69,12.72,-1199.96]))
    camera.lookAt(...mira)
    sole.target.position.set(...mira)
    sole.position.copy(sole.target.position).add(new T.Vector3(...(sera?[6,1.6,-2]:[-3,6,4])))
    sole.color.setHex(sera?0xffb378:0xffefd9)
    sole.intensity = sera?2.6:3.75
    cielo.intensity = sera ? .8 : 1.5
    const disegna = ()=>r.render(s,camera)
    disegna(); await finito()
    return {r,camera,disegna,extra:{mira,livello:'ultra',upscaling:'spento'}}
  }
}
