// Node 24. Senza --mac non vengono importati né avviati browser.
// Con --mac usa le funzioni dei due banchi originali in pagine indipendenti.
import assert from 'node:assert/strict'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { OROLOGIO } from './orologio.js'

import { campione, provaPasso, sequenzaRitardo, rapporto, archivio, tutti } from './mondo-ritardo-oggetti.mjs'

const tipi=['vassoio','forchetta','coltello']
function originali(dir){
  for(const tema of ['panca','soccorre']){
    const leggi=modo=>JSON.parse(readFileSync(join(dir,'dopo-terrazza-'+tema+'-'+modo+'-120.json'),'utf8'))
    const a=leggi('copione'), b=leggi('scena')
    assert.deepEqual(a.camera,b.camera)
    assert.deepEqual(a.vista,b.vista)
    const elenco=d=>d.ospiti.flatMap(p=>p.oggetti.filter(([t])=>tipi.includes(t))
      .map(([tipo,lato])=>({tipo,lato,seme:p.seme}))).sort((a,b)=>a.seme-b.seme)
    const assegnati=elenco(a)
    assert.deepEqual(assegnati,elenco(b))
    const quanti=tipi.map(t=>assegnati.filter(o=>o.tipo===t).length)
    assert(quanti.every(n=>n>0))
    let scarto=0
    for(const seme of new Set(assegnati.map(o=>o.seme))){
      const [x,y]=[a,b].map(d=>{
        const p=d.ospiti.find(q=>q.seme===seme)
        const scritte=d.scritture.filter(q=>q.seme===seme)
        assert(scritte.length && scritte.every(q=>q.riga===p.riga && q.primoNonFinito===-1))
        assert(p.davanti && p.dist<9)
        return p
      })
      scarto=Math.max(scarto,Math.abs(x.dist-y.dist))
    }
    console.log(tema,'stessa camera, assegnazioni',quanti,'scarto distanze fino a',scarto,'m')
  }
}

