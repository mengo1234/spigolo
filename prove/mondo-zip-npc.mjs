// Node senza argomenti prova i copioni, le azioni e le pose senza browser.
// Solo sui Mac, con le due revisioni già servite da Vite su porte distinte:
// CHROME=... node prove/mondo-zip-npc.mjs --mac 5410 5420 cartella-nuova
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const viste=[]
function vista(nome,tipo,seme,mossa,d,az,campo,bersaglio) {
  // La persona sfuma se la camera entra nella fascia 42–74 cm dal busto.
  // Mantieni l'altezza del campo sul piano di mira con una focale lunga.
  const altezza=2*d*Math.tan(campo*Math.PI/360)
  const macro=d<.8
  if(macro){
    d=1.15
    campo=Math.atan(altezza/(2*d))*360/Math.PI
  }
  assert(Math.abs(2*d*Math.tan(campo*Math.PI/360)-altezza)<1e-10)
  viste.push({nome,tipo,seme,mossa,d,az,campo,bersaglio,macro,altezza,l:d<7.5?0:1})
}
for(const [tipo,seme] of [['sciatrice',304],['piumino',12],['divisa',5]]){
  vista(tipo+'-collo',tipo,seme,'fermo',.22,12,32,'collo')
  vista(tipo+'-tasca',tipo,seme,'fermo',.32,-25,36,'tasca')
  vista(tipo+'-fronte',tipo,seme,'fermo',2,0,33,'petto')
  vista(tipo+'-distante',tipo,seme,'fermo',9,0,30,'petto')
}
vista('divisa-radio','divisa',5,'radio',.85,-23,38,'petto')
vista('divisa-patta','divisa',5,'fermo',.54,180,36,'dorso')
vista('divisa-curva','divisa',5,'destra',2,153,34,'dorso')
vista('divisa-dietro','divisa',5,'fermo',9,180,30,'dorso')
for(const d of [2,16]) vista('leggera-43-'+d,'pista',43,'sci',d,15,32,'petto')

for(const az of [-55,55]) vista('presa-43-'+az,'pista',43,'sci',1.65,az,38,'petto')
for(const [tipo,seme] of [['sciatrice',304],['piumino',12],['divisa',5]])
  vista(tipo+'-fianco',tipo,seme,'destra',1.15,58,21,'tasca')

// Confronto isolato con la stessa sciatrice e gli stessi modelli di partenza.
const allaccio=process.env.ALLACCIO==='1'
// Con BRACCIA il server è lo stesso e l'unica differenza è la correzione
// sperimentale sulle copie private. In produzione la regia resta invariata.
const studio=process.env.BRACCIA==='1'
if(studio)assert(allaccio)
const postura=allaccio || process.env.POSTURA==='1'
if(postura){
  viste.length=0
  function scatto(nome,corpo,mossa,peso,l,az,y,fermo=false){
    vista(nome,'pista',({0:0,2:43,5:4,8:3})[corpo],'posa-'+mossa,3.8,az,34,'corpo')
    Object.assign(viste.at(-1),{corpo,mossa,peso,l,y,fermo})
  }
  for(const m of [12,13,17]){
    for(const t of [0,.25,.5,.75,1])
      scatto('spinta-'+m+'-'+Math.round(100*t),2,m,t,0,m===13?-85:85,.82)
    scatto('fronte-'+m,2,m,1,0,15,.82)
  }
  // Tra pose consecutive del rotolamento, senza alterare la cadenza in gioco.
  for(const [corpo,da,ottavo] of [[8,7,4],[8,7,5],[2,6,3],[0,6,3],[2,8,3]]){
    for(const l of [0,1,2]){
      scatto('rotola-'+corpo+'-'+da+'-'+ottavo+'-'+l,corpo,da+1,ottavo/8,l,corpo===8 ? -55 : 65,.55)
      viste.at(-1).da=da
    }
  }
  for(const corpo of [0,2,5,8]){
    for(const m of corpo===8?[5,8,25]:[7,8]){
      for(const l of [0,1,2])scatto('caduta-'+corpo+'-'+m+'-'+l,corpo,m,1,l,-35,.53)
    }
  }
  if(allaccio){
    viste.length=0
    for(const az of [65,-65,155])for(const l of [0,1,2])scatto('tavola-'+az+'-'+l,8,6,1,l,az,.66,true)
    for(let i=0;i<90;i++){
      scatto('chiusura-'+i,8,6,1,0,65,.77,true)
      viste.at(-1).fotogramma=i
    }
  }else for(const m of [1,6])for(const l of [0,1,2])
    scatto('allaccio-'+m+'-'+l,8,m,1,l,65,.66,true)
}

