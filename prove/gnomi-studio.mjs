// PORTA=5420 CHROME=… node prove/gnomi-studio.mjs cartella [ultra|alta|media|leggera]
// Lo stesso script sulla copia precedente e su quella nuova. Non richiede esportazioni di prova.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const [dir = 'prove/uscite/gnomi', livello = 'ultra'] = process.argv.slice(2)
mkdirSync(dir, { recursive: true })
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true, protocolTimeout: 240000,
  args: ['--use-angle=' + (process.env.ANGOLO ?? 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
try {
  const page = await browser.newPage(), errori = []
  page.on('pageerror', e => errori.push(e.message))
  page.on('console', m => { if (m.type() === 'error' && !m.text().includes('404')) errori.push(m.text()) })
  await page.setViewport({ width: +(process.env.L ?? 880), height: +(process.env.A ?? 690) })
  await page.goto('http://127.0.0.1:' + (process.env.PORTA ?? 5410) + '/prove/persone-studio.html')
  await page.waitForFunction('window.pronto', { timeout: 240000 })
  await page.evaluate(async livello => {
    const { THREE: T, s, r, c } = ST
    const base = document.createElement('base')
    base.href = location.origin + '/'
    document.head.prepend(base)
    const { creaBosco } = await import('/src/bosco-segreto.js')
    const { metti, qualita } = await import('/src/qualita.js')
    metti(livello)
    if (qualita.nome !== livello) throw Error(livello)
    const sole = s.children.find(o => o.isDirectionalLight)
    sole.position.set(-4, 4, 6)
    sole.shadow.normalBias = .008; sole.shadow.bias = -.00012
    c.near = .025
    window.fotografa = (progressiva, k) => {
      // La funzione di gioco genera tutti i pezzi del sentiero. Portiamo all'origine
      // soltanto la casa richiesta, con lo stesso giro frontale e la scala originale.
      const G = new T.Group()
      const V = { id: 'gnomi', tipo: 'bosco', P: { mezza: 4 }, lunga: 440,
        centro: [330, 0], raggio: 180, ostacoli: [], monete: [],
        posto(s, l) {
          const lato = Math.sign(l) || 1, m = Math.hypot(1, .7)
          const qui = s === progressiva && Math.abs(Math.abs(l) - 7.6) < .001
          return { x: qui ? 0 : 330 + l, z: qui ? 0 : s, tx: lato / m, tz: -.7 / m }
        } }
      creaBosco({ V, G, altezza: () => 0 })
      if (!V.ostacoli.some(([x, z, r]) => x === 0 && z === 0 && Math.abs(r - k * 1.9) < .001)) throw Error('Casa assente')
      s.add(G)
      const viste = [
        ['2', [0, .79 * k, .94 * k], -14, 2, .15, 48],
        ['8', [0, 1.65 * k, 0], -24, 8, .055, 34],
        ['40', [0, 1.6 * k, 0], -24, 40, .025, 28],
        ['finestra', [-.57 * k, 1.02 * k, .66 * k], -51, 2, .09, 37],
        ['tetto', [.15 * k, 2.26 * k, .22 * k], 38, 4, .45, 37],
      ]
      const scatti = []
      for (const [nome, mira, az, d, alzo, fov] of viste) {
        const a = az * Math.PI / 180
        c.fov = fov; c.updateProjectionMatrix()
        c.position.set(Math.sin(a) * Math.cos(alzo), Math.sin(alzo), Math.cos(a) * Math.cos(alzo))
          .multiplyScalar(d).add(new T.Vector3(...mira))
        c.lookAt(...mira)
        r.render(s, c)
        scatti.push([nome, r.domElement.toDataURL('image/jpeg', .96).split(',')[1]])
      }
      s.remove(G); G.traverse(o => o.geometry?.dispose())
      return scatti
    }
  }, livello)
  for (const [s, k] of [[106, 1], [182, 1.15], [310, .95]]) {
    const foto = await page.evaluate((s, k) => fotografa(s, k), s, k)
    assert.deepEqual(errori, [])
    for (const [nome, dati] of foto) writeFileSync(dir + '/ceppo-' + s + '-' + nome + '.jpg', Buffer.from(dati, 'base64'))
    console.log(s, livello, foto.length, 'foto')
  }
} finally { await browser.close() }
