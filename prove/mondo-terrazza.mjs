// Due pagine indipendenti. Il controllo non esegue mai prepara() né crea attori.
import assert from 'node:assert/strict'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { OROLOGIO } from './orologio.js'

// Riusa letteralmente il posizionamento e la regia del film, senza
// eseguire il suo programma Node (film, studio e confronto fra revisioni).
const testo = readFileSync(new URL('./mondo-film-rifugi.mjs', import.meta.url),'utf8').replaceAll('\r','')
function estrai(inizio, fine) {
  const i = testo.indexOf(inizio), j = testo.indexOf(fine,i)
  assert.ok(i >= 0 && j > i, 'Copione rifugi cambiato, verificare '+inizio)
  return Function('return ('+testo.slice(i,j).trim()+')')()
}
const prepara = estrai('async function prepara(', 'const {default:puppeteer}')
const posiziona = estrai('()=>{\n        const {scena:s,S}=window.__s', ')\n      await page.waitForFunction(()=>window.posto')
const ripresaSoccorso=estrai('function ripresaSoccorso(', 'const soccorso=')
const ripresa=ripresaSoccorso(process.env.SOCCORSO || 'originale')
const giorno = n => Array.from({length:n},(_,i)=>i/30)
const piani = [
  {tema:'panca', vistaPanca:process.env.PANCA, ora:11, tempi:giorno(360)},
  {tema:'panca', ora:16.5, tempi:[0,2,4,5.6,8]},
  {tema:'soccorre', ripresa, ora:11, tempi:giorno(121)}
]

function controllo({occhio,mira,fov},ora) {
  const s=window.__s.scena, c=s.c
  s.ap.cielo.ora(ora,0)
  s.nitida.vale=false
  window.inquadraTerrazza=()=>{
    c.position.fromArray(occhio)
    c.up.set(0,1,0)
    c.lookAt(c.position.clone().fromArray(mira))
    c.fov=fov
    c.updateProjectionMatrix()
    c.updateMatrixWorld(true)
  }
  window.inquadraTerrazza()
}

