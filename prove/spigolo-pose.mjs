// Le figure del caricamento in posa, col fondo trasparente (prove/caricamento-studio.html). Accende il suo server e lo spegne. Un minuto.
// node strumenti/turno-pc.mjs menu --minuti 5 -- node prove/spigolo-pose.mjs dopo [nome,nome]      POSE=prove/caricamento-pose.json per i quadri      PICCOLE=1 per provare le pose in fretta
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'vite'
const E = process.env, [quando = 'dopo', solo = ''] = process.argv.slice(2), dove = join(E.USCITE ?? 'prove/uscite/pose', quando), H = E.PICCOLE ? 700 : 2000; mkdirSync(dove, { recursive: true })
const POSE = JSON.parse(readFileSync(E.POSE ?? 'prove/copertina-pose.json', 'utf8'))
const server = await createServer({ root: process.cwd(), logLevel: 'error', server: { port: +(E.PORTA_MIA ?? 5463), strictPort: true, host: '127.0.0.1', watch: null, hmr: false } }); await server.listen(); let b = null, no = 0
try {
  b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 280000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--no-sandbox'] }); const p = await b.newPage(); await p.evaluateOnNewDocument(() => { addEventListener('error', (e) => { window.rotto ??= String(e.message) }) })
  p.on('pageerror', (e) => { no++; console.log('ERR', String(e.stack ?? e).slice(0, 500)) }); p.on('console', (m) => { if (/Shader Error|ERROR:/.test(m.text())) console.log('ERR', m.text().slice(0, 300)) })
  await p.goto(`http://127.0.0.1:${server.config.server.port}/prove/caricamento-studio.html`); await p.waitForFunction('window.pronto || window.rotto', { timeout: 150000 }); if (await p.evaluate('window.rotto')) throw new Error(await p.evaluate('window.rotto'))
  for (const [n, Q] of Object.entries(POSE)) { if (solo && !solo.split(',').some((q) => n.startsWith(q))) continue; const u = await p.evaluate((Q, W, H) => window.figura(Q, W, H).catch((e) => 'NO' + e.stack), Q, Math.round(H * (Q.largo ?? 0.9)), H); if (u.startsWith('NO')) { no++; console.log(n, u.slice(0, 700)); continue }; writeFileSync(join(dove, n + '.png'), Buffer.from(u.split(',')[1], 'base64')); console.log(n) }
} catch (e) { no++; console.log('ERR', String(e.stack ?? e).slice(0, 600)) } finally { await b?.close().catch(() => {}); await server.close() }
process.exit(no ? 1 : 0)
