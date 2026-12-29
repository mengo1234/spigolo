// PORTA=5410 node prove/raggi-foto.mjs uscita.jpg : i raggi sullo schermo, spenti e accesi, in alta gamma e a 8 bit (telefono), e quanto costano
import puppeteer from 'puppeteer-core'
import { writeFileSync } from 'node:fs'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 90000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] }), L = +(process.env.L ?? 960)
const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && console.log('·', m.text().slice(0, 1200)))
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/prove/raggi-banco.html?l=${L}`); await p.waitForFunction('window.pronto', { timeout: 40000 })
const NO = { ao: 2 }, U = { ao: 2, contatto: 12, rimbalzo: 14 }, T = { ao: 1, contatto: 6, rimbalzo: 6, gamma: 0 }, prove = [[NO, 0], [U, 0], [NO, 2], [U, 2], [{ ao: 1, gamma: 0 }, 0], [T, 0]]
const o = []; for (const [Q, v] of prove) o.push(await p.evaluate((Q, v) => { window.foto(Q, v); return document.getElementById('c').toDataURL('image/jpeg', 0.93) }, Q, v))
const costo = await p.evaluate((l) => l.map(([n, Q]) => { window.foto(Q); return [n, +window.foto(Q, 0, 4).toFixed(1)] }), [['niente', {}], ['ultra prima', NO], ['ultra', U], ['alta prima', { ao: 1, gamma: 0 }], ['alta', T]]); console.log(JSON.stringify(costo))
await p.setViewport({ width: L * 2, height: L * 0.6 * 3 | 0 }); await p.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap">${o.map((x) => `<img src="${x}" width=${L}>`).join('')}`); await new Promise((r) => setTimeout(r, 300))
writeFileSync(process.argv[2], await p.screenshot({ type: 'jpeg', quality: 92 })); await b.close()
