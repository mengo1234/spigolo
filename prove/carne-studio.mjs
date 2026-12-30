// Pacchi, tagli e coltello: da sopra, da un palmo, in ombra, e quanto costano: node prove/carne-studio.mjs [pacco0 …]
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
const E = process.env, dir = `${E.USCITE ?? 'prove/uscite'}/carne`, chiesti = process.argv.slice(2), errori = [], t0 = Date.now(); mkdirSync(dir, { recursive: true })
const porta = +(E.PORTA_STUDIO ?? 5479), server = await createServer({ server: { port: porta, strictPort: true, host: '127.0.0.1', fs: { strict: false }, hmr: false, watch: null }, logLevel: 'error' }); await server.listen()
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 240000, args: ['--no-sandbox', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: 900, height: 700 }); p.on('pageerror', (e) => errori.push(String(e.stack ?? e.message).slice(0, 700))); p.on('console', (m) => { if (/GL_INVALID|VALIDATE_STATUS|ERROR:/i.test(m.text())) errori.push(m.text().slice(0, 500)) })
  await p.goto(`http://127.0.0.1:${porta}/prove/carne-studio.html`); await p.waitForFunction('window.pronto', { timeout: 150000, polling: 200 })
  for (const id of ['pacco0', 'pacco1', 'taglio0', 'taglio1', 'taglio2', 'chiuso', 'aperto']) { if (chiesti.length && !chiesti.includes(id)) continue; const y = id === 'aperto' ? 0.09 : 0.025, lama = id === 'aperto' || id === 'chiuso', V = { intero: [[0.22, y + 0.38, 0.52], [0, y, 0], lama ? 24 : 38], vicino: [[0.12, y + 0.13, 0.24], [0, y, 0], lama ? 32 : 36], fianco: [[-0.42, y + 0.09, 0.18], [0, y, 0], lama ? 24 : 34] }
    for (const o of [false, true]) { await p.evaluate((id, o) => window.metti(id, o), id, o); for (const [n, v] of Object.entries(V)) if (!o || n === 'vicino') writeFileSync(`${dir}/${id}-${o ? 'ombra' : n}.jpg`, Buffer.from(await p.evaluate((v) => window.scatta(...v), v), 'base64')) } }
  await p.setViewport({ width: 1920, height: 1080 }); await p.evaluate(() => window.scatta([0.1, 0.5, 0.75], [0, 0, 0], 45)); console.log('carne, tutto sul banco ms', await p.evaluate(() => window.costo())); writeFileSync(`${dir}/banco.jpg`, Buffer.from(await p.evaluate(() => window.scatta([0.1, 0.5, 0.75], [0, 0, 0], 45)), 'base64'))
} catch (e) { errori.push(String(e.stack ?? e).slice(0, 700)) } finally { await b.close(); await server.close() }
console.log(errori.length ? 'ERRORI\n' + errori.join('\n') : `nessun errore, ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exit(errori.length ? 1 : 0)
