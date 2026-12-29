#!/usr/bin/env bash
set -euo pipefail
case "${1:-}" in
  prima|dopo) ;;
  *) echo "Uso: bash $0 prima|dopo [--secco]" >&2; exit 2 ;;
esac
node --input-type=module - "$@" <<'JS'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
const [versione,opzione]=process.argv.slice(2)
const dir='prove/uscite/mondo', pref=dir+'/'+versione+'-capelli-'
const width=1440,height=960,fps=24, viste=[]
for(const [luce,ora] of [['giorno',11],['radente',16]]){
  // L'inquadratura è indipendente dalla maglia osservata.
  for(const seme of [0,1]){
    const vista=(sigla,liv,az,d,extra={})=>viste.push({
      nome:luce+'-'+seme+'-'+sigla,ora,seme,liv,az,d,...extra})
    for(const liv of [1,2,3]){
      vista('profilo-'+liv,liv,93,.85,{costo:true})
      vista('nuca-'+liv,liv,18,.85)
    }
    vista('punta',1,72,.2)
    for(const [d,liv] of [[5,1],[20,1],[30,1],[65,2],[145,3]])
      vista('pista-'+d+'m',liv,48,d,{costo:d===30})
    if(seme===1)for(let k=0;k<fps;k++)
      vista('giro-'+String(k).padStart(3,'0'),1,58,1.05,{k})
  }
}
assert.equal(new Set(viste.map(q=>q.nome)).size,96)
assert.equal(viste.filter(q=>q.costo).length,16)
const url='http://127.0.0.1:'+(process.env.PORTA??5410)+'/'
if(opzione==='--secco'){
  console.log(url,pref,viste.length,'JPG',fps,'Hz')
  process.exit(0)
}
assert(!opzione && process.env.CHROME)
const {default:puppeteer}=await import('puppeteer-core')
mkdirSync(dir,{recursive:true})
const b=await puppeteer.launch({executablePath:process.env.CHROME,headless:true,
  protocolTimeout:480000,args:['--enable-gpu','--ignore-gpu-blocklist','--mute-audio',
    '--use-angle='+(process.env.ANGOLO??'metal'),'--autoplay-policy=no-user-gesture-required']})
