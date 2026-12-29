// Node 24. Solo il banco --mac / --ritardo apre Chrome.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { campione } from './mondo-ritardo-oggetti.mjs'

// Autosufficiente per page.evaluate. I soli posti interessati sono le mani
// vicine già attive del gruppo osservato. Nessun cambio di livello del corpo.
function durante(s,g,disegna) {
  const G=s.guardia, cose=g.capo.cose, scelte=[], ripristina=[]
  const limite=!G.viva?'inattiva':G.persa?'persa':G.piano?'sipario':
    G.ora!==s.ap.scena?'scena':G.camera!==s.c?'camera':G.dove===undefined?'destinazione':null
  if (limite) return disegna(scelte,limite)
  const esiti=new Map()
  function pronta(v,b) {
    if (!esiti.has(v)) esiti.set(v,[])
    const cache=esiti.get(v)
    if (cache[b]!==undefined) return cache[b]
    let tutte=true, n=0
    // Interroga anche le parti successive al primo rinvio. La normale
    // coda di Guardia resta responsabile dei tempi e delle immagini.
    for(const {o,banda} of v.maglie) if(banda===b || banda===undefined) {
      n++
      const m=o.material
      if (!m || Array.isArray(m) || !m.visible || !o.layers.test(s.c.layers)
        || !(G.solito(o,m,G.dove) || G.vede(m,o,s.c,G.dove))) tutte=false
    }
    return cache[b]=n>0 && tutte
  }
  function sposta(h,b) {
    const o=h.v.maglie.find(q=>q.banda===undefined || q.banda===h.banda).o
    const m=o.matrix.clone()
    o.getMatrixAt(h.i,m)
    ripristina.push([h,m,h.banda])
    if (b<0) cose.nascondi(h)
    else cose.metti(h,m,1,b===1)
  }
  try {
    for(const p of g.gente) {
      if (!p.davanti || !(p.dist<=6)) continue
      for(const q of p.cose) {
        if (q.via || !['coltello','forchetta','vassoio'].includes(q.tipo)) continue
        const h=q.h
        if (!h?.visto || h.banda!==0 || !h.v.fine || h.v.inAttesa) continue
        const banda=pronta(h.v,0)?0:pronta(h.v,1)?1:-1
        const boccone=q.tipo==='forchetta' && !!p.boccone?.visto
        scelte.push({seme:p.seme,tipo:q.tipo,lato:q.lato,banda,boccone})
        if (banda!==0) sposta(h,banda)
        if (boccone && banda<0) sposta(p.boccone,-1)
      }
    }
    return disegna(scelte)
  } finally {
    for(const [h,m,b] of ripristina.reverse()) cose.metti(h,m,1,b===1)
  }
}

// Il campione deve leggere le matrici prima del ripristino, anche quando
// la stessa vasca disegna simultaneamente altri ospiti in entrambe le bande.
function raccordo(s,g,durante,attiva) {
  const ritrae=s.ritrae, leggi=window.chiudiOggetti, apri=window.apriOggetti
  let scatto
  window.apriOggetti=()=>{ scatto=null; apri() }
  window.chiudiOggetti=()=>scatto ?? leggi()
  s.ritrae=function(...args) {
    return durante(s,g,(scelte,limite)=>{
      const v=ritrae.apply(this,args)
      if (attiva()) {
        scatto=leggi()
        scatto.scelte=scelte
        scatto.limite=limite??null
      }
      return v
    })
  }
}

// Inserisci esclusivamente nel modulo di prova in memoria. Riusa la sua
// sequenza, inclusi i due processi separati e la sua strumentazione WebGL.
function innesta(testo) {
  const fine='return {finale,camere,fila:G.fila.length,corso:G.corso.length,oggetti}\n  }'
  assert.equal(testo.split(fine).length,2,'Ricontrollare il banco oggetti')
  return testo.replace(fine,()=>fine+'\n  ;('+raccordo.toString()+')(s,g,'+durante.toString()+',()=>attivo)')
}

