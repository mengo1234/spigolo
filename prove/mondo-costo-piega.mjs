// Senza argomenti solo verifiche Node. Mac con Vite già pronto: aggiungere mac.
import assert from 'node:assert/strict'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { STOFFA } from '../src/pieghe.js'
import { panniPista } from '../src/folla.js'

// Unica differenza rispetto a e3a1ea11, incorporata anche per checkout superficiali.
const A = `  // Sul ginocchio due lembi si avvicinano nella parte concava.
  // La stessa quota guida i vertici e le normali del materiale.
  if (raggio > .07) {
    float u = (t + giro * .27) / (raggio * mor) + .065 * st;
    float piega = .13 * (1. - smoothstep(.0,.48,abs(u + .52)))
                + .10 * (1. - smoothstep(.0,.42,abs(u - .39)))
                - .05 * (1. - smoothstep(.0,.32,abs(u)));
    return k * raggio * smoothstep(-.18,.85,in_) * piega;
  }`
function tra(s, inizio, fine) {
  const i = s.indexOf(inizio), j = s.indexOf(fine, i)
  assert(i >= 0 && j > i && i === s.lastIndexOf(inizio), inizio)
  return s.slice(i,j)
}
const B = tra(STOFFA,'  // Ginocchio. Le pieghe','\n  float a = atan(t, giro')
assert(B.includes('float fianco =') && B.includes('.046*cavo'))
// Riprende preparazione, traiettoria, vestizione e controlli dalla stessa prova.
// Interrompe prima della funzione fotografica. Nessun JPEG, video o cambio pagina.
const sorgente = readFileSync(new URL('./mondo-turchese.mjs',import.meta.url),'utf8').replaceAll('\r','')
const passo = Function(tra(sorgente,'function passo(f)', 'const moto =')+'return passo')()
const arco = Function(tra(sorgente,'const onda =','for (const p of moto)')+'return arco')()
const avvio = Function('return '+tra(sorgente,'async function prepara(', '  window.turchese =')+`
  window.bancoPiega = { sc,r,c,n,ap,posa,indossa }
  return { id, taglia, pista, fov:c.fov, tela:[r.domElement.width,r.domElement.height] }
}`)()
const piano = []
for (const d of [4,2,8]) for (const f of [90,135,45]) {
  const serie = []
  for (let giro=0; giro<3; giro++) {
    // C è una seconda compilazione di A. Intercalare il controllo riduce la deriva.
    for (const ordine of (giro%2 ? ['ACCA','ABBA'] : ['ABBA','ACCA']))
      serie.push({ giro, ordine })
  }
  piano.push({ d, passo:passo(f), serie })
}

