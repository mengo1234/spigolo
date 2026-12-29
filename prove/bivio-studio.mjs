// Il bivio guardato da solo, senza il gioco intero: node strumenti/turno-pc.mjs bivio --minuti 5 -- node prove/bivio-studio.mjs [nome …]
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
import { BIVIO as B } from '../src/bivio-bosco.js'
const J = B.salto.labbro, E = process.env, VISTE = {
  'cartello-30m': { da: 24 }, 'cartello-10m': { da: 44 }, 'cartello-2m': { mira: [54, 0, 3.3], lontano: 3, su: 0.1, campo: 45 }, 'cartello-notte': { da: 32, notte: true },
  'salto-25m': { id: 'tecnica', da: J - 25, l: 1.5 }, 'salto-10m': { id: 'tecnica', da: J - 10, l: 2.6 }, 'salto-notte': { id: 'tecnica', da: J - 22, l: 1, notte: true },
  'radura-entrata': { da: 262 }, 'radura-mezzo': { da: 284, l: 2 }, 'radura-notte': { da: 276, notte: true, lumi: 3 }, 'radura-notte-spenta': { da: 276, notte: true },
  'mangiatoia-10m': { mira: [B.mangiatoia[0], B.mangiatoia[1], 1.1], lontano: 9, su: 0.8, gira: 35, campo: 40 }, 'mangiatoia-2m': { mira: [B.mangiatoia[0], B.mangiatoia[1], 1.2], lontano: 3, su: 0.2, gira: 25, campo: 48 }, 'mangiatoia-50cm': { mira: [B.mangiatoia[0], B.mangiatoia[1], 1.15], lontano: 1.1, su: 0.15, gira: 10, campo: 45 },
  'catasta-10m': { mira: [B.catasta[0], B.catasta[1], 0.8], lontano: 9, su: 0.9, gira: -35, campo: 40 }, 'catasta-2m': { mira: [B.catasta[0], B.catasta[1], 0.8], lontano: 3.4, su: 0.5, gira: -15, campo: 50 }, 'catasta-50cm': { mira: [B.catasta[0] - 0.6, B.catasta[1], 0.7], lontano: 1, su: 0.1, campo: 45 }, 'catasta-notte': { mira: [B.catasta[0], B.catasta[1], 0.9], lontano: 7, su: 0.9, gira: -30, campo: 45, notte: true },
}
const chiesti = process.argv.slice(2), dir = `${E.USCITE ?? 'prove/uscite'}/bivio-studio`, errori = [], t0 = Date.now(); mkdirSync(dir, { recursive: true })
const porta = +(E.PORTA_STUDIO ?? 5469), server = await createServer({ server: { port: porta, strictPort: true, host: '127.0.0.1', fs: { strict: false }, hmr: false, watch: null }, logLevel: 'error' }); await server.listen()
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 240000, args: ['--no-sandbox', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: 1280, height: 720 }); p.on('pageerror', (e) => errori.push(String(e.stack ?? e.message).slice(0, 700))); p.on('console', (m) => { if (/GL_INVALID|shader|VALIDATE_STATUS/i.test(m.text())) errori.push(m.text().slice(0, 500)) })
  await p.goto(`http://127.0.0.1:${porta}/prove/bivio-studio.html`); await p.waitForFunction('window.pronto', { timeout: 150000, polling: 200 }); console.log(`pronta in ${((Date.now() - t0) / 1000).toFixed(0)} s`)
  for (const [n, q] of Object.entries(VISTE)) { if (chiesti.length && !chiesti.some((k) => n.startsWith(k))) continue; const { foto, ...R } = await p.evaluate((v) => window.vedi({ da: 0, ...v }), q); writeFileSync(`${dir}/${n}.jpg`, Buffer.from(foto.split(',')[1], 'base64')); console.log(n, JSON.stringify(R)) }
} catch (e) { errori.push(String(e.stack ?? e).slice(0, 700)) } finally { await b.close(); await server.close() }
console.log(errori.length ? 'ERRORI\n' + errori.join('\n') : `nessun errore, ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exit(errori.length ? 1 : 0)
