// Eseguito dal checkout dopo, anche quando il server espone la base.
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'

const [dir, opzione] = process.argv.slice(2), e = process.env
assert(dir && (!opzione || opzione === '--secco'))
const url = 'http://127.0.0.1:' + (e.PORTA || 5410)
const luci = [12, 17.5], piano = []
for (const tema of ['gande','rosa']) for (const ora of luci) {
  for (const vista of ['strada','retro','colmo']) {
    const nome = [tema,vista,ora].join('-')
    piano.push({tema,ora,vista,nome,t:0,misura:true})
    if (vista==='colmo' && ora===12) for(let i=0;i<16;i++)
      piano.push({tema,ora,vista,t:i/15,misura:false,nome:join(nome+'-sequenza',String(i).padStart(3,'0'))})
  }
}
assert.equal(new Set(piano.map(v=>v.nome)).size,44)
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

if (dir.endsWith('/dopo-case-paese')) {
  const prima = JSON.parse(readFileSync(join(dirname(dir),'prima-case-paese','campioni.json'),'utf8'))
  const viste = elenco=>elenco.map(({nome,width,height,occhio,rotazione,fov,livello,upscaling,casa,mira})=>
    ({nome,width,height,occhio,rotazione,fov,livello,upscaling,casa,mira}))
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
  const caseVere = M.paese.quartiere.lista.flatMap(q=>q.case.filter(o=>o.che==='casa').map(({c})=>({q,c})))
  let precedente
  window.inquadra = async v=>{
    if (qualita.livello!=='ultra' || sc.ingrandisce!=='spento' || sc.ingrandita)
      throw Error('Profilo diverso da Ultra nativo')
    const gande=v.tema==='gande'
    const casa=caseVere.find(({c})=>c.x0===(gande?-225.3:431.4))
      ?? (!gande && caseVere.find(({c})=>c.x0===799.3))
    if(!casa) throw Error('Casa assente '+v.tema)
    const {q,c}=casa, p=c.parti[0]
    if(p.colmo!=='u' || p.abbaini!==(gande?5:2)) throw Error('Falda diversa')
    if(precedente!==c){
      M.prepara(c.x,c.z)
      await M.pronto
      M.prepara(c.x,c.z)
      M.paesaggio.filari?.aggiorna(c.x,c.z,true)
      M.paese.aggiorna(c.x,c.z,true)
      precedente=c
    }
    if(v.misura) M.cielo.ora(v.ora,0)
    // Assi di corpo() in casa.js. Il colmo è lungo z, la falda +x
    // guarda il retro della casa. La mira resta fissa tra le versioni.
    const a=c.giro+Math.PI/2, co=Math.cos(a), si=Math.sin(a)
    const y0=c.y+p.n*p.hp+.2+p.d*p.pend/2
    const locale=(x,y,z)=>[c.x+x*co+z*si,y0+y,c.z-x*si+z*co]
    const b=p.w*(gande ? .168 : .21)
    const strada=v.vista==='strada', retro=v.vista==='retro'
    const mira=strada ? locale(.3*p.d,-1,b) : locale(.65,.55,b)
    const da=strada ? locale(21,1.7-y0+M.altezza(c.x+21*co+(b+6)*si,c.z-21*si+(b+6)*co),b+6)
      : retro ? locale(gande?-3.8:-1.6,gande?2.3:3.4,b+3.4)
      : locale(2+3.6*v.t,3.8-1.6*v.t,b-6.2)
    camera.position.set(...da)
    camera.up.set(0,1,0)
    camera.fov = strada ? 52 : 46
    camera.near = .15
    camera.far = 70000
    camera.lookAt(...mira)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    const [x,y,z] = mira, qui = {x,y,z}
    if (v.misura) {
      for (let k=0;k<6 || (M.boschi?.coda?.length && k<900);k++) M.aggiorna(camera,qui,40+k/60)
      for (let i=0;i<30;i++) passoLumi(.05,camera)
      M.ombre?.aggiorna(camera,x,y,z,true)
      M.suolo?.aggiorna(x,z,true)
      for (let i=0;i<260;i++) M.contatti.aggiorna(x,z)
      M.contatti.aggiorna(x,z,true)
    }
    if(!q.pronto || !q.su || !q.o?.visible) throw Error('Isolato vicino assente '+v.nome)
    return {r:sc.r,camera,disegna:()=>sc.ritrae(),extra:{livello:qualita.livello,upscaling:sc.ingrandisce,mira,casa:[c.x0,c.z0]}}
  }
}
