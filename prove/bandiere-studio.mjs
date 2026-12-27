// node prove/bandiere-studio.mjs cartella   (server acceso; PORTA, CHROME, ANGOLO) — le bandiere da sole: calma, brezza, bufera
import pptr from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const out = process.argv[2] ?? 'prove/uscite/bandiere'; mkdirSync(out, { recursive: true })
const b = await pptr.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 120000, args: ['--no-sandbox', '--use-angle=' + (process.env.ANGOLO || 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: 1400, height: 560 }); p.on('pageerror', (e) => { console.error(e.message); process.exitCode = 1 }); p.on('console', (m) => { if (m.type() === 'error') console.error(m.text().slice(0, 900)) })
  await p.goto('http://127.0.0.1:' + (process.env.PORTA || 5420) + '/prove/marche.html?atlante'); await p.waitForFunction('window.pronto')
  await p.evaluate(async () => {
    document.body.replaceChildren(); const T = window.THREE, { drappi, ariaDrappi } = await import('/src/bandiere.js')
    const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(innerWidth, innerHeight); r.toneMapping = T.ACESFilmicToneMapping; r.shadowMap.enabled = true; document.body.append(r.domElement)
    const s = new T.Scene(), l = new T.DirectionalLight(0xffefd9, 3.2), k = new T.PerspectiveCamera(40, innerWidth / innerHeight, 0.05, 90); s.background = new T.Color(0x9ebcdf); l.position.set(7, 9, 8); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12 }); l.shadow.camera.updateProjectionMatrix(); s.add(l, new T.HemisphereLight(0xebf3ff, 0xdbe6ff, 1.4))
    const L = [...['tirolo', 'italia', 'sudtirolo'].map((d, i) => ({ p: [-9 + i * 2.7, 4, 0], w: 1.6, h: 1.05, d })), ...['europa', 'austria', 'germania', 'svizzera'].map((d, i) => ({ p: [0.2 + i * 2.2, 4.6, 0], w: 1.25, h: 3.5, d, braccio: true, giro: -0.3 }))], m = new T.MeshStandardMaterial({ color: 0xc8ccd0, metalness: 0.4, roughness: 0.4 })
    for (const q of L) { const o = new T.Mesh(new T.CylinderGeometry(0.035, 0.05, 5, 14).translate(q.p[0] - 0.06, 2.3, q.p[2]), m); o.castShadow = true; s.add(o) } const G = drappi(L), passo = G.onBeforeRender; G.onBeforeRender = () => {}; s.add(G); void passo
    const neve = new T.Mesh(new T.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0xe9eff7, roughness: 0.95 })); neve.receiveShadow = true; s.add(neve)
    window.vedi = (da, a, fov, x, y, t) => { ariaDrappi.aria.value.set(x, y); ariaDrappi.tempo.value = t; k.fov = fov; k.position.set(...da); k.lookAt(...a); k.updateProjectionMatrix(); r.render(s, k); return r.domElement.toDataURL('image/jpeg', 0.94).split(',')[1] }
  })
  for (const [n, ...q] of [['calma', [-1, 1.8, 11], [-1, 2.9, 0], 42, 0, 0, 3], ['brezza', [-1, 1.8, 11], [-1, 2.9, 0], 42, 0.45, 0.1, 5], ['bufera', [-1, 1.8, 11], [-1, 2.9, 0], 42, 1, 0.9, 7.3], ['vicino', [-7.8, 2.6, 4], [-7, 3.5, 0], 50, 0.7, 0.2, 9]]) writeFileSync(`${out}/${n}.jpg`, Buffer.from(await p.evaluate((q) => window.vedi(...q), q), 'base64'))
} finally { await b.close() }
