// I pezzi della montagna da soli, col corpo vero e la luce da studio, senza il gioco: strisce di fotogrammi e foto da vicino.
// PORTA=5410 node prove/montagna-studio.mjs cartella [fune ombra vela ...]
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const rullino = []
const [dir = 'prove/uscite/montagna-studio', ...voglio] = process.argv.slice(2); mkdirSync(dir, { recursive: true }); let ko = 0
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 280000, args: ['--no-sandbox', '--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: 800, height: 600 })
  p.on('pageerror', (e) => { ko++; console.log('ERR', String(e.stack).split('\n').slice(0, 4).join(' | ')) }); p.on('console', (m) => /Shader Error/.test(m.text()) && ++ko && console.log('NO un materiale non si compila: ' + (m.text().match(/ERROR: .*/)?.[0] ?? '')));
  p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && console.log('·', m.text().slice(0, 500)))
  p.setDefaultNavigationTimeout(100000); await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/prove/${process.env.PAGINA ?? 'montagna-studio.html'}`); await p.waitForFunction('window.pronto || window.rotto', { timeout: 120000, polling: 200 }); const rotto = await p.evaluate(() => window.rotto); if (rotto) throw Error(rotto)
  process.on('exit', () => { for (const [f, u] of rullino) writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')) }) // si scrive alla fine: il server ricarica la pagina quando nasce un file
  for (const n of voglio.length ? voglio : await p.evaluate(() => Object.keys(PEZZI))) { const t = Date.now(), r = await p.evaluate(async (n) => { FOGLI.length = 0; const note = await PEZZI[n](); return { note, fogli: FOGLI.map(([k, c]) => [k, c.toDataURL('image/jpeg', 0.92)]) } }, n)
    for (const [k, u] of r.fogli) { rullino.push([`${dir}/${k}.jpg`, u]); console.log(`  foto  ${k}.jpg`) } console.log(`${n} (${((Date.now() - t) / 1000).toFixed(0)} s) ${JSON.stringify(r.note ?? {})}`) }
} catch (e) { ko++; console.log('NO', e.message.slice(0, 900)) } finally { await b.close() }
process.exit(ko ? 1 : 0)
