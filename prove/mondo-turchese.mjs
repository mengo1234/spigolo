// Senza argomenti verifica il copione su Node. Solo il secondo passaggio Mac apre il gioco.
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { vestito, panniPista, officina } from '../src/folla.js'

import { varianti } from './mondo-varianti.mjs'
import { AltriSciatori } from '../src/gente-pista.js'

import { arcoPista } from './arco-pista.mjs'
const id = 43
const colori = {
  giacca: '#00a3a8', secondo: '#14181f', pantaloni: '#4b5320',
  casco: '#8fcf2a', capelli: '#3a2416', guanti: '#00a3a8', fantasia: 3
}
const indici = Array.from({ length: 997 }, (_, i) => i)
assert.deepEqual(indici.filter(i => Object.entries(colori).every(([k,v]) => vestito(i)[k] === v)), [217])
assert.equal(5 * id + 2, 217)
const panni = panniPista(id, 2)
assert.deepEqual(panni, vestito(217))
assert.equal(panni.attrezzi.sci, 'brace')
assert.equal(panni.attrezzi.scarponi, 's-cresta')
assert.equal(officina.CORPI[2].capelli, 'coda')

// Una S ogni tre secondi. Quattro foto dalla stessa posa e poi inseguimento.
const distanze = [2, 4, 8, 20]
function passo(f) {
  const fase = f * Math.PI / 90
  return { f, s: 200 + 9 * f / 60, lato: 1.4 * Math.sin(fase),
    deriva: 1.4 * Math.PI / 13.5 * Math.cos(fase), curva: -.7 * Math.sin(fase) }
}
const moto = Array.from({ length: 181 }, (_, f) => passo(f))
assert.equal(moto.at(-1).s - moto[0].s, 27)
assert.equal(moto[45].curva, -.7)
assert.equal(moto[135].curva, .7)
const scatti = [12,16].flatMap(ora => [0,45,135].flatMap(f =>
  [...distanze,.85].map(d => ({ ora, f, d }))))
assert.equal(scatti.length,30)
// Esercita muovi e pesi del gioco su Node senza creare scena o materiali.
const prova = { giu:0, maglie:Array.from({ length:3 }, () => ({ morphTargetInfluences:Array(32).fill(0) })) }
for (const p of moto) {
  p.pesi = [Math.max(0,p.curva), Math.max(0,-p.curva), .55*(1-Math.abs(p.curva))]
  AltriSciatori.prototype.muovi(prova,p.curva,0,0,.55)
  for (const m of prova.maglie) assert.deepEqual(m.morphTargetInfluences.slice(0,3),p.pesi)
}
console.log('Sciatrice 43, taglia di pista 2, vestito 217', colori, panni.attrezzi)

// Arco controllato di un esperto. Il primo cambio di spigolo cade
// dopo 54 fotogrammi, il secondo dopo 126. Riprendi il lato in carico.
const slalom = moto.map(({f})=>{
  const t=(f+18)/60, {n,mosse}=arcoPista(2,t,.7), fase=6.283*t/2.4
  return {f, s:200+10*f/60, curva:n.curva, mosse,
    lato:-1.4*Math.sin(fase), deriva:-1.4*6.283/24*Math.cos(fase)}
})
for(const i of [0,1]) {
  const campioni=slalom.filter(p=>(p.f<90?0:1)===i)
  assert(campioni.some(p=>p.mosse[1]*(i?1:-1)>.9))
}
// Trasla la fase alla progressiva effettiva di pista. L'angolazione
// del bacino usa anche onda e ampiezza, non solo il comando di curva.
const baseArco = arcoPista(2,18/60,.7).n
const arcoPolsi = { onda:baseArco.onda, amp:baseArco.amp,
  fase:baseArco.fase + (baseArco.s-slalom[0].s)*6.283/baseArco.onda }
