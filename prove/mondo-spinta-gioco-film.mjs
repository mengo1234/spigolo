// Stesso file per entrambi i server. Node senza Chrome: node prove/mondo-spinta-gioco-film.mjs --secco
// Mac: PORTA=5410 CHROME=... ANGOLO=metal node prove/mondo-spinta-gioco-film.mjs prima (poi dopo)
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs'

const versioni = ['prima', 'dopo']
const versione = process.argv[2]
const puntali = process.env.PUNTALI === '1'
const secco = versione === '--secco'
assert(secco || (versioni.includes(versione) && process.env.CHROME), 'Usare --secco oppure prima/dopo con CHROME')
const scene = ['spinta-profilo', 'spinta-recupero']
const fine = 156

// Eseguito anche nella pagina, senza dipendenze dalla chiusura Node.
async function installa(secco) {
  const { tu, posaIdeale } = secco ? await import('./giocatore-nodo.mjs') :
    { tu: globalThis.__s.scena.tu, posaIdeale: (await import('/src/sciatore.js')).posaIdeale }
  const src = secco ? '../src/' : '/src/'
  const { Anima } = await import(src+'anima.js')
  const { Discesa } = await import(src+'fisica.js')
  const { misura } = await import(src+'comandi.js')
  const { Battuta } = await import(src+'racchette.js')
  globalThis.inquadra = (c,doppia) => {
    c.up.set(0,1,0)
    // +Z locale dietro gli sci. Il bersaglio è solidale agli sci, non al busto.
    const mira = tu.gruppo.position.clone().set(0,1.02,-.18)
    const da = mira.clone().set(doppia ? -2.6 : 3.65,.18,doppia ? 2.3 : 0)
    c.position.copy(tu.gruppo.localToWorld(da.add(mira)))
    c.lookAt(tu.gruppo.localToWorld(mira))
    c.updateMatrixWorld()
  }
  // La regia di riferimento è salvata nel primo film. Una differenza
  // apprezzabile del tracciato va segnalata prima di riprodurla.
  globalThis.regiaSpinta = (c,ref) => {
    if(!ref)return null
    const distanza=c.position.distanceTo(c.position.clone().fromArray(ref.posizione))
    const angolo=c.quaternion.angleTo(c.quaternion.clone().fromArray(ref.quaternione))
    if(!(distanza<=.0001 && angolo<=.00002))
      throw Error('Percorso camera diverso '+JSON.stringify({distanza,angolo}))
    c.position.fromArray(ref.posizione)
    c.quaternion.fromArray(ref.quaternione)
    c.updateMatrixWorld(true)
    return {distanza,angolo}
  }
  // Le punte calcolate da Sciatore sono nel riferimento del genitore dei bastoni.
  // Limita la misura alla punta metallica, escludendo rondella e lacciolo.
  const estremita = new WeakMap()
  globalThis.appoggiSpinta = (mondo,precedente) => tu.punti.punte.map((p,i) => {
    const q = tu.bastoni[i].parent.localToWorld(p.clone())
    const h = mondo.altezza(q.x,q.z)
    const da = precedente?.[i]?.xyz
    const asta=tu.bastoni[i].children[0]
    const pos=asta.geometry.attributes.position
    if(!asta.visible || !pos?.count) throw Error('Asta assente '+i)
    asta.updateWorldMatrix(true,false)
    const w=q.clone()
    let indici=estremita.get(pos)
    if(!indici){
      indici=[]
      for(let j=0;j<pos.count;j++){
        w.fromBufferAttribute(pos,j).applyMatrix4(asta.matrixWorld)
        if(w.distanceToSquared(q)<.035**2) indici.push(j)
      }
      if(!indici.length) throw Error('Nessuna punta vicino al riferimento '+i)
      estremita.set(pos,indici)
    }
    let puntaMm=Infinity
    for(const j of indici){
      w.fromBufferAttribute(pos,j).applyMatrix4(asta.matrixWorld)
      puntaMm=Math.min(puntaMm,(w.y-mondo.altezza(w.x,w.z))*1000)
    }
    if(!Number.isFinite(puntaMm)) throw Error('Quota della punta non finita')
    return { xyz:q.toArray(), puntaMm, vertici:indici.length, localeMm:p.y*1000, neveMm:(q.y-h)*1000,
      passoXZmm:da ? Math.hypot(q.x-da[0],q.z-da[2])*1000 : null }
  })
  const dt = 1/60
  let a, d, tasto, metri
  globalThis.passoSpinta = (doppia, f) => {
    if (!f) {
      a = new Anima()
      a.gioco = true
      d = new Discesa({pendenza:5})
      d.mondo = true
      d.attrezzo = 'sci'
      d.v = 3
      tasto = new Battuta()
      metri = 0
      // Primo colloca di ogni sequenza come su una nuova discesa.
      tu.quando = undefined
      tu.applica(posaIdeale(0))
    }
    const r = d.racchette
    const premuto = f === 12 || f === 40
    if (tasto.passo(dt,premuto,premuto)) r.accoda(tasto.k)
    // Stessi due colpi e stesso pendio per entrambe le viste, a 3 m/s costanti.
    d.spingi(null,dt,0)
    if (f) metri += d.v*dt
    const m = misura({x:0,y:0},d,{t:f*dt,uovo:0,carica:0})
    const posa = a.passo({...posaIdeale(0), leva:m.leva, piega:(m.piegaS+m.piegaD)/2,
      bustoAvanti:m.bustoAvanti, angolazione:m.angolazione, braccia:m.braccia},d,dt)
    tu.applica(posa)
    return { f, leva:posa.leva, attrezzo:d.attrezzo, premuto, passi:r.passi, coda:r.coda, fase:r.rema, impulso:r.forza===1,
      metri, v:d.v, busto:posa.bustoAvanti }
  }
}

