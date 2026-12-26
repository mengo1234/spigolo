// PORTA=5420 CHROME=… node prove/imbarco-studio.mjs prove/uscite/impianti [blosegg enzian cabina]
// Per il confronto si lancia lo stesso file puntando Vite ai due rami, uno alla volta.
// CODA=1 guarda chi aspetta (non chi sale), a tempi diversi.
// FOTOGRAMMI=12 per una sequenza continua. STAZIONI=1 aggiunge gli edifici alla linea di prova.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'

const [cartella = 'prove/uscite/impianti', ...nomi] = process.argv.slice(2)
mkdirSync(cartella, { recursive: true })
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true, protocolTimeout: 300000,
  args: ['--use-angle=' + (process.env.ANGOLO ?? 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
try {
  const p = await browser.newPage()
  const errori = []
  p.on('pageerror', e => errori.push(e.message))
  p.on('console', m => {
    if (m.type() === 'error' && !m.text().includes('Failed to load resource') || /\[(imbarco|folla)\]/.test(m.text())) errori.push(m.text())
  })
  await p.setViewport({ width: +(process.env.L || 600), height: +(process.env.A || 400) })
  // Questa pagina espone Three su entrambi i rami senza avviare il mondo né creare un renderer.
  await p.goto('http://127.0.0.1:' + (process.env.PORTA || 5410) + '/prove/marche.html?atlante')
  await p.waitForFunction('window.pronto')
  await p.evaluate(async conStazioni => {
    document.body.replaceChildren()
    const T = window.THREE
    const { Impianti, inStazione } = await import('/src/impianti.js')
    const { folla } = await import('/src/folla.js')
    const { apriOfficina } = await import('/src/officina.js')
    const { materiaGente } = await import('/src/attrezzi-gente.js')
    apriOfficina()
    await Promise.all([folla(), materiaGente().userData.pronta])
    const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    r.setSize(innerWidth, innerHeight)
    r.toneMapping = T.ACESFilmicToneMapping
    r.shadowMap.enabled = true
    r.shadowMap.type = T.PCFShadowMap
    const gl = r.getContext()
    r.debug.onShaderError = (g, programma, v, f) => {
      throw Error([g.getProgramInfoLog(programma), g.getShaderInfoLog(v), g.getShaderInfoLog(f)].join('\n'))
    }
    const scena = new T.Scene(), camera = new T.PerspectiveCamera(33, innerWidth / innerHeight, .06, 42)
    scena.background = new T.Color(0x9db8d3)
    const sole = new T.DirectionalLight(0xffefd7, 3.2)
    sole.castShadow = true
    sole.shadow.mapSize.set(768, 768)
    Object.assign(sole.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, far: 32 })
    sole.shadow.camera.updateProjectionMatrix()
    sole.shadow.normalBias = .018
    sole.shadow.bias = -.00024
    const neve = new T.Mesh(new T.PlaneGeometry(64, 64), new T.MeshStandardMaterial({ color: 0xe7eef6, roughness: .92 }))
    neve.rotation.x = -Math.PI / 2
    neve.receiveShadow = true
    scena.add(sole, sole.target, neve, new T.HemisphereLight(0xc3d8f8, 0xdbe3ed, 1.65))
    const impianti = new Impianti(scena, () => 0)
    const L = 150, linee = { blosegg: ['Blosegg', 2], enzian: ['Enzian', 8], cabina: ['Racines-Giovo', 8] }
    let gruppo
    window.prepara = async id => {
      if (gruppo) scena.remove(gruppo)
      gruppo = new T.Group()
      scena.add(gruppo)
      const [nome, posti] = linee[id], cabina = id === 'cabina'
      const imp = {
        nome, posti, L, sempre: window.piena, tipo: cabina ? 'cabinovia' : 'seggiovia', pali: [],
        punto: s => [0, s], giro: () => 0, suolo: () => 0, quota: () => inStazione(imp),
        proietta: (x, z) => [Math.max(0, Math.min(L, z)), x],
      }
      impianti.monta(imp, gruppo)
      if (conStazioni) for (const capo of ['valle', 'monte']) gruppo.add(impianti.posaStazione(imp, capo))
      else if (id === 'enzian') imp.nastro = { y: 0, zN: 7.4 }
      await folla()
      if (!imp.vivi || !imp.gente.length) throw Error('Figuranti assenti su ' + nome)
      await imp.vivi.pronti
      if (cabina && imp.vivi.piedi.length !== 8) throw Error('Camminate incomplete')
      const fila = imp.vivi.gente[0], K = imp.corsa, m = new T.Matrix4()
      let ombra = 0, colore = 0
      if (fila) {
        fila.onBeforeShadow = () => ombra++
        fila.onBeforeRender = () => colore++
      }
      let prima
      window.scatta = (valle, dt, misura) => {
        const s = cabina ? (valle ? -.2 : L - 1.2) : (valle ? Math.max(.5, K.da) : Math.min(L - .5, K.a))
        const t = K.T + K.quando(s - K.da) - (cabina ? 0 : K.ogni) + dt
        const x = cabina ? 3.45 : posti === 2 ? 2.5 : 3.4, mira = s + (cabina ? 1.05 : .06) * (valle ? -1 : 1)
        const bersaglio = new T.Vector3(x, cabina ? 1.1 : .97, mira)
        camera.position.copy(bersaglio).add(new T.Vector3(...(cabina ? [5.45, .68, 1.48] : posti === 2 ? [2.78, .35, 3.06] : [3.05, .56, 4.12])))
        camera.lookAt(bersaglio)
        sole.position.copy(bersaglio).add(new T.Vector3(7, 8, 5))
        sole.target.position.copy(bersaglio)
        neve.position.z = s
        impianti.guarda(camera)
        // Un solo tratto di fune sulla scena. Il calcolo di tutte le istanze rimane quello del gioco.
        impianti.davanti = (x, y, z) => x > 0 && Math.abs(z - s) < 5
        impianti.muoviLinea(imp, ...camera.position.toArray(), t)
        if (!conStazioni) imp.vivi.addetto.visible = false
        const su = [...imp.veicoli, ...imp.gente, ...imp.vivi.gente]
        for (const o of su) for (let k = 0; k < o.count; k++) {
          o.getMatrixAt(k, m)
          if (!m.elements.every(Number.isFinite)) throw Error('Istanza non valida su ' + nome)
        }
        if (!imp.veicoli[0].count) throw Error('Manca il veicolo a ' + dt)
        r.render(scena, camera)
        if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw Error('Errore WebGL su ' + nome)
        for (const q of r.info.programs) if (!gl.getProgramParameter(q.program, gl.LINK_STATUS)) throw Error('Programma non collegato su ' + nome)
        if (fila?.visible && (!ombra || !colore)) throw Error('Disegno incompleto della fila')
        const dati = { dt, file: fila?.count, aPiedi: imp.vivi.piedi.filter(o => o.visible).length, aBordo: imp.gente.at(-1).count, triangoli: r.info.render.triangles }
        if (misura) {
          const pixel = new Uint8Array(innerWidth * innerHeight * 4)
          gl.readPixels(0, 0, innerWidth, innerHeight, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
          if (dt < 0) prima = pixel
          else {
            let differenza = 0
            for (let i = 0; i < pixel.length; i++) differenza += Math.abs(pixel[i] - prima[i])
            dati.saltoRGB = +(differenza / (innerWidth * innerHeight * 3)).toFixed(3)
          }
        }
        return [r.domElement.toDataURL('image/jpeg', .94).split(',')[1], dati]
      }
      window.coda = (t) => {
        const s = Math.max(.5, K.da), b = new T.Vector3(cabina ? 3.45 : posti === 2 ? 2.5 : 3.4, 1.05, s - 5)
        camera.position.set(b.x + 5.2, 1.7, b.z + 6.5); camera.lookAt(b); sole.position.set(b.x + 7, 9, b.z - 5); sole.target.position.copy(b); neve.position.z = s
        impianti.guarda(camera); impianti.davanti = (x, y, z) => x > 0 && Math.abs(z - s) < 14; impianti.muoviLinea(imp, ...camera.position.toArray(), K.T + t); r.render(scena, camera)
        return r.domElement.toDataURL('image/jpeg', .94).split(',')[1]
      }
      return { nome, attributi: fila && Object.keys(fila.geometry.attributes).length + 4, limite: gl.getParameter(gl.MAX_VERTEX_ATTRIBS) }
    }
  }, process.env.STAZIONI === '1')
  if (process.env.CODA) await p.evaluate(() => { window.piena = true })
  const fps = Number(process.env.FOTOGRAMMI || 0)
  for (const id of nomi.length ? nomi : ['blosegg', 'enzian', 'cabina']) {
    console.log(await p.evaluate(id => window.prepara(id), id))
    if (process.env.CODA) { for (const t of [20, 21.2, 22.4, 23.6, 24.8, 26]) { writeFileSync(cartella + '/' + id + '-coda-' + t + '.jpg', Buffer.from(await p.evaluate((q) => window.coda(q), t), 'base64')); if (errori.length) throw Error(errori.join('\n')) } continue }
    for (const valle of [true, false]) {
      const nome = id + (valle ? '-valle' : '-monte')
      const confine = .001
      const pose = id === 'cabina' ? [3.3, 1.64, .48] : (valle ? [.83, .29] : [1.32, .51])
      const tempi = [-confine, confine, ...pose.map(t => valle ? -t : t)]
      if (fps) for (let i = 1; i < pose[0] * fps; i++) tempi.push((valle ? -i : i) / fps)
      tempi.sort((a, b) => a - b)
      const dati = []
      for (const [i, dt] of tempi.entries()) {
        const [foto, misure] = await p.evaluate((v, d, m) => window.scatta(v, d, m), valle, dt, Math.abs(dt) === confine)
        if (errori.length) throw Error(errori.join('\n'))
        writeFileSync(cartella + '/' + nome + '-' + String(i).padStart(3, '0') + '.jpg', Buffer.from(foto, 'base64'))
        dati.push(misure)
      }
      console.log(nome, dati)
      writeFileSync(cartella + '/' + nome + '.json', JSON.stringify(dati, null, 2))
    }
  }
} finally { await browser.close() }