async function misura({ A,B,piano,caldi,n }) {
  const { sc,r,c,n:figura,ap,posa,indossa } = window.bancoPiega
  const gl = r.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2')
  const verifica = (ok,msg) => { if (!ok) throw Error(msg) }
  const pausa = () => new Promise(resolve => setTimeout(resolve,5))
  const ora = () => performance.now()
  const esiti = [], compilati = {}, programmi = {}
  const debug = gl.getExtension("WEBGL_debug_renderer_info")
  const renderer = debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
  verifica(!/swiftshader|llvmpipe/i.test(renderer),"Renderer software "+renderer)
  const tela = () => [gl.drawingBufferWidth,gl.drawingBufferHeight]
  const controllo = () => verifica(!gl.isContextLost() && tela().join() === '1600,900' &&
    sc.nomeQualita === 'ultra' && !sc.ingrandita && !sc.nitida.foto, 'Contesto o qualità cambiati')
  controllo()
  r.debug.onShaderError = () => { throw Error('Errore di compilazione WebGL') }
  // Anche il materiale delle ombre usa VERT. Clonare evita di cambiare altri corpi.
  function variante(base,lettera,ombra) {
    const m = base.clone()
    if (base.defines) m.defines = { ...base.defines }
    const chiave = 'bancoPiega-'+lettera+(ombra?'-ombra':'-colore')
    m.customProgramCacheKey = () => chiave
    m.onBeforeCompile = function(shader,renderer) {
      base.onBeforeCompile.call(this,shader,renderer)
      for (const k of ombra ? ['vertexShader'] : ['vertexShader','fragmentShader']) {
        const s = shader[k].replaceAll('\r','')
        verifica(s.split(B).length===2,'Ramo B assente o duplicato '+k)
        shader[k] = s.replace(B,lettera==='B'?B:A)
      }
      compilati[chiave] = (compilati[chiave] || 0)+1
    }
    return m
  }
  function disegna(mesh,lettera) {
    const info = r.info.render, {frame,calls,triangles} = info
    const t = ora()
    sc.ritrae()
    const invio = ora()-t
    const azzera = r.info.autoReset && frame!==info.frame
    const programma = r.properties.get(mesh.material).currentProgram
    verifica(programma?.cacheKey.includes('bancoPiega-'+lettera+'-colore'),'Programma inatteso '+lettera)
    programmi[lettera] = programma.id
    return {invio,chiamate:info.calls-(azzera?0:calls),triangoli:info.triangles-(azzera?0:triangles)}
  }
  async function blocco(mesh,lettera,stato) {
    const campioni = [], query = []
    for (let i=0;i<caldi;i++) disegna(mesh,lettera)
    const prima = JSON.stringify(compilati)
    const id = programmi[lettera]
    if (ext) gl.getParameter(ext.GPU_DISJOINT_EXT)
    for (let i=0;i<n;i++) {
      if (ext) {
        const q = gl.createQuery()
        verifica(q,'Query GPU indisponibile')
        query.push(q)
        gl.beginQuery(ext.TIME_ELAPSED_EXT,q)
      }
      const costo = disegna(mesh,lettera)
      if (ext) gl.endQuery(ext.TIME_ELAPSED_EXT)
      campioni.push(costo)
    }
    // Attendere fuori dai campioni anche senza estensione, per non caricare il blocco seguente.
    const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
    verifica(fence,'Fence WebGL mancante')
    gl.flush()
    const limite = ora()+10000
    for (;;) {
      await pausa()
      const attesa = gl.clientWaitSync(fence,0,0)
      verifica(attesa!==gl.WAIT_FAILED && ora()<limite,'Attesa GPU fallita')
      if (attesa!==gl.TIMEOUT_EXPIRED && query.every(q=>gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))) break
    }
    gl.deleteSync(fence)
    const disjoint = ext && gl.getParameter(ext.GPU_DISJOINT_EXT)
    for (const [i,q] of query.entries()) {
      const ms = gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6
      if (!disjoint && Number.isFinite(ms) && ms>0) campioni[i].gpu=ms
      gl.deleteQuery(q)
    }
    controllo()
    verifica(programmi[lettera]===id && prima===JSON.stringify(compilati),'Compilazione nei campioni')
    verifica(gl.getError()===gl.NO_ERROR,'Errore WebGL')
    verifica(stato()===stato.fisso,'Posa o camera cambiata')
    return {lettera,programma:programmi[lettera],disjoint:!!disjoint,campioni}
  }
  const varianti = new Map()
  for (const {d,passo,serie} of piano) {
    // Solo una posa per tutti i confronti del caso. Tempi di preparazione separati.
    const t = ora(), vista = posa(passo,d), t1 = ora()
    const mesh = await indossa(d,false), t2 = ora()
    verifica(mesh.visible && mesh.material.visible && mesh.customDepthMaterial,'Maglia inattiva')
    ap.aggiorna(c,figura.g.position,sc.t)
    const base = mesh.material, ombra = mesh.customDepthMaterial, dopo = mesh.onAfterRender
    if (!varianti.has(mesh)) varianti.set(mesh,Object.fromEntries([...'ABC'].map(l=>[l,[
      variante(base,l,false),variante(ombra,l,true)
    ]])))
    const usa = l => { [mesh.material,mesh.customDepthMaterial] = varianti.get(mesh)[l] }
    let viste = 0
    mesh.onAfterRender = function(...args) {
      if (args[2]===c) viste++
      dopo.apply(this,args)
    }
    const stato = () => JSON.stringify([figura.corpoVero.L,...figura.corpoVero.X.slice(0,33),
      ...mesh.matrixWorld.elements,...c.matrixWorld.elements,...c.projectionMatrix.elements])
    const caso = {d,f:passo.f,vista,posa:t1-t,vestizione:t2-t1,lod:figura.corpoVero.L,serie:[]}
    try {
      for (const l of 'ABC') {
        usa(l)
        for(let i=0;i<caldi;i++) disegna(mesh,l)
      }
      verifica(new Set(Object.values(programmi)).size===3,'Programmi non distinti')
      stato.fisso = stato()
      caso.stato = JSON.parse(stato.fisso)
      verifica(caso.stato.every(Number.isFinite),'Coordinate non valide')
      for (const {ordine,giro} of serie) {
        const blocchi = []
        for (const l of ordine) {
          usa(l)
          viste=0
          blocchi.push(await blocco(mesh,l,stato))
          verifica(viste>=caldi+n,'Maglia non disegnata in camera')
        }
        caso.serie.push({ordine,giro,blocchi})
      }
      esiti.push(caso)
      console.log('Piega completata',d,passo.f)
    } finally {
      mesh.material=base
      mesh.customDepthMaterial=ombra
      mesh.onAfterRender=dopo
    }
  }
  return {renderer,timerGPU:!!ext,compilati,esiti}
}

