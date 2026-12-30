// La stessa regia legge il gioco dalla porta del workflow per entrambe le versioni.
import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { OROLOGIO } from './orologio.js'

const [versione,modo]=process.argv.slice(2), E=process.env
assert.ok(['prima','dopo'].includes(versione))
const url='http://127.0.0.1:'+E.PORTA
const prefisso='prove/uscite/mondo/'+versione+'-dj-'
const piani=[]
for(const vista of ['gioco','cuffia','piatti']) for(const ora of [11,16.5]){
  // Indici a 60 Hz. 32 battiti a 132 BPM, con un secondo prima e dopo.
  const estremi={gioco:[-60,936],cuffia:[-30,240],piatti:[180,456]}
  const [da,a]=estremi[vista]
  const quadri=[]
  for(let f=da;f<=a;f+=6) if(ora===11 || (f-da)%60===0) quadri.push(f)
  piani.push({vista,ora,quadri,nome:prefisso+vista+(ora===11?'-giorno':'-sera')})
}
function jpg(p,i){return p.nome+'-'+String(i).padStart(3,'0')+'.jpg'}
if(modo==='--secco'){
  assert.equal(E.LIVELLO,'ultra')
  assert.equal(E.SU,'spento')
  const nomi=piani.flatMap(p=>p.quadri.map((_,i)=>jpg(p,i)))
  assert.equal(new Set(nomi).size,nomi.length)
  console.log(url,E.ANGOLO,nomi.length,nomi[0],nomi.at(-1))
  process.exit(0)
}

async function prepara(gioco,dati){
  const { Persone,eCoro,eHey }=await import('/src/persone.js')
  const { BPM }=await import('/src/schlager.js')
  const { metti,qualita }=await import('/src/qualita.js')
  const sc=gioco?window.__s.scena:window.ST, {r,c}=sc
  let g,P,dj,indicatori
  if(gioco){
    const palco=window.stub.scena
    g=palco.gruppo
    P=g.capo
    dj=g.gente.find(p=>p.d.fa==='dj')
    indicatori=palco.S.mobili.find(m=>m.o.name==='Indicatori del DJ')
    dati={seme:dj.seme,recita:!!dj.d.recita}
  } else {
    metti('ultra')
    const { THREE,K,s }=sc
    const { Cantiere,materiali }=await import('/src/edile.js')
    const { consolle }=await import('/src/consolle-festa.js')
    const { regiaPiatti }=await import('/src/regia-piatti.js')
    const G=new THREE.Group()
    s.add(G)
    const M=materiali(), C=new Cantiere()
    C.fini=2
    consolle(C,Object.assign(Object.create(M),{
      nero:M.T('tinta',0x15171b,{neve:0}),cono:M.T('tinta',0x34383f,{neve:0})
    }))
    // Stessi vertici e colori della consolle, senza gli altri arredi.
    for(const {v} of C.chiudi().maglie){
      const geo=new THREE.BufferGeometry()
      for(const [nome,offset] of [['position',0],['normal',3],['color',8]]){
        const a=[]
        for(let i=offset;i<v.length;i+=13) a.push(v[i],v[i+1],v[i+2])
        geo.setAttribute(nome,new THREE.Float32BufferAttribute(a,3))
      }
      const o=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.65}))
      o.position.z=.53
      o.castShadow=o.receiveShadow=true
      G.add(o)
    }
    indicatori=regiaPiatti(0,0,.53)
    G.add(indicatori.o)
    P=new Persone({scena:s},'ultra')
    // Non importare il gesto del dopo sulla revisione priva del copione.
    const recita=dati.recita ? (await import('/src/gesto-dj.js')).gestoDJ : undefined
    const d={tipo:'dj',fa:'dj',recita,seme:dati.seme,x:0,y:0,z:0,giro:0,
      m:{tavolo:1.03},cose:[['T','cuffie']],fisso:true}
    g=P.gruppo({G,nome:'studio',gente:[d],musica:true})
    await g.attiva()
    if(!g.pronto) throw Error('DJ non caricato')
    g.eroe.set(0,0,100)
    g.visto=g.angolo=g.accolti=0
    dj=g.gente[0]
    Object.assign(dj,{liv:0,prima:0,mix:1,resto:0,dist:1,davanti:true})
    const o=dj.maglie[0]=new THREE.Mesh(K.cuci([{...dj.spec,riga:dj.riga}],0),P.mat.m)
    o.customDepthMaterial=P.mat.d
    o.castShadow=o.receiveShadow=true
    o.frustumCulled=false
    G.add(o)
    G.updateMatrixWorld(true)
  }
  if(!indicatori || !dj.cose.some(q=>q.tipo==='cuffie')) throw Error('Manca la consolle o la cuffia')
  const muovi=P.muovi.bind(P)
  const tempo=window.tempoReale
  let f,occhio,mira,fov,immagine,ms,b
  function camera(){
    c.position.copy(occhio)
    c.up.set(0,1,0)
    c.lookAt(mira)
    c.fov=fov
    c.updateProjectionMatrix()
    c.updateMatrixWorld(true)
  }
  function disegna(render){
    camera()
    indicatori.passo(g,1/60,P,b)
    const t=tempo()
    render()
    ms=tempo()-t
    if(immagine) immagine=r.domElement.toDataURL('image/jpeg',.94)
  }
  if(gioco){
    const scorri=sc.scorri.bind(sc),ritrae=sc.ritrae.bind(sc)
    // Solo questo attore viene avanzato a parte, esattamente a 60 Hz.
    P.muovi=(p,...args)=>{if(p!==dj) muovi(p,...args)}
    sc.scorri=(...args)=>{scorri(...args);camera()}
    sc.ritrae=()=>disegna(ritrae)
  }
  const luogo=(x,y,z)=>g.G.localToWorld(c.position.clone().set(dj.d.x+x,(dj.d.y??0)+y,dj.d.z+z))
  window.regiaDJ=({vista,ora})=>{
    if(gioco){
      sc.ap.cielo.ora(ora,0)
      sc.nitida.vale=false
    } else {
      const sole=sc.s.children.find(o=>o.isDirectionalLight)
      const sera=ora>15
      sole.color.setHex(sera?0xffba80:0xfff0dc)
      sole.position.set(sera?5:-4,sera?1.8:6,4)
      sole.intensity=sera?2.5:3.4
    }
    if(vista==='gioco'){
      occhio=luogo(1.35,1.98,2.1); mira=luogo(0,1.36,.27); fov=40
    } else if(vista==='cuffia'){
      occhio=luogo(.94,1.76,.56); mira=luogo(.11,1.48,.13); fov=47
    } else {
      occhio=luogo(.14,2.33,.89); mira=luogo(0,1.06,.43); fov=44
    }
    camera()
    f=-180
    dj.corpo.nuovo=true
    dj.corpo.fiacca=null
    dj.m.richiama=0
    dj.resto=0
    return {occhio:occhio.toArray(),mira:mira.toArray(),fov,...dati}
  }
  window.scattaDJ=(fine,salva)=>{
    const da=f
    if(gioco && salva && fine>f) window.corri((fine-f)/60)
    const t=tempo()
    while(f<=fine){
      b=96-8*dj.corpo.s+f++*BPM/3600
      dj.t=b*60/BPM-1/60
      dj.davanti=true
      muovi(dj,1/60,b,eCoro(b),eHey(b))
    }
    const posaMs=tempo()-t
    ms=null
    immagine=salva
    if(gioco) window.unPasso()
    else disegna(()=>r.render(sc.s,c))
    if(!salva)return
    if(typeof immagine!=='string' || ms===null) throw Error('Disegno assente')
    if(qualita.livello!=='ultra' || (gioco && (sc.ingrandita || sc.ingrandisce!=='spento'))) throw Error('Qualità inattesa')
    const {width,height}=r.domElement
    if(width!==innerWidth || height!==innerHeight)throw Error('Risoluzione non nativa')
    return {jpeg:immagine.split(',')[1],width,height,fine,b,liv:dj.liv,passi:f-da,posaMs,
      renderMs:ms,triangoli:r.info.render.triangles,chiamate:r.info.render.calls}
  }
  return dati
}