const onda = 27 * 6.283 / (2*Math.PI)
const arcoCorpo = { onda, amp:.7*onda/(6.283*9*.24), fase:Math.PI-200*6.283/onda }
for(const [sequenza,arco,v] of [[slalom,arcoPolsi,10],[moto,arcoCorpo,9]]) {
  for(const p of sequenza) {
    const curva = arco.amp*6.283/arco.onda*v*.24*Math.sin(p.s*6.283/arco.onda+arco.fase)
    assert(Math.abs(curva-p.curva)<1e-12,'Angolazione incoerente al quadro '+p.f)
  }
}
async function prepara({ id, panni, arco }) {
  window.fermaTurchese = true
  const gioco = window.__s
  if (!gioco?.scena?.ap || !gioco.S?.gente?.pronti) throw Error('Avvio incompleto del mondo libero')
  const { scena: sc, S } = gioco
  const { c, r, ap } = sc, A = S.gente, B = A.corpi
  const { panniPista } = await import('/src/folla.js')
  if (sc.modo !== 'libero' || sc.nomeQualita !== 'ultra' || sc.ingrandita || sc.nitida.foto)
    throw Error('Serve il mondo libero Ultra senza ingrandimento')
  sc.tu.gruppo.visible = false
  // A.pronti segue crea(). Non aggiungere persone durante la ripresa.
  const n = A.lista.find(o => o.i === id)
  if (!n) throw Error('Manca la sciatrice 43 tra ' + A.lista.length + ' persone')
  const taglia = n.taglia ?? A.F.corpoPista(id)
  const C = A.F.corporatura(id, taglia)
  if (n.i !== id || taglia !== 2 || !C.donna || C.capelli !== 'coda' || n.tavola || n.panni)
    throw Error('Sciatrice 43 diversa da quella attesa')
  for (const altro of A.lista) A.spegni(altro)
  const pista = A.percorsi.findIndex(q => q.lunga > 500)
  const q = A.percorsi[pista]
  const [x,z] = q.qui(200, [])
  ap.prepara(x,z)
  await ap.pronto
  ap.cielo.auto = false
  ap.cielo.meteo('sereno',0)
  ap.cielo.ora(12,0)
  c.fov = 58
  c.near = .03
  c.updateProjectionMatrix()

  // Niente ripopolamento o decisioni casuali. Usiamo la posa, i pesi e la
  // vestizione di AltriSciatori, compresa la scelta del dettaglio a distanza.
  A.vestiForma(n, 'scia')
  Object.assign(n, { vivo:true, stato:'scia', stoffa:C, ombra:true, q, qi:pista, v:9, vc:9,
    liv:2, tipo:'esperto', gesto:null, salto:null, molla:0, alto:0, sbilancia:0,
    sguardo:null, sbilico:null, spinta:0, daTerra:false, ossuto:false,
    ...arco, blend:0, basso:0, frenata:0, plow:0, giu:0, stanco:0, ritmo:1, fai:null, azione:null,
    tec:null, modi_:null, aiuta:false, guardaTe:false })
  n.g.visible = true
  n.g.scale.setScalar(1)
  n.corpo.scale.setScalar(1)
  n.corpo.position.set(0,0,0)
  const lod = n.maglie[0].parent
  lod.visible = true
  let ora = 12, iniziato = false
  async function indossa(d,ferma) {
    if (!iniziato) {
      iniziato = true
      await B.lavoro
      await B.scalda([[id,C]])
      if (!B.pronti.has(n)) await B.cuci(n)
      const corpo = B.pronti.get(n)
      if (!corpo) throw Error('Corpo 43 assente')
      await corpo.rifinisci()
      // La figura può essere già passata in pista durante il caricamento.
      // Riparti dalla stessa fase anche se è stata recuperata dalla cache.
      corpo.tecnica = corpo.passo = corpo.stile = corpo.peso = corpo.pianta = null
      corpo.scioglie = corpo.leva = 0
      if (!corpo.maglie[0]) throw Error('Corpo vicino incompleto')
      // Il ciclo è sospeso. Come in Scena.disegna, completa i lavori del
      // giro precedente e avvia quelli richiesti da disegnabile dentro veste.
      const G = sc.guardia, gl = r.getContext()
      function diagnosi(motivo,k) {
        const sospesi = []
        corpo.g.traverse(o => {
          if (o.material && !Array.isArray(o.material) && !G.solito(o,o.material,G.dove))
            sospesi.push(o.material.name || o.material.type)
        })
        return Error('Corpo 43 ' + motivo + ' ' + JSON.stringify({
          tentativi:k, d, entra:B.Q.entra, usati:B.usati, limite:B.Q.quanti,
          presente:B.pronti.get(n) === corpo, ossuto:!!n.ossuto, guasti:B.guasti,
          disegnabile:!!corpo.g.userData.disegnabile, sospesi,
          fila:G.fila.length, corso:G.corso.length, dopo:G.dopo.length,
          accesa:G.accesa, camera:!!G.camera, persa:!!G.persa || gl.isContextLost()
        }))
      }
      for (let k=0; k<300 && !n.corpoVero; k++) {
        if (G.persa || gl.isContextLost()) throw diagnosi('contesto perso',k)
        G.finisci(6)
        B.veste(n,C,d,0)
        if (!n.corpoVero) {
          G.passo(6)
          gl.flush()
          await new Promise(resolve => requestAnimationFrame(resolve))
        }
      }
      if (!n.corpoVero) throw diagnosi('non pronto',300)
      for (let i=0; i<30; i++) B.veste(n,C,d,1/60)
    } else B.veste(n,C,d,ferma ? 0 : 1/60)
    if (!n.corpoVero?.g.visible || n.corpoVero.mix !== 1 || lod.visible)
      throw Error('Corpo non isolato a ' + d + ' m')
    return n.corpoVero.maglie[n.corpoVero.L]
  }

  function posa({ f, s, lato, deriva, curva, mosse }, d, riferimento) {
    const [u,v,tx,tz] = q.qui(s, [])
    const yaw = Math.atan2(tx,tz) + Math.atan(deriva)
    B.giro = 6000 + f
    A.t = B.tempo = 100 + f/60
    n.s = s
    n.curva = curva
    // Ripeti la stessa sezione del pendio per vestire la figura.
    // La neve caricata in due partite può differire di frazioni di mm.
    const quote = [], altezza = A.altezza
    function campione(x,z) {
      const h = altezza.call(A,x,z)
      const ref = riferimento?.[9]?.[quote.length]
      if (!Number.isFinite(h) || (riferimento && (!ref || x!==ref[0] || z!==ref[1] ||
          Math.abs(h-ref[2]) > .0005))) throw Error('Pendio diverso al quadro '+f+' in '+[x,z,h,ref])
      quote.push(ref ?? [x,z,h])
      return ref ? ref[2] : h
    }
    A.altezza = campione
    try { A.posa(n, u + tz*lato, v - tx*lato, yaw, .03) }
    finally { A.altezza = altezza }
    if (mosse) {
      n.v = n.vc = 10
      A.muovi(n,...mosse)
    } else A.muovi(n, curva, 0, 0, .55)
    // Dietro gli sci. Distanza ottica dal centro della figura lungo il pendio.
    const mira = n.g.position.clone()
    mira.y += d === .85 ? 1.09 : .85
    const sx = Math.sin(yaw), sz = Math.cos(yaw)
    const salita = campione(n.x - sx*d, n.z - sz*d) - n.y
    c.position.set(-sx*d, salita + .34, -sz*d).setLength(d).add(mira)
    // La quota della neve può variare di pochi micrometri al caricamento.
    // Verifica il percorso grezzo prima di rimettere la camera esattamente sul binario salvato.
    if (riferimento) {
      const grezzo = [...mira.toArray(),...c.position.toArray()]
      const errore = Math.max(...grezzo.map((x,i)=>Math.abs(x-riferimento[i+3])))
      if (!(errore < .00005)) throw Error('Percorso diverso al quadro '+f+' di '+errore+' m')
      mira.fromArray(riferimento,3)
      c.position.fromArray(riferimento,6)
    }
    c.up.set(0,1,0)
    c.lookAt(mira)
    c.updateMatrixWorld()
    if (Math.abs(c.position.distanceTo(mira)-d) > 1e-6) throw Error('Camera fuori posizione')
    sc.t = 100 + f/60
    return [f,d,...mira.toArray(),...c.position.toArray(),quote,n.g.quaternion.toArray(),c.quaternion.toArray(),c.projectionMatrix.toArray()]
  }
  // Un solo passaggio di animazione per fotogramma. Registra anche
  // i punti in coordinate del corpo per misurare il gesto senza la discesa.
  function braccio(i, riferimento) {
    const o = n.corpoVero, g = o.prese?.[i]
    if (!g?.attiva || !o.aste.visible || o.L !== 0) throw Error('Presa vicina non attiva')
    const locali = [g.spalla,g.gomito,g.mano].map(osso=>o.P.punto(g.centro.clone(),osso))
    locali.push(g.centro.clone())
    const punti = locali.map(p=>o.aste.localToWorld(p.clone()))
    const mira = punti[0].clone().lerp(punti[3],.5).lerp(punti[1],.22)
    const direzione = mira.clone().set(i ? -1 : 1,.09,.38)
    direzione.transformDirection(o.aste.matrixWorld)
    c.position.copy(mira).addScaledVector(direzione,.91)
    if (riferimento) {
      if (riferimento.lato !== i) throw Error('Lato della ripresa cambiato')
      c.position.fromArray(riferimento.camera)
      mira.fromArray(riferimento.mira)
    }
    c.up.set(0,1,0)
    c.lookAt(mira)
    c.updateMatrixWorld()
    const schermo = punti.map(p=>p.clone().project(c).toArray())
    if (schermo.flat().some(v=>!Number.isFinite(v) || Math.abs(v)>=1))
      throw Error('Braccio fuori campo '+JSON.stringify(schermo))
    return {lato:i, angoli:[n.onda,n.amp,n.fase,n.blend,n.plow,n.frenata,o.passo?.arco??0], camera:c.position.toArray(), mira:mira.toArray(), schermo, rotazione:c.quaternion.toArray(), proiezione:c.projectionMatrix.toArray(),
      punti:locali.map(p=>p.toArray()), punta:g.punta.toArray(),
      mondo:o.aste.localToWorld(g.punta.clone()).toArray(),
      fase:o.pianta?.lato===i ? o.pianta.fase : ''}
  }
  window.turchese = async (modo,luce,passo,d,ferma,riferimento,lato,binario) => {
    if (ora !== luce) ap.cielo.ora(ora = luce,0)
    const vista = posa(passo,d,riferimento)
    let maglia
    if (modo === 'leggera') {
      if (iniziato || n.corpoVero || !lod.visible) throw Error('Sagoma non isolata')
      n.g.updateMatrixWorld(true)
      lod.update(c)
      maglia = n.maglie[d >= 16 ? 1 : 0]
      if (n.maglie.filter(m => m.visible).length !== 1) throw Error('Maglie sovrapposte')
      for (const m of n.maglie) {
        const w = m.morphTargetInfluences
        if (!w || w.length < 3 || !w.every((v,i) => Math.abs(v - (passo.pesi[i] ?? 0)) < 1e-6))
          throw Error('Pesi inattesi al quadro ' + passo.f + ' a ' + d + ' m')
      }
    } else maglia = await indossa(d,ferma)
    if (!n.g.visible || !n.corpo.visible || !maglia?.visible || !maglia.material.visible)
      throw Error('Maglia invisibile ' + modo + ' a ' + d + ' m')
    const presa = lato == null ? null : braccio(lato,binario)
    ap.aggiorna(c,n.g.position,sc.t)
    if (ferma) sc.ritrae()
    // Controlla il passaggio della maglia nella camera principale, escluse le ombre.
    let vistaInCamera = false
    const dopo = maglia.onAfterRender
    maglia.onAfterRender = function (...args) {
      if (args[2] === c) vistaInCamera = true
      dopo.apply(this,args)
    }
    const t0 = performance.now(), frame = r.info.render.frame, chiamate = r.info.render.calls, triangoli = r.info.render.triangles
    try { sc.ritrae() } finally { maglia.onAfterRender = dopo }
    const invio = performance.now() - t0, reset = r.info.autoReset && frame !== r.info.render.frame
    const costo = { invio, chiamate:r.info.render.calls - (reset ? 0 : chiamate), triangoli:r.info.render.triangles - (reset ? 0 : triangoli) }
    if (!vistaInCamera || r.getContext().isContextLost()) {
      // La perdita di contesto può essere segnalata solo al prossimo
      // giro del browser. Non avanzare la posa e non scartare il quadro.
      await new Promise(resolve=>setTimeout(resolve,80))
      if (r.getContext().isContextLost() || sc.guardia.persa) throw Error('Contesto WebGL perso')
      const catena=[]
      for(let o=maglia;o;o=o.parent) catena.push([o.name||o.type,o.visible,o.layers.mask])
      throw Error('Maglia fuori ripresa '+JSON.stringify({modo,d,f:passo.f,catena,
        costo,schermo:presa?.schermo,frustum:maglia.frustumCulled,layer:c.layers.mask}))
    }
    return { vista, costo, presa, jpeg:r.domElement.toDataURL('image/jpeg',.96).split(',')[1] }
  }
  // Vista ortogonale alla direzione di discesa, sullo stesso identico
  // fotogramma. Non avanzare né la simulazione né i pesi della posa.
  window.profilo = (vista, verso, modo) => {
    const originale = c.position.clone(), rotazione = c.quaternion.clone()
    const mira = originale.clone().fromArray(vista,3)
    const delta = originale.clone().sub(mira)
    const g = modo === 'corpo' ? n.corpoVero.maglie[n.corpoVero.L] : n.maglie[0]
    const dopo = g.onAfterRender
    let vistaInCamera = false
    g.onAfterRender = function (...args) {
      if (args[2] === c) vistaInCamera = true
      dopo.apply(this,args)
    }
    try {
      mira.y -= .16
      c.position.set(verso*delta.z,0,-verso*delta.x).setLength(2).add(mira)
      c.up.set(0,1,0)
      c.lookAt(mira)
      c.updateMatrixWorld()
      sc.ritrae()
      if (!vistaInCamera || r.getContext().isContextLost()) throw Error('Profilo assente')
      return { binario:[...mira.toArray(),...c.position.toArray(),...c.quaternion.toArray(),...c.projectionMatrix.toArray()],
        jpeg:r.domElement.toDataURL('image/jpeg',.96).split(',')[1] }
    } finally {
      g.onAfterRender = dopo
      c.position.copy(originale)
      c.quaternion.copy(rotazione)
      c.updateMatrixWorld()
    }
  }
  const effettivi = panniPista(id,taglia)
  return { id, taglia, pista, fov:c.fov, tela:[r.domElement.width,r.domElement.height],
    panni:Object.fromEntries(Object.keys(panni).map(k => [k,effettivi[k]])) }
}

