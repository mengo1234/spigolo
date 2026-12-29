// PORTA=5420 CHROME=… LIVELLO=ultra node prove/guardrail-studio.mjs prove/uscite/guardrail-dopo
// Stesso script e stesse coordinate sul server del prima. FOTOGRAMMI=24 per il passaggio.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { panorama } from './guardrail-mondo.mjs'

const E = process.env
const [uscita = 'prove/uscite/guardrail', ...solo] = process.argv.slice(2)
mkdirSync(uscita, { recursive: true })
const browser = await puppeteer.launch({
  executablePath: E.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true, protocolTimeout: 300000,
  args: ['--use-angle=' + (E.ANGOLO || 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
try {
  const page = await browser.newPage(), errori = []
  page.on('pageerror', e => errori.push(e.message))
  await page.setViewport({ width: +(E.L || 960), height: +(E.A || 600) })
  await page.goto('http://127.0.0.1:' + (E.PORTA || 5420) + '/prove/marche.html?atlante')
  await page.waitForFunction('window.pronto')
  await page.evaluate(async nome => {
    const base = document.createElement('base')
    base.href = location.origin + '/'
    document.head.prepend(base)
    document.body.replaceChildren()
    const { metti, qualita } = await import('/src/qualita.js')
    metti(nome)
    for (const f of qualita.avvisi()) f()
  }, E.LIVELLO || 'ultra')
  await page.evaluate(panorama, '/src/')
  const viste = await page.evaluate(async n => {
    const { p, altezza, punto, c, s, guardrail } = window.panorama
    const { scorta } = await import('/src/scorta.js')
    const { trame } = await import('/src/sostanze.js')
    const T = window.THREE, scena = new T.Scene(), camera = new T.PerspectiveCamera(42, innerWidth / innerHeight, .035, 180)
    const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    r.setSize(innerWidth, innerHeight)
    r.toneMapping = T.ACESFilmicToneMapping
    r.shadowMap.enabled = true
    r.shadowMap.type = T.PCFShadowMap
    r.debug.onShaderError = (g, programma, v, f) => {
      throw Error([g.getProgramInfoLog(programma), g.getShaderInfoLog(v), g.getShaderInfoLog(f)].join('\n'))
    }
    const o = guardrail(p, -1, altezza, scena), S = scorta(scena)
    scena.add(o)
    const centro = punto(0, -9.2)
    for (let i = 0; i < 80; i++) {
      S.passo(...centro)
      if (!S.coda) break
    }
    if (S.coda) throw Error('Guardrail incompleto')
    await trame().userData.pronto
    const sole = new T.DirectionalLight(0xffeed3, 3.2)
    sole.castShadow = true
    sole.shadow.mapSize.set(2048, 2048)
    sole.shadow.bias = -.00012
    sole.shadow.normalBias = .002
    scena.background = new T.Color(0x9ab8cd)
    scena.add(sole, sole.target, new T.HemisphereLight(0xe4efff, 0xdbe6ff, 1.65))
    const terreno = new T.PlaneGeometry(70, 40, 200, 125)
    const pos = terreno.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const [x, z] = punto(pos.getX(i), -9 - pos.getY(i))
      pos.setXYZ(i, x, altezza(x, z), z)
    }
    terreno.computeVertexNormals()
    const neve = new T.Mesh(terreno, new T.MeshStandardMaterial({ color: 0xd6e0ea, roughness: .93 }))
    neve.receiveShadow = true
    scena.add(neve)
    const viste = {}, aggiungi = (nome, i, h, dx, dy, dz) => {
      const [x, z] = p[i], y = altezza(x, z)
      const mira = new T.Vector3(x + s * .10, y + h, z + c * .10)
      viste[nome] = [mira.clone().add(new T.Vector3(dx * c + dz * s, dy, -dx * s + dz * c)), mira]
    }
    for (const d of [2, 8, 40]) {
      aggiungi('fronte-' + d, 4, .49, -.13 * d, .20 * d, .97 * d)
      aggiungi('radente-' + d, 4, .56, .93 * d, .14 * d, .34 * d)
    }
    aggiungi('dado', 4, .59, .066, .075, -.53)
    aggiungi('staffa', 1, .657, .37, .213, -.53)
    aggiungi('riflesso', 1, .675, -.25, .138, .78)
    aggiungi('piede', 4, .2, .37, .141, -.64)
    aggiungi('terminale', 0, .267, -.86, .325, .715)
    aggiungi('curva', 9, .34, 1.98, 1.12, -1.53)
    for (let k = 0; k < n; k++) {
      const u = -16 + 32 * k / Math.max(1, n - 1), v = -9.2 + Math.max(0, Math.abs(u) - 11) * .5
      const [x, z] = punto(u, v + 1.55), [a, b] = punto(u + .8, v)
      viste['passo-' + String(k).padStart(3, '0')] = [new T.Vector3(x, altezza(x, z) + 1.32, z), new T.Vector3(a, altezza(a, b) + .55, b)]
    }
    window.scatta = nome => {
      const [occhio, mira] = viste[nome]
      camera.position.copy(occhio)
      camera.lookAt(mira)
      if (!nome.startsWith('passo-')) S.ultimo = null
      S.passo(occhio.x, occhio.z)
      const d = Math.max(2.2, Math.min(24, occhio.distanceTo(mira)))
      Object.assign(sole.shadow.camera, { left: -d, right: d, top: d, bottom: -d, near: .1, far: 100 })
      sole.shadow.camera.updateProjectionMatrix()
      sole.target.position.copy(mira)
      sole.position.copy(mira).add(new T.Vector3(22, 30, 18))
      let triangoli = 0, chiamate = 0
      o.traverseVisible(q => {
        if (!q.isMesh) return
        const g = q.geometry
        triangoli += Math.min(g.drawRange.count, (g.index || g.attributes.position).count) / 3
        chiamate++
      })
      r.render(scena, camera)
      const gl = r.getContext()
      if (gl.isContextLost() || gl.getError() || chiamate !== 1) throw Error('Guardrail non visibile o duplicato in ' + nome)
      return [r.domElement.toDataURL('image/jpeg', .96).split(',')[1], { nome, occhio, mira, triangoli, chiamate, scena: { ...r.info.render } }]
    }
    return Object.keys(viste)
  }, +(E.FOTOGRAMMI || 0))
  const dati = []
  for (const nome of solo.length ? solo : viste) {
    const [foto, misure] = await page.evaluate(nome => window.scatta(nome), nome)
    if (errori.length) throw Error(errori.join('\n'))
    writeFileSync(uscita + '/' + nome + '.jpg', Buffer.from(foto, 'base64'))
    dati.push(misure)
    console.log(nome, misure.triangoli, 'triangoli', misure.chiamate, 'chiamate')
  }
  writeFileSync(uscita + '/guardrail.json', JSON.stringify(dati, null, 2))
} finally { await browser.close() }
