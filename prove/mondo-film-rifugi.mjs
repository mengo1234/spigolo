// Il server seleziona la revisione. Anche nella prova "prima" tutti i moduli
// del gioco sono importati nella pagina, mai dalla copia Node del dopo.
import { affianca } from './mondo-video.mjs'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { OROLOGIO } from './orologio.js'

const [versione, modo] = process.argv.slice(2)
assert.ok(['prima','dopo'].includes(versione))
const E = process.env, base = 'http://127.0.0.1:' + (E.PORTA || 5410)
const prefisso = 'prove/uscite/mondo/' + versione + '-'
// Coordinate relative al petto, in metri. X verso i piedi, Z verso chi
// soccorre. Il banco terrazza legge la stessa funzione per il controllo.
function ripresaSoccorso(nome) {
  switch(nome) {
    case 'originale': return null
    case 'laterale': return {nome,occhio:[.35,1.42,-1.95],mira:[.34,.31,.06],fov:48}
    case 'alta': return {nome,occhio:[.36,2.36,-1.32],mira:[.32,.28,.05],fov:43}
    default: throw Error('SOCCORSO deve essere originale, laterale o alta')
  }
}
const soccorso=ripresaSoccorso(E.SOCCORSO || 'originale')
const piani = []
for (const ambiente of ['gioco','studio']) for (const tema of ['panca','soccorre']) {
  for (const [luce,ora] of [['giorno',11],['sera',16.5]]) {
    const ripresa=ambiente==='gioco' && tema==='soccorre' && soccorso
    const nome = [ambiente,tema,luce].join('-')+(ripresa?'-'+ripresa.nome:'')
    const secondi = tema === 'panca' ? 12 : 9
    const fermi = tema === 'panca' ? [0,2,4,5.6,8] : [0,1.5,4,6.2,8]
    const fps=ambiente==='gioco'?30:10
    const tempi = Array.from({length:secondi*fps},(_,i)=>i/fps)
    piani.push({...(ripresa && {ripresa}),ambiente,tema,luce,ora,nome,fps,tempi:luce==='giorno'?tempi:fermi})
  }
}
const nomeFoto = (p,t) => prefisso+p.nome+'-'+String(Math.round(t*p.fps)).padStart(3,'0')+'.jpg'
if (modo === '--secco') {
  const nomi = piani.flatMap(p=>p.tempi.map(t=>nomeFoto(p,t)))
  assert.equal(new Set(nomi).size,860)
  assert.equal(piani.filter(p=>p.ripresa).length,soccorso?2:0)
  assert.ok(piani.every(p=>!p.ripresa || (p.ambiente==='gioco' && p.tema==='soccorre')))
  assert.equal(E.LIVELLO,'ultra')
  assert.equal(E.SU,'spento')
  console.log(base, E.ANGOLO, nomi.length, nomi[0], nomi.at(-1))
  process.exit(0)
}