// Controllo CPU. Pose e vasche vere, nessun contesto WebGL.
async function locale(){
  const {Scene,Group,Matrix4,PerspectiveCamera}=await import('three')
  const {Cose}=await import('../src/persone-cose.js')
  const {Persone,QUALITA}=await import('../src/persone.js')
  const {Guardia}=await import('../src/guardia.js')
  const {Corpo,AZIONI}=await import('../src/movimenti.js')
  const {Posa}=await import('../src/persone-ossa.js')
  const {vesti}=await import('../src/persone-guardaroba.js')
  const {caricaCorpi}=await import('../src/persone-corpo.js')
  const rete=globalThis.fetch
  try{
    globalThis.fetch=async f=>new Response(readFileSync(new URL('../public'+f,import.meta.url)))
    await caricaCorpi()
  } finally {globalThis.fetch=rete}
  const scena=new Scene(), cose=new Cose(scena,8)
  const capo=Object.assign(Object.create(Persone.prototype),{Q:QUALITA.ultra,cose})
  const gruppo={G:new Group(),capo,gente:[],pronto:true}
  const vasca=tipo=>cose.vasche.get(tipo)
  for(const tipo of tipi){
    const piano=cose.vascaPiano(tipo)
    while(!piano.next().done){}
    assert(!vasca(tipo).inAttesa && !vasca(tipo).carica && vasca(tipo).fine)
  }
  for(const [seme,tipo,fa,oggetti] of [[10396,'cameriera','vassoio',[['L','vassoio']]],
      [10158,'sciatore','siede',[['R','forchetta'],['L','coltello']]]]){
    const spec=vesti(tipo,seme), corpo=new Corpo(new Posa(spec.forma,spec.scala),seme)
    corpo.suolo=()=>0
    const m={fa:fa==='siede'?'mangia':fa,tavolo:.783,quota:.472,bicchiere:-1}
    const p={seme,gruppo,corpo,m,d:{fa},rif:{stato:'festa'},dist:3,lasciate:false,
      cose:oggetti.map(([lato,tipo])=>({lato,tipo,h:cose.prendi(tipo)}))}
    gruppo.gente.push(p)
    for(let i=0;i<12;i++){
      AZIONI[fa](corpo,4+i/60,m)
      corpo.quadro(1/60,-1)
      capo.posaCose(p,1/60)
    }
    for(const dist of [3,14,80,3]){
      p.dist=dist
      capo.posaCose(p,1/60)
      for(const q of p.cose.filter(q=>tipi.includes(q.tipo))){
        assert.equal(q.h.visto,dist<70)
        for(const {o,banda} of q.h.v.maglie){
          const attiva=dist<70 && banda===(dist===14?1:0)
          const matrice=new Matrix4()
          o.getMatrixAt(q.h.i,matrice)
          assert(matrice.elements.every(Number.isFinite))
          assert.equal(Math.abs(matrice.determinant())>1e-8,attiva)
          assert.equal(o.count,Number(attiva))
          assert.equal(o.visible,attiva)
          assert(o.material.visible && o.material.opacity>0)
          assert.equal(o.parent,scena)
        }
      }
    }
  }
  // Dimostra il filtro a freddo della Guardia reale. Il contatore
  // sostituisce solo il terminale del renderer, non simula la GPU.
  for(const tipo of tipi)for(const {o,banda} of vasca(tipo).maglie){
    if(banda!==0) continue
    let invii=0
    const r={getRenderTarget:()=>null,properties:{get:()=>({})},renderBufferDirect(){invii++}}
    const G=new Guardia(r)
    G.viva=true
    G.ora=scena
    const manda=()=>r.renderBufferDirect({},scena,o.geometry,o.material,o)
    const prima=invii
    manda()
    assert.equal(invii,prima)
    assert(G.fila.some(q=>q.m===o.material))
    G.pronti([o])
    manda()
    if(o.material.map){
      assert.equal(invii,prima)
      assert(G.immagini(o.material,{}).includes(o.material.map))
      G.provate.add(o.material.map) // solo sul doppio CPU
      G.pronti([o])
      manda()
    }
    assert.equal(invii,prima+1)
    console.log(tipo,o.material.type,'mappa',!!o.material.map,'filtro a freddo verificato')
  }
  // Stessa sonda della pagina, sul terminale CPU. Due passaggi osservati,
  // prima con programmi freddi e poi con programmi e immagini disponibili.
  const c=new PerspectiveCamera(), info={render:{calls:0}}
  const r={info,getRenderTarget:()=>null,properties:{get:()=>({})},renderBufferDirect(){info.render.calls++}}
  const guardia=new Guardia(r)
  guardia.viva=true
  guardia.ora=scena
  const w={__s:{scena:{c,r,guardia,ap:{scena}}},posto:{scena:{gruppo}}}
  capo.passo=()=>{}
  Function('window','tipi','('+installa.toString()+')(tipi)')(w,tipi)
  for(const pronto of [false,true]){
    w.apriOggetti()
    capo.passo(1/60,c)
    for(const p of gruppo.gente)capo.posaCose(p,1/60)
    for(const tipo of tipi)for(const {o} of vasca(tipo).maglie){
      if(!o.visible)continue
      if(pronto){
        guardia.pronti([o])
        if(o.material.map)guardia.provate.add(o.material.map)
      }
      r.renderBufferDirect(c,scena,o.geometry,o.material,o)
    }
    const dati=w.chiudiOggetti()
    assert.equal(dati.camere[0].scarto,0)
    const righe=riassumi(dati)
    assert.equal(righe.length,3)
    assert.equal(tabella([{nome:'cpu',righe}]).trim().split('\n').length,4)
    for(const q of righe){
      assert(q.matrici && q.visibili && q.visto)
      assert.equal(q.richieste,q.parti)
      assert.equal(q.rinvii,pronto?0:q.parti)
      assert.equal(q.inviate,pronto?q.parti:0)
    }
  }
  console.log('Sonda CPU verificata sui tre oggetti a freddo e a caldo')
}
// In pagina osserva soltanto il passaggio reale. Nessuna chiamata extra
// a vede(), nessun oggetto forzato visibile, nessuna attesa di materiali.
function installa(tipi){
  const s=window.__s.scena, g=window.posto.scena.gruppo, C=g.capo
  const G=s.guardia, r=s.r, camera=s.c
  const segui=q=>tipi.includes(q.tipo)||/^(sole2|berretto7|berretto9)$/.test(q.tipo)
  const maglie=new Set(), maniglie=new Set()
  for(const p of g.gente)for(const q of p.cose.filter(segui)){
    maniglie.add(q.h)
    for(const {o} of q.h.v.maglie)maglie.add(o)
  }
  const matrice=c=>[...c.matrixWorld.elements,...c.projectionMatrix.elements]
  let attivo=false, movimenti, passaggi, camere, invio
  const eventi=(o)=>{if(!passaggi.has(o))passaggi.set(o,[]);return passaggi.get(o)}
  const passo=C.passo
  C.passo=function(dt,c,...resto){
    if(attivo)camere.push({stessa:c===camera,occhio:c.position.toArray(),matrice:matrice(c)})
    return passo.call(this,dt,c,...resto)
  }
  for(const metodo of ['metti','nascondi']){
    const fn=C.cose[metodo]
    C.cose[metodo]=function(h,...args){
      const v=fn.call(this,h,...args)
      if(attivo && maniglie.has(h)){
        if(!movimenti.has(h))movimenti.set(h,[])
        movimenti.get(h).push([metodo,h.visto,h.banda])
      }
      return v
    }
  }
  for(const metodo of ['vede','suoTurno']){
    const fn=G[metodo]
    G[metodo]=function(...args){
      const v=fn.apply(this,args)
      if(invio)invio[metodo]=v
      return v
    }
  }
  for(const o of maglie){
    const fn=o.intersectsFrustum
    if(fn)o.intersectsFrustum=function(...args){
      const v=fn.apply(this,args)
      if(attivo)eventi(this).push({campo:v})
      return v
    }
  }
  const diretto=r.renderBufferDirect
  r.renderBufferDirect=function(c,scena,geo,m,o,...resto){
    if(!attivo || c!==camera || !maglie.has(o))return diretto.apply(this,arguments)
    const dove=r.getRenderTarget(), n=r.info.render.calls
    const e={mat:m.id,principale:scena===G.ora,guardia:G.viva,
      destinazione:dove?.texture?.name||dove?.texture?.id||'schermo',
      miniature:!!dove?.texture?.generateMipmaps,istanze:o.count,indici:geo.drawRange.count}
    invio=e
    try{return diretto.apply(this,arguments)}
    finally{
      invio=null
      e.chiamate=r.info.render.calls-n
      e.fila=G.fila.findIndex(x=>x.m===m)
      e.corso=G.corso.some(x=>x.m===m)
      eventi(o).push(e)
    }
  }
  window.apriOggetti=()=>{
    movimenti=new Map();passaggi=new Map();camere=[];attivo=true
  }
  window.chiudiOggetti=()=>{
    attivo=false
    if(g!==window.posto.scena.gruppo||!g.pronto)throw Error('Gruppo cambiato')
    const finale=matrice(camera)
    const oggetti=[]
    for(const p of g.gente)for(const q of p.cose.filter(segui)){
      const h=q.h
      if(!maniglie.has(h))throw Error('Maniglia cambiata '+p.seme+' '+q.tipo)
      const parti=h.v.maglie.map(({o,banda})=>{
        const local=o.matrix.clone()
        o.getMatrixAt(h.i,local)
        const mondo=local.clone().premultiply(o.matrixWorld)
        const finita=mondo.elements.every(Number.isFinite)
        const centro=camera.position.clone().setFromMatrixPosition(mondo).project(camera)
        const catena=[]
        for(let a=o;a;a=a.parent)catena.push([a.id,a.visible])
        const m=o.material
        return {id:o.id,banda,attesa:banda===undefined||banda===h.banda,
          catena,inScena:catena.some(([id])=>id===s.ap.scena.id),livelli:o.layers.test(camera.layers),
          count:o.count,finita,det:mondo.determinant(),matrice:mondo.toArray(),
          ndc:centro.toArray(),px:[800*(1+centro.x),450*(1-centro.y)],
          materiale:{id:m.id,tipo:m.type,visibile:m.visible,opacita:m.opacity,
            colore:m.colorWrite,profondita:m.depthTest,trasparente:m.transparent,
            mappa:m.map?.id,immaginePronta:m.map?G.provate.has(m.map):null},
          eventi:passaggi.get(o)??[]}
      })
      oggetti.push({seme:p.seme,riga:p.riga,fa:p.m.fa,fase:p.m.fasePasto,tipo:q.tipo,lato:q.lato,
        via:!!q.via,lasciate:p.lasciate,stato:p.rif.stato,davanti:p.davanti,dist:p.dist,liv:p.liv,
        posto:h.i,banda:h.banda,visto:h.visto,inAttesa:!!h.v.inAttesa,accesi:h.v.accesi,
        mosse:movimenti.get(h)??[],parti})
    }
    for(const c of camere)c.scarto=Math.max(...c.matrice.map((x,i)=>Math.abs(x-finale[i])))
    return {finale,camere,fila:G.fila.length,corso:G.corso.length,oggetti}
  }
}