function verifica(modo, serie) {
  assert(serie.every(p=>p.leva && p.attrezzo==='sci' && p.v===3))
  assert.equal(serie.length,fine+1)
  assert(serie.every((p,i)=>p.f===i && Number.isFinite(p.busto)))
  assert.deepEqual(serie.filter(p=>p.premuto).map(p=>p.f),[12,40])
  const impulsi = serie.filter(p=>p.impulso).map(p=>p.f)
  assert.deepEqual(impulsi,[23,66])
  assert.equal(serie[40].coda,true)
  const secondo = serie.find(p=>p.passi===2).f
  assert.equal(secondo,56)
  assert.equal(serie[secondo-1].coda,true)
  assert(serie[secondo].fase>0 && !serie[secondo].coda)
  assert.equal(serie.at(-1).passi,2)
  const fineColpo = serie.find(p=>p.passi===2 && !p.fase).f
  assert(fine-fineColpo>=12 && serie.slice(fineColpo).every(p=>!p.coda && !p.fase && !p.premuto))
  // Finestra mobile di cinque intervalli (83,3 ms) fra i colpi e dopo il secondo.
  const calo = (inizio,fine) => serie.slice(inizio,fine-4).map(p=>({
    da:p.f, a:p.f+5, gradi:p.busto-serie[p.f+5].busto
  })).sort((a,b)=>b.gradi-a.gradi)[0]
  const fraColpi = calo(impulsi[0],secondo)
  const recupero = calo(impulsi[1],fine)
  const rilascio = serie.slice(fineColpo-6,fineColpo+13).map(p=>+p.busto.toFixed(3))
  console.log(modo,{impulsi,secondo,fineColpo,fraColpi,recupero,dal:fineColpo-6,rilascio})
}

if (secco) {
  await installa(true)
  const { PerspectiveCamera } = await import('three')
  const { tu } = await import('./giocatore-nodo.mjs')
  const c = new PerspectiveCamera(32,16/9,.03,1000)
  for (const modo of scene) {
    const doppia = modo===scene[1]
    const serie = []
    let precedente
    for (let f=0; f<=fine; f++) {
      const passo = globalThis.passoSpinta(doppia,f)
      serie.push(passo)
      // Su piano sintetico verifica che il rollio ereditato non entri nel confronto.
      tu.gruppo.position.set(0,0,-passo.metri)
      globalThis.inquadra(c,doppia)
      const punte = globalThis.appoggiSpinta({altezza:()=>0},precedente)
      assert.equal(punte.length,2)
      for (const p of punte) {
        assert(Math.abs(p.neveMm-p.localeMm)<1e-5)
        assert(f ? Number.isFinite(p.passoXZmm) : p.passoXZmm === null)
      }
      precedente = punte
      if (passo.impulso) console.log(modo,f,punte.map(p=>[p.neveMm,p.passoXZmm,p.puntaMm,p.vertici]))
      const q = c.quaternion.toArray()
      if(!f){
        const ref={quaternione:q,posizione:c.position.toArray()}
        c.position.y+=.000006
        c.rotateX(.000001)
        const scarto=globalThis.regiaSpinta(c,ref)
        assert(scarto.distanza>0 && scarto.angolo>0)
        assert.deepEqual(c.position.toArray(),ref.posizione)
        assert.deepEqual(c.quaternion.toArray(),q)
        c.position.y+=.001
        assert.throws(()=>globalThis.regiaSpinta(c,ref),/Percorso camera diverso/)
        c.position.fromArray(ref.posizione)
        c.rotateY(.001)
        assert.throws(()=>globalThis.regiaSpinta(c,ref),/Percorso camera diverso/)
        c.quaternion.fromArray(q)
      }
      assert(Math.abs(tu.gruppo.worldToLocal(c.position.clone()).z-(doppia ? 2.12 : -.18))<1e-6)
      c.up.set(.6,.8,0)
      c.rotateZ(.25)
      globalThis.inquadra(c,doppia)
      assert.deepEqual(c.up.toArray(),[0,1,0])
      assert.deepEqual(c.quaternion.toArray(),q)
    }
    verifica(modo,serie)
  }
} else await riprendi()