async function osserva(copione) {
  const K=await import('/src/persone-corpo.js')
  const {Posa}=await import('/src/persone-ossa.js')
  const {CASELLA}=await import('/src/cappuccio-su.js')
  const {qualita}=await import('/src/qualita.js')
  const s=window.__s.scena, g=window.posto.scena.gruppo, C=g.capo, c=s.c, r=s.r
  const iniziali=new Set(g.G.children), libere=new Set(C.righe)
  const scrivi=Posa.prototype.scrivi, ritrae=s.ritrae, scorri=s.scorri, invia=r.renderBufferDirect
  const scritture=[], disegni=new Map(), id=new WeakMap()
  let seriale=0
  Posa.prototype.scrivi=function(riga) {
    const esito=scrivi.apply(this,arguments)
    if (window.campiona) {
      if (!id.has(this)) id.set(this,++seriale)
      const p=g.gente.find(p=>p.corpo.posa===this)
      const base=riga*K.RIGA
      scritture.push({riga,id:id.get(this),seme:p?.seme,attesa:p?.riga,
        da:new Error().stack?.split('\n')[2]?.trim(),
        primoNonFinito:K.datiOssa.subarray(base,base+K.RIGA).findIndex(x=>!Number.isFinite(x))})
    }
    return esito
  }
  r.renderBufferDirect=function(camera,scene,geo,mat,o) {
    if (!window.campiona || camera!==c || !geo.attributes.chi || !geo.attributes.ossa4)
      return invia.apply(this,arguments)
    const prima=r.info.render.calls, intervallo={...geo.drawRange}
    const risultato=invia.apply(this,arguments)
    if(r.info.render.calls>prima) disegni.set(o,intervallo)
    else if(!disegni.has(o)) disegni.set(o,null)
    return risultato
  }
  if (!copione) s.scorri=function(...a) {
    const v=scorri.apply(this,a)
    window.inquadraTerrazza?.()
    return v
  }

  function analizza(o) {
    const geo=o.geometry, {chi,ossa4,pesi4}=geo.attributes, ind=geo.index.array
    const {start,count}=disegni.get(o) ?? geo.drawRange
    const fine=Math.min(ind.length,start+count)
    const righe={}
    function riga(y) {
      const d=K.datiOssa.subarray(y*K.RIGA,(y+1)*K.RIGA)
      const cella=i=>Array.from(d.subarray(i*4,i*4+4))
      const guasti=[], nulle=[]
      for(let i=0;i<K.NOSSA+2;i++) {
        const a=d.subarray(i*12,i*12+12)
        if (!a.every(Number.isFinite)) guasti.push(i)
        if (a.every(x=>x===0)) nulle.push(i)
      }
      const osso=(i,b,z)=>c.position.clone().fromArray([0,1,2].map(j=>{
        const k=i*12+j*4
        return d[k+1]*b+d[k+2]*z+d[k+3]
      }))
      const pa=osso(0,.95,0), pb=osso(13,1.70,.02), u=pb.clone().sub(pa)
      const e=o.matrixWorld.elements, q=c.position.clone().sub(c.position.clone().setFromMatrixPosition(o.matrixWorld))
      const scala=e[0]**2+e[1]**2+e[2]**2
      const locale=q.clone().fromArray([0,4,8].map(i=>(e[i]*q.x+e[i+1]*q.y+e[i+2]*q.z)/scala)).sub(pa)
      const via=locale.distanceTo(u.clone().multiplyScalar(Math.min(1,Math.max(0,locale.dot(u)/u.lengthSq()))))
      const testa=pb.applyMatrix4(o.matrixWorld).project(c)
      return {via:Number.isFinite(via)?via:null,testaPx:[800*(1+testa.x),450*(1-testa.y)],
        guasti,nulle,li:cella(215),copertura:cella(CASELLA),parti:{},
        nonFiniti:Array.from(d.keys()).filter(i=>!Number.isFinite(d[i]))}
    }
    // Conta triangoli con almeno un vertice influenzato da matrici non finite.
    const difetto=new Uint8Array(chi.count)
    for(let i=0;i<chi.count;i++) {
      const y=chi.getY(i), a=righe[y]??=riga(y)
      if (!a.guasti.length) continue
      for(let j=4*i;j<4*i+4;j++) if(pesi4.array[j] && a.guasti.includes(ossa4.array[j])) difetto[i]=1
    }
    for(let i=start;i+2<fine;i+=3) {
      const v=ind[i], a=righe[chi.getY(v)]
      const k=Math.floor(chi.getW(v)/32)+'/'+chi.getX(v)
      const t=a.parti[k]??={tri:0,conOssoGuasto:0}
      t.tri++
      if(difetto[v] || difetto[ind[i+1]] || difetto[ind[i+2]]) t.conOssoGuasto++
    }
    return {id:o.id,visibile:o.visible,richiesta:disegni.has(o),inviata:!!disegni.get(o),start,indici:fine-start,righe}
  }

  s.ritrae=function(...a) {
    if (!copione) window.inquadraTerrazza?.()
    if (!window.campiona) return ritrae.apply(this,a)
    const T=K.comune.ossaT.value, intervalli=T.updateRanges.map(x=>({...x}))
    const v=ritrae.apply(this,a)
    const tela=r.domElement
    if (r.getContext().isContextLost() || tela.width!==1600 || tela.height!==900 ||
      qualita.livello!=='ultra' || s.ingrandita || s.ingrandisce!=='spento' ||
      !g.pronto || window.posto.scena.gruppo!==g) throw Error('Scena, contesto o profilo cambiati '+JSON.stringify({
          perso:r.getContext().isContextLost(),w:tela.width,h:tela.height,livello:qualita.livello,
          ingrandita:s.ingrandita,modo:s.ingrandisce,pronto:g.pronto,stessoGruppo:window.posto.scena.gruppo===g}))
    const sonda=document.createElement('canvas')
    sonda.width=32
    sonda.height=18
    const ctx=sonda.getContext('2d')
    ctx.drawImage(tela,0,0,32,18)
    if(!ctx.getImageData(0,0,32,18).data.some((v,i)=>i%4!==3 && v>12)) throw Error('Scena nera')
    const jpg=tela.toDataURL('image/jpeg',.94).split(',')[1]
    const maglie=[]
    g.G.traverse(o=>{
      if(o.geometry?.attributes.ossa4 && o.geometry.attributes.chi) maglie.push(analizza(o))
    })
    const occupate={}
    for(const gruppo of C.gruppi) for(const p of gruppo.gente)
      if(p.riga>=0) (occupate[p.riga]??=[]).push([gruppo.nome,p.seme])
    const aggiunte=g.G.children.filter(o=>!iniziali.has(o) && o.isGroup)
      .flatMap(o=>o.children.map(m=>m.geometry?.attributes.chi?.getY(0))).filter(Number.isInteger)
    const ospiti=g.gente.map(p=>({seme:p.seme,riga:p.riga,fa:p.d.fa,liv:p.liv,prima:p.prima,mix:p.mix,
      davanti:p.davanti,dist:p.dist,maglie:p.maglie.map(m=>m?.id),oggetti:p.cose.map(q=>[q.tipo,q.lato])}))
    window.esitoTerrazza={jpg,punti:window.puntiSoccorso?.(),camera:[...c.matrixWorld.elements,...c.projectionMatrix.elements],
      ossa:K.OSSA,posti:K.POSTO,passo:K.RIGA,intervalli,scritture:[...scritture],ospiti,maglie,
      aggiunte:aggiunte.map(y=>({riga:y,eraLibera:libere.has(y),occupanti:occupate[y]??[],libera:C.righe.includes(y)})),
      conflitti:Object.entries(occupate).filter(([y,l])=>l.length>1 || C.righe.includes(+y))}
    return v
  }
  window.pulisciTerrazza=()=>{scritture.length=0;disegni.clear();window.esitoTerrazza=null}
}

