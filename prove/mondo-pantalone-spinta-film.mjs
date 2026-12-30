// Copiare questo solo file nelle due revisioni. --secco non carica Puppeteer.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
const versione=process.argv[2], secco=versione==='--secco'
assert(secco || (['prima','dopo'].includes(versione) && process.env.CHROME),'--secco oppure prima/dopo con CHROME')
const out=process.env.USCITA_PANTALONE || 'prove/uscite/mondo/pantalone'
const attori=['tu','maestro'], viste=['profilo','recupero']
const scelto=f=>(f>=40&&f<=45)||(f>=66&&f<=71)
const revisione={prima:'af507314',dopo:'584dbe91'}

// Passo e camera del film mondo-spinta-gioco-film di af507314.
// Una sola posa serve entrambe le inquadrature.
async function installa(secco,chi) {
  const { tu:giocatore, posaIdeale } = secco ? await import('./giocatore-nodo.mjs') :
    { tu: globalThis.__s.scena.tu, posaIdeale: (await import('/src/sciatore.js')).posaIdeale }
  const src = secco ? '../src/' : '/src/'
  const tu=secco ? (chi==='tu'?giocatore:new (await import(src+'sciatore.js')).Sciatore('maestro')) : __s.scena[chi]
  await tu.pronto
  tu.dettaglio(0)
  if(!tu.atleta || !tu.dita.pronte || tu.fine!==0)throw Error('Atleta non pronto '+chi)
  if(!secco){
    const sc=__s.scena
    sc.tu.gruppo.visible=chi==='tu'
    sc.maestro.gruppo.visible=chi==='maestro'
    if(chi==='maestro')sc.ap.scena.add(tu.gruppo)
  }
  globalThis.soggetto=tu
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

  const M=tu.atleta.maglia, D=M.geometry.attributes.disegno
  // Centri di due sezioni sopra il riflettente. Stessa proiezione di riferimento
  // prima degli spostamenti di stoffa, anche nella seconda versione.
  const indici=[1,-1].map(s=>[.265,.347].map(y=>{
    const ids=[]
    for(let i=0;i<D.count;i++)if(D.getW(i)<.5&&s*D.getX(i)>0&&Math.abs(D.getY(i)-y)<.009)ids.push(i)
    if(!ids.length)throw Error('Sezione mancante')
    return ids
  }))
  globalThis.leggi=(c)=>{
    const punto=tu.gruppo.position.clone()
    const zone=indici.map(coppia=>coppia.map(ids=>{
      const v=punto.clone().set(0,0,0)
      for(const i of ids)v.add(M.getVertexPosition(i,punto))
      v.divideScalar(ids.length).applyMatrix4(M.matrixWorld).project(c)
      return [800*(1+v.x),450*(1-v.y)]
    }))
    return {zone,ossa:M.skeleton.bones.flatMap(b=>b.matrixWorld.toArray()),
      piedi:tu.piedi.flatMap(p=>p.userData.scarpa.gamba.matrixWorld.toArray()),
      camera:{posizione:c.position.toArray(),quaternione:c.quaternion.toArray(),up:c.up.toArray(),proiezione:c.projectionMatrix.toArray()}}
  }
}

function verifica(r,base){
  assert.equal(r.passo.v,3)
  assert.equal(r.passo.impulso,[23,66].includes(r.passo.f))
  assert(r.ossa.length>16 && r.piedi.length===32)
  assert([...r.ossa,...r.piedi,...r.zone.flat(2),...Object.values(r.camera).flat()].every(Number.isFinite))
  if(base){
    assert.deepEqual(r.passo,base.passo)
    assert.deepEqual(r.camera,base.camera)
    for(const k of ['ossa','piedi','zone']){
      const a=r[k].flat(2), b=base[k].flat(2)
      assert.equal(a.length,b.length)
      assert(a.every((v,i)=>Math.abs(v-b[i])<1e-6),'Scarto '+k+' passo '+r.passo.f)
    }
  }
}

