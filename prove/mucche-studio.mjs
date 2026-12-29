// Le mucche dei Krampus guardate da sole, nel recinto vero: node strumenti/turno-pc.mjs mucche --minuti 5 -- node prove/mucche-studio.mjs [nome …]   (sul Mac: node prove/mucche-studio.mjs)
// Le foto vanno in prove/uscite/mucche-studio. Ogni vista decide le pose: i = quale delle quattro, a e c = dove nel recinto, giro = dove guarda (0 il cancello, PI la mangiatoia).
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
const E = process.env, PI = Math.PI, mangia = (i, posto) => ({ i, a: [-0.75, 0.75, 2.25, 3.75][posto], c: -2.15, giro: PI, bruca: 0.44, rumina: 0.7 })
const CARICA = { bruca: 0.62, ringhio: 1, v: 6, andatura: 'carica', pende: [0.25, 0.1] }
const VISTE = {
  'insieme-10m': { mucche: [mangia(0, 1), mangia(2, 3), { i: 1, a: -2.6, c: 0.8, giro: 0.7, rumina: 1, sguardo: 0.2 }, { i: 3, a: 2.6, c: 1.6, giro: -0.5, rumina: 0.6 }], da: [9.6, 3.2, 1.9], a: [0, 0.2, 0.7], campo: 48 },
  'insieme-dietro': { mucche: [mangia(0, 1), mangia(2, 3), { i: 1, a: -2.6, c: 0.8, giro: -0.8 }, { i: 3, a: 2.6, c: 1.6, giro: -2.2 }], da: [4.0, -4.6, 1.8], a: [-1, 0.8, 0.8], campo: 62 },
  'una-2m': { mucche: [{ i: 0, a: 0, c: 0.6, giro: PI / 2, sguardo: 0.25 }], da: [3.5, 1.1, 1.45], a: [0.6, 0.1, 0.80], campo: 58 },
  'bruna-2m': { mucche: [{ i: 1, a: 0, c: 0.6, giro: 0.5 }], da: [3.7, -1.2, 1.5], a: [0.6, 0.15, 0.80], campo: 56 },
  'pezzata-2m': { mucche: [{ i: 2, a: 0, c: 0.6, giro: -PI / 2 }], da: [3.5, -0.9, 1.4], a: [0.6, 0, 0.80], campo: 58 },
  'storta-2m': { mucche: [{ i: 3, a: 0, c: 0.4, giro: 0 }], da: [3.6, 0.6, 1.5], a: [1.2, 0, 1.0], campo: 46 },
  'muso-50cm': { mucche: [{ i: 0, a: 0, c: 0, giro: 0 }], muso: 0, da: [0.52, 0.52, 0.24], a: [-0.20, 0.02, 0.10], campo: 48 },
  'occhio-50cm': { mucche: [{ i: 1, a: 0, c: 0, giro: 0 }], muso: 0, da: [0.10, 0.72, 0.34], a: [-0.24, 0.08, 0.24], campo: 34 },
  'zampe-1m': { mucche: [{ i: 0, a: 0, c: 0.6, giro: PI / 2 }], da: [2.3, -0.3, 0.55], a: [0.6, -0.45, 0.42], campo: 52 },
  'mangia': { mucche: [mangia(1, 1), mangia(2, 2)], da: [-2.3, -2.1, 1.35], a: [-2.7, 0.7, 0.65], campo: 60 },
  'sbuffa': { mucche: [{ i: 0, a: 0, c: 0, giro: 0, bruca: 0.42, ringhio: 0.9 }], da: [3.6, 1.7, 1.2], a: [0.4, 0, 0.7], campo: 48 },
  'carica': { mucche: [{ i: 3, a: 0, c: 0, giro: PI / 2, fase: 0.30, ...CARICA }], da: [4.2, 1.6, 1.1], a: [0, 0.2, 0.7], campo: 44 },
  'carica-fronte': { mucche: [{ i: 0, a: 0, c: 0, giro: 0, fase: 0.62, ...CARICA }], da: [4.4, 0.9, 1.0], a: [0, 0, 0.7], campo: 44 },
  'morta': { mucche: [{ i: 2, a: 0, c: 0.6, giro: PI / 2, morta: 1 }, { i: 1, a: -3.6, c: -0.2, giro: 1.2, bruca: -0.26, sguardo: 0.2 }], da: [4.1, 1.2, 1.6], a: [0.6, 0, 0.25], campo: 50 },
  'morta-pancia': { mucche: [{ i: 0, a: 0, c: 0.6, giro: -PI / 2, morta: 1 }], da: [4.0, -1.2, 1.5], a: [0.6, 0, 0.25], campo: 50 },
}
const chiesti = process.argv.slice(2), dir = `${E.USCITE ?? 'prove/uscite'}/mucche-studio`, errori = [], t0 = Date.now(); mkdirSync(dir, { recursive: true })
const porta = +(E.PORTA_STUDIO ?? 5487), server = await createServer({ server: { port: porta, strictPort: true, host: '127.0.0.1', fs: { strict: false }, hmr: false, watch: null }, logLevel: 'error' }); await server.listen()
const CH = E.CHROME ?? (process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'C:/Program Files/Google/Chrome/Application/chrome.exe'), b = await puppeteer.launch({ executablePath: CH, headless: true, protocolTimeout: 240000, args: ['--no-sandbox', '--use-angle=' + (E.ANGOLO ?? (process.platform === 'darwin' ? 'metal' : 'd3d11')), '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: 1280, height: 800 }); p.on('pageerror', (e) => errori.push(String(e.stack ?? e.message).slice(0, 700))); p.on('console', (m) => { if (/GL_INVALID|shader|VALIDATE_STATUS/i.test(m.text()) && !/unsafe-swiftshader/.test(m.text())) errori.push(m.text().slice(0, 500)) })
  await p.goto(`http://127.0.0.1:${porta}/prove/mucche-studio.html`, { waitUntil: 'domcontentloaded', timeout: 120000 }); await p.waitForFunction('window.pronto', { timeout: 200000, polling: 200 }); console.log(`pronta in ${((Date.now() - t0) / 1000).toFixed(0)} s`)
  for (const [n, q] of Object.entries(VISTE)) { if (chiesti.length && !chiesti.some((k) => n.startsWith(k))) continue; const { foto, ...R } = await p.evaluate((v) => window.vedi(v), q), B = Buffer.from(foto.split(',')[1], 'base64'); if (B.length < 22000) errori.push(`${n}: foto quasi vuota (${B.length} byte)`); writeFileSync(`${dir}/${n}.jpg`, B); console.log(n, JSON.stringify(R)) }
} catch (e) { errori.push(String(e.stack ?? e).slice(0, 700)) } finally { await b.close(); await server.close() }
console.log(errori.length ? 'ERRORI\n' + errori.join('\n') : `nessun errore, ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exit(errori.length ? 1 : 0)
