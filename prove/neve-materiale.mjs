// Il materiale vero della neve in uno studio, prima e dopo: node prove/neve-materiale.mjs [ghiaccio di prima,gemella…]   FOTO=0 niente confronto · COSTO=1 anche i ms (solo nel turno del PC con MISURA=1)
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
const E = process.env,  nomi = (process.argv[2] ?? 'ghiaccio di prima').split(','), DOVE = 'prove/uscite/neve'; mkdirSync(DOVE, { recursive: true })
const v = await createServer({ configFile: 'prove/vite45.config.js', server: { port: +(E.PORTA ?? 5467), strictPort: true, hmr: false, watch: null }, logLevel: 'error' }); await v.listen()
const b = await puppeteer.launch({ executablePath: E.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--no-sandbox', '--ignore-gpu-blocklist', `--use-angle=${E.ANGOLO ?? (process.platform === 'win32' ? 'd3d11' : 'swiftshader')}`, '--enable-unsafe-swiftshader', '--force_high_performance_gpu'] }); let male = 0
try {
  const p = await b.newPage(); await p.setViewport({ width: 1920, height: 1080 }); p.on('pageerror', (e) => { male++; console.log('ERR', e.message) }); p.on('console', (m) => { if (m.type() === 'error' || /THREE|shader/i.test(m.text())) { if (m.type() === 'error' && !/404/.test(m.text())) male++; console.log(m.type(), m.text().slice(0, 1500)) } })
  await p.goto(`http://localhost:${E.PORTA ?? 5467}/prove/neve-materiale.html`, { timeout: 150000 }); await p.waitForFunction('window.pronto', { timeout: 150000 }); console.log(JSON.stringify(await p.evaluate(() => info)))
  const VISTE = [['ghiaccio', 1.7, 4], ['ghiaccio', 1.7, 14], ['ghiaccio', 3, 45], ['battuto', 1.7, 14], ['ripido', 1.7, 14], ['fresca', 1.7, 14]], BASSO = [['roccia', 1.7, 6], ['roccia', 3, 45], ['pietrisco', 1.7, 6], ['pietrisco', 2, 25], ['bosco', 1.7, 5], ['bosco', 1.7, 20], ['dosso', 1.7, 6], ['dosso', 2, 30], ['ghiaccio', 1.7, 14, true], ['ghiaccio', .5, 20, true], ['ghiaccio', 3, 45, true]]
  if (E.FOTO !== '0') for (const n of (E.FOTO ?? nomi.join()).split(',')) for (const [i, x] of [...VISTE, ...BASSO].entries()) { const { foto, ...o } = await p.evaluate((x, n) => confronta(...x.slice(0, 3), 'ora', n, x[3]), x, n); foto.forEach((u, k) => writeFileSync(`${DOVE}/${n.replaceAll(' ', '-')}-${i}-${k ? 'con' : 'ora'}.png`, Buffer.from(u.split(',')[1], 'base64'))); console.log('foto', n, x.join(' '), JSON.stringify(o)) }
  { const c = await p.evaluate(() => specchio()); console.log('nello specchio', c.join(' ')); if (!c[0]) { male++; console.log('ERR neve nera nello specchio') } }
  if (E.COSTO) for (const x of [VISTE[1], VISTE[3], VISTE[5], BASSO[0], BASSO[3], BASSO[4], BASSO[7]].filter((q) => !E.POSTI || E.POSTI.split(',').includes(q[0]))) { console.log('■', x.join(' ')); for (const q of await p.evaluate((x, n) => costa(...x, ['ora', ...n]), x, nomi)) console.log('  ', q.n.padEnd(24), q.ms, 'ms · rispetto a ora', q.inPiu.join(' / ')) }
  const e = await p.evaluate(() => esito); for (const k in e) if (e[k].length) { male++; console.log('NON TROVATI', k, e[k].join(' | ')) }
} finally { await b.close(); await v.close() } process.exit(male ? 1 : 0)