async function prova(){
  const {PerspectiveCamera}=await import('three')
  const c=new PerspectiveCamera(32,16/9,.03,70000)
  let n=0
  for(const chi of attori){
    await installa(true,chi)
    for(let f=0;f<=71;f++){
      const passo=passoSpinta(true,f)
      soggetto.gruppo.position.set(0,0,-passo.metri)
      soggetto.gruppo.updateMatrixWorld(true)
      if(!scelto(f))continue
      for(const modo of viste){
        inquadra(c,modo==='recupero')
        const r={passo,...leggi(c)}
        c.position.y+=.000001
        regiaSpinta(c,r.camera)
        verifica({passo,...leggi(c)},r)
        const err=structuredClone(r)
        err.ossa[0]+=.001
        assert.throws(()=>verifica(err,r),/Scarto/)
        c.position.x+=.005
        assert.throws(()=>regiaSpinta(c,r.camera),/Percorso camera diverso/)
        if(f===66)console.log(chi,modo,r.zone)
        n++
      }
    }
  }
  assert.equal(n,48)
  console.log(n,'inquadrature secche, nessuna immagine prodotta')
}

async function tavola(prima,dopo,zone,nome){
  const w=320,h=192
  const pts=zone.flat(), x0=Math.max(0,Math.min(1600-w,Math.round(pts.reduce((a,p)=>a+p[0],0)/4-w/2)))
  const y0=Math.max(0,Math.min(900-h,Math.round(pts.reduce((a,p)=>a+p[1],0)/4-h/2)))
  const c=document.createElement('canvas')
  c.width=w*6;c.height=2*h+54
  const g=c.getContext('2d',{willReadFrequently:true})
  g.fillStyle='#111827';g.fillRect(0,0,c.width,c.height)
  g.fillStyle='white';g.font='17px sans-serif';g.imageSmoothingEnabled=false
  const immagini=[]
  for(const [j,b] of [prima,dopo].entries()){
    const img=new Image()
    img.src='data:image/png;base64,'+b
    await img.decode()
    g.drawImage(img,x0,y0,w,h,j*2*w,48,w*2,h*2)
    immagini.push(g.getImageData(j*2*w,48,w*2,h*2).data)
  }
  g.fillText(nome+'   af507314',10,29)
  g.fillText('584dbe91',2*w+10,29)
  g.fillText('Ciano = variazione   Giallo = arancio prima   Rosa = dopo',4*w+10,29)
  // Escludi la scarpa sotto il riflettente. Maschera indicativa in coordinate
  // immagine, non prova di contatto, può includere bastoni o altri sciatori.
  const zona=(x,y)=>zone.some(([[a,b],[u,v]])=>{
    const dx=u-a,dy=v-b,l=Math.hypot(dx,dy)
    const t=((x-a)*dx+(y-b)*dy)/l
    return t>=0 && t<=l+7 && Math.abs((x-a)*dy-(y-b)*dx)<l*51
  })
  let primaPx=0,dopoPx=0,variati=0
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const k=4*(y*2*w*2+2*x), [a,b]=immagini
    const caldo=p=>p[k]>130 && p[k]>1.24*p[k+1] && p[k+1]>1.3*p[k+2] && p[k]-p[k+2]>65
    const dentro=zona(x+x0,y+y0)
    const p=dentro&&caldo(a),q=dentro&&caldo(b)
    const delta=Math.max(...[0,1,2].map(j=>Math.abs(a[k+j]-b[k+j])))
    if(p)primaPx++
    if(q)dopoPx++
    if(dentro&&delta>22)variati++
    const grigio=Math.round(b[k+1]*.45)
    g.fillStyle=q?'#ff6796':p?'#ffe267':delta>22?'#27ddf5':'rgb('+[grigio,grigio,grigio]+')'
    g.fillRect(4*w+x*2,48+y*2,2,2)
  }
  return {png:c.toDataURL('image/png').split(',')[1],primaPx,dopoPx,variati,x0,y0}
}

