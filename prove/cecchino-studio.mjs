// Prova secca del fucile di precisione: poche foto e via. SECCA=1 node …/turno-pc.mjs armi --minuti 3 -- node prove/cecchino-studio.mjs [piedi] [ottica] [giu]
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
const E = process.env, dir = E.USCITE ?? 'prove/uscite/cecchino', chiesti = process.argv.slice(2), vuole = (n) => !chiesti.length || chiesti.includes(n), porta = +(E.PORTA_STUDIO ?? 5487); mkdirSync(dir, { recursive: true })
const server = await createServer({ server: { port: porta, strictPort: true, host: '127.0.0.1', fs: { strict: false }, hmr: false, watch: null }, logLevel: 'error' }); await server.listen()
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 150000, args: ['--no-sandbox', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist'] }), t0 = Date.now()
try {
  const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', String(e.stack ?? e.message).slice(0, 600))); p.on('console', (m) => { if (/error|VALIDATE|GL_INV/i.test(m.type() + m.text()) && !/404/.test(m.text())) console.log(m.text().slice(0, 700)) })
  const foto = async (n, ...v) => { writeFileSync(`${dir}/${n}.jpg`, Buffer.from(await p.evaluate((v) => window.scatta(...v), v), 'base64')); console.log(n, ((Date.now() - t0) / 1000).toFixed(0) + ' s') }, passa = (s) => p.evaluate((s) => window.passa(s), s), com = (...q) => p.evaluate((q) => window.comando(...q), q)
  await p.goto(`http://127.0.0.1:${porta}/prove/cecchino-studio.html${E.PEND ? '?pend=' + E.PEND : ''}`); await p.waitForFunction('window.pronto', { timeout: 120000, polling: 200 }); await passa(1.5)
  const posa = (k) => p.evaluate((k) => window.ped.postura.vai(k), k)
  const FIANCO = [[2.3, 1.45, -1.1], [0, 1.15, -.25], 34], TESTA = [[.95, 1.62, -.75], [.05, 1.42, -.1], 32], SIN = [[-1.7, 1.5, -1.5], [0, 1.2, -.3], 34]
  if (vuole('piedi')) { await com('mira', true); await passa(.45); await foto('mira-testa', ...TESTA); await passa(1); await com('spara', true); await com('spara', false); await passa(.05); await foto('colpo', ...FIANCO); await passa(.75); await foto('otturatore', ...TESTA); await com('mira', false); await passa(1) }
  if (vuole('giu')) { await posa(1); await passa(1); await com('mira', true); await passa(1.2); await foto('ginocchio', [2.3, 1.1, -1.1], [0, .7, -.2], 38); await com('mira', false); await posa(2); await passa(2); await com('mira', true); await passa(1.6); await foto('steso-fianco', [2.3, .75, -1.3], [0, .2, -.1], 44, 960, 640); await foto('steso-testa', [-1.0, .55, -1.75], [.1, .2, -.7], 34); await foto('steso-alto', [1.6, 2.2, 1.6], [.05, .1, -.1], 42) }
  if (vuole('ottica')) { await com('mira', true, 0, .02); await passa(1.2); await com('fiato', true); await passa(1.6); await foto('ottica-fiato', null, null, 0, 1280, 720); await com('fiato', false) }
} finally { await b.close(); await server.close() } process.exit(0)
