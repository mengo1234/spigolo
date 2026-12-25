import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist'] })
const p = await b.newPage(); p.setDefaultNavigationTimeout(60000)
p.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 400))); p.on('console', (m) => /error|warn/.test(m.type()) && console.log('·', m.text().slice(0, 300))); p.on('requestfailed', (r) => console.log('FALLITA', r.url().slice(0, 120), r.failure()?.errorText)); p.on('response', (r) => r.status() >= 400 && console.log(r.status(), r.url().slice(0, 140)))
const t = Date.now(); await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); console.log('aperta', Date.now() - t)
for (let i = 0; i < 12; i++) { await new Promise((r) => setTimeout(r, 3000)); const s = await p.evaluate(() => [document.body.dataset.schermo, !!window.__s?.scena, document.body.dataset.vivo]); console.log(((Date.now() - t) / 1000).toFixed(1), JSON.stringify(s)); if (s[1]) break }
await b.close()