async function riprendi() {
  const { default: puppeteer } = await import('puppeteer-core')
  const out = 'prove/uscite/mondo/', frames = out+'sequenze/'
  mkdirSync(frames,{recursive:true})
  const sequenza = []
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME, headless: true, protocolTimeout: 600000,
    args: ['--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', '--use-angle=' + (process.env.ANGOLO || 'metal')]
  })
  try {
    const p = await browser.newPage()
    const errori = []
    p.on('pageerror', e => { errori.push(e.message); console.error(e.message) })
    p.on('error', e => console.error(versione,'pagina',e.message))
    p.on('console',m=>{if(/WebGL|CONTEXT_LOST|GL_INVALID/i.test(m.text()))console.log(versione,m.text().slice(0,350))})
    p.setDefaultTimeout(300000)
    await p.setViewport({ width: 1600, height: 900, deviceScaleFactor: 1 })
    await p.evaluateOnNewDocument(() => {
      document.addEventListener('webglcontextlost',e=>console.error('WebGL perso',e.statusMessage),true)
      localStorage.setItem('spigolo', JSON.stringify({
        pratico: true, scelto: true, modo: 'joystick', attrezzo: 'sci', voce: false,
        qualita: 'ultra', opz: { upscaling: 'spento' }
      }))
      const raf = window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame = f => raf(t => {
        if (f.name !== 'ciclo' || !window.fermaGiocatore) f(t)
      })
    })
    await p.goto('http://127.0.0.1:' + (process.env.PORTA || 5410) + '/')
    await p.waitForFunction(() => window.__s?.scena?.mondo && document.body.dataset.vivo)
    await p.evaluate(() => {
      __s.scena.bloccaQualita = true
      document.getElementById('giretto').click()
    })
    await p.waitForFunction(() => __s.S?.fase === 'scia' && __s.S.gente?.pronti && !document.body.classList.contains('sipario'))
    await p.evaluate(()=>{window.fermaGiocatore=true})
    await p.evaluate(installa,false)
    const stato = await p.evaluate(async () => {
      const { scena: sc, S } = __s, { tu, c, r, ap } = sc
      await tu.pronto
      if (!tu.dita.pronte || !tu.atleta || sc.modo !== 'libero') throw Error('Giocatore non pronto')
      tu.dettaglio(0)
      tu.gruppo.visible = true
      const pista = S.gente.percorsi.find(q => q.lunga > 500)
      const [x,z] = pista.p(200), [u,v] = pista.p(204), rotta = Math.atan2(u-x,z-v)
      ap.prepara(x,z)
      await ap.pronto
      ap.cielo.meteo('sereno',0)
      ap.cielo.ora(12)
      // Il rilievo raggiunge gradualmente il valore legato all’ora. Inizializzalo
      // a mezzogiorno prima del primo colloca, anche sul Mac più lento.
      ap.gobbe.k=null
      ap.gobbe.aggiorna(12,0)
      ap.tGobbe=sc.t
      c.fov = 32
      c.near = .03
      c.updateProjectionMatrix()
      const gl = r.getContext()
      const verificaGL = fase => {
        const perso=gl.isContextLost(), codice=gl.getError()
        if(perso || codice) throw Error('WebGL '+JSON.stringify({fase,perso,codice}))
      }
      verificaGL('preparazione')
      const camera = () => ({
        posizione:c.position.toArray(), up:c.up.toArray(), quaternione:c.quaternion.toArray(),
        proiezione:c.projectionMatrix.toArray()
      })
      let precedente
      window.fotoSpinta = (doppia,f,ref) => {
        const inizio = performance.now()
        const passo = window.passoSpinta(doppia,f)
        const [px,pz] = pista.p(200+passo.metri)
        tu.colloca(px,pz,ap,rotta)
        tu.gruppo.updateMatrixWorld(true)
        window.inquadra(c,doppia)
        const scarto = window.regiaSpinta(c,ref)
        const prima = camera()
        const posaMs = performance.now()-inizio
        const punte = window.appoggiSpinta(ap,f ? precedente : null)
        precedente = punte
        if (!f) {
          ap.aggiorna(c,tu.gruppo.position,sc.t)
          sc.ritrae()
          gl.finish()
          verificaGL('prima inquadratura '+doppia)
        }
        const inizioRender = performance.now()
        sc.ritrae()
        gl.finish()
        verificaGL('render '+doppia+' '+f)
        const misura = { f, punte, scarto, rilievo:ap.gobbe.k, posaMs, renderSincronoMs:performance.now()-inizioRender }
        return { passo, misura, prima, dopo:camera(), foto:r.domElement.toDataURL('image/jpeg',.95).split(',')[1] }
      }
      return { x,z,rotta, rilievo:ap.gobbe.k, qualita: sc.nomeQualita, su: !!sc.ingrandita || !!sc.nitida.foto,
        livello: tu.fine, tela: [r.domElement.width,r.domElement.height] }
    })
    console.log(versione, stato)
    const fileVista = v => out+v+'-spinta-gioco-vista.json'
    writeFileSync(fileVista(versione),JSON.stringify(stato))
    if (versione==='dopo') assert.deepEqual(stato,JSON.parse(readFileSync(fileVista('prima'),'utf8')))
    assert.equal(stato.qualita, 'ultra')
    assert.equal(stato.su, false)
    assert.equal(stato.livello, 0)
    const traccia = v => out+v+'-spinta-gioco-traccia.json'
    const base = versione==='dopo' ? JSON.parse(readFileSync(traccia('prima'),'utf8')) : null
    const dati = {}, misure = {}
    for (const modo of scene) {
      const serie = dati[modo] = []
      misure[modo] = []
      for (let f=0; f<=fine; f++) {
        const {passo,misura,prima,dopo,foto} = await p.evaluate((d,n,ref)=>window.fotoSpinta(d,n,ref),modo===scene[1],f,base?.[modo][f].camera ?? null)
        assert.equal(misura.rilievo,stato.rilievo)
        assert.equal(!!misura.scarto,!!base)
        assert.equal(misura.punte.length,2)
        assert(misura.punte.every(p=>Number.isFinite(p.puntaMm) && p.vertici>0))
        assert(misura.punte.every(p=>Number.isFinite(p.neveMm) && (!f || Number.isFinite(p.passoXZmm))))
        misure[modo].push(misura)
        assert.deepEqual(prima.up,[0,1,0])
        assert(Math.abs(Math.hypot(...prima.quaternione)-1)<1e-8)
        assert.deepEqual(dopo,prima,modo+' camera durante il rendering '+f)
        const {busto,...controlli} = passo
        const record = {...controlli,camera:prima}
        if (base) {
          const {busto:angoloBase,...atteso} = base[modo][f]
          if(puntali) assert.equal(busto,angoloBase,modo+' busto '+f)
          assert.deepEqual(record,atteso,modo+' comandi e camera tra versioni '+f)
        }
        serie.push({...record,busto})
        const jpg = Buffer.from(foto,'base64')
        assert(jpg.length > 2000 && jpg.readUInt16BE() === 0xffd8)
        const nome = versione + '-' + modo + '-' + String(f).padStart(3,'0') + '.jpg'
        writeFileSync(frames+nome, jpg)
        if ([0,23,45,66,87,100].includes(f)) writeFileSync(out+nome,jpg)
        sequenza.push({ prima:frames+nome.replace(/^dopo/,'prima'), dopo:frames+nome, titolo:modo })
        if (f % 30 === 0) console.log(nome, jpg.length)
      }
      verifica(modo,serie)
      if (base && !puntali) assert(base[modo][0].busto-serie[0].busto>10,'Controllare le versioni dei server')
    }
    writeFileSync(out+versione+'-spinta-misure.json',JSON.stringify(misure))
    writeFileSync(traccia(versione),JSON.stringify(dati))
    assert.deepEqual(errori, [])
    let controlla
    if(base && puntali){
      const {confrontaAppoggi,verificaAppoggi}=await import('./mondo-appoggio-pista.mjs')
      const confronto=confrontaAppoggi(JSON.parse(readFileSync(out+'prima-spinta-misure.json','utf8')),misure)
      writeFileSync(out+'appoggi.json',JSON.stringify(confronto,null,2))
      controlla=()=>verificaAppoggi(confronto)
    }
    // Il coordinatore ha il montaggio sul ramo Mac. I JPG bastano da soli.
    const video = new URL('./mondo-video.mjs', import.meta.url)
    if (versione === 'dopo' && existsSync(video)) {
      const { affianca } = await import(video.href)
      await affianca(p, sequenza, out + 'spinta-gioco.ivf')
    }
    controlla?.()
  } finally {
    await browser.close()
  }
}
