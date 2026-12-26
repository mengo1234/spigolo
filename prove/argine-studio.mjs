// PORTA=5420 node prove/argine-studio.mjs [cartella] [frontale-2 radente-8 ...]
// Usa /prove/marche.html?atlante del ramo in prova. Nessuna dipendenza dal nuovo modello.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'

const scene = {
  anello: [20, .58, -.52, 1.055, .14, 33],
  sostegno: [29, 6, 0, .74, 1.15, 41, .5],
}
for (const d of [2, 8, 40]) {
  scene['frontale-' + d] = [20, d, 0, d > 2 ? .72 : .6, d * .12, d === 2 ? 43 : 32]
  scene['radente-' + d] = [20, d, -1.18, .72, d * .12, d === 2 ? 41 : 31]
}
for (let i = 0; i <= 8; i++) {
  const d = 2 + i * 1.8
  scene['passaggio-' + i] = [20, d, -.83, .8, Math.min(.9, d * .23), 44]
}
const [cartella = 'prove/uscite/argine', ...scelte] = process.argv.slice(2)
const nomi = scelte.length ? scelte : Object.keys(scene).slice(0, 8)
if (cartella === '--elenca') { console.log(Object.keys(scene).join(' ')); process.exit(0) }
for (const n of nomi) if (!Object.hasOwn(scene, n)) throw Error('Vista sconosciuta ' + n)
mkdirSync(cartella, { recursive: true })
const E = process.env
const browser = await puppeteer.launch({
  executablePath: E.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true, protocolTimeout: 300000,
  args: ['--no-sandbox', '--use-angle=' + (E.ANGOLO || 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
try {
  const p = await browser.newPage(), errori = []
  p.on('pageerror', e => errori.push(e.stack || e.message))
  p.on('console', m => { if (m.type() === 'error' && !m.text().includes('Failed to load resource')) errori.push(m.text()) })
  await p.setViewport({ width: +(E.L || 960), height: +(E.A || 640) })
  await p.goto('http://127.0.0.1:' + (E.PORTA || 5420) + '/prove/marche.html?atlante')
  await p.waitForFunction('window.pronto')
  await p.evaluate(async livello => {
    const base = document.createElement('base')
    base.href = location.origin + '/'
    document.head.prepend(base)
    document.body.replaceChildren()
    const T = window.THREE
    const { Aperto, Piste, scaricaRacines } = await import('/src/aperto.js')
    const { Paesaggio } = await import('/src/paesaggio.js')
    const { posaRifugi } = await import('/src/paese.js')
    const { metti } = await import('/src/qualita.js')
    metti(livello)
    const { M, vicino, bosco, paesaggio } = await scaricaRacines()
    const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    r.setSize(innerWidth, innerHeight)
    r.toneMapping = T.ACESFilmicToneMapping
    r.shadowMap.enabled = true
    r.shadowMap.type = T.PCFShadowMap
    r.debug.onShaderError = (g, programma, v, f) => {
      throw Error([g.getProgramInfoLog(programma), g.getShaderInfoLog(v), g.getShaderInfoLog(f)].join('\n'))
    }
    const scena = new T.Scene(), camera = new T.PerspectiveCamera(42, innerWidth / innerHeight, .045, 260)
    scena.background = new T.Color(0x9ebcdf)
    const sole = new T.DirectionalLight(0xffefd9, 3.5)
    sole.castShadow = true
    sole.shadow.mapSize.set(2048, 2048)
    sole.shadow.normalBias = .006
    sole.shadow.bias = -.00004
    scena.add(sole, sole.target, new T.HemisphereLight(0xe4efff, 0xdbe6ff, 1.6))
    const impianti = M.impianti.map(d => {
      const x = d.monte[0] - d.valle[0], z = d.monte[1] - d.valle[1], L = Math.hypot(x, z)
      return { ...d, L, ux: x / L, uz: z / L }
    })
    const ap = Object.assign(Object.create(Aperto.prototype), {
      M, q: vicino, selva: bosco, piste: new Piste(M.piste), _p: {}, scena, impianti
    })
    const pa = ap.paesaggio = new Paesaggio(ap, paesaggio)
    ap.piazzaAnnessi(); posaRifugi(M.rifugi)
    for (const _ of pa.ricuci()) void _
    ap.spiana(); pa.scava()
    pa.lago()
    const g = new T.PlaneGeometry(230, 190, 460, 380).rotateX(-Math.PI / 2)
    g.translate(...[pa.centro[0], 0, pa.centro[1]])
    const a = g.attributes.position
    for (let i = 0; i < a.count; i++) a.setY(i, ap.altezza(a.getX(i), a.getZ(i)))
    g.computeVertexNormals()
    const neve = new T.Mesh(g, new T.MeshStandardMaterial({ color: 0xd9e4f0, roughness: .93 }))
    neve.receiveShadow = true
    scena.add(neve)
    const pali = pa.contorno.map(([x, z]) => {
      const u = x - pa.centro[0], v = z - pa.centro[1], s = 4.2 / Math.hypot(u, v)
      return new T.Vector3(x + s*u, ap.altezza(x + s*u, z + s*v), z + s*v)
    })
    window.vedi = ([i, d, angolo, h, su, fov, t = 0]) => {
      const dal = pali[i], al = pali[i + 1]
      const verso = al.clone().sub(t ? dal : pali[i - 1]).setY(0).normalize()
      const a = dal.clone().lerp(al, t)
      a.y = ap.altezza(a.x, a.z) + h
      camera.fov = fov
      camera.updateProjectionMatrix()
      camera.position.copy(a).addScaledVector(verso, d * Math.sin(angolo))
      camera.position.addScaledVector(new T.Vector3(-verso.z, 0, verso.x), d * Math.cos(angolo))
      camera.position.y += su
      camera.position.y = Math.max(camera.position.y, ap.altezza(camera.position.x, camera.position.z) + .42)
      camera.lookAt(a)
      sole.target.position.copy(a); sole.position.copy(a).add(new T.Vector3(-14, 16, -3))
      const q = Math.max(3, d)
      Object.assign(sole.shadow.camera, { left: -q, right: q, top: q, bottom: -q, far: 75 })
      sole.shadow.camera.updateProjectionMatrix()
      r.render(scena, camera)
      return r.domElement.toDataURL('image/jpeg', .96).split(',')[1]
    }
  }, E.QUALITA || 'ultra')
  for (const n of nomi) {
    const b64 = await p.evaluate(q => window.vedi(q), scene[n])
    if (errori.length) throw Error(errori.join('\n'))
    writeFileSync(cartella + '/' + n + '.jpg', Buffer.from(b64, 'base64'))
    console.log(n)
  }
} finally { await browser.close() }