function passo({copione,t,passi,foto}) {
  if(foto) window.pulisciTerrazza()
  window.campiona=foto
  try {
    if(copione) {
      const risultato=window.fotoRifugi(t)
      if(t>=0 && risultato.passi!==passi) throw Error('Passi divergenti a '+t)
    } else {
      if(passi>1) window.corri((passi-1)/60)
      window.unPasso()
    }
    if(foto) {
      if(!window.esitoTerrazza) throw Error('Nessuna ripresa')
      return window.esitoTerrazza
    }
  } finally { window.campiona=false }
}

function* sequenza(piano) {
  for(let i=0;i<24;i++) yield {t:-1,passi:0,foto:false}
  let indice=0
  for(const t of piano.tempi) {
    const dopo=Math.round(t*60)+1
    yield {t,passi:dopo-indice,foto:t===4 && piano.ora===11}
    indice=dopo
  }
}
function confronta(a,b) {
  assert.equal(a.camera.length,32)
  assert.equal(b.camera.length,32)
  const scarto=Math.max(...a.camera.map((v,i)=>Math.abs(v-b.camera[i])))
  assert.ok(scarto<1e-7,'Camere diverse '+scarto)
  assert.deepEqual(a.ospiti.map(p=>p.seme),b.ospiti.map(p=>p.seme))
  assert.equal(a.aggiunte.length,2)
  assert.equal(b.aggiunte.length,0)
  return scarto
}

// Condivisa con la sonda degli oggetti per tutte le angolazioni.
function verificaFoto(copione,p,nome,dati,foto) {
  assert.ok(foto.length>5000 && foto[0]===255 && foto[1]===216)
  assert.ok(dati.camera.length===32 && dati.camera.every(Number.isFinite),'Matrice camera non valida')
  if(copione && p.tema==='soccorre') {
    assert.equal(Object.keys(dati.punti).length,4)
    console.log('Palmi e piedi in pixel, profondità normalizzata',dati.punti)
    for(const [k,[x,y,z]] of Object.entries(dati.punti)) {
      assert.ok([x,y,z].every(Number.isFinite),k)
      if(p.ripresa) assert.ok(x>0 && x<1600 && y>0 && y<900 && Math.abs(z)<1,k+' fuori quadro')
    }
  }
  assert.ok(dati.maglie.some(m=>m.inviata),'Nessuna maglia del gruppo inviata alla camera')
  const righe=dati.maglie.filter(m=>m.inviata).flatMap(m=>Object.entries(m.righe))
  console.log(nome,'conflitti',dati.conflitti,'aggiunte',dati.aggiunte,
    'righe non finite',[...new Set(righe.filter(([,a])=>a.nonFiniti.length).map(([y])=>y))],
    'via sotto 0.74 o invalida',righe.filter(([,a])=>a.via===null || a.via<.74).map(([y])=>y))
}

