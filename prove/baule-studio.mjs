// PORTA=5420 CHROME=… node prove/baule-studio.mjs prove/uscite/baule
// Il medesimo script serve su main e sul ramo di lavoro.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'

const dir = process.argv[2] || 'prove/uscite/baule'
const E = process.env
mkdirSync(dir, { recursive: true })
const browser = await puppeteer.launch({ executablePath: E.CHROME, headless: true, protocolTimeout: 300000,
  args: ['--no-sandbox', '--use-angle=' + (E.ANGOLO || 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
try {
  const p = await browser.newPage(), errori = []
  p.on('pageerror', e => errori.push(e.message))
  p.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errori.push(m.text()) })
  await p.setViewport({ width: +(E.L || 1100), height: +(E.A || 750) })
  await p.goto('http://127.0.0.1:' + (E.PORTA || 5420) + '/prove/marche.html?atlante')
  await p.waitForFunction('window.pronto')
  await p.evaluate(async () => {
    const base = document.createElement('base')
    base.href = location.origin + '/'
    document.head.prepend(base)
    const T = window.THREE
    const { uscita, Zampillo } = await import('/src/percorsi-porte.js')
    const { luceStudio } = await import('/prove/luce-studio.js')
    const { metti } = await import('/src/qualita.js')
    metti('ultra')
    const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    r.setSize(innerWidth, innerHeight)
    r.shadowMap.enabled = true
    const scena = new T.Scene(), { sole } = luceStudio({ r, scena })
    const camera = new T.PerspectiveCamera(42, innerWidth / innerHeight, .025, 200)
    const suolo = new T.Mesh(new T.PlaneGeometry(125, 125), new T.MeshStandardMaterial({ color: '#b0c5de' }))
    suolo.rotation.x = -Math.PI / 2
    suolo.receiveShadow = true
    scena.add(suolo)
    const V = { lunga: 40, P: { mezza: 4 }, nascosta: true, posto: () => ({ x: -3.9, z: -1.6, tx: 0, tz: 1 }) }
    uscita({ V, G: scena, altezza: () => 0 })
    if (V.baule.some((x, i) => Math.abs(x - (i === 2 ? .7 : 0)) > 1e-6)) throw Error('origine del premio')
    const z = new Zampillo(scena)
    const a = Math.random
    try {
      let i = 1
      Math.random = () => (++i * .61803398875) % 1
      z.parti(V.baule)
    } finally { Math.random = a }
    sole.position.set(-5, 6, -8)
    Object.assign(sole.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: .5, far: 30 })
    sole.shadow.camera.updateProjectionMatrix()
    sole.shadow.normalBias = .002
    window.vedi = ([x, y, d, h, tempo]) => {
      z.o.visible = !!tempo
      if (tempo) { z.t = 0; z.passo(tempo, { x: 0, z: -4, y: 0 }) }
      camera.position.set(x, y, d)
      camera.lookAt(0, h, 0)
      camera.updateMatrixWorld()
      r.render(scena, camera)
      const gl = r.getContext()
      if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw Error('WebGL')
      return { foto: r.domElement.toDataURL('image/jpeg', .95).split(',')[1], triangoli: r.info.render.triangles }
    }
  })
  const viste = { fronte: [.165, 1.41, -2.04, .63], fianco: [-2.12, 1.42, -.5, .61],
    oro: [-.37, 1.3, -.75, .59], gioco: [-3.6, 2.45, -7, .67], lontano: [-18, 8, -35, .69],
    volo: [-1.4, 1.81, -2.32, 1.47, .28], raccolta: [-.35, 1.67, -4.4, 1.6, 1.23] }
  for (const [nome, dati] of Object.entries(viste)) {
    const { foto, triangoli } = await p.evaluate(v => window.vedi(v), dati)
    if (errori.length) throw Error(errori.join('\n'))
    writeFileSync(dir + '/' + nome + '.jpg', Buffer.from(foto, 'base64'))
    console.log(nome, triangoli, 'triangoli')
  }
} finally { await browser.close() }