const servizio=process.env.DIVISE==='1'
if(servizio){
  assert(!postura && process.env.SOLO_MACRO!=='1')
  const {divise}=await import('./mondo-divise-sequenza.mjs')
  divise(vista,viste)
}

// Identica funzione nel controllo Node e in sala di posa. Corpo intero
// e mosse di servizio del gioco anche per la prova di torsione.
function indossa(v,spec,K,Posa,T,corpi,azioni){
  if(!spec) ({spec,K,Posa,T,corpi,azioni}=window.bancoZip)
  const {CorpiVeri,puntiDi,COLORI_DIVISA}=corpi
  const mosse=puntiDi(azioni.mosseServizio())
  const gruppo=()=>new T.Group()
  const o={spec,mosse,X:new Float32Array(mosse[0].length),P:new Posa(spec.forma,spec.scala),
    riga:0,g:gruppo(),mix:1,L:v.precedente??v.l,maglie:[{},{}],sci:[gruppo(),gruppo()],aste:[gruppo(),gruppo()]}
  const w=new Float32Array(mosse.length)
  w[azioni.P[v.mossa]]=1-(v.peso??0)
  if(v.verso)w[azioni.P[v.verso]]+=v.peso
  if(Math.abs(w.reduce((a,b)=>a+b,0)-1)>1e-6)throw Error('Pesi non validi '+v.nome)
  const n={ossuto:o,maglie:[{parent:{}}]}
  new CorpiVeri({}).veste(n,{colori:COLORI_DIVISA},w,v.d,1/60)
  if(o.L!==v.l || !o.maglie[v.l].visible || (!v.verso && !w.includes(1)) || !o.P.P.every(Number.isFinite))
    throw Error('Posa non valida '+v.nome)
  const retro=v.bersaglio==='dorso'
  const b=3*K.INDICE.Spine1, p=new T.Vector3()
  o.P.punto(p,'Spine1',-o.P.r[b],(retro?1.16:1.21)-o.P.r[b+1],(retro?-.166:.08)-o.P.r[b+2])
  if(v.bersaglio==='vita')
    o.P.punto(p,'Spine1',-o.P.r[b],1.005-o.P.r[b+1],-o.P.r[b+2])
  if(v.verso && typeof window!=='undefined')window.bancoZip.pesi=Array.from(w)
  return p.toArray()
}


