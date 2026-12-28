// Due checkout serviti a turno da mondo.yml. La regia è sempre quella del dopo.
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'

const [versione,opzione]=process.argv.slice(2)
assert(['prima','dopo'].includes(versione) && (!opzione || opzione==='--secco'))
const dir='prove/uscite/mondo', prefisso=dir+'/'+versione+'-modelli-'
const width=1600, height=1000, fps=24
const viste=[]
for(const [luce,ora] of [['giorno',11],['radente',16]]){
  for(const [tipo,i,az] of [['sci',6,-57],['tavola',3,52]]){
    const aggiungi=(nome,d,lod,extra={})=>viste.push({nome:tipo+'-'+luce+'-'+nome,ora,i,az,d,lod,...extra})
    // In pista il LOD della sagoma è automatico. In studio la camera
    // resta ferma anche per il secondo e il terzo livello.
    for(const d of [5,15,17,20,65])aggiungi('gioco-'+d+'m',d,null,{costo:d===5})
    aggiungi('ginocchio',.2,0)
    for(const lod of [0,1,2])aggiungi('studio-lod'+lod,2.24,lod,{costo:lod===0})
    for(let k=0;k<fps;k++)aggiungi('piega-'+String(k).padStart(3,'0'),2.24,0,{k})
  }
  for(const id of [1,2,0]){
    for(const [nome,d,az,lod] of [['gioco',2,12,1],['studio',.76,66,0],['fronte',.88,12,0],['medio',.76,66,1],['pelo',.2,22,0],['lontano',20,12,2]]){
      viste.push({nome:'colbacco'+id+'-'+luce+'-'+nome,ora,id,d,az,lod,costo:nome==='studio'||nome==='gioco'})
    }
  }
}
assert.equal(new Set(viste.map(v=>v.nome)).size,viste.length)
assert.equal(viste.filter(v=>v.k!=null).length,4*fps)
assert.equal(viste.filter(v=>v.costo).length,20)
const url='http://127.0.0.1:'+(process.env.PORTA??5410)+'/'
if(opzione==='--secco'){
  const {sarto}=await import('../src/folla.js')
  for(const tavola of [false,true]){
    const mosse=sarto.mosse(tavola,false)
    for(const posa of mosse.slice(0,4))
      for(const punto of sarto.giunti(posa).ginocchia)assert(punto.toArray().every(Number.isFinite))
  }
  console.log(url,prefisso,viste.length,'JPG di cui',4*fps,'fotogrammi',fps,'Hz')
  process.exit(0)
}
assert(process.env.CHROME,'Impostare CHROME')
mkdirSync(dir,{recursive:true})
const {default:puppeteer}=await import('puppeteer-core')
const browser=await puppeteer.launch({executablePath:process.env.CHROME,headless:true,
  protocolTimeout:480000,args:['--enable-gpu','--ignore-gpu-blocklist','--mute-audio',
    '--use-angle='+(process.env.ANGOLO??'metal'),'--autoplay-policy=no-user-gesture-required']})
