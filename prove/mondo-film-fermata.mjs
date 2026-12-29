// Eseguito dal checkout dopo, anche quando il server espone la base.
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'

const [dir, opzione] = process.argv.slice(2), e = process.env
assert(dir && (!opzione || opzione === '--secco'))
const url = 'http://127.0.0.1:' + (e.PORTA || 5410)
const luci = [12, 17.5], piano = []
for (const ora of luci) {
  for (const vista of ['strada','piazzola','fianco','gronda']) {
    const nome = [vista,ora].join('-')
    piano.push({ora,vista,nome,t:0,misura:true})
    if (vista==='gronda' && ora===12) for(let i=0;i<16;i++)
      piano.push({ora,vista,t:i/15,misura:false,nome:join(nome+'-sequenza',String(i).padStart(3,'0'))})
  }
}
assert.equal(new Set(piano.map(v=>v.nome)).size,24)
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
  const p = await browser.newPage(), errori = []
  p.on('pageerror',err=>errori.push(err.message))
  p.on('console',m=>{ if (/GL_INVALID|shader error|VALIDATE_STATUS|CONTEXT_LOST/i.test(m.text())) errori.push(m.text()) })
  await p.setViewport({width:1920,height:1080,deviceScaleFactor:1})
  await p.evaluateOnNewDocument(()=>localStorage.setItem('spigolo',JSON.stringify({
    pratico:true,scelto:true,modo:'joystick',attrezzo:'sci',voce:false,qualita:'ultra',opz:{upscaling:'spento'}
  })))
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
  for (const vista of piano) {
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
    assert(dati.width===1920 && dati.height===1080,'Risoluzione non nativa')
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
} finally { await browser.close() }

if (dir.endsWith('/dopo-fermata')) {
  const prima = JSON.parse(readFileSync(join(dirname(dir),'prima-fermata','campioni.json'),'utf8'))
  const viste = elenco=>elenco.map(({nome,width,height,occhio,rotazione,fov,livello,upscaling,centro,mira})=>
    ({nome,width,height,occhio,rotazione,fov,livello,upscaling,centro,mira}))
  assert.deepEqual(viste(risultati),viste(prima),'Inquadrature diverse tra prima e dopo')
}

async function gioco() {
  const {S,scena:sc} = window.__s, M = sc.ap, camera = sc.c
  S.fase = 'foto'
  sc.passo = ()=>{}
  sc.scala = 1
  sc.dimensiona()
  sc.tu.gruppo.visible = false
  M.persone.fretta = true
  const {qualita} = await import('/src/qualita.js')
  const {passoLumi} = await import('/src/lumi.js')
  if(!M.paese?.quartiere?.lista) throw Error('Paese non inizializzato')
  const q = M.paese.quartiere.lista.find(q=>q.case.some(o=>o.che==='fermata'))
  if(!q) throw Error('Isolato di della fermata assente')
  const {c}=q.case.find(o=>o.che==='fermata')
  M.prepara(c.x,c.z)
  await M.pronto
  M.prepara(c.x,c.z)
  M.paesaggio.filari?.aggiorna(c.x,c.z,true)
  M.paese.aggiorna(c.x,c.z,true)
  const co=Math.cos(c.giro), si=Math.sin(c.giro)
  const locale=(x,y,z)=>[c.x+x*co+z*si,c.y+y,c.z-x*si+z*co]
  const centro=locale(0,0,0)
  const terra=(x,z)=>[x,M.altezza(x,z)+1.72,z]
  window.inquadra = async v=>{
    if (qualita.livello!=='ultra' || sc.ingrandisce!=='spento' || sc.ingrandita)
      throw Error('Profilo diverso da Ultra nativo')
    if(v.misura) M.cielo.ora(v.ora,0)
    const studio=v.vista==='gronda'
    const [sx,,sz]=v.vista==='strada' ? locale(0,0,15)
      : v.vista==='piazzola' ? locale(-5,0,9) : locale(10,0,6)
    const da=studio ? locale(-.4+4.4*v.t,1.58,5.6) : terra(sx,sz)
    const mira=studio ? locale(2.6,2.7,2.35) : locale(0,2,0)
    camera.position.set(...da)
    camera.up.set(0,1,0)
    camera.fov = studio ? 39 : 52
    camera.near = .15
    camera.far = 70000
    camera.lookAt(...mira)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    const [x,y,z] = da, qui = {x,y,z}
    if (v.misura) {
      M.paese.aggiorna(x,z,true)
      for (let k=0;k<6 || (M.boschi?.coda?.length && k<900);k++) M.aggiorna(camera,qui,40+k/60)
      for (let i=0;i<30;i++) passoLumi(.05,camera)
      M.ombre?.aggiorna(camera,x,y,z,true)
      M.suolo?.aggiorna(x,z,true)
      for (let i=0;i<260;i++) M.contatti.aggiorna(x,z)
      M.contatti.aggiorna(x,z,true)
    }
    const punti=(studio ? [[2.3,2.5,2.9],[3.1,2.95,2.9]] : [[-5.55,2.7,3.05],[5.55,3,3.05],[0,4.6,0]])
      .map(p=>camera.position.clone().set(...locale(...p)).project(camera))
    if(punti.some(p=>!(Math.abs(p.x)<1 && Math.abs(p.y)<1 && Math.abs(p.z)<1)))
      throw Error('Fermata fuori campo '+v.nome)
    if(!q.pronto || !q.su || !q.o?.visible) throw Error('Isolato vicino assente '+v.nome)
    return {r:sc.r,camera,disegna:()=>sc.ritrae(),extra:{livello:qualita.livello,upscaling:sc.ingrandisce,mira,centro,distanzaIsolato:q.d}}
  }
}
