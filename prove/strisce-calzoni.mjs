// Le righe rétro dei calzoni stanno sul fianco: da davanti se ne vede al più l'orlo, di profilo si vedono intere.
// node prove/strisce-calzoni.mjs   (FOTO=cartella; sul PC solo col turno) — chi le porta si trova dal vestito, in piedi come alla fermata.
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'
import { createServer } from 'vite'
const E = process.env, dir = E.FOTO ?? 'prove/uscite/strisce'; mkdirSync(dir, { recursive: true })
const v = await (await createServer({ server: { port: 5481, host: '127.0.0.1', hmr: false, watch: null }, logLevel: 'error' })).listen()
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--no-sandbox', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
let male = 0
try {
  const p = await b.newPage(); p.setDefaultTimeout(240000); p.setDefaultNavigationTimeout(240000); await p.setViewport({ width: 480, height: 820 }); p.on('pageerror', (e) => { male++; console.error(e.message) })
  await p.goto(`http://127.0.0.1:${v.config.server.port}/prove/persone-studio.html`); await p.waitForFunction('window.pronto')
  const chi = await p.evaluate(() => ['nonno', 'sciatore', 'sciatrice'].map((tipo) => { for (let seme = 1; seme < 200; seme++) { const g = ST.vesti(tipo, seme).num.find(([q]) => q === 29); if (g && Math.round(g[4] * 255) === 6) return [tipo, seme] } }).filter(Boolean))
  for (const [tipo, seme] of chi) for (const liv of tipo === 'nonno' ? [0, 1, 2, 3] : [1]) {
    await p.evaluate(async (tipo, seme, liv) => {
      const { Corpo, AZIONI } = await import('/src/movimenti.js'), { calza } = await import('/src/scarpe-passo.js'); ST.pulisci()
      const { spec, posa, riga } = ST.aggiungi(tipo, seme, 0, 0, liv), c = new Corpo(posa, seme, .85), m = {}; calza(c, spec, {}); for (let i = 0; i < 90; i++) { c.fermi = false; AZIONI.sta(c, i / 60, m); c.quadro(1 / 60, riga) }
    }, tipo, seme, liv)
    for (const az of [0, 45, 90, 180]) { await p.evaluate((az) => { ST.scatta([0, .92, 0], az, 4, .1, 30) }, az); await p.screenshot({ path: `${dir}/strisce-${tipo}-${liv}-${az}.jpg`, type: 'jpeg', quality: 92 }) }
    console.log('strisce', tipo, seme, 'livello', liv)
  }
} catch (e) { male++; console.error(e) } finally { await b.close(); await v.close() }
process.exit(male ? 1 : 0)
