// node prove/porte-studio.mjs cartella   (server acceso; PORTA, CHROME, ANGOLO) — il portale e l'uscita di un percorso segreto da soli, sulla neve piatta
import pptr from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const out = process.argv[2] ?? 'prove/uscite/porte'; mkdirSync(out, { recursive: true })
const b = await pptr.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 120000, args: ['--no-sandbox', '--use-angle=' + (process.env.ANGOLO || 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: 1200, height: 760 }); p.on('pageerror', (e) => { console.error(e.message); process.exitCode = 1 }); p.on('console', (m) => { if (m.type() === 'error') console.error(m.text().slice(0, 600)) })
  await p.goto('http://127.0.0.1:' + (process.env.PORTA || 5420) + '/prove/marche.html?atlante'); await p.waitForFunction('window.pronto')
  const conti = await p.evaluate(async () => {
    document.body.replaceChildren(); const T = window.THREE, { portale, uscita } = await import('/src/percorsi-porte.js')
    const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(innerWidth, innerHeight); r.toneMapping = T.ACESFilmicToneMapping; r.shadowMap.enabled = true; document.body.append(r.domElement)
    const s = new T.Scene(), l = new T.DirectionalLight(0xffefd9, 3.2), k = new T.PerspectiveCamera(40, innerWidth / innerHeight, 0.05, 90); s.background = new T.Color(0x9ebcdf); l.position.set(-9, 9, -8); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12 }); l.shadow.camera.updateProjectionMatrix(); s.add(l, new T.HemisphereLight(0xebf3ff, 0xdbe6ff, 1.4))
    const neve = new T.Mesh(new T.PlaneGeometry(120, 120).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0xe9eff7, roughness: 0.95 })); neve.receiveShadow = true; s.add(neve)
    const V = { id: 'lume', nome: 'Via del Lume', colore: '#16a3a0', lunga: 39, P: { mezza: 4 }, posto: (q) => ({ x: 0, z: q, tx: 0, tz: 1 }) }; portale({ V, G: s, altezza: () => 0 }); uscita({ V, G: s, altezza: () => 0 })
    window.vedi = (da, a, fov) => { k.fov = fov; k.position.set(...da); k.lookAt(...a); k.updateProjectionMatrix(); r.render(s, k); return r.domElement.toDataURL('image/jpeg', 0.94).split(',')[1] }; window.vedi([0, 2, -12], [0, 3, 0], 60); return r.info.render.triangles
  }); console.log('triangoli', conti)
  for (const [n, ...q] of [['portale', [-3, 1.8, -11], [0, 3, 0], 50], ['palo', [-2.2, 1.7, -3], [-3.9, 1.6, 0], 50], ['uscita', [-1, 1.8, 24], [1.5, 1.5, 30], 52]]) writeFileSync(`${out}/${n}.jpg`, Buffer.from(await p.evaluate((q) => window.vedi(...q), q), 'base64'))
} finally { await b.close() }
