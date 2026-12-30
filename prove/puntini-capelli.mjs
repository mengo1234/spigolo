// Puntini chiari nei capelli: quale causa li fa. Prova secca sul PC: SECCA=1 node …/turno-pc.mjs chiome-donne --minuti 3 -- node prove/puntini-capelli.mjs
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'vite'
const E = process.env, dove = join(E.USCITE ?? 'prove/uscite/spigolo', 'chioma-donna'); mkdirSync(dove, { recursive: true }); let male = 0, b
const server = await createServer({ root: process.cwd(), logLevel: 'error', server: { port: 5461 + process.pid % 400, strictPort: false, host: '127.0.0.1', watch: null, hmr: false } }); await server.listen(); const porta = server.httpServer.address().port
try {
  b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, userDataDir: E.PROFILO ?? join(tmpdir(), 'chioma-donna-profilo'), // i programmi grafici già compilati restano per il lancio dopo
    protocolTimeout: 1200000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', ...(E.ANGOLO === 'swiftshader' ? ['--enable-unsafe-swiftshader', '--no-sandbox'] : [])] }); const p = await b.newPage(); await p.setViewport({ width: 640, height: 480 })
  p.on('pageerror', (e) => { male = 1; console.log('ERR', String(e.stack ?? e).slice(0, 500)) }); p.on('console', (m) => { const t = m.text(); if (/^\[tempo/.test(t)) console.log(t); if (/Shader Error|ERROR:/.test(t)) { male = 1; console.log('ERR', t.match(/ERROR:.*/g)?.slice(0, 6).join('\n') ?? t.slice(0, 500)) } else if (/^\[(visi|chioma)/.test(t)) console.log(t.slice(0, 300)) })
  await p.goto(`http://127.0.0.1:${porta}/prove/puntini-capelli.html`); await p.waitForFunction('window.pronto', { timeout: 600000 })
  const q = await p.evaluate(() => window.puntini()); writeFileSync(join(dove, 'puntini.png'), Buffer.from(q.u.split(',')[1], 'base64')); for (const [k, v] of Object.entries(q.dati)) console.log(k, JSON.stringify(v))
} catch (e) { male = 1; console.log('ERR', String(e.stack ?? e).slice(0, 600)) } finally { await b?.close().catch(() => {}); await server.close() } process.exit(male)
