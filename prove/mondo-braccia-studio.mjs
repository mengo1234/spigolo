// Solo banco Node/Puppeteer. Nessuna modifica a F.figura, alla regia o agli oggetti della pista.
import {readFileSync} from 'node:fs'

// I due costruttori non sono esportati. Una copia locale in memoria produce
// i soli campioni P/N/Z. In pagina le differenze si calcolano sulla maglia reale.
async function campioni(id,lod){
  const file=new URL('../src/folla.js',import.meta.url)
  const js=readFileSync(file,'utf8').replace(/from '(\.\/[^']+|three)'/g,(_,p)=>
    "from '"+(p==='three'?import.meta.resolve(p):new URL(p,file).href)+"'")
  const {nuovoBanco,braccio,officina,sarto,FERMO,modella}=await import('data:text/javascript;base64,'+
    Buffer.from(js+'\nexport {nuovoBanco,braccio}').toString('base64'))
  const {preparaBraccia}=await import('../src/braccia-seduta.js')
  const g=modella('fermo',id,lod),lista=[]
  try{
    preparaBraccia(g,lod,FERMO,sarto.PARTE,sarto.mosse(true,true).map(m=>sarto.giunti(m)),(J,l)=>{
      const b=nuovoBanco()
      for(const i of [0,1])braccio(b,J,officina.CORPI[id],i,l)
      const {P,N,Z}=b
      if(!P.every(Number.isFinite)||!N.every(Number.isFinite))throw Error('Campione non finito')
      lista.push({P,N,Z})
      return b
    })
    return lista
  }finally{g.dispose()}
}

// Funzione autonoma serializzata da evaluateHandle. Nessun nome globale installato.
async function apri(){
  const radice=typeof window==='undefined'?'../src/':new URL('/src/',location.href).href
  const {FERMO,sarto}=await import(radice+'folla.js')
  const {preparaBraccia}=await import(radice+'braccia-seduta.js')
  const pose=sarto.mosse(true,true).map(m=>sarto.giunti(m))
  const dati=new Map(),istanze=new Map(),montate=new Map()
  function registra(chiave,lista){
    if(dati.has(chiave))throw Error('Campioni già presenti '+chiave)
    dati.set(chiave,{lista,fabbriche:new WeakMap()})
  }
  function monta(o,v,rientro){
    const g=o.geometry,w=o.morphTargetInfluences
    const chiave=v.corpo+'/'+v.l, persona=v.seme+'/'+chiave
    const {lista,fabbriche}=dati.get(chiave)
    if(montate.has(o)||!g.morphTargetsRelative||w.length!==g.morphAttributes.position.length||
       !w.every(Number.isFinite))throw Error('Maglia inattesa '+v.nome)
    if(!fabbriche.has(g)){
      let k=0
      // L'officina trasferisce le zone in Uint16Array. Solo la vista di
      // lettura per preparaBraccia usa Array.flatMap, senza scrivere su g.
      const lettura={attributes:g.attributes,morphAttributes:g.morphAttributes,
        morphTargetsRelative:g.morphTargetsRelative,userData:{zone:Array.from(g.userData.zone)}}
      const crea=preparaBraccia(lettura,v.l,FERMO,sarto.PARTE,pose,()=>lista[k++])
      if(k!==lista.length)throw Error('Campioni incompatibili '+chiave)
      fabbriche.set(g,crea)
    }
    let h=istanze.get(persona)
    if(h?.o)throw Error('Persona già montata '+persona)
    if(h?.base!==g){
      h?.privata.dispose()
      const stato=fabbriche.get(g)()
      // Copia profonda anche di indice e morph per poter liberare la copia
      // senza far liberare dal renderer buffer della geometria di produzione.
      const privata=g.clone()
      for(const [nome,a] of Object.entries(stato.attributi))privata.setAttribute(nome,a)
      h={base:g,privata,stato}
      istanze.set(persona,h)
    }
    if(v.fotogramma===undefined||v.fotogramma===0)h.stato.azzera()
    const scritto=h.stato.aggiorna(w,rientro)
    const p=h.privata.attributes.position.array,b=g.attributes.position.array
    let massimo=0
    for(let i=0;i<p.length;i++)massimo=Math.max(massimo,Math.abs(p[i]-b[i]))
    if(!Number.isFinite(massimo))throw Error('Braccia non finite '+v.nome)
    o.geometry=h.privata
    h.o=o
    montate.set(o,h)
    return {persona,rientro,scritto,deltaMaxMm:massimo*1000}
  }
  function smonta(o){
    const h=montate.get(o)
    if(!h)return false
    h.o=null
    montate.delete(o)
    // Se nel frattempo è cambiata la forma, preservare la nuova geometria.
    if(o.geometry!==h.privata)return false
    o.geometry=h.base
    return o.geometry===h.base
  }
  function chiudi(){
    for(const o of montate.keys())smonta(o)
    for(const h of istanze.values())h.privata.dispose()
    istanze.clear()
    dati.clear()
  }
  return {registra,monta,smonta,chiudi}
}

