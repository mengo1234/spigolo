// Si attacca al Chrome dell'Android simulato, entra in pista col dito e guarda che resti in piedi. La chiama android-nuvola.sh.
import puppeteer from 'puppeteer-core'
import { writeFileSync } from 'node:fs'
const O = process.argv[2], T0 = Date.now(), ora = () => ((Date.now() - T0) / 1000).toFixed(0) + ' s', dormi = (n) => new Promise((r) => setTimeout(r, n)); let male = 0
const ok = (si, che) => { if (!si) male++; console.log(si ? 'ok ' : 'NO ', che, ora()) }
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9222', defaultViewport: null, protocolTimeout: 240000 }), p = (await b.pages()).find((q) => q.url().includes('5480')); if (!p) { console.log('NO  Chrome non ha aperto la pagina'); process.exit(1) }
p.on('pageerror', (e) => { male++; console.log('ERR', e.message) }); let aperture = 0; p.on('framenavigated', (f) => { if (f === p.mainFrame()) console.log('pagina riaperta', ++aperture, ora()) })
const stato = () => p.evaluate(() => ({ schermo: document.body.dataset.schermo, largo: innerWidth, alto: innerHeight, tocco: navigator.maxTouchPoints, video: (() => { const g = document.createElement('canvas').getContext('webgl2'); return g ? g.getParameter(g.VERSION) : 'niente WebGL2' })() })), foto = async (n) => writeFileSync(`${O}/${n}.png`, await p.screenshot())
const aspetta = async (s, max) => { const t = Date.now(); while (Date.now() - t < max) { if ((await p.evaluate(() => document.body.dataset.schermo).catch(() => '')) === s) return true; await dormi(2000) } return false }
console.log(JSON.stringify(await stato()), await b.version()); ok(await aspetta('casa', 300000), 'si apre la schermata di casa'); await foto('1casa')
await p.evaluate(() => document.getElementById('giretto')?.click()); ok(await aspetta('sci', 300000), 'si entra in pista'); await dormi(15000); await foto('2pista')
const { width: w, height: h } = await p.evaluate(() => ({ width: innerWidth, height: innerHeight })); await p.touchscreen.touchStart(w * .2, h * .7); for (let i = 1; i < 8; i++) { await p.touchscreen.touchMove(w * .2 + i * 8, h * .7); await dormi(120) } await dormi(4000); await foto('3dito'); await p.touchscreen.touchEnd(); await dormi(20000); await foto('4dopo')
ok((await stato()).schermo === 'sci', 'dopo quaranta secondi è ancora in pista'); ok(!aperture, 'la pagina non si è mai ricaricata'); console.log(male ? `DA SISTEMARE: ${male}` : 'TUTTO BENE', ora()); process.exit(male ? 1 : 0)