const errori=[],risultati=[]
try {
  const page=await b.newPage()
  await page.setViewport({width,height,deviceScaleFactor:1})
  page.on('pageerror',e=>errori.push(e.message))
  page.on('console',m=>{if(/GL_INVALID|shader error|VALIDATE_STATUS|CONTEXT_LOST_WEBGL/i.test(m.text()))errori.push(m.text().slice(0,320))})
  await page.evaluateOnNewDocument(()=>{
    let s=127
    Math.random=()=>(s=s*16807%2147483647)/2147483647
  })
  await page.goto(url,{timeout:120000})
  await page.waitForFunction(()=>window.__s?.scena?.mondo && document.body.dataset.schermo==='casa',{timeout:240000})
  await page.evaluate(()=>{
    const s=__s.scena
    s.bloccaQualita=true
    s.scegli('ultra')
    s.ingrandimento('spento')
    document.getElementById('giretto').click()
  })
  await page.waitForFunction(()=>__s.S?.fase==='scia' && __s.S.R?.extra && __s.scena.ap?.persone &&
    !document.body.classList.contains('sipario'),{timeout:300000})
  const meta=await page.evaluate(async ({width,height,fps})=>{
    const {S,scena:s}=__s, {ap:M,r,c}=s, gl=r.getContext()
    S.fase='foto'
    s.passo=s.disegna=()=>{}
    if(s.guardia)s.guardia.spenta=true
    s.scegli('ultra')
    s.ingrandimento('spento')
    s.scala=1
    s.dimensiona()
    s.tu.gruppo.visible=false
    const K=await import('/src/persone-corpo.js')
    const {Posa}=await import('/src/persone-ossa.js')
    const {vesti,tinteggia}=await import('/src/persone-guardaroba.js')
    await K.carica()
    await K.caricaTrame()
    const [x,z]=S.giro.uscita(M.impianti.find(i=>i.nome.startsWith('Saxner')))
    M.prepara(x,z)
    await M.pronto
    const y=M.altezza(x,z)
    M.cielo.auto=false
    M.cielo.meteo('sereno',0)
    const {mat,righe,provino}=M.persone, Mesh=provino[0].constructor
    const riga=righe.pop()
    if(riga==null)throw Error('Nessuna riga libera')
    const cache=new Map(),pixel=new Uint8Array(4)
    r.info.autoReset=false
    let corrente
    window.scattaCapelli=({nome,ora,seme,liv,az,d,k,costo})=>{
      if(s.modo!=='libero'||s.qualita.livello!=='ultra'||s.nitida.foto||
        gl.drawingBufferWidth!==width||gl.drawingBufferHeight!==height)
        throw Error('Richiesto mondo libero Ultra nativo')
      const chiave=seme+'-'+liv
      if(!cache.has(chiave)){
        const spec=vesti('sciatrice',seme,{cappello:true,chioma:'caschetto'})
        const taglio=spec.capi.find(q=>q.n==='caschetto')
        if(!taglio||!K.quanti(taglio,liv))throw Error('Caschetto assente')
        const t=performance.now(), g=K.cuci([{...spec,riga}],liv)
        const ms=performance.now()-t
        const o=new Mesh(g,mat.m)
        o.customDepthMaterial=mat.d
        o.frustumCulled=false
        o.castShadow=o.receiveShadow=true
        cache.set(chiave,{spec,o,ms})
      }
      const {o,spec,ms}=cache.get(chiave)
      if(corrente!==o){
        if(corrente)M.scena.remove(corrente)
        M.scena.add(o)
        corrente=o
        tinteggia(spec,riga)
      }
      if(M.cielo.ora()!==ora)M.cielo.ora(ora,0)
      // Riparti dalla stessa posa. Il giro usa passi esatti da 1/24 s.
      const p=new Posa(spec.forma,spec.scala)
      Object.assign(p,{x,y,z})
      const centro=c.position.clone()
      for(let j=0;j<=(k??0);j++){
        const giro=38*Math.sin(2*Math.PI*j/fps)
        K.aria(10+j/fps,1.5,0,-.7)
        p.azzera()
        p.gira('L_UpperArm',0,-18,-27)
        p.gira('R_UpperArm',0,18,27)
        p.gira('Head',4,giro)
        p.avanti()
        p.scrivi(riga)
        if(!j)p.punto(centro,'Head',d===.2 ? .076 : 0,d===.2 ? -.007 : .075,d===.2 ? -.04 : 0)
      }
      const a=az*Math.PI/180
      c.fov=d>=5 ? 35 : 30
      c.near=.025
      c.up.set(0,1,0)
      c.updateProjectionMatrix()
      c.position.set(Math.sin(a)*d,d>=5 ? .32*d : .05*d,Math.cos(a)*d).add(centro)
      c.lookAt(centro)
      c.updateMatrixWorld()
      M.aggiorna(c,{x,y,z},100)
      const campioni=[]
      const attendi=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
      if(k==null||!k)s.ritrae()
      if(costo){
        s.ritrae()
        s.ritrae()
        attendi()
        for(let j=0;j<8;j++){
          r.info.reset()
          const t=performance.now()
          s.ritrae()
          const invio=performance.now()-t
          attendi()
          campioni.push({invioMs:invio,letturaInclusaMs:performance.now()-t,
            triangoli:r.info.render.triangles,chiamate:r.info.render.calls})
        }
      }
      let visto=false
      o.onAfterRender=(_r,_s,cam)=>{if(cam===c)visto=true}
      s.ritrae()
      if(!visto||gl.isContextLost())throw Error('Disegno mancante '+nome)
      const jpg=r.domElement.toDataURL('image/jpeg',.95).split(',')[1]
      const sole=M.sole.position.clone().sub(M.sole.target.position).normalize()
      return {jpg,campioni,cucituraMs:ms,triangoli:o.geometry.index.count/3,
        vista:[...c.position.toArray(),...centro.toArray(),...sole.toArray()].map(v=>+v.toFixed(5))}
    }
    return {x,y,z,fps,width,height,livello:s.qualita.livello,upscaling:s.ingrandisce}
  },{width,height,fps})
  for(const v of viste){
    const {jpg,...m}=await page.evaluate(q=>window.scattaCapelli(q),v)
    const dati=Buffer.from(jpg,'base64')
    assert(dati.length>1000&&dati.readUInt16BE()===0xffd8)
    writeFileSync(pref+v.nome+'.jpg',dati)
    risultati.push({...v,...m})
    if(v.costo||risultati.length===viste.length){
      console.log(v.nome,risultati.length,viste.length)
      writeFileSync(pref+'costi.json',JSON.stringify({meta,risultati,errori},null,2))
    }
  }
  assert.notDeepEqual(risultati[0].vista.slice(-3),risultati.at(-1).vista.slice(-3))
  if(versione==='dopo'){
    const base=JSON.parse(readFileSync(dir+'/prima-capelli-costi.json','utf8'))
    assert.deepEqual(meta,base.meta)
    const visteDi=serie=>serie.map(({nome,vista})=>({nome,vista}))
    assert.deepEqual(visteDi(risultati),visteDi(base.risultati))
  }
  assert.deepEqual(errori,[])
} finally { await b.close() }
JS
