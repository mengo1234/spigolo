// Quanto va liscio: tempi fra i fotogrammi sciando. node prove/fluido.mjs [rallentamentoCPU] [giretto|demo]
import puppeteer from 'puppeteer-core'
const freno = +(process.argv[2] ?? 1), modo = process.argv[3] ?? 'giretto'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 200000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); await p.setViewport({ width: 412, height: 892 }); p.on('pageerror', (e) => console.log('ERR', e.message))
await p.goto('http://127.0.0.1:5410/'); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 90000 })
const t0 = Date.now(); await p.evaluate((m) => document.getElementById(m === 'demo' ? 'demo' : 'giretto').click(), modo); await p.waitForFunction("document.body.dataset.schermo === 'sci'", { timeout: 150000 })
const avvio = (Date.now() - t0) / 1000
await new Promise((r) => setTimeout(r, 4000))
const c = await p.createCDPSession(); await c.send('Emulation.setCPUThrottlingRate', { rate: freno })
const r = await p.evaluate(() => new Promise((fine) => { const t = []; let u = performance.now(); const inizio = u
  const giro = (ora) => { t.push(ora - u); u = ora; if (ora - inizio < 20000) requestAnimationFrame(giro); else { t.shift(); t.sort((a, b) => a - b); const q = (k) => +t[Math.floor((t.length - 1) * k)].toFixed(1)
    fine({ fps: +(t.length / 20).toFixed(1), mediana: q(0.5), p95: q(0.95), p99: q(0.99), peggiore: q(1), oltre50ms: t.filter((v) => v > 50).length, scala: +window.__s.scena.scala.toFixed(2), triangoli: window.__s.scena.r.info.render.triangles }) } }
  requestAnimationFrame(giro) }))
console.log(modo, 'cpu /' + freno, 'avvio', avvio, 's', JSON.stringify(r))
await b.close()