// L'orologio fisso governa il gioco. Il cronometro originale misura il
// tempo CPU anche quando il tempo simulato non avanza.
async function prepara(gioco, seme) {
  const { Corpo, AZIONI } = await import('/src/movimenti.js')
  const { Posa } = await import('/src/persone-ossa.js')
  const { vesti, tinteggia } = await import('/src/persone-guardaroba.js')
  const { calza } = await import('/src/scarpe-passo.js')
  const { Caduta } = await import('/src/cadere.js')
  const { accanto, steso } = await import('/src/soccorso-vicino.js')
  const K = await import('/src/persone-corpo.js')
  const { QUALITA } = await import('/src/persone.js')
  const { metti, qualita } = await import('/src/qualita.js')
  const s = gioco ? window.__s.scena : window.ST
  const g = gioco && window.posto.scena.gruppo
  const camera = s.c, r = s.r, tela = r.domElement
  const cliente = gioco && g.gente.find(p=>p.d.fa==='siede' && p.m.fa==='parla' &&
    p.m.bicchiere===-1 && p.m.panca?.u===.5 && p.m.panca.v===1)
  if (gioco) {
    if (!cliente) throw Error('Cliente T1 assente')
    seme = cliente.seme
  } else {
    metti('ultra')
    K.misure(QUALITA.ultra)
    await K.caricaTrame()
  }
  let tavolo
  if (!gioco) {
    const { Cantiere, materiali, tavolo: costruisci } = await import('/src/edile.js')
    const { THREE } = s, C = new Cantiere()
    C.fini=2
    costruisci(C,materiali(),{x:0,z:0,y:0,tipo:'pesante',gente:0})
    tavolo = new THREE.Group()
    for (const {v} of C.chiudi().maglie) {
      const geo = new THREE.BufferGeometry()
      for (const [nome,offset] of [['position',0],['normal',3],['color',8]]) {
        const a=[]
        for (let j=offset;j<v.length;j+=13) a.push(v[j],v[j+1],v[j+2])
        geo.setAttribute(nome,new THREE.Float32BufferAttribute(a,3))
      }
      const o=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}))
      o.castShadow=o.receiveShadow=true
      tavolo.add(o)
    }
    s.s.add(tavolo)
  }
  // Il cliente in gioco occupa la sua riga originale. Per la caduta
  // controllata si riservano due righe nuove, senza colpire altri ospiti.
  function modello(tipo,n,esistente) {
    if (esistente) return esistente
    if (!gioco) return s.aggiungi(tipo,n)
    const P=g.capo, spec=vesti(tipo,n), riga=P.righe.pop()
    assertRiga(riga)
    tinteggia(spec,riga)
    const o=P.provino[0].clone()
    o.geometry=K.cuci([{...spec,riga}],0)
    o.material=P.mat.m
    o.customDepthMaterial=P.mat.d
    o.frustumCulled=false
    o.castShadow=o.receiveShadow=true
    g.G.add(o)
    return {spec,riga,o}
  }
  function assertRiga(i) { if (!Number.isInteger(i) || i<0) throw Error('Riga ossa assente') }
  const seduta=modello('sciatrice',seme,cliente)
  const adulto=modello('sciatore',7), aiuto=modello('sciatrice',5)
  const coppia = gioco && new g.G.constructor()
  if (gioco) {
    g.G.add(coppia)
    coppia.add(adulto.o,aiuto.o)
  }
  function corpo({spec},n) {
    const c=new Corpo(new Posa(spec.forma,spec.scala),n)
    c.suolo=()=>0
    calza(c,spec,g||{})
    c.riposo()
    c.quadro(1/60,-1)
    return c
  }
  const vettore=(x,y,z)=>camera.position.clone().set(x,y,z)
  const mondo=v=>gioco ? g.G.localToWorld(v) : v
  let occhio,mira,fov,azione,indice,scatto,ms,attore
  function inquadra() {
    camera.position.copy(occhio)
    camera.up.set(0,1,0)
    camera.lookAt(mira)
    camera.fov=fov
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld(true)
  }
  const sonda=document.createElement('canvas')
  sonda.width=32
  sonda.height=18
  const ora=window.tempoReale
  function disegna(render) {
    inquadra()
    attore.c.posa.scrivi(attore.riga)
    if (attore.q) attore.q.posa.scrivi(adulto.riga)
    const inizio=ora()
    render()
    ms=ora()-inizio
    if (scatto) {
      if (r.getContext().isContextLost()) throw Error('Contesto WebGL perso')
      // Campioni della scena appena resa, prima della cancellazione del buffer.
      const ctx=sonda.getContext('2d',{willReadFrequently:true})
      ctx.drawImage(tela,0,0,32,18)
      const pixel=ctx.getImageData(0,0,32,18).data
      if (!pixel.some((v,i)=>i%4!==3 && v>12)) throw Error('Scena nera')
      scatto=tela.toDataURL('image/jpeg',.94)
    }
  }
  if (gioco) {
    const scorri=s.scorri.bind(s), ritrae=s.ritrae.bind(s)
    s.scorri=(...args)=>{scorri(...args); if(occhio) inquadra()}
    s.ritrae=()=>attore ? disegna(ritrae) : ritrae()
  }
  window.inizia = ({tema,ora:ore,ripresa,vistaPanca}) => {
    const panca=tema==='panca'
    if (tavolo) tavolo.visible=seduta.o.visible=panca
    adulto.o.visible=aiuto.o.visible=!panca
    if (gioco) s.ap.cielo.ora(ore,0)
    else {
      const sole=s.s.children.find(o=>o.isDirectionalLight)
      const sera=ore>15
      sole.position.set(sera?5:-4,sera?1.8:6,4)
      sole.color.setHex(sera?0xffba80:0xfff0dc)
      sole.intensity=sera?2.5:3.4
    }
    if (panca) {
      const c=corpo(seduta,seme)
      const m=gioco ? {...cliente.m} : {fa:'parla',quota:.472,tavolo:.783,bicchiere:-1,
        panca:{u:.5,v:1,d:.78},centro:{x:0,y:1.25,z:0}}
      c.x=m.centro.x+.5
      c.z=m.centro.z+.76
      c.giro=Math.PI
      c.nuovo=true
      const t0=(6-.4*c.s)/.09
      azione=t=>AZIONI.siede(c,t0+t,m)
      attore={c,riga:seduta.riga}
      mira=mondo(vettore(c.x,gioco ? .8 : 1.06,c.z-.12))
      occhio=mondo(vettore(c.x+(gioco?2:1.2),gioco ? .95 : 1.69,c.z+(gioco ? .38 : -.48)))
      fov=gioco?53:43
      if(gioco && vistaPanca==='laterale'){
        mira=mondo(vettore(m.centro.x,.84,m.centro.z+.4))
        occhio=mondo(vettore(m.centro.x-2.45,1.22,m.centro.z+1.38))
        fov=46
      }
      if(gioco && vistaPanca==='alta'){
        mira=mondo(vettore(m.centro.x,.85,m.centro.z))
        occhio=mondo(vettore(m.centro.x+.12,2.38,m.centro.z-3.1))
        fov=48
      }
    } else {
      const q=corpo(adulto,7), c=corpo(aiuto,5)
      q.cade=new Caduta(q,{vz:-2})
      for(let j=0;j<240;j++) q.cade.avanti(q,1/60,q.suolo)
      q.quadro(1/60,-1)
      const F=steso(q), m={ferito:q,lato:1}
      Object.assign(c,accanto(q,c,m))
      c.pianta()
      // In gioco, colloca i due adulti nella fascia libera della terrazza.
      for(const a of [adulto,aiuto]) a.o.position.set(-F.x,0,-F.z)
      if (gioco) {
        coppia.position.set(-.84,0,1.21)
        coppia.rotation.y=-Math.PI/2-Math.atan2(F.ax,F.az)
      }
      const campo=v=>gioco ? coppia.localToWorld(v) : v
      const t0=(6-c.s)*9
      azione=t=>AZIONI.soccorre(c,t0+t,m)
      attore={c,q,riga:aiuto.riga}
      mira=campo(vettore(.25*F.az,gioco ? .56 : .35,-.25*F.ax))
      const distanza=gioco?2.1:1.19
      occhio=campo(vettore(-distanza*F.ax+.6*F.az,gioco ? .98 : .89,-distanza*F.az-.6*F.ax))
      fov=gioco?49:41
      if(gioco && ripresa) {
        // La coppia è già orientata nella terrazza. Solo camera e mira
        // cambiano, prima del primo passo e per tutta la durata del piano.
        const locale=([x,y,z])=>campo(vettore(-x*F.ax+z*F.az,y,-x*F.az-z*F.ax))
        occhio=locale(ripresa.occhio)
        mira=locale(ripresa.mira)
        fov=ripresa.fov
      }
    }
    indice=-120
    while(indice<0) {
      azione(indice++/60)
      attore.c.quadro(1/60,-1)
    }
    inquadra()
    if(gioco) s.nitida.vale=false
    return {seme,occhio:occhio.toArray(),mira:mira.toArray(),fov}
  }
  // Solo lettura al fotogramma campionato dal banco terrazza. Il centro
  // del palmo segue la stessa convenzione di mondo-soccorre.mjs.
  if(gioco) window.puntiSoccorso=()=>{
    if(!attore.q) return
    const pixel=(a,p)=>{
      p.applyMatrix4(a.o.matrixWorld).project(camera)
      return [tela.width*(1+p.x)/2,tela.height*(1-p.y)/2,p.z]
    }
    const punti={}
    for(const l of ['L','R']) {
      const {d,n}=attore.c.posa.M[l]
      const v=vettore(...d).normalize().multiplyScalar(.085).addScaledVector(vettore(...n).normalize(),.022)
      punti['palmo'+l]=pixel(aiuto,attore.c.posa.punto(v,l+'_Hand',v.x,v.y,v.z))
      punti['piede'+l]=pixel(adulto,attore.q.posa.punto(v,l+'_Foot',0,0,0))
    }
    return punti
  }
  window.fotoRifugi = t => {
    let passi=0
    const inizio=ora()
    while(indice<=Math.round(t*60)) {
      azione(indice++/60)
      attore.c.quadro(1/60,-1)
      passi++
    }
    const posaMs=ora()-inizio
    ms=null
    scatto=t>=0
    if(gioco) {
      // Il mondo e il gesto avanzano dello stesso numero di sessantesimi.
      if (passi>1) window.corri((passi-1)/60)
      window.unPasso()
    }
    else disegna(()=>r.render(s.s,camera))
    if (ms===null || (t>=0 && typeof scatto!=='string')) throw Error('Fotogramma mancante')
    if (t<0) return
    if (qualita.livello!=='ultra' || (gioco && (s.ingrandita || s.ingrandisce!=='spento'))) throw Error('Profilo grafico inatteso')
    if(tela.width!==innerWidth || tela.height!==innerHeight) throw Error('Tela non nativa '+tela.width+'x'+tela.height)
    return {jpg:scatto.split(',')[1],t,passi,posaMs,renderMs:ms,triangoli:r.info.render.triangles,
      chiamate:r.info.render.calls,livello:qualita.livello,larghezza:tela.width,altezza:tela.height,
      dettaglio:gioco && attore.riga===cliente.riga ? cliente.liv : 0}
  }
  return seme
}