// Una sessione per pagina. Il callback scatta originale rimane intatto.
export function studioBraccia(page,attivo){
  let banco
  const pronti=new Set()
  async function foto(scatta,v,...arg){
    if(!attivo||v.tipo!=='pista'||!v.fermo||![8,9].includes(v.corpo)||
       (v.fotogramma===undefined && ![6,7].includes(v.mossa)))
      return page.evaluate(scatta,v,...arg)
    banco??=await page.evaluateHandle(apri)
    const chiave=v.corpo+'/'+v.l
    if(!pronti.has(chiave)){
      await page.evaluate((b,k,d)=>b.registra(k,d),banco,chiave,await campioni(v.corpo,v.l))
      pronti.add(chiave)
    }
    const quadro=await page.evaluateHandle(()=>({o:window.bancoZip.o,n:window.regiaTavola}))
    try{
      const meta=await page.evaluate((b,{o,n},v)=>{
        const r=v.rientro??(v.fotogramma!==undefined && n?.i===v.seme && n.fai==='guarda')
        return b.monta(o,v,r)
      },banco,quadro,v)
      try{
        const esito=await page.evaluate(scatta,v,...arg)
        return {...esito,braccia:meta}
      }finally{
        if(!await page.evaluate((b,q)=>b.smonta(q.o),banco,quadro))throw Error('Geometria cambiata '+v.nome)
      }
    }finally{await quadro.dispose()}
  }
  async function chiudi(){
    if(!banco)return
    try{await page.evaluate(b=>b.chiudi(),banco)}
    finally{await banco.dispose(); banco=null; pronti.clear()}
  }
  return {foto,chiudi}
}