// Se Mencius cambia il contratto del banco, fermarsi al primo marcatore
// mancante. Non eseguire il suo main né scrivere nella sua uscita.
function banco(){
  const url=new URL('./mondo-terrazza.mjs',import.meta.url)
  const testo=readFileSync(url,'utf8').replaceAll('\r','')
  function parte(a,b){
    const i=testo.indexOf(a), j=testo.indexOf(b,i+1)
    assert(i>=0 && j>i,'Ricontrollare il banco terrazza da '+a)
    return testo.slice(i,j)
  }
  const corpo=parte('const testo =','const E=process.env').replaceAll('import.meta.url','url')
  const api=Function('readFileSync','assert','url',corpo+
    '\nreturn {prepara,posiziona,piani,osserva,controllo,passo,sequenza,confronta,verificaFoto}')(readFileSync,assert,url)
  const avvio=parte('page.setDefaultTimeout(', 'for(const [i,p] of piani.entries())')
  assert(avvio.includes('window.unPasso(window.__s.S.R.extra.festa.prima)'), 'Ancoraggio festa mancante')
  const avvia=Function('return async function(page,E,OROLOGIO,posiziona,osserva,copione,prepara){'+avvio+'}')()
  for(const f of [api.osserva,api.prepara,api.passo,api.posiziona,api.controllo,installa])
    Function('return ('+f.toString()+')')()
  assert.equal([...api.sequenza(api.piani[0])].filter(x=>x.foto).length,1)
  // Un solo ingresso per passo come nel banco di origine.
  const misura=Function('return function misura(x){window.apriOggetti();const foto=('+
    api.passo.toString()+')(x);return {foto,d:window.chiudiOggetti()}}')()
  // Anche in modalità densa un solo ingresso pagina, un solo passo.
  // Restituisce i dati completi solo per i campioni già previsti dal banco.
  const cronometra=Function('return function(x){const {foto,d}=('+misura.toString()+
    ')(x);return {foto,d:x.completo?d:null,righe:('+campione.toString()+')(d),fila:d.fila,corso:d.corso}}')()
  return {...api,avvia,misura,cronometra}
}

