// node prove/striscione-studio.mjs cartella   (server acceso; PORTA, CHROME, ANGOLO) — lo striscione e le bandierine della festa da soli, con poco e con tanto vento
import pptr from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const out = process.argv[2] ?? 'prove/uscite/striscione'; mkdirSync(out, { recursive: true })
const b = await pptr.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 120000, args: ['--no-sandbox', '--use-angle=' + (process.env.ANGOLO || 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: 1100, height: 560 }); p.on('pageerror', (e) => { console.error(e.message); process.exitCode = 1 }); p.on('console', (m) => { if (m.type() === 'error') console.error(m.text().slice(0, 400)) })
  await p.goto('http://127.0.0.1:' + (process.env.PORTA || 5420) + '/prove/marche.html?atlante'); await p.waitForFunction('window.pronto')
  await p.evaluate(async () => {
    document.body.replaceChildren(); const T = window.THREE, { striscione, bandierine } = await import('/src/striscione.js'), { VENTO } = await import('/src/vento.js'); await document.fonts.load('italic 800 80px "Barlow Condensed"')
    const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(innerWidth, innerHeight); r.toneMapping = T.ACESFilmicToneMapping; r.shadowMap.enabled = true; document.body.append(r.domElement)
    const s = new T.Scene(), l = new T.DirectionalLight(0xffefd9, 3.2), k = new T.PerspectiveCamera(40, innerWidth / innerHeight, 0.05, 90); s.background = new T.Color(0x9ebcdf); l.position.set(7, 9, 8); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 }); l.shadow.camera.updateProjectionMatrix(); s.add(l, new T.HemisphereLight(0xebf3ff, 0xdbe6ff, 1.4))
    const G = striscione({ testo: 'APRÈS-SKI', sotto: 'Heute Party · Stimmung bis Liftschluss', largo: 6.6, pali: [[-6, 5.16, 0], [6, 5.16, 0]] }), V = striscione({ testo: 'Familienhütte', sotto: 'Griaß enk · Benvenuti', largo: 3.6, tinte: 'verde', pali: [[-3, 2.6, 0.5], [3, 2.6, 0.5]] }); s.add(G, V)
    const f = bandierine(Array.from({ length: 26 }, (_, i) => ({ p: [-5.4 + i * 0.42, 5.6 - 0.35 * (1 - (1 - i / 12.5) ** 2), 0.3], d: [1, 0], c: new T.Color(['#d8232a', '#1668d0', '#f2b01e', '#10a37f', '#eef1f4'][i % 5]) }))); s.add(f)
    window.vedi = async (da, a, fov, vento, t) => { VENTO.qui = vento; VENTO.brezza = 0.2 + vento * 0.8; for (let i = 0; i < 200; i++) for (const o of [G, V, f]) o.userData.passo(t + i / 60); k.fov = fov; k.position.set(...da); k.lookAt(...a); k.updateProjectionMatrix(); r.render(s, k); return r.domElement.toDataURL('image/jpeg', 0.94).split(',')[1] }
  })
  for (const [n, ...q] of [['calma', [1, 1.7, 9], [0, 3.9, 0], 48, 0, 3], ['vento', [-4, 1.7, 8], [0, 4, 0], 50, 0.9, 7.3], ['vicino', [-3.4, 4.4, 2.1], [-2.6, 4.5, 0], 40, 0.15, 5]]) writeFileSync(`${out}/${n}.jpg`, Buffer.from(await p.evaluate((q) => window.vedi(...q), q), 'base64'))
} finally { await b.close() }