const errori=[],misure=[]
try {
  const p=await browser.newPage()
  await p.setViewport({width,height,deviceScaleFactor:1})
  p.on('pageerror',e=>errori.push(e.message))
  p.on('console',m=>{if(/GL_INVALID|shader error|VALIDATE_STATUS|CONTEXT_LOST_WEBGL/i.test(m.text()))errori.push(m.text().slice(0,400))})
  await p.evaluateOnNewDocument(()=>{
    let seme=127
    Math.random=()=>(seme=seme*16807%2147483647)/2147483647
  })
  await p.goto(url,{timeout:120000})
  await p.waitForFunction(()=>window.__s?.scena?.mondo && document.body.dataset.schermo==='casa',{timeout:240000})
  await p.evaluate(()=>{
    const s=__s.scena
    s.bloccaQualita=true
    s.scegli('ultra')
    s.ingrandimento('spento')
    document.getElementById('giretto').click()
  })
  await p.waitForFunction(()=>__s.S?.fase==='scia' && __s.S.gente?.pronti && __s.S.R?.extra &&
    !document.body.classList.contains('sipario'),{timeout:300000})
  const meta=await p.evaluate(async ({width,height,fps})=>{
    const {S,scena:s}=__s, {ap:M,r,c,tu}=s, A=S.gente, gl=r.getContext()
    S.fase='foto'
    s.passo=s.disegna=()=>{}
    s.scegli('ultra')
    s.ingrandimento('spento')
    if(s.guardia)s.guardia.spenta=true
    s.scala=1
    s.dimensiona()
    const {cappello}=await import('/src/berretti.js')
    const {LANE}=await import('/src/persone-guardaroba.js')
    const {sarto}=await import('/src/folla.js')
    const {posaIdeale}=await import('/src/sciatore.js')
    const imp=M.impianti.find(i=>i.nome.startsWith('Saxner'))
    const [x,z]=S.giro.uscita(imp)
    M.prepara(x,z)
    await M.pronto
    const y=M.altezza(x,z)
    if(!Number.isFinite(x+y+z))throw Error('Coordinate Saxner non valide')
    M.cielo.auto=false
    M.cielo.meteo('sereno',0)
    const soggetti=[6,3].map(i=>A.lista.find(n=>n.i===i))
    if(soggetti[0].tavola || !soggetti[1].tavola)throw Error('Varianti sci/tavola diverse')
    for(const n of soggetti){
      A.spegni(n)
      A.vestiForma(n,'scia')
      n.g.scale.setScalar(1)
      n.corpo.scale.x=n.maglie[0].parent.scale.x=1
      n.corpo.position.set(0,0,0)
      n.vc=0
      A.posa(n,x,z,0,n.tavola ? .065 : .035)
    }
    await tu.pronto
    tu.applica(posaIdeale(0))
    tu.colloca(x,z,M,0)
    tu.testa.remove(...tu.capo)
    const cappelli=new Map(), creazione=[]
    r.info.autoReset=false
    const pixel=new Uint8Array(4)
    function sincronizza(){
      gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
      if(gl.isContextLost())throw Error('Contesto perso')
    }
    let ultimo
    window.riprendi=({nome,ora,i,id,d,az,lod,k,costo})=>{
      if(s.modo!=='libero'||s.qualita.livello!=='ultra'||s.nitida.foto||
        gl.drawingBufferWidth!==width||gl.drawingBufferHeight!==height)
        throw Error('Richiesto mondo libero Ultra nativo '+JSON.stringify([s.modo,s.qualita.livello,gl.drawingBufferWidth,gl.drawingBufferHeight]))
      const n=soggetti.find(o=>o.i===i), centro=c.position.clone()
      tu.gruppo.visible=!n
      for(const o of soggetti)o.g.visible=o.vivo=o===n
      let bersaglio
      if(n){
        const fase=2*Math.PI*(k??0)/fps
        const curva=k==null?(n.tavola?-.65:.18):.72*Math.sin(fase)
        const basso=k==null?(n.tavola ? .18 : .72):.48-.46*Math.cos(fase)
        A.muovi(n,curva,0,0,basso)
        const L=n.maglie[0].parent
        L.visible=true
        L.autoUpdate=lod==null
        if(lod!=null)n.maglie.forEach((m,j)=>m.visible=j===lod)
        n.g.localToWorld(centro.set(0,lod==null ? .86 : .52,.025))
        if(d===.2){
          // Ricostruisci i due centri con gli stessi pesi delle pose.
          const mosse=sarto.mosse(n.tavola,false)
          const base=sarto.giunti(mosse[0]).ginocchia
          const ginocchia=base.map(v=>v.clone())
          n.maglie[0].morphTargetInfluences.forEach((peso,j)=>{
            if(!peso)return
            const posa=sarto.giunti(mosse[j+1]).ginocchia
            ginocchia.forEach((p,h)=>p.addScaledVector(posa[h].clone().sub(base[h]),peso))
          })
          const ang=az*Math.PI/180
          const verso=centro.clone().set(Math.sin(ang),.17,Math.cos(ang)).normalize()
          const vicina=ginocchia.map(p=>L.localToWorld(p)).sort((a,b)=>b.dot(verso)-a.dot(verso))[0]
          centro.copy(vicina).addScaledVector(verso,.075)
        }
        bersaglio=n.maglie
      }else{
        const chiave=id+'-'+lod
        if(!cappelli.has(chiave)){
          const [tipo,base,secondo,terzo,seme]=LANE['colbacco'+id]
          const t=performance.now()
          const g=cappello(tipo,{base,secondo,terzo,seme},lod)
          creazione.push({chiave,ms:performance.now()-t})
          cappelli.set(chiave,g)
        }
        const g=cappelli.get(chiave)
        if(ultimo!==g){
          if(ultimo)tu.testa.remove(ultimo)
          tu.testa.add(g)
          ultimo=g
        }
        bersaglio=g.children
        tu.testa.localToWorld(centro.set(0,d===.2 ? .075 : .01,d===.2 ? -.106 : 0))
      }
      const a=(az+(n?0:180))*Math.PI/180
      c.fov=30
      c.near=.025
      c.updateProjectionMatrix()
      c.position.set(Math.sin(a)*d,(n ? .17 : .14)*d,Math.cos(a)*d).add(centro)
      c.up.set(0,1,0)
      c.lookAt(centro)
      c.updateMatrixWorld()
      if(k==null||k===0){
        if(M.cielo.ora()!==ora)M.cielo.ora(ora,0)
        M.aggiorna(c,{x,y,z},100)
      }

      // Il costo è quello della scena intera a posa ferma. Attendi la
      // lettura di un pixel prima del campione seguente, fuori dal JPEG.
      const campioni=[]
      if(k==null && !costo)s.ritrae()
      if(costo){
        for(let j=0;j<3;j++)s.ritrae()
        sincronizza()
        for(let j=0;j<8;j++){
          r.info.reset()
          const t=performance.now()
          s.ritrae()
          const invio=performance.now()-t
          sincronizza()
          campioni.push({invioMs:invio,conLetturaMs:performance.now()-t,
            chiamate:r.info.render.calls,triangoli:r.info.render.triangles})
        }
      }
      const disegnati=new Set()
      const prima=bersaglio.map(m=>m.onAfterRender)
      bersaglio.forEach((m,j)=>{
        m.onAfterRender=function(...a){
          if(a[2]===c)disegnati.add(j)
          prima[j].apply(this,a)
        }
      })
      try { s.ritrae() }
      finally { bersaglio.forEach((m,j)=>m.onAfterRender=prima[j]) }
      if(!disegnati.size || (n && lod!=null && !disegnati.has(lod)))
        throw Error('Soggetto assente dal disegno '+nome)
      const jpg=r.domElement.toDataURL('image/jpeg',.95).split(',')[1]
      return {jpg,campioni,disegnati:[...disegnati],ora:M.cielo.ora(),
        camera:[...c.position.toArray(),...centro.toArray()].map(v=>+v.toFixed(5)),
        sole:[...M.sole.position.clone().sub(M.sole.target.position).normalize().toArray()]}
    }
    window.costoCappelliModelli=creazione
    return {x,y,z,livello:s.qualita.livello,upscaling:s.ingrandisce,width,height,fps}
  },{width,height,fps})
  console.log(versione,meta)
  const file=prefisso+'costo.json'
  const base=versione==='dopo'?JSON.parse(readFileSync(dir+'/prima-modelli-costo.json','utf8')):null
  for(const v of viste){
    const {jpg,...m}=await p.evaluate(q=>window.riprendi(q),v)
    const b=Buffer.from(jpg,'base64')
    assert(b.length>1000 && b.readUInt16BE()===0xffd8,v.nome)
    writeFileSync(prefisso+v.nome+'.jpg',b)
    misure.push({...v,...m})
    if(v.costo || misure.length===viste.length){
      const creazione=await p.evaluate(()=>window.costoCappelliModelli)
      writeFileSync(file,JSON.stringify({meta,creazione,misure,errori},null,2))
      console.log(v.nome,misure.length,'/',viste.length,m.campioni.map(x=>+x.conLetturaMs.toFixed(2)))
    }
  }
  assert.notDeepEqual(misure[0].sole,misure.at(-1).sole,'La luce non cambia')
  if(base){
    assert.deepEqual(meta,base.meta)
    const foto=serie=>serie.map(({nome,camera,ora,disegnati,sole})=>({nome,camera,ora,disegnati,sole:sole.map(v=>+v.toFixed(5))}))
    assert.deepEqual(foto(misure),foto(base.misure),'Inquadrature non allineate')
  }
  assert.deepEqual(errori,[])
} finally {
  await browser.close()
}
