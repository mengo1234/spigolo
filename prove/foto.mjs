// node prove/foto.mjs nome "query" [LxA] ...  → fotografa la scena con Chrome, più scatti in parallelo
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'
mkdirSync('prove/uscite', { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
const a = process.argv.slice(2), lavori = []
for (let i = 0; i < a.length; i += 3) lavori.push([a[i], a[i + 1], a[i + 2].split('x').map(Number)])
await Promise.all(lavori.map(async ([n, q, [w, h]]) => {
  const p = await b.newPage(); await p.setViewport({ width: w, height: h }); p.on('console', (m) => ['error', 'warn'].includes(m.type()) && console.log(n, m.text().slice(0, 600))); p.on('pageerror', (e) => console.log(n, 'ERR', e.message))
  await p.goto('http://127.0.0.1:5410/prove/scena.html?' + q); await p.waitForFunction('window.pronto', { timeout: 45000, polling: 200 }).catch(() => console.log(n, 'non pronto'))
  const d = await p.evaluate(() => { S.disegna(0.016); const u = S.r.domElement.toDataURL('image/jpeg', 0.9); S.r.info.autoReset = false; return u }); (await import('node:fs')).writeFileSync(`prove/uscite/${n}.jpg`, Buffer.from(d.split(',')[1], 'base64'))
}))
await b.close()
