// PORTA=5452 node prove/mano.mjs (server acceso): una mano su salta la salita? Dieci volte col riconoscimento vero e l'attore 3D.
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); p.setDefaultNavigationTimeout(150000); p.setDefaultTimeout(150000); await p.setViewport({ width: 412, height: 915, deviceScaleFactor: 1 }); p.on('pageerror', (e) => console.log('ERR', e.stack.slice(0, 400)))
const dormi = (ms) => new Promise((r) => setTimeout(r, ms))
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("window.__s && document.body.dataset.schermo==='casa'", { timeout: 90000 })
await p.addScriptTag({ type: 'module', url: '/prove/attore.js' }); await p.waitForFunction('window.attore')
await p.evaluate(() => { const g = new Date(), f = __s.io; f.pratico = true; f.scelto = true; f.modo = "corpo"; f.attrezzo = "sci"; attore.posa(attore.POSE.dritto); document.getElementById('aperta').click() })
await p.waitForFunction("__s.S?.passo === 'sci'", { timeout: 100000 }); await p.evaluate(() => attore.posa({})); await p.waitForFunction("__s.S?.fase === 'scia'", { timeout: 90000 })
const su = () => p.evaluate(() => attore.posa({ piega: 10, braccia: { sopraS: [-0.2, -0.98, 0.02], sottoS: [-0.05, -0.99, 0.1], sopraD: [0.15, 0.98, 0.1], sottoD: [0.02, 0.99, 0.1] } }))
// seggiovia: una mano su
await p.evaluate(() => { const i = __s.S.R.mondo.impianti.find((q) => q.nome === 'Saxner'); __s.S.giro.vai(i.valle[0] + 6, i.valle[1], 0); __s.S.giro.riposo = -1 }); await p.waitForFunction('__s.S.giro.salita', { timeout: 30000 }).then(() => console.log('salito')).catch(() => console.log('NON salito')); 
// quante volte su dieci funziona, e quante volte scatta da sola a braccia normali
await p.evaluate(() => { Object.assign(__s.S.giro.salita, { intera: true, scene: null }); window.salti = 0; document.getElementById('salta').onclick = () => { salti++ } })
let bene = 0; for (let k = 0; k < 10; k++) { await p.evaluate(() => { attore.posa({}); salti = 0 }); await dormi(2200); const falso = await p.evaluate(() => salti); await p.evaluate(() => { salti = 0 }); await su(); await dormi(2500); const n = await p.evaluate(() => [salti, !!__s.S.giro.salita]); if (n[0]) bene++; console.log(k, 'da sola', falso, 'con la mano', n.join(' ')) }
console.log('riuscite', bene, 'su 10'); await b.close(); process.exit(bene < 9 ? 1 : 0)
