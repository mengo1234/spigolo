// Cartina, pausa, obiettivi e pagina dello sciatore nello studio (menu.html), nei sette formati: foto e misure.  PORTA=5424 USCITE=cartella node prove/spigolo-menu.mjs prima|dopo     «prima» fotografa soltanto; «dopo» esce con 1 se trova difetti.
import puppeteer from 'puppeteer-core'
import { mkdirSync, existsSync, copyFileSync } from 'node:fs'
const FASE = process.argv[2] ?? 'dopo', PORTA = process.env.PORTA ?? 5410, USCITE = process.env.USCITE ?? 'prove/uscite/menu'; mkdirSync(USCITE, { recursive: true })
for (const f of ['menu.html', 'scritte-stili.js']) { const qui = new URL(f, import.meta.url), nuova = new URL('../../prove/' + f, import.meta.url); if (!existsSync(qui) && existsSync(nuova)) copyFileSync(nuova, qui) } // sui Mac il gioco di prima sta in «prima/» e riceve solo questo file
const VISTE = { piedi: [412, 915, 'tocco'], piccolo: [375, 667, 'tocco'], traverso: [915, 412, 'tocco'], corpo: [412, 915, 'corpo'], corpotraverso: [915, 412, 'corpo'], pc: [1280, 800, 'tasti'], largo: [2560, 1080, 'tasti'] }, SCENE = process.env.SCENE?.split(',') ?? ['giro', 'casa', 'missione', 'mappa', 'scelto', 'pausa', 'pausagara', 'pausapersa', 'mio', 'armadio', 'messaggi', 'chi:p3', 'chi:p4', 'chi:toni', 'chi:milo', 'chi:rudi', 'chi:cardamone', 'chi:p1']
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'default'}`, '--ignore-gpu-blocklist', '--no-sandbox'] })
let difetti = 0; const no = (t) => { difetti++; console.log('NO  ' + t) }, p = await b.newPage(); p.on('pageerror', (e) => no('errore: ' + e.message))
await p.goto(`http://127.0.0.1:${PORTA}/prove/menu.html`, { timeout: 180000 }); await p.waitForFunction('window.pronto', { timeout: 180000, polling: 250 })
for (const [v, [w, h, modo]] of Object.entries(VISTE)) {
  const dita = modo !== 'tasti'; await p.setViewport({ width: w, height: h, hasTouch: dita, isMobile: dita, deviceScaleFactor: dita ? 2 : 1 }).catch(() => {}); await p.waitForFunction('window.pronto', { timeout: 180000, polling: 250 }); await p.evaluate((m) => window.modo(m), modo); let n0 = difetti
  for (const n of SCENE) { await p.evaluate((q) => window.scena(q), n); if (FASE !== 'prima') for (const g of await p.evaluate((q) => window.misura(q), n)) no(`${v} ${n}: ${g}`); await p.screenshot({ path: `${USCITE}/${FASE}-${v}-${n.replace(':', '-')}.png` }) }
  console.log(`${v}: ${SCENE.length} schermate, ${difetti - n0} difetti`)
}
await b.close(); console.log(difetti ? `${difetti} difetti` : 'tutto bene'); process.exit(FASE === 'prima' ? 0 : difetti ? 1 : 0)
