// Node 24. Un solo copione per entrambe le versioni e per la verifica secca.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { registerHooks } from 'node:module'

const modo=process.argv[2]??'--secco'
assert(['prima','dopo','--secco','--verifica'].includes(modo))
const out=modo==='--verifica' && process.argv[3]?process.argv[3]+'/':'prove/uscite/mondo/'
const frames=out+'sequenze/'
const casi=[1,-1].flatMap(segno=>['cresta','fuorivia'].map(sci=>({
  segno,sci,nome:'quarto-'+sci+(segno>0?'-a':'-b')
})))
const viste=['profilo','frontale']
const ripresa=f=>(f>=66 && f<=79)||(f>=148 && f<=170)
const traccia=v=>out+v+'-quarto-colpo.json'

// Viene eseguita direttamente nella pagina. Anche in Node usa gli stessi moduli
// del gioco e gli stessi comandi di mondo-puntali-accelerazione.mjs.
async function banco(secco,giocatore) {
  const rad=Math.PI/180, dt=1/60, src=secco?'../src/':'/src/'
  const three=secco?'three':performance.getEntriesByType('resource')
    .find(r=>/\/deps\/three\.js(\?|$)/.test(r.name))?.name??'/@id/three'
  const T=await import(three)
  const {DiscesaLibera}=await import(src+'libero.js')
  const {Battuta}=await import(src+'racchette.js')
  const {carattere}=await import(src+'carattere.js')
  const {misura}=await import(src+'comandi.js')
  const {Anima}=await import(src+'anima.js')
  const {equilibra}=await import(src+'vita.js')
  const {posaIdeale}=await import(src+'sciatore.js')
  const sc=secco?null:globalThis.__s.scena
  const tu=giocatore??sc.tu, c=sc?.c??new T.PerspectiveCamera(32,16/9,.03,70000)
  const V=(...x)=>new T.Vector3(...x)
  const esigi=(ok,nome)=>{if(!ok)throw Error(nome)}
  const camera=()=>[...c.position.toArray(),...c.up.toArray(),...c.quaternion.toArray(),...c.projectionMatrix.toArray()]
  const X=-1605,Y=340,Z=1100
  await tu.pronto
  esigi(tu.atleta && tu.dita.pronte,'Giocatore incompleto')
  tu.dettaglio(0)
  esigi(tu.fine===0,'Livello giocatore')
  tu.gruppo.visible=true
  c.fov=32
  c.near=.03
  c.updateProjectionMatrix()
  let gl
  if(sc){
    esigi(sc.modo==='libero' && sc.nomeQualita==='ultra' && !sc.ingrandita && !sc.nitida.foto,'Scena o qualità')
    esigi(sc.r.domElement.width===1600 && sc.r.domElement.height===900,'Dimensioni')
    sc.ap.prepara(X,Z)
    await sc.ap.pronto
    sc.ap.cielo.meteo('sereno',0)
    sc.ap.cielo.ora(12)
    gl=sc.r.getContext()
  }
  // Pista di misura sopra Racines. Stessa quota per vertici, IK e fisica.
  // Una riga ogni 10 cm, più marcata ogni mezzo metro.
  let fascia
  function pendio(M){
    if(fascia){
      sc?.ap.scena.remove(fascia)
      fascia.geometry.dispose()
      fascia.material.dispose()
    }
    const pos=[],ind=[],col=[]
    for(let j=0;j<=1400;j++){
      const z=4-j*.02, h=M.altezza(0,z), k=j%25===0 ? .52 : j%5===0 ? .84 : 1
      for(const x of [-10,10]){
        pos.push(x,h,z)
        col.push(.72*k,.84*k,.95*k)
      }
      const n=j*2
      if(j)ind.push(n-2,n-1,n,n,n-1,n+1)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
    geo.setIndex(ind)
    geo.computeVertexNormals()
    fascia=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1}))
    fascia.position.set(X,Y,Z)
    fascia.receiveShadow=true
    sc?.ap.scena.add(fascia)
  }
  let d,a,tasto,M,suolo,scena,prec,numero
  function avvia({segno,sci}){
    const medio=Math.tan(6*rad),ampiezza=segno*.055,k=2*Math.PI/6
    const pendenza=z=>medio+ampiezza*Math.sin(k*(-z-1))
    M={min:[-500,-500],max:[500,500],piste:{vicina:()=>({margine:15})},urto:()=>null,
      altezza:(x,z)=>medio*z+ampiezza/k*Math.cos(k*(-z-1)),
      normale:(x,z)=>V(0,1,-pendenza(z)).normalize(),pendenza}
    suolo={altezza:(x,z)=>Y+M.altezza(x-X,z-Z),normale:(x,z)=>M.normale(x-X,z-Z)}
    pendio(M)
    d=new DiscesaLibera(M)
    d.metti(0,0,0)
    d.v=2
    d.attrezzo='sci'
    const scarponi='s-'+sci
    d.carattere=carattere(sci,scarponi)
    tu.attrezzi.veste({sci,scarponi})
    esigi(tu.attrezzi.id===sci && tu.attrezzi.idS===scarponi,'Attrezzatura')
    a=new Anima()
    a.gioco=true
    tasto=new Battuta()
    scena={ap:M}
    numero=0
    prec=null
    tu.sotto=null
    tu.quando=undefined
    tu.applica(posaIdeale(0))
  }

  function leggi(i){
    const b=tu.bastoni[i],mesh=b.children[0],pos=mesh.geometry.attributes.position
    esigi(b.visible && mesh.visible && pos.count,'Bastone invisibile')
    const p=b.parent.localToWorld(tu.punti.punte[i].clone()), w=V()
    let h=Infinity
    for(let j=0;j<pos.count;j++){
      w.fromBufferAttribute(pos,j).applyMatrix4(mesh.matrixWorld)
      h=Math.min(h,1000*(w.y-suolo.altezza(w.x,w.z))/Math.hypot(1,M.pendenza(w.z-Z)))
    }
    const {spalla,gomito,polso}=tu.atleta.braccia[i], ginocchio=tu.atleta.gambe[i].ginocchio
    const g=tu.guanti[i], mano=g.mano.quaternion
    const rel=g.polso.quaternion.clone().invert().multiply(mano)
    const om=gomito.clone().sub(spalla),av=polso.clone().sub(gomito)
    const prima=prec?.[i], angolo=(a,b)=>a.angleTo(b)/rad
    const asse=V(0,-1,0).applyQuaternion(b.quaternion)
    const u=Math.max(0,Math.min(1.11,ginocchio.clone().sub(b.position).dot(asse)))
    const dist=1000*ginocchio.distanceTo(b.position.clone().addScaledVector(asse,u))
    esigi(b.position.distanceTo(w.setFromMatrixPosition(tu.dita.dove(i,'bastone')))<1e-6 &&
      b.quaternion.angleTo(mano)<1e-6 && polso.distanceTo(g.polso.position)<1e-6,'Presa')
    const lunghezze=[om.length(),av.length(),b.position.distanceTo(tu.punti.punte[i])]
    esigi(Math.abs(lunghezze[2]-1.11)<1e-8,'Lunghezza asta')
    return {h,p:p.toArray(),xz:prima?1000*Math.hypot(p.x-prima.p[0],p.z-prima.p[2]):0,
      relativo:rel.toArray(),mano:mano.toArray(),om:om.toArray(),av:av.toArray(),
      polso:polso.toArray(),gomito:gomito.toArray(),lunghezze,asseGinocchioMm:dist,
      flessione:angolo(V(0,0,-1).applyQuaternion(mano),av)*Math.sign(asse.dot(av)),
      passoPolso:prima?angolo(rel,new T.Quaternion().fromArray(prima.relativo)):0,
      passoMano:prima?angolo(mano,new T.Quaternion().fromArray(prima.mano)):0,
      passoOmero:prima?angolo(om,V().fromArray(prima.om)):0,
      passoAvambraccio:prima?angolo(av,V().fromArray(prima.av)):0}
  }
  function passo(f,viste,ref){
    esigi(f===numero++,'Ordine')
    const premi=[12,40,78,116].includes(f)
    if(tasto.passo(dt,premi,premi))d.racchette.accoda(tasto.k)
    const m=misura({x:0,y:0},d,{t:f*dt,uovo:0,carica:0})
    d.passo(m,dt)
    const input={leva:m.leva,spigolo:0,piega:(m.piegaS+m.piegaD)/2,
      bustoAvanti:m.bustoAvanti,angolazione:m.angolazione,braccia:m.braccia,
      giroSpalle:m.giroSpalle,avanti:0,base:m.base/.85,testaG:m.testaGiro}
    const p={...a.passo(input,d,dt),rotta:0,spazza:d.spazza??0}
    equilibra(scena,d,p,input,dt)
    esigi(!d.caduta && !d.aria && !d.affondo && p.leva,'Esclusione')
    tu.applica(p)
    tu.colloca(X+d.x,Z+d.z,suolo,d.rotta,Y+d.y)
    tu.gruppo.updateMatrixWorld(true)
    const r=d.racchette
    const stato={f,v:d.v,gradi:Math.atan(M.pendenza(d.z))/rad,premi,impulso:r.forza===1,
      comandi:[r.rema,r.passi,r.forza,d.rincorsa,p.tempo,p.spinge,p.quotaAsta??0],
      busto:[p.bustoAvanti,p.piega,p.angolazione,p.spigolo,p.giroSpalle],
      braccia:p.braccia,
      matrici:[tu.gruppo,tu.testa,...tu.piedi,...tu.piedi.map(o=>o.userData.sci)].map(o=>o.matrixWorld.toArray()),
      gambe:tu.atleta.gambe.map(g=>[g.anca,g.ginocchio,g.caviglia].map(v=>v.toArray())),
      spalle:tu.atleta.braccia.map(g=>g.spalla.toArray())}
    const lati=[leggi(0),leggi(1)]
    prec=lati
    const camere={},foto={}
    for(const vista of viste){
      const mondo=v=>tu.gruppo.localToWorld(v)
      const frontale=vista==='frontale'
      c.position.copy(mondo(frontale?V(-2.06,1.02,-3.85):V(-4.12,1.16,-.35)))
      c.up.set(0,1,0)
      c.lookAt(mondo(V(0,.84,-.10)))
      c.updateMatrixWorld(true)
      if(ref){
        const q=ref[vista].camera
        esigi(c.position.distanceTo(V().fromArray(q))<1e-5 &&
          c.quaternion.angleTo(new T.Quaternion().fromArray(q,6))<1e-6,'Camera '+f)
        c.position.fromArray(q)
        c.quaternion.fromArray(q,6)
        c.updateMatrixWorld(true)
      }
      const prima=camera()
      const schermo=v=>{
        const {x,y,z}=v.project(c)
        esigi(Math.abs(x)<.98 && Math.abs(y)<.98 && Math.abs(z)<1,'Fuori campo '+vista+' '+f)
        return [x,y]
      }
      const ginocchia=tu.atleta.gambe.map(g=>schermo(mondo(g.ginocchio.clone())))
      if(frontale)esigi(Math.hypot(...ginocchia[0].map((x,i)=>x-ginocchia[1][i]))>.025,'Ginocchia sovrapposte '+f)
      const arti=lati.map(l=>[schermo(mondo(V().fromArray(l.polso))),schermo(mondo(V().fromArray(l.gomito))),schermo(V().fromArray(l.p))])
      if(sc){
        if(!scaldata){
          sc.ap.aggiorna(c,tu.gruppo.position,sc.t)
          sc.ritrae()
          scaldata=true
        }
        sc.ritrae()
        gl.finish()
        esigi(!gl.isContextLost() && !gl.getError(),'WebGL '+f)
        foto[vista]=sc.r.domElement.toDataURL('image/jpeg',.95).split(',')[1]
      }
      esigi(camera().every((n,i)=>n===prima[i]),'Camera alterata '+f)
      camere[vista]={camera:prima,ginocchia,arti}
    }
    return {stato,lati,camere,foto}
  }
  let scaldata=false
  if(secco)return {avvia,passo}
  globalThis.quartoColpo={avvia,passo}
}