async function verifica(){
  const {default:assert}=await import('node:assert/strict')
  const {Mesh}=await import('three')
  const {modella,FERMO:F}=await import('../src/folla.js')
  for(const l of [0,1,2]){
    const g=modella('fermo',8,l)
    if(l!==1)g.userData.zone=Uint16Array.from(g.userData.zone)
    const zone=g.userData.zone, copia=g.clone()
    const dati=JSON.parse(JSON.stringify(await campioni(8,l)))
    const b=await apri()
    b.registra('8/'+l,dati)
    const a=new Mesh(g),c=new Mesh(g)
    const w=a.morphTargetInfluences,t=c.morphTargetInfluences
    w[F.allaccia-1]=w[F.seduto-1]=.5
    t[F.pesoS-1]=.7
    const va={tipo:'pista',fermo:true,corpo:8,l,seme:45,fotogramma:0}
    const vc={...va,seme:87,fotogramma:60}
    const meta=b.monta(a,va,false)
    const privata=a.geometry
    assert(meta.deltaMaxMm>0)
    assert.equal(c.geometry,g)
    const x=privata.attributes.position.array.slice()
    assert(b.monta(c,vc,true).deltaMaxMm>0)
    const altra=c.geometry
    const y=altra.attributes.position.array.slice()
    assert.notDeepEqual(x,y)
    assert.deepEqual(privata.attributes.position.array,x)
    assert.notEqual(privata,altra)
    assert.equal(a.morphTargetInfluences,w)
    assert.equal(c.morphTargetInfluences,t)
    let dispose=0
    for(const q of [privata,altra]){
      q.addEventListener('dispose',()=>dispose++)
      assert.notEqual(q.index.array.buffer,g.index.array.buffer)
      for(const k of ['position','normal']){
        assert.notEqual(q.attributes[k].array.buffer,g.attributes[k].array.buffer)
        assert.notEqual(q.morphAttributes[k][0].array.buffer,g.morphAttributes[k][0].array.buffer)
      }
    }
    assert(b.smonta(a))
    assert.equal(a.geometry,g)
    assert.equal(c.geometry,altra)
    assert.deepEqual(altra.attributes.position.array,y)
    assert(b.smonta(c))
    assert.equal(c.geometry,g)
    // Nuova Mesh per quadro come nel banco. Il flag scende, la posa resta.
    const d=new Mesh(g)
    d.morphTargetInfluences[F.pesoS-1]=.7
    assert(!b.monta(d,{...vc,fotogramma:61},false).scritto)
    assert.equal(d.geometry,altra)
    assert.deepEqual(d.geometry.attributes.position.array,y)
    assert(b.smonta(d))
    assert.equal(d.geometry,g)
    // Quadro iniziale e smontaggio di emergenza di entrambe le persone.
    t.fill(0)
    assert.equal(b.monta(c,{...vc,fotogramma:0},false).deltaMaxMm,0)
    w.fill(0)
    w[F.seduto-1]=1
    assert.equal(b.monta(a,va,false).deltaMaxMm,0)
    b.chiudi()
    assert.equal(dispose,2)
    assert.equal(a.geometry,g)
    assert.equal(c.geometry,g)
    assert.equal(zone,g.userData.zone)
    for(const k of ['position','normal']){
      assert.deepEqual(g.attributes[k].array,copia.attributes[k].array)
      for(const [j,m] of g.morphAttributes[k].entries())assert.deepEqual(m.array,copia.morphAttributes[k][j].array)
    }
    if(!l){
      // Emula soltanto il passaggio degli handle. Nessuna pagina o WebGL.
      let rilasciati=0
      const pagina={
        async evaluateHandle(fn){
          const oggetto=fn===apri?await fn():{o:a,n:{i:45,fai:'guarda'}}
          return {oggetto,dispose(){rilasciati++}}
        },
        evaluate(fn,...args){return fn(...args.map(h=>h?.oggetto??h))}
      }
      const prova=studioBraccia(pagina,true)
      const vista={...va,fotogramma:60}
      w.fill(0)
      w[F.pesoS-1]=.7
      try{
        const prima=studioBraccia(pagina,false)
        await prima.foto(()=>assert.equal(a.geometry,g),vista)
        await prima.chiudi()
        assert.equal(rilasciati,0)
        const ok=await prova.foto(()=>{assert.notEqual(a.geometry,g);return {png:'ok'}},vista)
        assert.equal(ok.png,'ok')
        assert.equal(ok.braccia.rientro,true)
        assert(ok.braccia.deltaMaxMm>0)
        assert.equal(a.geometry,g)
        await assert.rejects(prova.foto(()=>{
          assert.notEqual(a.geometry,g)
          throw Error('scatto interrotto')
        },vista),/scatto interrotto/)
        assert.equal(a.geometry,g)
        await assert.rejects(prova.foto(()=>{a.geometry=copia;return {}},vista),/Geometria cambiata/)
        assert.equal(a.geometry,copia)
        a.geometry=g
      }finally{await prova.chiudi()}
      assert.equal(rilasciati,4)
    }
    console.log({l,zone:zone.constructor.name,dispose,deltaMaxMm:meta.deltaMaxMm})
    copia.dispose()
    g.dispose()
  }
}
if(import.meta.main)await verifica()
