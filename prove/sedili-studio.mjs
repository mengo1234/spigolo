// Sedili della cabina e delle seggiole, da dentro e da fuori: node prove/sedili-studio.mjs [nome …]   USCITE=cartella
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
const E = process.env, dir = `${E.USCITE ?? 'prove/uscite'}/sedili`, chiesti = process.argv.slice(2), errori = [], t0 = Date.now(); mkdirSync(dir, { recursive: true })
const porta = +(E.PORTA_STUDIO ?? 5481), server = await createServer({ server: { port: porta, strictPort: true, host: '127.0.0.1', fs: { strict: false }, hmr: false, watch: null }, logLevel: 'error' }); await server.listen()
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 240000, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist'] })
const VISTE = {
  'seduto': ['intera', '2', [0.27, -2.62, -0.3], [0.1, -2.78, 0.95], 72], 'in-piedi': ['intera', '4', [0.45, -2.0, -0.55], [-0.1, -2.95, 0.75], 70], 'vuota': ['intera', '', [0.35, -2.05, -0.6], [-0.05, -2.95, 0.8], 66], 'posto': ['intera', '', [0.05, -2.45, 0.1], [0.12, -2.86, 0.9], 50],
  'fianco': ['intera', '', [0.1, -2.3, 0.1], [-0.8, -2.85, 0.8], 50], 'basso': ['intera', '', [0.4, -2.6, -0.5], [-0.1, -3.45, 0.7], 55], 'tu': ['intera', 'tu', [0.75, -2.35, 0.75], [0.2, -2.85, -0.6], 62], 'tu-zaino': ['intera', 'tuzaino', [-0.6, -2.35, 0.7], [0.27, -2.9, -0.6], 62], 'gente-lato': ['intera', '4', [3.4, -2.4, 0.2], [0, -2.75, 0], 40],
  'fuori-1': ['intera', '', [0.35, -2.55, 2.1], [0.05, -2.75, 0.9], 40], 'fuori-3': ['intera', '4', [1.2, -2.0, 3.6], [0, -2.65, 0], 46], 'fuori-10': ['intera', '4', [4, -1.6, 9.2], [0, -2.5, 0], 20], 'fuori-40': ['lontana', '', [16, 0, 36.7], [0, -2.4, 0], 6], 'fuori-40-intera': ['intera', '4', [16, 0, 36.7], [0, -2.4, 0], 6], 'deposito-10': ['deposito', '', [4, -1.6, 9.2], [0, -2.5, 0], 20], 'deposito-3': ['deposito', '', [1.2, -2.0, 3.6], [0, -2.65, 0], 46], 'deposito-23': ['deposito', '', [9, -1, 21], [0, -2.4, 0], 9],
  'calice-dietro': ['Malga Calice', '4', [1.3, -1.9, -3.2], [0, -2.6, 0], 46], 'calice-davanti': ['Malga Calice', '', [0.9, -1.9, 2.8], [0, -2.7, 0], 46], 'saxner-dietro': ['Saxner', '', [1.6, -2.0, -3.4], [0, -2.6, 0], 52], 'enzian-davanti': ['Enzian', '4', [1.2, -1.9, 3.8], [0, -2.7, 0], 56], 'wasserfaller-dietro': ['Wasserfalleralm', '4', [1.6, -2.0, -3.4], [0, -2.6, 0], 52],
}
try {
  const p = await b.newPage(); await p.setViewport({ width: 1100, height: 760 }); p.on('pageerror', (e) => errori.push(String(e.stack ?? e.message).slice(0, 700))); p.on('console', (m) => { if (/GL_INVALID|VALIDATE_STATUS|ERROR:/i.test(m.text())) errori.push(m.text().slice(0, 500)) })
  await p.goto(`http://127.0.0.1:${porta}/prove/sedili-studio.html`); await p.waitForFunction('window.pronto', { timeout: 150000, polling: 200 })
  for (const [n, v] of Object.entries(VISTE)) if (!chiesti.length || chiesti.includes(n)) writeFileSync(`${dir}/${n}.jpg`, Buffer.from(await p.evaluate((v) => window.scatta(...v), v), 'base64'))
  if (!chiesti.length) { await p.setViewport({ width: 1920, height: 1080 }); await p.evaluate(() => window.scatta('intera', '', [0, -1.5, 7], [0, -2.6, -3], 45)); console.log('dodici cabine intere, ms', await p.evaluate(() => window.costo())) }
} catch (e) { errori.push(String(e.stack ?? e).slice(0, 700)) } finally { await b.close(); await server.close() }
console.log(errori.length ? 'ERRORI\n' + errori.join('\n') : `nessun errore, ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exit(errori.length ? 1 : 0)
