// PORTA=5420 CHROME=… node prove/gara-studio.mjs prove/uscite/gara [porta partenza arrivo]
// La stessa pagina e le stesse inquadrature anche sul server della versione precedente.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'

const [cartella = 'prove/uscite/gara', ...scelti] = process.argv.slice(2)
const viste = {
  porta: {
    telo: [21, 1.14, 1.253, .10, 36],
    snodo: [29, .47, .123, .12, 36, .395],
    manicotto: [-28, .54, 1.45, .082, 34, -.34],
    intera: [13, 3.32, .94, .31, 37],
    piega: [34, 3.3, .92, .17, 37],
    blu: [158, 1.36, 1.27, .23, 36],
    pista: [16, 8, .97, .4, 33],
    lontana: [3, 26, 1, .53, 35],
  },
  partenza: {
    sensore: [32, .49, .505, .094, 35, -.43, .46],
    intera: [17, 1.63, .34, .27, 38, 0, .4],
    aperta: [33, 1.74, .41, .67, 38, 0, .52],
  },
  arrivo: {
    fotocellula: [-47, .48, .973, .048, 37, -.045, .75],
    treppiede: [-67, 1.94, .53, .16, 37, 0, .75],
  },
}
mkdirSync(cartella, { recursive: true })
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true, protocolTimeout: 600000,
  args: ['--use-angle=' + (process.env.ANGOLO || 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
try {
  const page = await browser.newPage()
  await page.setViewport({ width: +(process.env.L || 960), height: +(process.env.A || 640) })
  page.on('pageerror', e => console.error(e))
  await page.goto('http://127.0.0.1:' + (process.env.PORTA || 5410) + '/prove/marche.html?atlante')
  await page.waitForFunction('window.pronto', { timeout: 180000 })
  await page.evaluate(async () => {
    const T = window.THREE
    await import('/src/scena.js')
    const { luceStudio, SOLE } = await import('/prove/luce-studio.js')
    const { Banco } = await import('/src/banco.js')
    const { trame, tipografia } = await import('/src/sostanze.js')
    const { PorteGara } = await import('/src/porte-gara.js')
    const { cancelletto, bacchetta, fotocellula } = await import('/src/archi.js')
    const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    r.setSize(innerWidth, innerHeight)
    r.shadowMap.enabled = true
    r.shadowMap.type = T.PCFShadowMap
    r.toneMapping = T.CustomToneMapping
    r.toneMappingExposure = .76
    document.body.replaceChildren(r.domElement)
    const s = new T.Scene(), c = new T.PerspectiveCamera(40, innerWidth / innerHeight, .016, 500)
    const A = luceStudio({ r, scena: s })
    Object.assign(A.sole.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 })
    A.sole.shadow.normalBias = .004
    A.sole.position.copy(SOLE).multiplyScalar(80)
    await trame().userData.pronto
    const suolo = () => 0
    const terra = new Banco(2)
    terra.con('#e4eaf4', 'neve').griglia(30, 30, (u, v) => [80 * u - 40, 0, 80 * v - 40], { metri: [80,80], rovescia: true })
    s.add(terra.maglia(false))
    const gruppi = { porta: new T.Group(), partenza: new T.Group(), arrivo: new T.Group() }
    s.add(...Object.values(gruppi))
    const gara = new PorteGara(gruppi.porta, suolo)
    const rossa = gara.pianta(0, 0, 0, '#b0201a'), blu = gara.pianta(0, 0, 0, '#1746a8')
    gara.S.apri(gara.serie)
    const B = new Banco(2)
    for (const _ of cancelletto(B, .4)) {}
    gruppi.partenza.add(B.maglia())
    const aste = [-1, 1].map(l => {
      const q = new Banco(2)
      bacchetta(q)
      const m = q.maglia()
      m.position.set(l * .45, .5, .46)
      gruppi.partenza.add(m)
      return m
    })
    const F = new Banco(2)
    fotocellula(F, 0, .75, 1)
    gruppi.arrivo.add(F.maglia())
    tipografia().mappa.needsUpdate = true
    window.foto = (nome, scatto, [az, d, y, dy, campo, x = 0, z = 0]) => {
      for (const [k, g] of Object.entries(gruppi)) g.visible = k === nome
      if (nome === 'porta') {
        const g = scatto === 'lontana' ? 0 : scatto === 'pista' ? 1 : 2
        for (const [i, o] of gara.serie.o.entries()) {
          o.visible = i === g
          o.count = 1
        }
        const q = scatto === 'blu' ? blu : rossa
        q.liv = g
        q.n = 0
        if (scatto === 'piega') {
          gara.colpo(q, 1, .34, -.8, 14)
          for (let i = 0; i < 6; i++) gara.passo(1/60, { x: 9, z: 8 })
        } else {
          q.piega.fill(0)
          q.frusta.fill(0)
        }
        gara.S.tocca(gara.serie, q)
        gara.serie.o[g].geometry.attributes.tintaI.needsUpdate = true
      }
      const t = scatto === 'aperta' ? 1.3 : 0
      aste[0].rotation.y = -t
      aste[1].rotation.y = Math.PI + t
      const a = az * Math.PI / 180
      c.fov = campo
      c.updateProjectionMatrix()
      c.position.set(x + Math.sin(a) * d, y + dy, z + Math.cos(a) * d)
      c.lookAt(x, y, z)
      A.volta.position.copy(c.position)
      r.render(s, c)
      return r.domElement.toDataURL('image/jpeg', .95).split(',')[1]
    }
  })
  for (const nome of scelti.length ? scelti : Object.keys(viste)) {
    for (const [scatto, camera] of Object.entries(viste[nome])) {
      const dati = await page.evaluate((n, k, c) => window.foto(n, k, c), nome, scatto, camera)
      writeFileSync(cartella + '/' + nome + '-' + scatto + '.jpg', Buffer.from(dati, 'base64'))
      console.log(nome, scatto)
    }
  }
} finally { await browser.close() }
