// PORTA=5410 node prove/rametti-studio.mjs uscita.jpg   (server acceso, pochi secondi): i rametti da soli, foto e forme vere
import puppeteer from 'puppeteer-core'
import { writeFileSync } from 'node:fs'
const b = await puppeteer.launch({ executablePath: process.env.CHROME, headless: true, args: ['--no-sandbox', '--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] }), p = await b.newPage()
p.on('pageerror', (e) => console.log('ERR', e.stack)); p.on('console', (m) => m.type() === 'error' && console.log('ERR', m.text().slice(0, 500)))
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/prove/rametti-studio.html`); await p.waitForFunction('window.pronto', { timeout: 60000 })
console.log(await p.evaluate(() => JSON.stringify(window.conti))); const u = await p.evaluate(() => document.getElementById('c').toDataURL('image/jpeg', 0.92)); writeFileSync(process.argv[2], Buffer.from(u.split(',')[1], 'base64')); await b.close()