async function riprendi() {
  const { default: puppeteer } = await import('puppeteer-core')
  mkdirSync(out,{recursive:true})
  const file=v=>join(out,v+'-pantalone.json')
  const base=versione==='dopo'?JSON.parse(readFileSync(file('prima'),'utf8')):null
  if(base)assert.equal(base.revisione,revisione.prima)
  const dati={revisione:revisione[versione],fotogrammi:{}}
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
    const corretto=await p.evaluate(async()=> (await import('/src/orlo-gambale.js')).ORLO_GAMBALE.includes('float collare='))
    assert.equal(corretto,versione==='dopo','Controllare la versione servita')
    const stato = await p.evaluate(async () => {
      const { scena: sc, S } = __s, { c, r, ap } = sc
      if(sc.modo!=='libero')throw Error('Manca la pista')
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

      window.avanza=f=>{
        const passo=passoSpinta(true,f)
        const [px,pz]=pista.p(200+passo.metri)
        soggetto.colloca(px,pz,ap,rotta)
        soggetto.gruppo.updateMatrixWorld(true)
        if(!f){
          inquadra(c,false)
          ap.aggiorna(c,soggetto.gruppo.position,sc.t)
          sc.ritrae()
          verificaGL('avvio')
        }
        return passo
      }
      window.foto=(recupero,ref)=>{
        inquadra(c,recupero)
        regiaSpinta(c,ref)
        const prima=leggi(c)
        sc.ritrae()
        verificaGL('foto')
        const png=r.domElement.toDataURL('image/png').split(',')[1]
        return {prima,dopo:leggi(c),png}
      }
      return {x,z,rotta,rilievo:ap.gobbe.k,qualita:sc.nomeQualita,
        su:!!sc.ingrandita||!!sc.nitida.foto,tela:[r.domElement.width,r.domElement.height]}
    })
    assert.deepEqual(stato.tela,[1600,900])
    assert.equal(stato.qualita,'ultra')
    assert.equal(stato.su,false)
    if(base)assert.deepEqual(stato,base.stato)
    dati.stato=stato
    for(const chi of attori){
      await p.evaluate(installa,false,chi)
      for(let f=0;f<=71;f++){
        const passo=await p.evaluate(n=>window.avanza(n),f)
        if(!scelto(f))continue
        for(const modo of viste){
          const nome=chi+'-'+modo+'-'+String(f).padStart(3,'0')
          const ref=base?.fotogrammi[nome]
          if(base)assert(ref,'Fotogramma di riferimento mancante '+nome)
          const {prima,dopo,png}=await p.evaluate((v,r)=>window.foto(v,r),modo==='recupero',ref?.camera??null)
          const record={passo,...prima}
          verifica(record,ref)
          verifica({passo,...dopo},record)
          const percorso=v=>join(out,v+'-'+nome+'.png')
          const buf=Buffer.from(png,'base64')
          assert(buf.length>2000&&buf.readUInt32BE()===0x89504e47)
          writeFileSync(percorso(versione),buf)
          if(base){
            const {png:scheda,...misure}=await p.evaluate(tavola,readFileSync(percorso('prima'),'base64'),png,ref.zone,nome)
            writeFileSync(join(out,'confronto-'+nome+'.png'),Buffer.from(scheda,'base64'))
            record.misure=misure
          }
          dati.fotogrammi[nome]=record
          console.log(versione,nome,record.misure??'')
        }
      }
    }
    assert.equal(Object.keys(dati.fotogrammi).length,48)
    assert.deepEqual(errori,[])
    writeFileSync(file(versione),JSON.stringify(dati))
  } finally {await browser.close()}
}
if(secco)await prova()
else await riprendi()