function quantile(a,p=.5) {
  assert(a.length && a.every(Number.isFinite))
  const v = [...a].sort((a,b)=>a-b)
  return v[Math.floor(p*v.length)]
}
function riepilogo(serie,n) {
  const misure = {}
  for (const campo of ['invio','gpu','chiamate','triangoli']) {
    const valori = {A:[],B:[],C:[]}, delta = {ABBA:[],ACCA:[]}
    for (const {ordine,blocchi} of serie) {
      assert.equal(blocchi.map(b=>b.lettera).join(''),ordine)
      const gruppi = blocchi.map(b=>{
        assert.equal(b.campioni.length,n)
        return b.campioni.map(x=>x[campo])
      })
      // Se manca un tempo GPU, escludere l'intera quartina per quel campo.
      if (campo==='gpu' && !gruppi.flat().every(Number.isFinite)) continue
      gruppi.forEach((g,i)=>valori[ordine[i]].push(...g))
      const [a,b,c,d] = gruppi.map(g=>quantile(g))
      delta[ordine].push(((b-a)+(c-d))/2)
    }
    const distribuzione = Object.fromEntries(Object.entries(valori).map(([v,x])=>
      [v,x.length ? {n:x.length,p50:quantile(x),p95:quantile(x,.95)} : null]))
    misure[campo] = {distribuzione,delta,
      effetto:delta.ABBA.length ? quantile(delta.ABBA) : null,
      rumore:delta.ACCA.length ? Math.max(...delta.ACCA.map(Math.abs)) : null}
  }
  return misure
}