function controlla(serie,base,nome){
  let separazione=Infinity
  assert.equal(serie.length,181)
  const picco=(k)=>Math.max(...serie.flatMap(r=>r.lati.map(l=>l[k])))
  assert.deepEqual(serie.filter(r=>r.stato.impulso).map(r=>r.stato.f),[23,66,110,155])
  assert(serie[155].stato.v>6.6 && serie[155].stato.v<7 && serie.at(-1).stato.v>=7)
  const gradi=serie.map(r=>r.stato.gradi)
  assert(Math.min(...gradi)<3 && Math.max(...gradi)>9)
  for(const [f,{stato,lati,camere}] of serie.entries()){
    assert.equal(stato.f,f)
    assert.equal(lati.length,2)
    assert.deepEqual(Object.keys(camere),ripresa(f)?viste:[])
    if(ripresa(f)){
      // Distanza in pixel fra i centri proiettati nella vista più leggibile.
      const distanza=viste.map(v=>{
        const [a,b]=camere[v].ginocchia
        return Math.hypot((a[0]-b[0])*800,(a[1]-b[1])*450)
      })
      separazione=Math.min(separazione,Math.max(...distanza))
    }
    if(base)assert.deepEqual(stato,base[f].stato,nome+' posa '+f)
    for(const [vista,{camera,ginocchia}] of Object.entries(camere)){
      assert.deepEqual(camera.slice(3,6),[0,1,0])
      assert(Math.abs(Math.hypot(...camera.slice(6,10))-1)<1e-8)
      if(base){
        const ref=base[f].camere[vista]
        assert.deepEqual(camera,ref.camera,nome+' camera '+f)
        assert.deepEqual(ginocchia,ref.ginocchia,nome+' ginocchia '+f)
      }
    }
    for(const [i,t] of lati.entries()){
      assert(Object.values(t).flat().every(Number.isFinite))
      assert(t.h>=0,nome+' penetrazione '+f)
      if(base){
        const a=base[f].lati[i]
        for(const k of ['lunghezze','relativo'])
          assert(t[k].every((v,j)=>Math.abs(v-a[k][j])<1e-7),k+' '+f)
        assert(Math.abs(t.flessione-a.flessione)<1e-5 && Math.abs(t.passoPolso-a.passoPolso)<1e-5)
        if(stato.v>=7)assert.deepEqual(t.p,a.p)
        if([23,66,110,155].includes(f)){
          assert(t.h<=1 && serie[f+1].lati[i].h<=1)
          assert(serie[f+1].lati[i].xz<.001,nome+' ancoraggio '+f)
        }
      } else if(f===155)assert(t.h>10,'Server prima inatteso')
    }
  }
  assert(separazione>80,nome+' ginocchia poco distinte')
  assert(picco('passoPolso')<10.15 && picco('passoMano')<11.5)
  assert(picco('passoOmero')<9 && picco('passoAvambraccio')<10.6)
  for(const f of [23,66,110,155])for(const i of [0,1]){
    assert(Math.max(serie[f].lati[i].passoPolso,serie[f+1].lati[i].passoPolso)<4.34)
  }
  const minGinocchio=Math.min(...serie.filter(r=>ripresa(r.stato.f)).flatMap(r=>r.lati.map(t=>t.asseGinocchioMm)))
  console.log(nome,base?'dopo':'prima','v155',serie[155].stato.v.toFixed(3),'mm155',
    ...serie[155].lati.map(t=>t.h.toFixed(3)),'XZ156',...serie[156].lati.map(t=>t.xz.toFixed(4)),
    'polso',picco('passoPolso').toFixed(3),'asse-ginocchio',minGinocchio.toFixed(1),'ginocchia px',separazione.toFixed(1))
}

