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
  const chi = await p.evaluate(() => ['nonno', 'sciatore', 'sciatrice', 'bambino', 'bambina'].map((tipo) => { for (let seme = 1; seme < 400; seme++) { const g = ST.vesti(tipo, seme).num.find(([q]) => q === 29); if (g && Math.round(g[4] * 255) === 6) return [tipo, seme] } console.log('nessuno', tipo) }).filter(Boolean))
  for (const [tipo, seme] of chi) for (const posa of ['sta', 'cammina', 'siede']) {
    await p.evaluate(async (tipo, seme, come) => {
      const { Corpo, AZIONI } = await import('/src/movimenti.js'), { calza } = await import('/src/scarpe-passo.js'); ST.pulisci()
      const { spec, posa, riga } = ST.aggiungi(tipo, seme, 0, 0, 1), c = new Corpo(posa, seme, spec.scala ?? 1), m = { fa: 'mangia' }; calza(c, spec, {})
      for (let i = 0; i < 7200; i++) { // due minuti a spasso, voltandosi: è lì che le cosce si avvitavano
        const va = i < 7050 || come === 'cammina'; c.fermi = false; c.va = va ? 1 : 0; if (va) { c.vx = Math.sin(c.giro) * 1.2; c.vz = Math.cos(c.giro) * 1.2; c.x += c.vx / 60; c.z += c.vz / 60; c.giro += .004 } else c.vx = c.vz = 0
        AZIONI[va ? 'cammina' : come](c, i / 60, va ? { v: 1.2 } : m); c.quadro(1 / 60, riga) }
      window.QUI = [c.x, c.z, c.giro]
    }, tipo, seme, posa)
    for (const az of [0, 90]) { await p.evaluate((az) => { ST.scatta([QUI[0], .85, QUI[1]], az + QUI[2] * 180 / Math.PI, 4, .1, 30) }, az); await p.screenshot({ path: `${dir}/strisce-${tipo}-${posa}-${az}.jpg`, type: 'jpeg', quality: 92 }) }
    console.log('strisce', tipo, seme, posa)
  }
} catch (e) { male++; console.error(e) } finally { await b.close(); await v.close() }
process.exit(male ? 1 : 0)