const n=8, caldi=4
function controlli() {
  assert.equal(STOFFA.replace(B,A).replace(A,B),STOFFA)
  assert.equal(avvio.toString().includes("toDataURL"),false)
  assert.equal(piano.length,9)
  for(const caso of piano) {
    assert.equal(caso.serie.length,6)
    for (const ordine of ['ABBA','ACCA']) assert.equal(caso.serie.filter(s=>s.ordine===ordine).length,3)
  }
  // Una deriva lineare deve annullarsi. Inserire un solo dato GPU mancante.
  const sintesi = piano[0].serie.map(({ordine,giro})=>({ordine,giro,blocchi:[...ordine].map((lettera,i)=>({
    lettera,campioni:Array.from({length:n},(_,k)=>({
      invio:10+i+(lettera==='B'?2:0),chiamate:1,triangoli:2,
      gpu:giro===0 && i===1 && k===0 ? undefined : 5
    }))
  }))}))
  const m=riepilogo(sintesi,n)
  assert.deepEqual(m.invio.delta.ABBA,[2,2,2])
  assert.equal(m.invio.rumore,0)
  assert.deepEqual(m.gpu.delta.ABBA,[0,0])
  assert.equal(m.triangoli.effetto,0)
  assert.equal(m.invio.distribuzione.B.n,6*n)
  assert.equal(passo(45).curva,-.7)
  assert.equal(passo(135).curva,.7)
  assert.equal(typeof avvio,'function')
  console.log('Copione pronto, 9 casi, 3 ABBA e 3 ACCA ciascuno, 1728 campioni')
}

async function mac() {
  assert(process.env.CHROME && process.env.ANGOLO==='metal','Impostare CHROME e ANGOLO=metal')
  const {default:puppeteer} = await import('puppeteer-core')
  const browser = await puppeteer.launch({executablePath:process.env.CHROME,headless:true,
    protocolTimeout:600000,args:['--enable-gpu','--ignore-gpu-blocklist','--mute-audio','--use-angle=metal']})
  try {
    const p = await browser.newPage(), errori=[]
    p.on('pageerror',e=>errori.push(e.message))
    p.on('console',m=>{ if (m.text().startsWith('Piega')) console.log(m.text()) })
    p.setDefaultTimeout(180000)
    await p.setViewport({width:1600,height:900,deviceScaleFactor:1})
    await p.evaluateOnNewDocument(()=>{
      localStorage.setItem('spigolo',JSON.stringify({pratico:true,scelto:true,modo:'joystick',
        attrezzo:'sci',voce:false,qualita:'ultra',opz:{upscaling:'spento'}}))
      const raf=window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame=f=>raf(t=>{if(f.name!=='ciclo'||!window.fermaTurchese)f(t)})
    })
    await p.goto('http://127.0.0.1:'+(process.env.PORTA || 5410)+'/')
    await p.waitForFunction(()=>!!window.__s?.scena?.mondo && !!document.body.dataset.vivo)
    await p.evaluate(()=>{
      window.__s.scena.bloccaQualita=true
      document.getElementById('giretto').click()
    })
    await p.waitForFunction(()=>window.__s?.S?.fase==='scia' && !!window.__s.S.gente?.pronti &&
      !document.body.classList.contains('sipario'))
    const stato = await p.evaluate(avvio,{id:43,panni:panniPista(43,2),arco})
    assert.deepEqual(stato.tela,[1600,900])
    const dati = await p.evaluate(misura,{A,B,piano,caldi,n})
    assert.deepEqual(errori,[])
    assert.equal(dati.esiti.length,piano.length)
    console.log('Timer GPU disponibile',dati.timerGPU)
    for (const caso of dati.esiti) {
      const m = caso.riepilogo = riepilogo(caso.serie,n)
      console.log(caso.d,caso.f,'CPU Δ / controllo',m.invio.effetto,m.invio.rumore,
        'GPU Δ / controllo',m.gpu.effetto,m.gpu.rumore,'Δ chiamate / triangoli',m.chiamate.effetto,m.triangoli.effetto)
    }
    mkdirSync('prove/uscite/mondo',{recursive:true})
    writeFileSync('prove/uscite/mondo/costo-piega.json',JSON.stringify({
      versione:await browser.version(),stato,A,B,caldi,n,...dati
    }))
  } finally { await browser.close() }
}
controlli()
if(process.argv.length>2) {
  assert.deepEqual(process.argv.slice(2),['mac'])
  await mac()
}
