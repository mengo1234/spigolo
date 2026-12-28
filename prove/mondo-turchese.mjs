// Senza argomenti verifica il copione su Node. Solo il secondo passaggio Mac apre il gioco.
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { vestito, panniPista, officina } from '../src/folla.js'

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
console.log('Sciatrice 43, taglia di pista 2, vestito 217', colori, panni.attrezzi)

async function prepara({ id, panni }) {
  window.fermaTurchese = true
  const { scena: sc, S } = window.__s
  const { c, r, ap } = sc, A = S.gente, B = A.corpi
  const { panniPista } = await import('/src/folla.js')
  if (sc.modo !== 'libero' || sc.nomeQualita !== 'ultra' || sc.ingrandita || sc.nitida.foto)
    throw Error('Serve il mondo libero Ultra senza ingrandimento')
  sc.tu.gruppo.visible = false
  while (A.lista.length <= id && A.manca()) {}
  const n = A.lista[id]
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
    sguardo:null, sbilico:null, spinta:0, daTerra:false, ossuto:false })
  n.g.visible = true
  n.g.scale.setScalar(1)
  n.corpo.scale.setScalar(1)
  n.corpo.position.set(0,0,0)
  await B.lavoro
  await B.scalda([[id,C]])
  if (!B.pronti.has(n)) await B.cuci(n)
  const corpo = B.pronti.get(n)
  await corpo.rifinisci()
  if (!corpo.maglie[0]) throw Error('Corpo vicino incompleto')

  function posa({ f, s, lato, deriva, curva }, d) {
    const [u,v,tx,tz] = q.qui(s, [])
    const yaw = Math.atan2(tx,tz) + Math.atan(deriva)
    B.giro = 6000 + f
    n.s = s
    n.curva = curva
    A.posa(n, u + tz*lato, v - tx*lato, yaw, .03)
    A.muovi(n, curva, 0, 0, .55)
    // Dietro gli sci. Distanza ottica dal centro della figura lungo il pendio.
    const mira = n.g.position.clone()
    mira.y += .85
    const sx = Math.sin(yaw), sz = Math.cos(yaw)
    const salita = A.altezza(n.x - sx*d, n.z - sz*d) - n.y
    c.position.set(-sx*d, salita + .34, -sz*d).setLength(d).add(mira)
    c.lookAt(mira)
    c.updateMatrixWorld()
    if (Math.abs(c.position.distanceTo(mira)-d) > 1e-6) throw Error('Camera fuori posizione')
    sc.t = 100 + f/60
    return [f,d,...mira.toArray(),...c.position.toArray()]
  }
  window.turchese = async (passo,d,ferma) => {
    const vista = posa(passo,d)
    if (!n.corpoVero) {
      for (let k=0; k<300 && !n.corpoVero; k++) {
        B.veste(n,C,d,0)
        if (!n.corpoVero) {
          ap.aggiorna(c,n.g.position,sc.t)
          sc.ritrae()
          await new Promise(resolve => requestAnimationFrame(resolve))
        }
      }
    }
    // Una sola dissolvenza iniziale. Nessun avanzamento tra gli scatti fissi.
    if (ferma && !passo.f && d === 2) {
      for (let i=0; i<30; i++) B.veste(n,C,d,1/60)
    } else B.veste(n,C,d,ferma ? 0 : 1/60)
    if (!n.g.visible || !n.corpoVero?.g.visible || n.corpoVero.mix !== 1)
      throw Error('Sciatrice non pronta a ' + d + ' m')
    ap.aggiorna(c,n.g.position,sc.t)
    if (ferma) sc.ritrae()
    sc.ritrae()
    if (r.getContext().isContextLost()) throw Error('Contesto WebGL perso')
    return { vista, jpeg:r.domElement.toDataURL('image/jpeg',.96).split(',')[1] }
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
      __s.scena.bloccaQualita = true
      document.getElementById('giretto').click()
    })
    await p.waitForFunction(() => __s.S?.fase === 'scia' && __s.S.gente?.pronti && !document.body.classList.contains('sipario'))
    const stato = await p.evaluate(prepara, { id, panni })
    assert.deepEqual(stato.panni, panni)
    console.log(versione, stato)
    const viste = [], sequenza = []
    async function scatta(passo,d,ferma) {
      const { vista, jpeg } = await p.evaluate((...args) => window.turchese(...args), passo,d,ferma)
      assert(vista.every(Number.isFinite))
      viste.push(vista)
      const jpg = Buffer.from(jpeg,'base64')
      assert(jpg.length > 2000 && jpg.readUInt16BE() === 0xffd8)
      return jpg
    }
    for (const d of distanze) {
      writeFileSync(out + versione + '-turchese-' + d + 'm.jpg', await scatta(moto[0],d,true))
    }
    for (const passo of moto) {
      const jpg = await scatta(passo,4,passo.f === 0)
      const nome = '-turchese-moto-' + String(passo.f).padStart(3,'0') + '.jpg'
      writeFileSync(frames + versione + nome,jpg)
      if (passo.f % 45 === 0) writeFileSync(out + versione + nome,jpg)
      sequenza.push({ prima:frames+'prima'+nome, dopo:frames+'dopo'+nome, titolo:'Sciatrice 43 a 4 m' })
    }
    assert.deepEqual(errori,[])
    const dati = { stato, viste }
    writeFileSync(out+versione+'-turchese.json', JSON.stringify(dati))
    if (versione === 'dopo') {
      assert.deepEqual(dati, JSON.parse(readFileSync(out+'prima-turchese.json','utf8')))
      await affianca(p,sequenza,out+'turchese.ivf',60)
    }
  } finally { await browser.close() }
}

if (process.argv.length > 2) {
  assert.equal(process.argv[2], 'foto')
  await foto(process.argv[3])
}
