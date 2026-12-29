// node prove/caschi.mjs [foglio nome.jpg colonne larghezza altezza 'JSON delle celle'] — senza argomenti: il controllo degli incastri; «ritratti»: rifà le fotografie dell'armadio.
import puppeteer from 'puppeteer-core'
import { writeFileSync } from 'node:fs'
const [cosa = 'prova', ...arg] = process.argv.slice(2), b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 280000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
let male = 0
try {
  const p = await b.newPage(); p.on('pageerror', (e) => { console.log('ERR', e.message); male++ }); p.on('console', (m) => ['error', 'warn'].includes(m.type()) && !/Driver|404/.test(m.text()) && console.log(m.text().slice(0, 900)))
  await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/prove/teste.html`); await p.waitForFunction('window.pronto', { timeout: 120000, polling: 200 })
  if (cosa === 'foglio') { const [f, col, w, h, celle] = arg; writeFileSync(f, Buffer.from(await p.evaluate((c, k, w, h) => window.foglio(c, k, w, h), JSON.parse(celle), +col, +w, +h), 'base64')); console.log(f) }
  else if (cosa === 'ritratti') { writeFileSync('public/attrezzi/armadio.webp', Buffer.from(await p.evaluate(() => window.ritratti()), 'base64')); console.log('public/attrezzi/armadio.webp') }
  else { console.log('triangoli dei cappelli', JSON.stringify(await p.evaluate(() => window.costoCappelli()))); const { quante, out } = await p.evaluate(() => window.incastri()); for (const r of out) console.log('  ✗', r); male += out.length; const m = await p.evaluate(() => window.proporzioni()); console.log(m.righe.join(' · ')); for (const r of m.out) console.log('  ✗', r); male += m.out.length; console.log(`${quante} incastri controllati, ${out.length} da rifare`); console.log(male ? 'QUALCOSA NON VA' : 'TUTTO BENE') }
} finally { await b.close() }
process.exit(male ? 1 : 0)
