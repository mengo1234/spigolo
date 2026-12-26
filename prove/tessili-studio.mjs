// PORTA=5420 CHROME=… node prove/tessili-studio.mjs prove/uscite/tessili-studio
// Le fasi seguono il copione a 60 Hz. Il tempo della vestizione può cambiare.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const [cartella = 'prove/uscite/tessili-studio', ...scene] = process.argv.slice(2)
mkdirSync(cartella, {recursive: true})
const b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true, protocolTimeout: 600000, args: ['--use-angle=' + (process.env.ANGOLO || 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
try {
  const page = await b.newPage()
  await page.setViewport({ width: +(process.env.L || 720), height: +(process.env.A || 480) })
  page.on('pageerror', e => console.error(e))
  page.on('console', m => { if (m.type() === 'error' || m.text().startsWith('[persone]')) console.error(m.text().slice(0, 400)) })
  await page.goto('http://127.0.0.1:' + (process.env.PORTA || 5410) + '/prove/persone-studio.html')
  await page.waitForFunction('window.pronto', { timeout: 180000 })
  const foto = await page.evaluate(async richieste => {
    const { THREE, K, s } = ST
    const { Persone } = await import('/src/persone.js')
    const { terrazza } = await import('/src/terrazza.js')
    const nome = "Ratschingser Stub'n"
    const P = new Persone({ scena: s }, 'alta')
    const { G, S } = terrazza(nome, 15.5, 12.5, () => -.5)
    s.add(G)
    const tutti = S.gente
    const scelti = tutti.filter(d => d.fa === 'trema')
    const gente = scelti.map(d => ({ ...d, seme: 134 + tutti.indexOf(d) * 17 }))
    const g = P.gruppo({ G, nome, gente, musica: true })
    await g.attiva()
    if (!g.pronto) throw Error('Terrazza incompleta')
    g.eroe = { x: 16, y: 0, z: 20 }
    g.angolo = g.accolti = 0
    G.updateMatrixWorld(true)
    const giacche = {}
    for (const f of S.fermi) if (f.tipo.startsWith('giacca')) {
      const m = new THREE.Matrix4().makeRotationY(f.giro).setPosition(f.x, f.y, f.z)
      const h = P.cose.prendi(f.tipo)
      if (h.v.inAttesa) await P.cose.preparaVicino(h.v)
      P.cose.metti(h, m, f.pieno)
      giacche[f.tipo] = [[f.x, f.y - .067, f.z], f.x > 0 ? 54 : -54, 1.34, .68, 32]
    }
    for (const p of g.gente) {
      p.liv = p.prima = 0
      p.mix = 1
      p.resto = 0
      p.dist = 1
      p.davanti = true
      const o = p.maglie[0] = new THREE.Mesh(K.cuci([{ ...p.spec, riga: p.riga }], 0), P.mat.m)
      o.customDepthMaterial = P.mat.d
      o.castShadow = o.receiveShadow = true
      o.frustumCulled = false
      G.add(o)
    }
    const p = g.gente[0], immagini = {}
    if (!p) throw Error('Manca chi indossa la coperta')
    const scatta = (nome, camera) => {
      if (immagini[nome] || richieste.length && !richieste.includes(nome)) return
      ST.scatta(...camera)
      immagini[nome] = ST.r.domElement.toDataURL('image/jpeg', .95).split(',')[1]
    }
    for (const [k, camera] of Object.entries(giacche)) scatta(k, camera)
    for (let i = 0; i < 60 * 34; i++) {
      P.t = i / 60
      P.muovi(p, 1 / 60, i / 30 + 6, false, false)
      const { st, f } = p.m
      const { x, z, giro } = p.corpo, az = giro * 180 / Math.PI
      if (st === 0 && f > 2) scatta('gancio', [[4.32, 1.14, 1.75], -44, 1.86, .065, 35])
      if (st === 2 && f > .82) scatta('presa', [[4.24, 1.27, 1.75], 27, 1.83, .067, 36])
      if (st === 2 && f > 1.43) scatta('alza', [[4.24, 1.45, 1.75], 27, 1.83, .067, 36])
      if (st === 3 && f > 4) {
        scatta('caldo', [[x, 1.23, z], az + 26, 2.07, .07, 36])
        scatta('schiena', [[x, 1.23, z], az + 152, 2.07, .07, 36])
        scatta('mani', [[x, 1.30, z - .17], az - 24, .93, .12, 36])
        if (richieste.length && richieste.every(n => immagini[n])) break
      }
      if (st === 4 && f > 1.3) { scatta('ritorno', [[x, 1.25, z], az - 53, 2.22, .102, 36]); break }
    }
    for (const n of richieste.length ? richieste : ['gancio', 'presa', 'caldo', 'mani', 'ritorno']) if (!immagini[n]) throw Error('Scena mancante ' + n)
    return immagini
  }, scene)
  for (const [nome, dati] of Object.entries(foto)) {
    writeFileSync(cartella + '/' + nome + '.jpg', Buffer.from(dati, 'base64'))
    console.log(nome)
  }
} finally { await b.close() }