// Prova anche la selezione delle facce metalliche direttamente sui
// record della sartoria, prima di vestire la corporatura sul Mac.
function attributiZip(q,T,K,spec){
  const intero=new Uint16Array(q.u8.buffer)
  const p=[],chi=[],uv=[],ossa=[],pesi=[]
  const nome=spec.capi.find(c=>c.n==='giacca'||c.n==='piumino').n
  const forma={...spec.forma,cade:nome==='giacca'?.85:1}
  for(let i=0;i<q.n;i++){
    if((q.str[i]&15)!==13) continue
    const a=22*i
    const v=[...q.i16.subarray(11*i,11*i+3)].map(x=>x*q.scala)
    K.deforma(v,forma)
    p.push(...v)
    chi.push(K.POSTO.sopra+q.u8[a+9],0,q.str[i],0)
    uv.push(intero[11*i+5],intero[11*i+6])
    ossa.push(...q.u8.subarray(a+14,a+18))
    pesi.push(...q.u8.subarray(a+18,a+22))
  }
  return {position:new T.Float32BufferAttribute(p,3),chi:new T.Uint8BufferAttribute(chi,4),
    uvp:new T.Uint16BufferAttribute(uv,2,true),ossa4:new T.Uint8BufferAttribute(ossa,4),
    pesi4:new T.Uint8BufferAttribute(pesi,4,true)}
}
async function controllo(){
  const {persona}=await import('../strumenti/tute-officina.mjs')
  const capi=new Map()
  await import('./figurante-pista.mjs')
  const K=await import('../src/persone-corpo.js')
  const {Posa}=await import('../src/persone-ossa.js')
  const {vesti}=await import('../src/persone-guardaroba.js')
  const T=await import('three')
  const corpi=await import('../src/corpo-vero.js')
  const azioni=await import('../src/figure-azione.js')
  const {panniPista,sarto,officina}=await import('../src/folla.js')
  assert.equal(new Set(viste.map(v=>v.nome)).size,viste.length)
  for(const v of viste){
    if(v.tipo==='pista'){
      if(postura){
        const mosse=sarto.mosse(!!officina.CORPI[v.corpo].tavola,v.fermo)
        assert(mosse[v.mossa] && v.peso>=0 && v.peso<=1,v.nome)
        if(v.da)assert.equal(v.da+1,v.mossa)
        assert(Number.isFinite(sarto.giunti(mosse[v.mossa]).anca.y))
      }
      if(v.seme===43)assert.equal(panniPista(v.seme).giacca,'#00a3a8')
      continue
    }
    const spec=v.tipo==='divisa'?corpi.divisa(v.seme)():vesti(v.tipo,v.seme)
    assert(spec.capi.some(c=>c.n===(v.tipo==='piumino'?'piumino':'giacca')))
    if(v.tipo==='divisa') assert(spec.capi.some(c=>c.n==='dotazione'))
    const mira=indossa(v,spec,K,Posa,T,corpi,azioni)
    if(v.bersaglio==='collo' && process.argv.includes('--ancore')){
      const capo=v.tipo==='piumino'?'piumino':'giacca'
      if(!capi.has(capo)) capi.set(capo,persona(capo))
      const A=attributiZip(capi.get(capo),T,K,spec)
      const alto=centroZip(A,K.datiOssa,'collo'), basso=centroZip(A,K.datiOssa,'tasca')
      assert([...alto,...basso].every(Number.isFinite))
      assert(alto[1]>basso[1] && Math.abs(alto[0]-basso[0])>.035)
      console.log(v.tipo,'collo e tasca in mm',...[alto,basso].map(a=>a.map(x=>Math.round(x*1000))))
    }
    assert(mira.every(Number.isFinite) && mira[1]>.3)
  }
  console.log(viste.length,'viste. Pose, capi e identità controllati senza browser.')
}

