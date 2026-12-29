// Il workflow cambia solo il server. Questo copione resta identico sui due checkout.
import puppeteer from 'puppeteer-core'
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'

import { affianca } from './mondo-video.mjs'
const out = 'prove/uscite/mondo/', frames = out+'sequenze/'
mkdirSync(frames,{recursive:true})
const sequenza = []
const versione = process.argv[2]
assert(['prima', 'dopo'].includes(versione) && process.env.CHROME)
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME, headless: true, protocolTimeout: 600000,
  args: ['--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', '--use-angle=' + (process.env.ANGOLO || 'metal')]
})
try {
  const p = await browser.newPage()
  const errori = []
  p.on('pageerror', e => { errori.push(e.message); console.error(e.message) })
  p.setDefaultTimeout(300000)
  await p.setViewport({ width: 1600, height: 900, deviceScaleFactor: 1 })
  await p.evaluateOnNewDocument(() => {
    localStorage.setItem('spigolo', JSON.stringify({
      pratico: true, scelto: true, modo: 'joystick', attrezzo: 'sci', voce: false,
      qualita: 'ultra', opz: { upscaling: 'spento' }
    }))
    const raf = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = f => raf(t => {
      if (f.name !== 'ciclo' || !window.fermaGiocatore) f(t)
    })
  })
  await p.goto('http://127.0.0.1:' + (process.env.PORTA || 5410) + '/')
  await p.waitForFunction(() => window.__s?.scena?.mondo && document.body.dataset.vivo)
  await p.evaluate(() => {
    __s.scena.bloccaQualita = true
    document.getElementById('giretto').click()
  })
  await p.waitForFunction(() => __s.S?.fase === 'scia' && __s.S.gente?.pronti && !document.body.classList.contains('sipario'))
  // Ripeti esattamente il punto di osservazione iniziale anche quando
  // le correzioni alla spalla spostano il polso del secondo giocatore.
  const traccia = out+'giocatore-camere.json'
  const riferimento = versione === 'prima' ? null : JSON.parse(readFileSync(traccia,'utf8'))
  await p.evaluate(r => { window.riferimento = r; window.camere = [] }, riferimento)
  const stato = await p.evaluate(async () => {
    window.fermaGiocatore = true
    const { posaIdeale } = await import('/src/sciatore.js')
    const { scena: sc, S } = __s, { tu, c, r, ap } = sc
    await tu.pronto
    if (!tu.dita.pronte || !tu.atleta || sc.modo !== 'libero') throw Error('Giocatore non pronto')
    tu.dettaglio(0)
    tu.gruppo.visible = true
    const pista = S.gente.percorsi.find(q => q.lunga > 500)
    const [x,z] = pista.p(200), [u,v] = pista.p(204), rotta = Math.atan2(u-x,z-v)
    ap.prepara(x,z)
    await ap.pronto
    ap.cielo.meteo('sereno',0)
    window.tempi = []
    c.fov = 32
    c.near = .03
    c.updateProjectionMatrix()
    const gl = r.getContext()
    window.fotoPolso = (modo, f) => {
      const i = modo === 'sinistra' ? 0 : 1, moto = modo === 'movimento'
      const t = Math.PI * f / 60, appeso = [0,0]
      appeso[i] = 1 - Math.abs(60-f)/60
      const dondolo = [0,1].map(() => ({ x: moto ? .22*Math.sin(t) : -.22, z: moto ? .25*Math.cos(t) : .25 }))
      const posa = posaIdeale(moto ? 42*Math.sin(t) : i ? 0 : 42)
      if (!f) {
        ap.cielo.ora(i && !moto ? 12 : 16)
        tu.applica({ ...posa, tempo: undefined })
      }
      r.info.reset()
      const inizio = performance.now()
      tu.applica({ ...posa, appeso, tempo: f/60, ...(modo === 'destra' ? {} : { dondolo }) })
      tu.colloca(x,z,ap,rotta)
      tu.gruppo.updateMatrixWorld(true)
      const polso = tu.atleta.braccia[i].polso.clone()
      const mira = moto ? polso.clone().set(0,1,0) : polso.clone()
      const da = polso.clone().set(i ? .46 : -.46,-.04,.55)
      if (moto) da.set(1.7,.3,-1).setLength(2)
      c.position.copy(tu.gruppo.localToWorld(da.add(mira)))
      c.lookAt(tu.gruppo.localToWorld(mira))
      if (window.riferimento) {
        const [nome, fotogramma, posizione, rotazione] = window.riferimento[window.camere.length]
        if (nome !== modo || fotogramma !== f) throw Error('sequenza camera incoerente')
        c.position.fromArray(posizione)
        c.quaternion.fromArray(rotazione)
      }
      window.camere.push([modo,f,c.position.toArray(),c.quaternion.toArray(),c.projectionMatrix.toArray()])
      c.updateMatrixWorld()
      if (!f) {
        ap.aggiorna(c,tu.gruppo.position,sc.t)
        sc.ritrae()
      }
      sc.ritrae()
      gl.finish()
      window.tempi.push([modo,f,performance.now()-inizio,r.info.render.calls,r.info.render.triangles])
      if (gl.isContextLost() || gl.getError()) throw Error('WebGL ' + modo + ' ' + f)
      return r.domElement.toDataURL('image/jpeg',.95).split(',')[1]
    }
    return { x,z,rotta, qualita: sc.nomeQualita, su: !!sc.ingrandita || !!sc.nitida.foto,
      livello: tu.fine, tela: [r.domElement.width,r.domElement.height] }
  })
  console.log(versione, stato)
  const fileVista = v => out+v+'-giocatore-vista.json'
  writeFileSync(fileVista(versione),JSON.stringify(stato))
  if (versione==='dopo') assert.deepEqual(stato,JSON.parse(readFileSync(fileVista('prima'),'utf8')))
  assert.equal(stato.qualita, 'ultra')
  assert.equal(stato.su, false)
  assert.equal(stato.livello, 0)
  for (const modo of ['destra','sinistra','movimento']) {
    for (let f = 0; f <= 120; f++) {
      const jpg = Buffer.from(await p.evaluate((m,n) => window.fotoPolso(m,n), modo, f), 'base64')
      assert(jpg.length > 2000 && jpg.readUInt16BE() === 0xffd8)
      const nome = versione + '-' + modo + '-' + String(f).padStart(3,'0') + '.jpg'
      writeFileSync(frames+nome, jpg)
      if ([0,15,30,60,90,100,105,110,115,118,119,120].includes(f)) writeFileSync(out+nome,jpg)
      sequenza.push({ prima:frames+nome.replace(/^dopo/,'prima'), dopo:frames+nome, titolo:modo })
      if (f % 30 === 0) console.log(nome, jpg.length)
    }
  }
  writeFileSync(out+versione+'-giocatore-tempi.json',JSON.stringify(await p.evaluate(()=>window.tempi)))
  const camere = await p.evaluate(()=>window.camere)
  assert.equal(camere.length,363)
  if (riferimento) assert.deepEqual(camere,riferimento)
  else writeFileSync(traccia,JSON.stringify(camere))
  assert.deepEqual(errori, [])
  if (versione==='dopo') await affianca(p,sequenza,out+'lacciolo.ivf')
} finally {
  await browser.close()
}