const E=process.env, versione=process.argv[2]??'dopo'
assert.ok(['prima','dopo'].includes(versione))
if(process.argv.includes('--secco')) {
  for(const f of [prepara,posiziona,osserva,controllo,passo]) Function('return ('+f.toString()+')')()
  assert.ok(!piani[0].ripresa && !piani[1].ripresa)
  assert.equal(ripresaSoccorso('originale'),null)
  assert.throws(()=>ripresaSoccorso('ignota'),/SOCCORSO/)
  // Punti locali arrotondati dalla posa dei semi 7 e 5 a t=4 s.
  // Questa verifica i margini, non l'occlusione del contatto.
  const {PerspectiveCamera,Vector3}=await import('three')
  for(const nome of ['laterale','alta']) {
    const {occhio,mira,fov}=ripresaSoccorso(nome)
    const c=new PerspectiveCamera(fov,1600/900,.4,70000)
    c.position.fromArray(occhio)
    c.lookAt(...mira)
    c.updateMatrixWorld()
    for(const p of [[1.12,.06,.20],[1.09,.06,-.29],[-.11,.17,.22],[.06,.30,.04]]) {
      const v=new Vector3(...p).project(c)
      assert.ok(Math.abs(v.x)<.9 && Math.abs(v.y)<.85 && Math.abs(v.z)<1,nome)
    }
  }
  const giri=piani.map(p=>[...sequenza(p)])
  assert.deepEqual(giri.map(g=>g.reduce((n,x)=>n+x.passi,0)),[719,481,241])
  assert.deepEqual(giri.flat().filter(x=>x.foto).map(x=>x.t),[4,4])
  const a={camera:Array(32).fill(0),ospiti:[],aggiunte:[1,2]}, b={...a,aggiunte:[]}
  assert.equal(confronta(a,b),0)
  assert.throws(()=>confronta(a,{...b,camera:Array(32).fill(1)}),/Camere diverse/)
  console.log('Copione e controllo compilati, tempi e confronto camere verificati')
  process.exit(0)
}

const out='prove/uscite/mondo/'
mkdirSync(out,{recursive:true})
const {default:puppeteer}=await import('puppeteer-core')
const browser=await puppeteer.launch({executablePath:E.CHROME,headless:true,protocolTimeout:600000,
  args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle='+(E.ANGOLO||'metal'),'--autoplay-policy=no-user-gesture-required']})
const viste=[], riferimenti={}
try {
  for(const copione of [true,false]) {
    const modo=copione?'copione':'scena'
    const contesto=await browser.createBrowserContext()
    const page=await contesto.newPage(), errori=[]
    page.on('pageerror',e=>{errori.push(e.message);console.error(modo,e.message)})
    page.setDefaultTimeout(280000)
    await page.setViewport({width:1600,height:900,deviceScaleFactor:1})
    await page.evaluateOnNewDocument(()=>{window.tempoReale=performance.now.bind(performance)})
    await page.evaluateOnNewDocument(OROLOGIO)
    await page.evaluateOnNewDocument(()=>localStorage.setItem('spigolo',JSON.stringify({
      pratico:true,scelto:true,modo:'joystick',attrezzo:'sci',voce:false,qualita:'ultra',opz:{upscaling:'spento'}
    })))
    await page.goto('http://127.0.0.1:'+(E.PORTA||5410)+'/',{waitUntil:'domcontentloaded'})
    await page.waitForFunction('document.body.dataset.vivo')
    await page.evaluate(()=>document.getElementById('giretto').click())
    await page.waitForFunction(()=>window.__s?.S?.fase==='scia' && __s.S.gente?.pronti && !document.body.classList.contains('sipario'))
    await page.evaluate(posiziona)
    await page.waitForFunction(()=>window.posto.scena?.gruppo?.pronto && __s.scena.modo==='libero')
    await page.evaluate(()=>window.unPasso(window.__s.S.R.extra.festa.prima))
    await page.evaluate(osserva,copione)
    if(copione) await page.evaluate(prepara,true)
    for(const [i,p] of piani.entries()) {
      if(copione) viste[i]=await page.evaluate(p=>window.inizia(p),p)
      else await page.evaluate(controllo,viste[i],p.ora)
      console.log(modo,p.tema,p.ora,p.ripresa?.nome ?? 'originale')
      for(const x of sequenza(p)) {
        const risultato=await page.evaluate(passo,{copione,...x})
        if(x.t<0) await new Promise(resolve=>setTimeout(resolve,35))
        if(!x.foto) continue
        const {jpg,...dati}=risultato
        const foto=Buffer.from(jpg,'base64')
        const nome=out+versione+'-terrazza-'+p.tema+(p.ripresa?'-'+p.ripresa.nome:'')+'-'+modo+'-120'
        verificaFoto(copione,p,nome,dati,foto)
        writeFileSync(nome+'.jpg',foto)
        writeFileSync(nome+'.json',JSON.stringify({vista:viste[i],...dati},null,2))
        if(copione) riferimenti[p.tema]=dati
        else console.log('Scarto camera',confronta(riferimenti[p.tema],dati))
      }
      assert.deepEqual(errori,[])
    }
    await contesto.close()
  }
} finally { await browser.close() }