const {default:puppeteer}=await import('puppeteer-core')
const browser=await puppeteer.launch({executablePath:E.CHROME,headless:true,protocolTimeout:600000,
  args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle='+E.ANGOLO]})
let dati
try {
  for(const gioco of [true,false]){
    const page=await browser.newPage()
    page.on('pageerror',e=>console.error(e.message))
    await page.setViewport({width:1600,height:900,deviceScaleFactor:1})
    page.setDefaultTimeout(280000)
    await page.evaluateOnNewDocument(()=>{window.tempoReale=performance.now.bind(performance)})
    if(gioco) await page.evaluateOnNewDocument(OROLOGIO)
    await page.goto(url+(gioco?'/':'/prove/persone-studio.html'),{waitUntil:'domcontentloaded'})
    if(gioco){
      await page.waitForFunction('document.body.dataset.vivo')
      await page.evaluate(()=>document.getElementById('giretto').click())
      await page.waitForFunction(()=>window.__s?.S?.fase==='scia' && __s.S.gente?.pronti && !document.body.classList.contains('sipario'))
      await page.evaluate(()=>{
        const {scena:s,S}=window.__s
        s.bloccaQualita=true
        s.scegli('ultra')
        s.ingrandimento('spento')
        s.ap.cielo.auto=false
        s.ap.cielo.meteo('sereno',0)
        s.ap.cielo.ora(11,0)
        const q=window.stub=S.R.extra.festa.posti.find(p=>p.nome.startsWith('Ratschingser'))
        const pilota=S.pilota
        S.durata=1e9
        S.giro.vai(q.x+10,q.z-10,Math.PI*1.25)
        S.pilota=(d,t)=>{d.v=0;return {...pilota(d,t),gambe:0,busto:0,angolazione:0}}
        S.giro.riposo=1e9
        s.salta=true
        s.ap.prepara(S.d.x,S.d.z)
      })
      await page.waitForFunction(()=>window.stub.scena?.gruppo?.pronto && __s.scena.modo==='libero')
      await page.evaluate(()=>window.unPasso())
    } else await page.waitForFunction('window.pronto')
    dati=await page.evaluate(prepara,gioco,dati)
    if(versione==='dopo')assert.ok(dati.recita,'Il DJ del palco non usa il nuovo copione')
    for(const piano of piani.filter(p=>(p.vista==='gioco')===gioco)){
      const regia=await page.evaluate(p=>window.regiaDJ(p),piano)
      console.log(piano.nome,regia)
      for(let j=0;j<30;j++){
        await page.evaluate(i=>window.scattaDJ(-180+4*i,false),j)
        if(gioco)await new Promise(r=>setTimeout(r,40))
      }
      const campioni=[]
      for(const [i,f] of piano.quadri.entries()){
        const {jpeg,...valori}=await page.evaluate(f=>window.scattaDJ(f,true),f)
        const file=Buffer.from(jpeg,'base64')
        assert.ok(file.length>5000 && file[0]===255 && file[1]===216)
        writeFileSync(jpg(piano,i),file)
        campioni.push(valori)
      }
      writeFileSync(piano.nome+'.json',JSON.stringify({piano,regia,campioni},null,2))
      console.log(campioni.length,'JPG',campioni[0])
    }
    await page.close()
  }
} finally { await browser.close() }