function riassumi(d){
  const righe=[]
  for(const q of d.oggetti){
    const parti=q.parti.filter(p=>p.attesa)
    const eventi=parti.flatMap(p=>p.eventi.filter(e=>e.principale&&!e.miniature))
    const inviate=parti.filter(p=>p.eventi.some(e=>e.principale&&!e.miniature&&e.chiamate>0)).length
    const rinvii=eventi.filter(e=>e.chiamate===0&&(e.vede===false||e.suoTurno===false)).length
    righe.push({seme:q.seme,tipo:q.tipo,lato:q.lato,banda:q.banda,
      centroInQuadro:parti.some(p=>p.finita && Math.abs(p.det)>1e-8 &&
        p.ndc.every(v=>Number.isFinite(v) && Math.abs(v)<=1)),
      parti:parti.length,inviate,rinvii,
      richieste:eventi.length,attesa:q.inAttesa,visto:q.visto,
      matrici:parti.length>0 && parti.every(p=>p.finita&&Math.abs(p.det)>1e-8),
      visibili:parti.length>0 && parti.every(p=>p.inScena&&p.catena.every(a=>a[1])&&p.livelli&&p.count>0&&
        p.materiale.visibile&&p.materiale.opacita>0&&p.materiale.colore)})
  }
  return righe
}

