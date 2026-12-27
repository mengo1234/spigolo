// PORTA=5410 node prove/nuvole-foto.mjs uscita.jpg : le nuvole a mezzogiorno, di fianco, controsole e al tramonto
import puppeteer from 'puppeteer-core'
import { writeFileSync } from 'node:fs'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && console.log('·', m.text().slice(0, 900)))
await p.setViewport({ width: 1200, height: 520 }); await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/prove/nuvole-banco.html`); await p.waitForFunction('window.pronto', { timeout: 40000 }); const o = []
for (const v of [[120, 12, [-0.56, 0.47, 0.68]], [300, 12, [-0.56, 0.47, 0.68]], [40, 12, [0.8, 0.12, -0.6]], [200, 14, [-0.9, 0.10, -0.2], 60, 0.42]]) o.push(await p.evaluate((v) => { const n = window.guarda(...v); return [n, document.getElementById('c').toDataURL('image/jpeg', 0.92)] }, v))
console.log(JSON.stringify(o.map((x) => x[0]))); await p.setViewport({ width: 1200, height: 520 * o.length }); await p.setContent(`<body style="margin:0">${o.map((x) => `<img style="display:block" src="${x[1]}">`).join('')}`); await new Promise((r) => setTimeout(r, 300))
writeFileSync(process.argv[2], await p.screenshot({ type: 'jpeg', quality: 90 })); await b.close()
