import puppeteer from 'puppeteer-core'
import { writeFileSync } from 'node:fs'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message)); await p.goto('http://127.0.0.1:5410/prove/tara.html'); await p.waitForFunction('window.pronto', { timeout: 15000, polling: 200 })
const gira = (g) => { const c = Math.cos(g / 57.3), n = Math.sin(g / 57.3), q = ([x, y, f]) => [x * c - f * n, y, x * n + f * c]; return { giroSpalle: g, braccia: { sopraS: q([-.42, -.78, .46]), sottoS: q([.02, .12, .99]), sopraD: q([.42, -.78, .46]), sottoD: q([-.02, .12, .99]) } } }
const F = [{}, { piega: 15 }, { spigolo: 18, angolazione: 12 }, { spigolo: -18, angolazione: -12 }, ...[-35, -20, 20, 35].map(gira)]
for (const r of await p.evaluate((f) => prova(f), F)) console.log(r)
for (const r of await p.evaluate(() => prova([{}, { avanti: -25 }, { piega: 20 }], true))) console.log(r)
writeFileSync('prove/uscite/attore.jpg', Buffer.from((await p.evaluate(async () => { attore.profilo(false); attore.posa({}); await new Promise((r) => setTimeout(r, 700)); return attore.tela.toDataURL('image/jpeg') })).split(',')[1], 'base64')); await b.close()
