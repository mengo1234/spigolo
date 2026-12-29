// La neve caduta dai tetti (src/caduta-tetti.js) da vicino, in uno studio: sole radente, muro dietro. PORTA=5412 CHROME=… node prove/caduta-studio.mjs cartella
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const cartella = process.argv[2] ?? 'prove/uscite/caduta'; mkdirSync(cartella, { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME, headless: true, protocolTimeout: 120000, args: ['--no-sandbox', '--use-angle=' + (process.env.ANGOLO || 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(), guai = []; await p.setViewport({ width: 1280, height: 620 }); p.on('pageerror', (e) => guai.push(e)); p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) console.error(m.text().slice(0, 600)) })
  await p.goto(`http://127.0.0.1:${process.env.PORTA || 5420}/prove/marche.html?atlante`); await p.waitForFunction('window.pronto')
  await p.evaluate(async (livello) => {
    const base = document.createElement('base'); base.href = location.origin + '/'; document.head.prepend(base); document.body.replaceChildren()
    const T = window.THREE, { cadutaAPassi, CADUTA } = await import('/src/caduta-tetti.js'), { LUCE } = await import('/src/luce.js'); if (livello === 'ultra') Object.assign(CADUTA, { passo: 0.1, blocchi: 7, tondi: 3 })
    const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(innerWidth, innerHeight); r.shadowMap.enabled = true; r.toneMapping = T.CustomToneMapping; r.toneMappingExposure = 0.9; document.body.append(r.domElement)
    const s = new T.Scene(), l = new T.DirectionalLight(0xfff0dc, 3.2), k = new T.PerspectiveCamera(46, innerWidth / innerHeight, 0.1, 200); s.background = new T.Color(0x9fb8d8); s.add(new T.HemisphereLight(0xa9c4ee, 0xc8d0dc, 0.9))
    LUCE.uSchermo.value.set(innerWidth, innerHeight); l.position.set(-14, 7, 9); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, far: 40 })
    const suolo = new T.Mesh(new T.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0xe0e4ea, roughness: 0.9 })), muro = new T.Mesh(new T.BoxGeometry(14, 6, 0.4), new T.MeshStandardMaterial({ color: 0xcbb79a, roughness: 0.95 })); suolo.receiveShadow = muro.receiveShadow = true; muro.position.set(0, 3, -1.3); s.add(suolo, muro, l)
    const g = cadutaAPassi({ x: 0, y: 0, z: 0 }, [[[-5, 0], [5, 0, { q: 2.2, u: [0, 1] }]]], (x, z) => ({ X: x, Z: z, y: 0, pestata: 0, dt: z + 1.1, strada: false })); let q = g.next(); while (!q.done) q = g.next(); const M = q.value; M.castShadow = true; s.add(M)
    window.tri = M.geometry.index.count / 3; window.vedi = (da, a) => { k.position.set(...da); k.lookAt(...a); for (let i = 0; i < 2; i++) r.render(s, k); return r.domElement.toDataURL('image/jpeg', 0.93).split(',')[1] }
  }, process.env.LIVELLO)
  for (const [n, da, a] of [['lato', [-4.5, 1.7, 4.6], [0.4, 0.3, 0.2]], ['vicino', [1.6, 1.2, 3.1], [0.4, 0.25, 0.4]]]) { writeFileSync(`${cartella}/${n}.jpg`, Buffer.from(await p.evaluate((x, y) => window.vedi(x, y), da, a), 'base64')); if (guai.length) throw guai[0] }
  console.log('triangoli in dieci metri di gronda:', await p.evaluate('window.tri'))
} finally { await b.close() }