const {default:puppeteer}=await import('puppeteer-core')
const browser=await puppeteer.launch({executablePath:E.CHROME,headless:true,protocolTimeout:600000,
  args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle='+(E.ANGOLO||'metal'),'--autoplay-policy=no-user-gesture-required']})
const frames='prove/uscite/mondo/sequenze/'
mkdirSync(frames,{recursive:true})
let seme
try {
  for (const ambiente of ['gioco','studio']) {
    const gioco=ambiente==='gioco'
    const page=await browser.newPage()
    const errori=[]
    page.on('pageerror',e=>{errori.push(e.message); console.error(ambiente,e.message)})
    await page.setViewport({width:1600,height:900,deviceScaleFactor:1})
    page.setDefaultTimeout(280000)
    await page.evaluateOnNewDocument(()=>{window.tempoReale=performance.now.bind(performance)})
    if(gioco) {
      await page.evaluateOnNewDocument(OROLOGIO)
      await page.evaluateOnNewDocument(()=>localStorage.setItem('spigolo',JSON.stringify({
        pratico:true,scelto:true,modo:'joystick',attrezzo:'sci',voce:false,qualita:'ultra',opz:{upscaling:'spento'}
      })))
    }
    await page.goto(base+(gioco?'/':'/prove/persone-studio.html'),{waitUntil:'domcontentloaded'})
    if(gioco) {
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
        const q=window.posto=S.R.extra.festa.posti.find(p=>p.nome==='Saxnerhütte')
        const pilota=S.pilota
        S.durata=1e9
        S.giro.vai(q.x+9,q.z-9,Math.PI*1.25)
        S.pilota=(d,t)=>{d.v=0;return {...pilota(d,t),gambe:0,busto:0,angolazione:0}}
        S.giro.riposo=1e9
        s.salta=true
        s.ap.prepara(S.d.x,S.d.z)
      })
      await page.waitForFunction(()=>window.posto.scena?.gruppo?.pronto && __s.scena.modo==='libero')
      await page.evaluate(()=>window.unPasso(window.__s.S.R.extra.festa.prima))
    } else await page.waitForFunction('window.pronto')
    seme=await page.evaluate(prepara,gioco,seme)
    for (const piano of piani.filter(p=>p.ambiente===ambiente)) {
      const vista=await page.evaluate(p=>window.inizia(p),piano)
      console.log(piano.nome,vista)
      for(let i=0;i<24;i++) {
        await page.evaluate(()=>window.fotoRifugi(-1))
        if (gioco) await new Promise(resolve=>setTimeout(resolve,35))
      }
      const campioni=[], coppie=[]
      const giorno=piano.luce==='giorno'
      if(versione==='dopo'){
        const prima=JSON.parse(readFileSync('prove/uscite/mondo/prima-'+piano.nome+'.json','utf8'))
        assert.deepEqual(prima.piano,piano)
        assert.deepEqual(prima.vista,vista)
      }
      for(const t of piano.tempi) {
        const {jpg,...dati}=await page.evaluate(t=>window.fotoRifugi(t),t)
        const foto=Buffer.from(jpg,'base64')
        assert.ok(foto.length>5000 && foto[0]===255 && foto[1]===216)
        const nome=nomeFoto(piano,t)
        if (!giorno || Number.isInteger(t) || Math.round(t*piano.fps)===piano.tempi.length-1)
          writeFileSync(nome,foto)
        if (giorno) {
          const parte=nome.slice(prefisso.length)
          writeFileSync(frames+versione+'-'+parte,foto)
          coppie.push({prima:frames+'prima-'+parte,dopo:frames+'dopo-'+parte,
            titolo:(piano.tema==='panca'?'Conversazione':'Soccorso')+' · '+ambiente})
        }
        campioni.push(dati)
      }
      writeFileSync(prefisso+piano.nome+'.json',JSON.stringify({piano,vista,campioni},null,2))
      console.log(piano.nome,campioni.length,'JPG',campioni[0])
      assert.deepEqual(errori,[])
      if(giorno && versione==='dopo')
        await affianca(page,coppie,'prove/uscite/mondo/'+piano.nome+'.ivf',piano.fps)
    }
    await page.close()
  }
} finally { await browser.close() }