// In studio usa il personaggio completo con il materiale di produzione.
// In pista la palestra precarica 14 persone. Chiedere direttamente
// alla stessa banca la geometria di taglia 2 e la tinta di i=43.
async function prepara(v){
  if(v.tipo==='pista'){
    const {A,F,S,x0,y0,z0}=window.palestra
    const Mesh=A.lista[0].maglie[0].constructor
    const taglia=F.corpoPista(v.seme)
    if(taglia!==(v.corpo??2)) throw Error('Taglia inattesa')
    if(v.fermo) await F.fermati()
    const o=new Mesh(...F.figura(v.seme,v.l,v.corpo??taglia,!!v.fermo))
    if(v.corpo!==undefined){
      // Stesso riferimento degli sciatori in pista. L'oggetto non è figlio del gruppo
      // di produzione, quindi gli passiamo direttamente la trasformazione della radice.
      A.posa({g:o,corpo:{rotation:o.rotation.clone()}},x0,z0,0,v.fermo ? .065 : .03)
    }else o.position.set(x0,y0,z0)
    o.castShadow=true
    if(v.corpo!==undefined){
      const w=o.morphTargetInfluences
      if(!w || v.mossa<1 || v.mossa>w.length) throw Error('Mossa assente '+v.nome)
      w.fill(0)
      w[v.mossa-1]=v.peso
      if(v.da) w[v.da-1]=1-v.peso
      if(v.fotogramma!==undefined){
        if(!v.fotogramma)window.regiaTavola={i:v.seme,liv:1,fai:'allaccia',tavola:true,stato:'fermo',
          pesi:new Float32Array(w.length+1),maglie:Array.from({length:3},()=>({morphTargetInfluences:new Float32Array(w.length)}))}
        const n=window.regiaTavola
        if(v.fotogramma===60)n.fai='guarda'
        A.muoviFermo(n,1/30)
        for(let i=0;i<w.length;i++)w[i]=n.maglie[0].morphTargetInfluences[i]
        if(!w.every(Number.isFinite) || (v.fotogramma<60 && n.pose.nome!=='scarponi'))throw Error('Regia inattesa '+v.nome)
      }
    }else o.morphTargetInfluences[2]=.35
    S.s.add(o)
    window.bancoZip={o,s:S.s,r:S.r,c:S.c,S}
    return [x0,y0+(v.y??1.06),z0+.1]
  }
  const {ST}=window
  const {K,THREE:T,Posa,r,s,c}=ST
  const corpi=await import('/src/corpo-vero.js')
  const azioni=await import('/src/figure-azione.js')
  const {spegni}=await import('/src/persone-ossa.js')
  ST.pulisci()
  spegni(0)
  const q=ST.aggiungi(v.tipo==='divisa'?'sciatore':v.tipo,v.seme,0,0,v.l)
  const spec=v.tipo==='divisa'?corpi.divisa(v.seme)():q.spec
  if(v.tipo==='divisa'){
    q.o.geometry.dispose()
    q.o.geometry=K.cuci([{...spec,riga:0}],v.l)
    ST.tinteggia(spec,0)
  }
  window.bancoZip={o:q.o,K,Posa,T,r,s,c,spec,corpi,azioni}
}

// Centro della faccia esterna del corpo metallico, prima del ponte.
// Vale sia con i 60 vertici metallici di prima che con la presa opaca.
function centroZip(A,D,bersaglio){
  if(!A){ A=window.bancoZip.o.geometry.attributes; D=window.bancoZip.K.datiOssa }
  const {chi,uvp,position:p,ossa4:ossa,pesi4:pesi}=A
  const gruppi=[]
  let metallo=false
  for(let i=0;i<p.count;i++){
    const qui=chi.getX(i)===15 && (chi.getZ(i)&15)===13 && Math.floor(uvp.getX(i)*8)===1
    if(qui && !metallo){
      const centro=[0,0,0]
      for(let j=i;j<i+4;j++) for(let b=0;b<4;b++) for(let k=0;k<3;k++){
        const a=12*ossa.getComponent(j,b)+4*k
        centro[k]+=.25*pesi.getComponent(j,b)*(p.getX(j)*D[a]+p.getY(j)*D[a+1]+p.getZ(j)*D[a+2]+D[a+3])
      }
      gruppi.push({centro,y:p.getY(i),x:p.getX(i)})
    }
    metallo=qui
  }
  if(gruppi.length<3) throw Error('Cursori non riconosciuti '+gruppi.length)
  if(bersaglio==='collo') return gruppi.sort((a,b)=>b.y-a.y)[0].centro
  return gruppi.sort((a,b)=>a.x-b.x)[0].centro
}