// L'invio è della maglia condivisa, il centro è quello dell'istanza.
// Nessuno dei due segnali certifica la copertura dei pixel.
function tabella(indice){
  const colonne=['seme','tipo','lato','banda','visto','matrici','visibili','centroInQuadro',
    'parti','richieste','inviate','rinvii','attesa']
  const righe=[['campione',...colonne]]
  for(const {nome,righe:oggetti} of indice)for(const o of oggetti)
    if(tipi.includes(o.tipo))righe.push([nome,...colonne.map(k=>o[k])])
  return righe.map(r=>r.join('\t')).join('\n')+'\n'
}
const misuraPasso=x=>x.foto || x.t>=0 && [0,30,60,90,150,180,240,330].includes(Math.round(x.t*30))
const nomePasso=(modo,p,x)=>[modo,p.tema,p.ora,Math.round(x.t*30)].join('-')
function secco(B){
  const nomi=new Set(), foto=[]
  for(const modo of ['copione','scena'])for(const p of B.piani)for(const x of B.sequenza(p)){
    if(!misuraPasso(x))continue
    const nome=nomePasso(modo,p,x)
    assert(!nomi.has(nome),nome)
    nomi.add(nome)
    if(x.foto)foto.push(nome)
  }
  assert.equal(nomi.size,34)
  assert.equal(foto.length,4)
  assert.equal(B.piani[2].ripresa?.nome ?? 'originale',process.env.SOCCORSO || 'originale')
  provaPasso(B)
  const normale=[...B.sequenza(B.piani[0])]
  const estesa=[...sequenzaRitardo(B,B.piani[0],()=>true)]
  assert.deepEqual(estesa.slice(0,normale.length),normale)
  assert.deepEqual(estesa.filter(x=>x.foto).map(x=>x.t*30),[120])
  assert.equal(estesa.at(-1).t*30,720)
  assert.deepEqual([...sequenzaRitardo(B,B.piani[0],()=>false)],normale)
  console.log(process.env.SOCCORSO,nomi.size,'campioni',foto)
}

