// Quattro uomini e quattro donne vestiti, fermi e mentre camminano: davanti, tre quarti, fianco, dietro. Nello studio, su Linux di GitHub.
//   NOME=dopo USCITE=cartella node prove/corpi-foto.mjs
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'
const E = process.env, dir = `${E.USCITE ?? 'prove/uscite'}/corpi`; mkdirSync(dir, { recursive: true })
const v = await (await createServer({ server: { port: 5482, host: '127.0.0.1', hmr: false, watch: null }, logLevel: 'error' })).listen()
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--no-sandbox', '--use-angle=' + (E.ANGOLO ?? 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
let male = 0; const L = 330, H = 560, GENTE = { uomini: [['sciatore', 2], ['sciatore', 33], ['sciatore', 9], ['nonno', 2]], donne: [['sciatrice', 1], ['sciatrice', 4], ['sciatrice', 6], ['nonna', 4]] }
try {
  const p = await b.newPage(); p.setDefaultTimeout(400000); p.setDefaultNavigationTimeout(400000); await p.setViewport({ width: L, height: H }); p.on('pageerror', (e) => { male++; console.error(e.message) })
  await p.goto(`http://127.0.0.1:${v.config.server.port}/prove/persone-studio.html`); await p.waitForFunction('window.pronto')
  for (const [gruppo, chi] of Object.entries(GENTE).filter(([g]) => !E.GRUPPO || g === E.GRUPPO)) for (const come of ['fermi', 'camminano']) {
    const foto = []
    for (const [tipo, seme] of chi) {
      const figura = await p.evaluate(async (tipo, seme, come) => {
        const { Corpo, AZIONI } = await import('/src/movimenti.js'), { calza } = await import('/src/scarpe-passo.js'); ST.pulisci()
        const { spec, posa, riga } = ST.aggiungi(tipo, seme, 0, 0, 0), c = new Corpo(posa, seme, .85); calza(c, spec, {})
        for (let i = 0; i < 1500; i++) { const va = i < 1260 || come === 'camminano'; c.fermi = false; c.va = va ? 1 : 0; if (va) { c.vx = Math.sin(c.giro) * 1.2; c.vz = Math.cos(c.giro) * 1.2; c.x += c.vx / 60; c.z += c.vz / 60 } else c.vx = c.vz = 0
          AZIONI[va ? 'cammina' : 'sta'](c, i / 60, { v: 1.2 }); c.quadro(1 / 60, riga) }
        window.QUI = [c.x, c.z, c.giro]; return spec.forma.figura
      }, tipo, seme, come)
      for (const az of [0, 45, 90, 180]) { await p.evaluate((az) => { ST.scatta([QUI[0], .95, QUI[1]], az + QUI[2] * 180 / Math.PI, 4, .1, 30) }, az); foto.push([await p.screenshot({ type: 'png', encoding: 'base64' }), az ? '' : `${tipo} ${seme} · ${figura}`]) }
      console.log(gruppo, come, tipo, seme, figura)
    }
    const jpg = await p.evaluate(async (foto, L, H, titolo) => { const F = document.createElement('canvas'), x = F.getContext('2d'); F.width = L * 8; F.height = H * 2; x.font = '600 17px sans-serif'
      for (let i = 0; i < foto.length; i++) { const m = new Image(); m.src = 'data:image/png;base64,' + foto[i][0]; await m.decode(); const X = i % 8 * L, Y = (i >> 3) * H; x.drawImage(m, X, Y, L, H); if (foto[i][1]) { x.fillStyle = '#000'; x.fillText(`${titolo} · ${foto[i][1]}`, X + 8, Y + 22) } } return F.toDataURL('image/jpeg', .9).split(',')[1] }, foto, L, H, E.NOME ?? '')
    writeFileSync(`${dir}/${E.NOME ?? 'corpi'}-${gruppo}-${come}.jpg`, Buffer.from(jpg, 'base64'))
  }
} catch (e) { male++; console.error(e) } finally { await b.close(); await v.close() }
process.exit(male ? 1 : 0)