async function foto(versione) {
  assert(['prima','dopo'].includes(versione) && process.env.CHROME)
  const { default: puppeteer } = await import('puppeteer-core')
  const { affianca } = await import('./mondo-video.mjs')
  const out = 'prove/uscite/mondo/', frames = out + 'sequenze/'
  mkdirSync(frames,{recursive:true})
  const browser = await puppeteer.launch({
    executablePath:process.env.CHROME, headless:true, protocolTimeout:600000,
    args:['--enable-gpu','--ignore-gpu-blocklist','--mute-audio','--use-angle=' + process.env.ANGOLO]
  })
  try {
    const p = await browser.newPage()
    const errori = []
    p.on('pageerror', e => { errori.push(e.message); console.error(e.message) })
    p.setDefaultTimeout(300000)
    await p.setViewport({ width:1600, height:900, deviceScaleFactor:1 })
    await p.evaluateOnNewDocument(() => {
      localStorage.setItem('spigolo', JSON.stringify({
        pratico:true, scelto:true, modo:'joystick', attrezzo:'sci', voce:false,
        qualita:'ultra', opz:{ upscaling:'spento' }
      }))
      const raf = window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame = f => raf(t => {
        if (f.name !== 'ciclo' || !window.fermaTurchese) f(t)
      })
    })
    await p.goto('http://127.0.0.1:' + process.env.PORTA + '/')
    await p.waitForFunction(() => window.__s?.scena?.mondo && document.body.dataset.vivo)
    await p.evaluate(() => {
      window.__s.scena.bloccaQualita = true
      document.getElementById('giretto').click()
    })
    await p.waitForFunction(() => window.__s?.S?.fase === 'scia' && window.__s.S.gente?.pronti && !document.body.classList.contains('sipario'))
    const stato = await p.evaluate(prepara, { id, panni, arco:process.env.POLSI_NPC==='1' ? arcoPolsi : arcoCorpo })
    assert.deepEqual(stato.panni, panni)
    console.log(versione, stato)
    if (process.env.POLSI_NPC === '1') {
      const file = v => out+v+'-polsi-npc.json'
      const prima = versione==='dopo' ? JSON.parse(readFileSync(file('prima'),'utf8')) : null
      if (prima) assert.deepEqual(stato,prima.stato)
      const campioni=[], sequenza=[]
      for (const passo of slalom) {
        const f=passo.f, lato=f<90?0:1, rif=prima?.campioni[f]
        const q=await p.evaluate((...args)=>window.turchese(...args),
          'corpo',12,passo,2,f===0,rif?.vista,lato,rif?.presa)
        const vista=[12,...q.vista]
        if (prima) {
          assert.deepEqual(vista,rif.vista)
          for (const k of ['lato','camera','mira','rotazione','proiezione']) assert.deepEqual(q.presa[k],rif.presa[k])
        }
        campioni.push({vista,presa:q.presa,costo:q.costo})
        if(f%15===0 || [51,53,123,125].includes(f)){
          console.log(versione,'quadro',f,q.presa.fase,q.costo.chiamate)
          writeFileSync(out+versione+'-parziale.json',JSON.stringify({stato,campioni}))
        }
        const nome='-polso-npc-'+String(f).padStart(3,'0')+'.jpg'
        const jpg=Buffer.from(q.jpeg,'base64')
        assert(jpg.length>2000 && jpg.readUInt16BE()===0xffd8)
        writeFileSync(frames+versione+nome,jpg)
        if(f%15===0 || f===89 || Math.abs(f-52)<=4 || Math.abs(f-124)<=4) writeFileSync(out+versione+nome,jpg)
        sequenza.push({prima:frames+'prima'+nome,dopo:frames+'dopo'+nome,
          titolo:'Sciatrice 43 · '+(lato?'destra':'sinistra')})
      }
      assert.equal(campioni.length,181)
      assert.deepEqual(errori,[])
      writeFileSync(file(versione),JSON.stringify({stato,campioni}))
      if (prima) {
        if(process.env.VERIFICA_PIANTATA!=='1') {
          const { verificaGuanti } = await import('./mondo-posa-guanti.mjs')
          console.log('Allineamento braccia',verificaGuanti(prima.campioni,campioni))
        }
        await affianca(p,sequenza,out+'polsi-npc.ivf',60)
        if (process.env.VERIFICA_PIANTATA === '1') for(const lato of [0,1]) {
          const fasi=campioni.filter(c=>c.presa.lato===lato).map(c=>c.presa.fase)
          const ordine=['porta','carico','torna'].map(f=>fasi.indexOf(f))
          console.log('Piantata',lato,ordine)
          assert(ordine[0]>=0 && ordine[1]>ordine[0] && ordine[2]>ordine[1])
        }
      }
      return
    }
    // Prima l'intera serie leggera, video compreso. Il corpo entra solo nella seconda serie.
    for (const modo of ['leggera','corpo']) {
      const viste = [], sequenza = [], tempi = []
      const base = '-turchese-' + modo
      const prima = versione==='dopo' ? JSON.parse(readFileSync(out+'prima'+base+'.json','utf8')) : null
      if(prima) assert.deepEqual(stato,prima.stato)
      async function scatta(ora,passo,d,ferma) {
        const riferimento=prima?.viste[viste.length]
        if(prima) assert.deepEqual(riferimento.slice(0,3),[ora,passo.f,d])
        const { vista, costo, jpeg } = await p.evaluate((...args) => window.turchese(...args), modo,ora,passo,d,ferma,riferimento)
        assert(vista.flat(2).every(Number.isFinite))
        viste.push([ora,...vista])
        if (!ferma) tempi.push({f:passo.f,...costo})
        const jpg = Buffer.from(jpeg,'base64')
        assert(jpg.length > 2000 && jpg.readUInt16BE() === 0xffd8)
        return jpg
      }
      const foto = modo === 'leggera' ? scatti : distanze.map(d => ({ ora:12, f:0, d }))
      for (const { ora, f, d } of foto) {
        const posa = f === 0 ? 'diritta' : f === 45 ? 'sinistra' : 'destra'
        const taglio = d === .85 ? 'schiena-0.85m' : d + 'm'
        const nome = [out+versione+base,ora,posa,taglio].join('-')
        writeFileSync(nome+'.jpg', await scatta(ora,moto[f],d,true))
      }
      for (const passo of moto) {
        const jpg = await scatta(12,passo,4,passo.f === 0)
        if (passo.f === 45 || passo.f === 135) {
          const verso = passo.f === 45 ? 1 : -1
          const { binario, jpeg } = await p.evaluate((...args) => window.profilo(...args),viste.at(-1),verso,modo)
          const nomeProfilo = base+'-profilo-'+passo.f
          assert(binario.every(Number.isFinite))
          assert(Math.abs(Math.hypot(...binario.slice(3,6).map((v,i)=>v-binario[i]))-2) < 1e-6)
          if (prima) assert.deepEqual(binario,JSON.parse(readFileSync(out+'prima'+nomeProfilo+'.json','utf8')))
          const profilo = Buffer.from(jpeg,'base64')
          assert(profilo.length > 2000 && profilo.readUInt16BE() === 0xffd8)
          writeFileSync(out+versione+nomeProfilo+'.json',JSON.stringify(binario))
          writeFileSync(out+versione+nomeProfilo+'.jpg',profilo)
        }
        const nome = base+'-moto-' + String(passo.f).padStart(3,'0') + '.jpg'
        writeFileSync(frames + versione + nome,jpg)
        if (passo.f % 45 === 0) writeFileSync(out + versione + nome,jpg)
        sequenza.push({ prima:frames+'prima'+nome, dopo:frames+'dopo'+nome, titolo:'Sciatrice 43 a 4 m / '+modo })
      }
      if (modo === 'leggera') {
        const taglie = await p.evaluate(varianti)
        assert.equal(new Set(taglie.map(v=>v.taglia)).size,8)
        for (const {id,taglia,jpeg} of taglie) {
          const jpg = Buffer.from(jpeg,'base64')
          assert(jpg.length > 2000 && jpg.readUInt16BE() === 0xffd8)
          writeFileSync(out+versione+'-taglia-'+taglia+'-npc-'+id+'.jpg',jpg)
        }
      }
      assert.deepEqual(errori,[])
      const dati = { stato, viste }
      writeFileSync(out+versione+base+'-invio.json', JSON.stringify(tempi))
      const invii = tempi.slice(10).map(p=>p.invio).sort((a,b)=>a-b)
      console.log(modo,'invio CPU senza lettura JPEG, mediana e p95 in ms', ...[.5,.95].map(q=>invii[Math.floor(q*invii.length)]))
      writeFileSync(out+versione+base+'.json', JSON.stringify(dati))
      if (versione === 'dopo') {
        assert.deepEqual(dati,prima)
        await affianca(p,sequenza,out+'turchese-'+modo+'.ivf',60)
      }
    }
  } finally { await browser.close() }
}

if (process.argv.length > 2) {
  assert.equal(process.argv[2], 'foto')
  try {
    await foto(process.argv[3])
  } catch (e) {
    if (process.env.POLSI_NPC !== '1' || e.message !== 'Contesto WebGL perso') throw e
    console.warn('Contesto WebGL perso. Nuovo browser per ripetere una volta la serie', process.argv[3])
    await foto(process.argv[3])
  }
}
