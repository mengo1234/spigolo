// Filma cadute, fughe, reazioni e ferite. node prove/crudo.mjs cartella scena [scena…]   (server acceso; PORTA, CHROME, ANGOLO, LATO, ALTO). Le scene: prove/crudo-scene.js
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const [, , dir = 'prove/uscite', ...nomi] = process.argv, W = +(process.env.LATO ?? 640), H = +(process.env.ALTO ?? W); mkdirSync(dir, { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(), t0 = Date.now(); await p.setViewport({ width: W, height: H, deviceScaleFactor: +(process.env.DENSO ?? 1) }); p.on('console', (m) => (m.type() === 'log' || !/GPU stall|404|vite|non-indexed/.test(m.text())) && console.log(m.type(), m.text().slice(0, 900))); p.on('pageerror', (e) => console.log('ERR', (e.stack ?? e.message).split('\n').slice(0, 4).join(' | '))); p.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 300)))
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("window.__s?.scena?.mondo && document.body.dataset.schermo==='casa' && document.body.dataset.vivo", { timeout: 120000 })
await p.evaluate(() => { __s.scena.bloccaQualita = true; document.getElementById('giretto').click() }); await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.gente?.pronti", { timeout: 300000 })
await p.exposeFunction('salva', (n, u) => { writeFileSync(`${dir}/${n}.jpg`, Buffer.from(u.split(',')[1], 'base64')); console.log(n, ((Date.now() - t0) / 1000).toFixed(0) + 's') }); await p.exposeFunction('schermata', async (n) => { await p.screenshot({ path: `${dir}/${n}.jpg`, type: 'jpeg', quality: 90 }) })
await p.evaluate(async (nomi) => { const { SCENE } = await import('/prove/crudo-scene.js'); await SCENE(nomi) }, nomi).catch((e) => console.log('FERMO', e.message.slice(0, 700)))
await b.close()