async function prova() {
  const {Cose}=await import('../src/persone-cose.js')
  const {Scene,PerspectiveCamera,Matrix4}=await import('three')
  const scena=new Scene(), cose=new Cose(scena,8), c=new PerspectiveCamera()
  const disponibili=new Set(), richieste=[]
  const G={viva:true,ora:scena,camera:c,dove:null,solito:()=>false,
    vede(m,o,camera,dove){
      assert.equal(camera,c); assert.equal(dove,null)
      richieste.push(o)
      return disponibili.has(o)
    }}
  const s={ap:{scena},c,guardia:G}
  const mano=new Matrix4().makeTranslation(3,2,1)
  function oggetto(tipo,lato) {
    const h=cose.prendi(tipo)
    cose.metti(h,mano)
    return {tipo,lato,h}
  }
  const posate=[oggetto('forchetta','R'),oggetto('coltello','L')]
  const vassoio=oggetto('vassoio','L'), altro=oggetto('vassoio','L')
  const boccone=oggetto('boccone','X').h
  const g={capo:{cose},gente:[{seme:1,dist:3,davanti:true,cose:posate,boccone},
    {seme:2,dist:4,davanti:true,cose:[vassoio]},{seme:3,dist:12,davanti:true,cose:[altro]}]}
  const elenco=[...posate,vassoio]
  function verifica(h,b) {
    assert.equal(h.visto,b>=0)
    if (b>=0) assert.equal(h.banda,b)
    for (const {o,banda} of h.v.maglie) {
      const m=new Matrix4()
      o.getMatrixAt(h.i,m)
      if (b>=0 && (banda===undefined || b===banda)) assert(m.equals(mano))
      else assert.equal(m.determinant(),0)
    }
  }
  function turno(b) {
    richieste.length=0
    durante(s,g,scelte=>{
      assert.deepEqual(scelte.map(x=>x.banda),b)
      elenco.forEach(({h},i)=>verifica(h,b[i]))
      verifica(altro.h,0); verifica(boccone,b[0]<0?-1:0)
    })
    for(const {h} of [...elenco,altro]) verifica(h,0)
    verifica(boccone,0)
    assert.deepEqual(vassoio.h.v.bande,[2,0])
  }
  turno([-1,-1,-1])
  assert.equal(richieste.length,elenco.reduce((n,q)=>n+q.h.v.maglie.length,0))
  const parti=(q,b)=>q.h.v.maglie.filter(p=>p.banda===b).map(p=>p.o)
  for(const q of elenco) for(const o of parti(q,1)) disponibili.add(o)
  const ultima=parti(vassoio,1).at(-1)
  disponibili.delete(ultima)
  turno([1,1,-1])
  disponibili.add(ultima)
  disponibili.add(parti(vassoio,0)[0])
  disponibili.add(parti(posate[1],0)[0])
  turno([1,1,1])
  assert.throws(()=>durante(s,g,()=>{throw Error('interruzione')}),/interruzione/)
  verifica(vassoio.h,0)
  for(const q of elenco) for(const o of parti(q,0)) disponibili.add(o)
  turno([0,0,0])
  disponibili.clear()
  G.piano=true
  durante(s,g,a=>assert.deepEqual(a,[]))
  verifica(vassoio.h,0)
  // Verifica anche il raccordo serializzato del banco, con un contatore
  // di invii simulato. Non servono contesto grafico né immagini esterne.
  G.piano=false
  for(const q of elenco) for(const o of parti(q,1)) disponibili.add(o)
  const testo=innesta(readFileSync(new URL('./mondo-oggetti-tavola.mjs',import.meta.url),'utf8').replaceAll('\r',''))
  const inizio=testo.indexOf('function installa(tipi)')
  const fine=testo.lastIndexOf('\n}',testo.indexOf('function banco()',inizio))
  assert(inizio>=0 && fine>inizio)
  const w={__s:{scena:s},posto:{scena:{gruppo:g}}}
  const installa=Function('window','return '+testo.slice(inizio,fine+2))(w)
  g.pronto=true
  for(const p of g.gente) Object.assign(p,{m:{},rif:{}})
  G.fila=[]; G.corso=[]; G.provate=new WeakSet()
  s.r={info:{render:{calls:0}},getRenderTarget:()=>null,
    renderBufferDirect(camera,sc,geo,m,o) {
      if(G.vede(m,o,camera,null)) this.info.render.calls++
    }}
  s.ritrae=()=>{
    for(const q of elenco) for(const {o} of q.h.v.maglie)
      if(o.visible) s.r.renderBufferDirect(c,scena,o.geometry,o.material,o)
  }
  installa(['forchetta','coltello','vassoio'])
  for(const pronto of [true,false]) {
    if(!pronto) disponibili.delete(ultima)
    w.apriOggetti()
    s.ritrae()
    verifica(vassoio.h,0)
    const d=w.chiudiOggetti(), dati=campione(d)
    assert.equal(d.scelte.length,3)
    const v=dati.find(x=>x.seme===2)
    assert.equal(v.inviate,pronto?3:0)
    assert.equal(dati.find(x=>x.seme===3).banda,0)
    assert.equal(dati.find(x=>x.tipo==='forchetta').inviate,1)
  }
  cose.togli()
  console.log('Vasche Cose reali, Guardia simulata. Attesa, parziali, passaggio, isolamento e ripristino OK')
}

function leggi(dir) {
  const json=f=>JSON.parse(readFileSync(join(dir,f+'.json'),'utf8'))
  const indice=json('indice')
  const righe=[]
  for(const {nome} of indice.filter(t=>t.nome.includes('panca-11-'))) {
    const d=json(nome), q=campione(d)
    const scelte=d.scelte??[]
    const elenco=q.filter(x=>[10090,10107,10124,10396].includes(x.seme))
    assert.equal(elenco.length,7,nome)
    const conta=b=>elenco.filter(x=>scelte.some(a=>a.seme===x.seme && a.tipo===x.tipo && a.banda===b)).length
    const pieni=elenco.filter(x=>x.parti && x.inviate===x.parti)
    righe.push({nome,limite:d.limite??(d.scelte?'':'originale'),completi:pieni.length,parziali:elenco.filter(x=>x.inviate && x.inviate<x.parti).length,
      attese:conta(-1),leggeri:conta(1),vicini:conta(0),vassoio:pieni.some(x=>x.tipo==='vassoio')})
  }
  assert.equal(righe.length,18)
  console.table(righe)
}

const [modo,dir]=process.argv.slice(2)
if (modo==='--leggi') leggi(dir)
else {
  assert(['--mac','--ritardo','--secco'].includes(modo),'--secco | --mac PORTA USCITA | --ritardo PORTA USCITA | --leggi USCITA')
  if (modo==='--secco') await prova()
  const url=new URL('./mondo-oggetti-tavola.mjs',import.meta.url).href
  const hook=registerHooks({load(nome,ctx,next) {
    const m=next(nome,ctx)
    if (nome!==url) return m
    return {...m,source:innesta(m.source.toString().replaceAll('\r',''))}
  }})
  try { await import(url) } finally { hook.deregister() }
}