async function secco(){
  const {tu}=await import('./giocatore-nodo.mjs')
  const source=existsSync('prima/src/sciatore.js')?readFileSync('prima/src/sciatore.js','utf8'):
    execFileSync('git',['show','9dd547fa:src/sciatore.js'],{encoding:'utf8'})
  const hook=registerHooks({load(url,c,next){
    if(url.endsWith('/sciatore.js?quarto'))return {format:'module',source,shortCircuit:true}
    return next(url,c)
  }})
  const {Sciatore}=await import('../src/sciatore.js?quarto')
  hook.deregister()
  const a=await banco(true,new Sciatore('tu')), b=await banco(true,tu)
  for(const caso of casi){
    let base
    for(const motore of [a,b]){
      motore.avvia(caso)
      const serie=[]
      for(let f=0;f<=180;f++)serie.push(motore.passo(f,ripresa(f)?viste:[],base?.[f].camere))
      const copia=JSON.parse(JSON.stringify(serie))
      controlla(copia,base,caso.nome)
      base=copia
    }
  }
}

async function riprendi(){
  assert(process.env.CHROME,'Impostare CHROME')
  const {default:puppeteer}=await import('puppeteer-core')
  mkdirSync(frames,{recursive:true})
  const base=modo==='dopo'?JSON.parse(readFileSync(traccia('prima'),'utf8')):null
  const browser=await puppeteer.launch({executablePath:process.env.CHROME,headless:true,
    protocolTimeout:600000,args:['--enable-gpu','--ignore-gpu-blocklist','--mute-audio',
      '--use-angle='+(process.env.ANGOLO||'metal')]})
  try{
    const p=await browser.newPage(),errori=[],dati={},sequenza=[]
    p.on('pageerror',e=>errori.push(e.message))
    p.on('error',e=>errori.push(e.message))
    p.on('console',m=>{if(/CONTEXT_LOST|GL_INVALID|WebGL perso/i.test(m.text()))errori.push(m.text())})
    p.setDefaultTimeout(300000)
    await p.setViewport({width:1600,height:900,deviceScaleFactor:1})
    await p.evaluateOnNewDocument(()=>{
      document.addEventListener('webglcontextlost',()=>console.error('WebGL perso'),true)
      localStorage.setItem('spigolo',JSON.stringify({pratico:true,scelto:true,modo:'joystick',
        attrezzo:'sci',voce:false,qualita:'ultra',opz:{upscaling:'spento'}}))
      const raf=window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame=f=>raf(t=>{if(f.name!=='ciclo'||!window.fermaQuarto)f(t)})
    })
    await p.goto('http://127.0.0.1:'+(process.env.PORTA||5410)+'/')
    await p.waitForFunction(()=>window.__s?.scena?.mondo && document.body.dataset.vivo)
    await p.evaluate(()=>{
      __s.scena.bloccaQualita=true
      document.getElementById('giretto').click()
    })
    await p.waitForFunction(()=>__s.S?.fase==='scia' && __s.S.gente?.pronti && !document.body.classList.contains('sipario'))
    await p.evaluate(()=>{window.fermaQuarto=true})
    await p.evaluate(banco,false)
    for(const caso of casi){
      const nome=caso.nome,serie=dati[nome]=[]
      await p.evaluate(c=>window.quartoColpo.avvia(c),caso)
      for(let f=0;f<=180;f++){
        const {foto,...record}=await p.evaluate((n,v,ref)=>window.quartoColpo.passo(n,v,ref),
          f,ripresa(f)?viste:[],base?.[nome][f].camere??null)
        serie.push(record)
        if(ripresa(f))for(const vista of viste){
          const jpg=Buffer.from(foto[vista],'base64')
          assert(jpg.length>2000 && jpg.readUInt16BE()===0xffd8)
          const file=v=>frames+v+'-'+nome+'-'+vista+'-'+String(f).padStart(3,'0')+'.jpg'
          writeFileSync(file(modo),jpg)
          sequenza.push({prima:file('prima'),dopo:file('dopo'),titolo:nome+' '+vista+' · '+f})
        }
        assert.deepEqual(errori,[])
      }
      writeFileSync(traccia(modo),JSON.stringify(dati))
      controlla(serie,base?.[nome],nome)
    }
    assert.equal(sequenza.length,296)
    if(base){
      // Raggruppa le viste per avere due sequenze continue per ogni caso.
      sequenza.sort((a,b)=>a.dopo.localeCompare(b.dopo))
      writeFileSync(out+'quarto-colpo-coppie.json',JSON.stringify(sequenza,null,2))
      // Mostra entrambe le finestre a metà velocità senza interpolazione.
      const {affianca}=await import('./mondo-video.mjs')
      const titoli=sequenza.map(({prima,dopo,titolo})=>{
        const f=Number(titolo.split(' ').at(-1))
        const colpo=f<100?'2°':'4°'
        const nome=titolo.replace('quarto-','').replace('-a ',' + ').replace('-b ',' − ')
        return {prima,dopo,titolo:colpo+' impulso · '+nome+' · 0,5×'}
      })
      await affianca(p,titoli,out+'quarto-colpo.ivf',30)
    }
  }finally{await browser.close()}
}

function verifica(){
  const dati=v=>JSON.parse(readFileSync(traccia(v),'utf8'))
  const prima=dati('prima'),dopo=dati('dopo')
  const coppie=JSON.parse(readFileSync(out+'quarto-colpo-coppie.json','utf8'))
  assert.equal(coppie.length,296)
  const nomi=new Set(coppie.map(c=>c.dopo.split('/').at(-1)))
  for(const {nome} of casi){
    controlla(prima[nome],null,nome)
    controlla(dopo[nome],prima[nome],nome)
    for(let f=0;f<=180;f++)if(ripresa(f))for(const vista of viste){
      const suffisso=nome+'-'+vista+'-'+String(f).padStart(3,'0')+'.jpg'
      assert(nomi.has('dopo-'+suffisso))
      for(const v of ['prima','dopo']){
        const jpg=readFileSync(frames+v+'-'+suffisso)
        assert(jpg.length>2000 && jpg.readUInt16BE()===0xffd8 && jpg.readUInt16BE(jpg.length-2)===0xffd9,suffisso)
      }
    }
  }
  console.log('Verificate 296 coppie')
}

if(modo==='--secco')await secco()
else if(modo==='--verifica')verifica()
else await riprendi()