async function scatta(v,mira,prima){
  const {r,c,s,o,S}=window.bancoZip
  const gl=r.getContext()
  if(gl.isContextLost()) throw Error('Contesto perso')
  r.setPixelRatio(1)
  r.setSize(1080,1080,false)
  const az=v.az*Math.PI/180
  c.aspect=1
  c.near=.04
  c.fov=v.campo
  c.up.set(0,1,0)
  c.updateProjectionMatrix()
  const bersaglio=prima?.mira??mira
  if(!mira.every(Number.isFinite) || Math.hypot(...mira.map((x,i)=>x-bersaglio[i]))>.005)
    throw Error('Mira differente oltre 5 mm '+v.nome)
  c.position.set(bersaglio[0]+v.d*Math.sin(az),bersaglio[1],bersaglio[2]+v.d*Math.cos(az))
  let terreno=null
  if(v.corpo!==undefined){
    const {A}=window.palestra
    const p=c.position
    p.y=Math.max(p.y,A.altezza(p.x,p.z)+.68)
    // Tieni anche il segmento di mira fuori dal pendio, lasciando
    // un margine per la triangolazione della superficie nevosa.
    for(let i=1;i<32;i++){
      const t=i/32, x=p.x+(bersaglio[0]-p.x)*t,z=p.z+(bersaglio[2]-p.z)*t
      p.y=Math.max(p.y,(A.altezza(x,z)+.20-t*bersaglio[1])/(1-t))
    }
    o.updateMatrixWorld(true)
    const punto=p.clone(),zone=o.geometry.userData.zone
    const minimi={}
    for(let i=0;i<zone.length;i++){
      const parte=zone[i]>>6
      if(parte!==10 && parte!==11 && parte!==16)continue
      o.getVertexPosition(i,punto).applyMatrix4(o.matrixWorld)
      const delta=1000*(punto.y-A.altezza(punto.x,punto.z))
      if(!Number.isFinite(delta))throw Error('Vertice non valido '+v.nome)
      minimi[parte]=Math.min(minimi[parte]??Infinity,delta)
    }
    if(!Object.keys(minimi).length)throw Error('Attrezzi assenti '+v.nome)
    terreno={quotaCamera:p.y-A.altezza(p.x,p.z),minimiMm:minimi,radice:o.matrixWorld.toArray()}
    if(prima && terreno.radice.some((x,i)=>Math.abs(x-prima.terreno.radice[i])>1e-8))
      throw Error('Appoggio differente '+v.nome)
  }
  c.lookAt(...bersaglio)
  c.updateMatrixWorld(true)
  if(S) S.mondo.aggiorna(c,S.casa,S.t)
  r.render(s,c)
  // ANY_SAMPLES_PASSED può riuscire anche con tre pixel in dissolvenza.
  // Confronta il centro della macro con lo stesso fondale senza la maglia.
  const campione=()=>{
    const dati=new Uint8Array(128*128*4)
    gl.readPixels(476,476,128,128,gl.RGBA,gl.UNSIGNED_BYTE,dati)
    if(gl.getError()!==gl.NO_ERROR) throw Error('Lettura fallita '+v.nome)
    return dati
  }
  let sfondo, copertura=null
  if(v.macro){
    const visibile=o.visible
    try { o.visible=false; r.render(s,c); sfondo=campione() }
    finally { o.visible=visibile }
  }
  const query=gl.createQuery(), inizio=o.onBeforeRender, fine=o.onAfterRender
  let visto=false
  try {
    o.onBeforeRender=function(...a){
      inizio.apply(this,a)
      if(a[2]===c) gl.beginQuery(gl.ANY_SAMPLES_PASSED,query)
    }
    o.onAfterRender=function(...a){
      if(a[2]===c){ gl.endQuery(gl.ANY_SAMPLES_PASSED); visto=true }
      fine.apply(this,a)
    }
    r.render(s,c)
    if(sfondo){
      const dati=campione()
      let pieni=0
      for(let i=0;i<dati.length;i+=4){
        const delta=Math.max(Math.abs(dati[i]-sfondo[i]),Math.abs(dati[i+1]-sfondo[i+1]),Math.abs(dati[i+2]-sfondo[i+2]))
        if(delta>5) pieni++
      }
      copertura=pieni/(128*128)
      if(copertura<.80) throw Error('Macro incompleta '+v.nome+' copertura '+copertura)
    }
    const film=v.fotogramma!==undefined
    const png=r.domElement.toDataURL(film?'image/jpeg':'image/png',.96).split(',')[1]
    if(!visto || !png?.startsWith(film?'/9j/':'iVBOR')) throw Error('Persona o quadro assente '+v.nome)
    for(let i=0;i<2000 && !gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE);i++)
      await new Promise(ok=>setTimeout(ok,10))
    if(gl.isContextLost() || !gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE) ||
      !gl.getQueryParameter(query,gl.QUERY_RESULT)) throw Error('Nessun campione visibile '+v.nome)
    return {png,copertura,terreno,pesi:film?(window.bancoZip.pesi??Array.from(o.morphTargetInfluences)):null,mira:bersaglio,centro:mira,camera:c.matrixWorld.toArray(),proiezione:c.projectionMatrix.toArray(),
      triangoli:o.geometry.index.count/3}
  } finally {
    o.onBeforeRender=inizio
    o.onAfterRender=fine
    gl.deleteQuery(query)
    if(S) o.removeFromParent()
  }
}