async function mac(B,porta,out,ritardo=false){
  assert(process.env.CHROME && /^\d+$/.test(porta) && out,'--mac PORTA CARTELLA_NUOVA con CHROME')
  mkdirSync(out)
  const salva=(nome,dati)=>writeFileSync(join(out,nome),dati,{flag:'wx'})
  const {default:puppeteer}=await import('puppeteer-core')
  const apri=()=>puppeteer.launch({executablePath:process.env.CHROME,headless:true,protocolTimeout:600000,
    args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle='+(process.env.ANGOLO||'metal'),'--autoplay-policy=no-user-gesture-required']})
  let browser
  const viste=[],riferimenti={},indice=[],tempi=[]
  try{
    for(const copione of [true,false]){
      // Nuovo processo per la scena. Dal copione passano solo i dati della regia.
      browser=await apri()
      const ctx=await browser.createBrowserContext()
      const page=await ctx.newPage(),errori=[]
      let conflitti=0, compilazioni=0
      if(process.env.BANCO_CORPO){
        page.on('console',m=>{
          if(!m.text().startsWith('CORPO_LUCE '))return
          const dati=m.text().slice('CORPO_LUCE '.length)
          salva('corpo-'+modo+'-'+(++compilazioni)+'.json',dati)
          console.log(modo,'corpo',dati)
        })
      }
      if(process.env.SONDA_SAMPLER==='1'){
        page.on('console',m=>{if(m.text().startsWith('SAMPLER_CONFLITTO '))conflitti++})
        const {sorvegliaSampler}=await import('./mondo-sampler.mjs')
        let numero=0
        page.on('console',m=>{
          const prefisso='SAMPLER_CONFLITTO '
          if(!m.text().startsWith(prefisso))return
          const dati=m.text().slice(prefisso.length)
          salva('sampler-'+modo+'-'+(++numero)+'.json',dati)
          console.error(modo,'conflitto sampler',numero,dati.slice(0,440))
        })
        await page.evaluateOnNewDocument(sorvegliaSampler)
      }
      page.on('pageerror',e=>errori.push(e.message))
      const modo=copione?'copione':'scena'
      page.on('error',e=>console.error(modo,'pagina',e.message))
      page.on('console',m=>{if(/WebGL|GL_INVALID|CONTEXT_LOST/i.test(m.text()))console.log(modo,m.text().slice(0,320))})
      await page.evaluateOnNewDocument(()=>{
        document.addEventListener('webglcontextlost',e=>console.error('WebGL perso',e.statusMessage),true)
      })
      await B.avvia(page,{...process.env,PORTA:porta},OROLOGIO,B.posiziona,B.osserva,copione,B.prepara)
      await page.evaluate(installa,tipi)
      for(const [i,p] of B.piani.entries()){
        if(ritardo&&i>0)break
        if(copione)viste[i]=await page.evaluate(p=>window.inizia(p),p)
        else await page.evaluate(B.controllo,viste[i],p.ora)
        let avvio=-24, fotogramma=0
        console.log('Ripresa',modo,p.tema,p.ora,p.ripresa?.nome ?? 'originale')
        const passi=ritardo?sequenzaRitardo(B,p,()=>!tutti(tempi.at(-1).righe)):B.sequenza(p)
        for(const x of passi){
          const misura=misuraPasso(x)
          const esito=ritardo
            ?await page.evaluate(B.cronometra,{copione,...x,completo:misura})
            :await page.evaluate(misura?B.misura:B.passo,{copione,...x})
          // Coda limitata nel confronto visivo. Nessuna barriera nella misura dei ritardi.
          if(!ritardo && (++fotogramma%8===0 || x.foto)){
            const perso=await page.evaluate(()=>{
              const gl=window.__s.scena.r.getContext()
              gl.finish()
              return gl.isContextLost()
            })
            assert(!perso,'Contesto perso '+nomePasso(modo,p,x))
          }
          if(ritardo){
            const n=x.t<0?avvio++:Math.round(x.t*30)
            const {righe,fila,corso}=esito
            if(misura)assert.deepEqual(righe,campione(esito.d))
            tempi.push({modo,n,righe,fila,corso})
          }
          if(x.t<0)await new Promise(r=>setTimeout(r,35))
          if(!misura)continue
          const {foto,d}=esito
          const nome=nomePasso(modo,p,x)
          console.log('Campione',nome)
          const righe=riassumi(d)
          salva(nome+'.json',JSON.stringify({vista:viste[i],...d},null,2))
          for(const tipo of tipi)assert(righe.some(q=>q.tipo===tipo),nome+' senza '+tipo)
          indice.push({nome,camere:d.camere.map(c=>c.scarto),fila:d.fila,corso:d.corso,righe})
          if(x.foto){
            const {jpg,...dati}=foto
            const jpeg=Buffer.from(jpg,'base64')
            salva(nome+'.jpg',jpeg)
            salva(nome+'-corpi.json',JSON.stringify({vista:viste[i],...dati}))
            B.verificaFoto(copione,p,nome,dati,jpeg)
            assert.deepEqual(dati.camera,d.finale)
            assert(d.camere.length,'Passo della folla non osservato')
            if(copione)riferimenti[p.tema]=dati
            else console.log('Scarto camera',B.confronta(riferimenti[p.tema],dati))
            console.log(nome,'scarti camera',d.camere.map(c=>c.scarto),'fila',d.fila,'in corso',d.corso)
            console.table(righe.filter(q=>[10158,10192,10396].includes(q.seme)))
          }
        }
        assert.deepEqual(errori,[])
      }
      if(process.env.BANCO_CORPO){
        assert(compilazioni>0,'Nessuna compilazione osservata in '+modo)
        if(process.env.BANCO_CORPO==='correggi')assert.equal(conflitti,0,modo+' conflitti residui')
      }
      await ctx.close()
      await browser.close()
      browser=null
    }
    assert.equal(indice.length,ritardo?18:34)
    if(ritardo)rapporto(tempi,salva)
  }finally{
    try{
      salva('indice.json',JSON.stringify(indice,null,2))
      salva('visibilita.tsv',tabella(indice))
    }finally{await browser?.close()}
  }
}

// Controllo fra revisioni, aggiuntivo al confronto copione/scena di ogni avvio.
function confrontaRevisioni(prima,dopo) {
  function leggi(dir,nome) {
    return JSON.parse(readFileSync(join(dir,nome+'.json'),'utf8'))
  }
  const elenco=dir=>leggi(dir,'indice').map(x=>x.nome)
  const a=elenco(prima), b=elenco(dopo)
  assert.deepEqual(a,b)
  assert.equal(new Set(a).size,34)
  assert.equal(a.length,34)
  const scarti=[]
  for(const modo of ['copione','scena'])for(const tema of ['panca','soccorre']){
    const nome=modo+'-'+tema+'-11-120'
    assert(a.includes(nome))
    const [x,y]=[prima,dopo].map(dir=>{
      const d=leggi(dir,nome+'-corpi')
      assert.equal(d.camera.length,32)
      assert(d.camera.every(Number.isFinite))
      assert.deepEqual(d.camera,leggi(dir,nome).finale)
      assert.equal(d.aggiunte.length,modo==='scena'?0:2)
      assert(d.ospiti.length>0)
      for(const ospite of d.ospiti)assert(Number.isInteger(ospite.seme))
      return d
    })
    assert.deepEqual(x.ospiti.map(o=>o.seme),y.ospiti.map(o=>o.seme),nome+' ospiti')
    const scarto=Math.max(...x.camera.map((v,i)=>Math.abs(v-y.camera[i])))
    assert(scarto<1e-7,nome+' camera '+scarto)
    scarti.push({nome,scarto,ospiti:x.ospiti.length})
  }
  console.table(scarti)
}

const B=banco()
const [modo,porta,out]=process.argv.slice(2)
if(modo==='--coppia')confrontaRevisioni(porta,out)
else if(modo==='--secco')secco(B)
else if(modo==='--mac'||modo==='--ritardo')await mac(B,porta,out,modo==='--ritardo')
else if(modo==='--archivio')rapporto(archivio(porta))
else{
  assert(!modo||modo==='--originali','Usare --originali o --archivio CARTELLA oppure --mac o --ritardo PORTA CARTELLA_NUOVA')
  if(modo)originali(porta)
  await locale()
}