async function confronta(a,b,dir){
  assert(process.platform==='darwin' && process.env.CHROME,'Servono un Mac e CHROME')
  assert((studio?a===b:a!==b) && [a,b].every(p=>/^\d+$/.test(p) && +p>0 && +p<65536) && dir)
  const {default:puppeteer}=await import('puppeteer-core')
  mkdirSync(dir)
  const salva=(nome,dati)=>writeFileSync(join(dir,nome),dati,{flag:'wx'})
  const campioni=process.env.SOLO_MACRO==='1'?viste.filter(v=>v.macro):viste
  assert(campioni.length===(servizio?139:allaccio?99:postura?66:process.env.SOLO_MACRO==='1'?7:23))
  const risultati={prima:{},dopo:{}}
  if(allaccio||servizio)mkdirSync(join(dir,'sequenze'))
  for(const [fase,porta] of [['prima',a],['dopo',b]]){
    const browser=await puppeteer.launch({executablePath:process.env.CHROME,headless:true,
      protocolTimeout:300000,args:['--use-angle='+(process.env.ANGOLO??'swiftshader'),
        '--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
    try {
      for(const pista of [false,true]){
        if(!campioni.some(q=>(q.tipo==='pista')===pista))continue
        const page=await browser.newPage(),errori=[]
        console.log('Caricamento',fase,porta,pista?'pista':'studio')
        page.on('pageerror',e=>{errori.push(e.message);console.error(e.message)})
        page.on('requestfailed',q=>console.error('Richiesta fallita',q.url().slice(0,200),q.failure()?.errorText))
        page.on('console',m=>{if(m.type()==='error' && !m.text().includes('404')) errori.push(m.text())})
        await page.setViewport({width:1080,height:1080,deviceScaleFactor:1})
        await page.evaluateOnNewDocument(()=>{
          let seed=217
          Math.random=()=> (seed=seed*16807%2147483647)/2147483647
          window.__gente='ultra'
        })
        await page.goto('http://127.0.0.1:'+porta+'/prove/'+(pista?'gente':'persone-studio')+'.html')
        try{
          await page.waitForFunction(()=>window.pronto,{timeout:240000})
        }catch(e){
          const stato=await page.evaluate(()=>({titolo:document.title,stato:document.readyState,
            tempi:window.tempi,canvas:!!document.querySelector('canvas'),perso:window.S?.r?.getContext().isContextLost()})).catch(String)
          console.error('Preparazione fallita',fase,porta,stato,errori.slice(-8))
          throw e
        }
        const {studioBraccia}=await import('./mondo-braccia-studio.mjs')
        const braccia=studioBraccia(page,studio && pista && fase==='dopo')
        try {
          for(const v of campioni.filter(q=>(q.tipo==='pista')===pista)){
            let mira=await page.evaluate(prepara,v)
            if(!pista){
              mira=await page.evaluate(indossa,v)
              if(v.bersaglio==='collo' || v.bersaglio==='tasca')
                mira=await page.evaluate(centroZip,null,null,v.bersaglio)
            }
            const riferimento=risultati.prima[v.nome]
            const {png,...dati}=await braccia.foto(scatta,v,mira,riferimento??null)
            assert.deepEqual(errori,[])
            if(riferimento){
              assert.deepEqual(dati.camera,riferimento.camera)
              assert.deepEqual(dati.proiezione,riferimento.proiezione)
              assert.deepEqual(dati.pesi,riferimento.pesi)
              if(studio){
                assert.equal(dati.triangoli,riferimento.triangoli)
                assert.deepEqual(dati.terreno,riferimento.terreno)
                assert(Number.isFinite(dati.braccia.deltaMaxMm))
              }
            }
            const nome=fase+'-'+v.nome
            if(studio && [15,30,45,59,70,89].includes(v.fotogramma))salva(nome+'.jpg',Buffer.from(png,'base64'))
            salva(v.fotogramma===undefined?nome+'.png':'sequenze/'+nome+'.jpg',Buffer.from(png,'base64'))
            risultati[fase][v.nome]=dati
          }
        }finally{await braccia.chiudi()}
        if(studio && fase==='dopo'){
          const gesti=Object.values(risultati.dopo).map(v=>v.braccia)
          assert(gesti.some(v=>v.deltaMaxMm>1),'Correzione assente')
          assert(gesti.some(v=>v.rientro),'Rientro assente')
        }
        if((allaccio||servizio) && fase==='dopo'){
          const {affianca}=await import('./mondo-video.mjs')
          const serie=campioni.filter(v=>v.fotogramma!==undefined).map(v=>{
            const file=f=>join(dir,'sequenze',f+'-'+v.nome+'.jpg')
            return {prima:file('prima'),dopo:file('dopo'),titolo:studio?'Studio · traiettoria delle braccia':servizio?'Divisa · movimento e distanza':'Tavola · allaccio e ripartenza'}
          })
          assert.equal(serie.length,servizio?120:90)
          await affianca(page,serie,join(dir,servizio?'servizio.ivf':'allaccio.ivf'),30)
        }
        await page.close()
      }
    } finally {await browser.close()}
  }
  salva('viste.json',JSON.stringify({viste:campioni,risultati},null,2))
  salva('confronto.html','<!doctype html><html lang="it"><meta charset="utf-8"><title>Zip e divise NPC</title>'+
    '<style>body{background:#141a20;color:white;font:16px system-ui;margin:2vw}img{width:48vw}h2{font-size:18px}</style>'+
    '<h1>Prima a sinistra · Dopo a destra</h1>'+campioni.filter(v=>v.fotogramma===undefined).map(v=>'<h2>'+v.nome+' · '+v.d+' m · '+v.mossa+'</h2>'+
      ['prima','dopo'].map(f=>'<a href="'+f+'-'+v.nome+'.png"><img loading="lazy" alt="'+f+'" src="'+f+'-'+v.nome+'.png"></a>').join('')).join('')+'</html>')
}
await controllo()
if(process.argv.length>2 && process.argv[2]!=='--ancore'){
  assert.equal(process.argv[2],'--mac')
  await confronta(...process.argv.slice(3))
}
