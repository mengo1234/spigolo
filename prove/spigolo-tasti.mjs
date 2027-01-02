// I tasti nello studio (tasti.html): foto e misure in tutti gli stati e formati.  PORTA=5424 USCITE=cartella node prove/spigolo-tasti.mjs prima|dopo     «prima» fotografa soltanto; «dopo» esce con 1 se trova difetti.
import puppeteer from 'puppeteer-core'
import { mkdirSync, existsSync, copyFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
const FASE = process.argv[2] ?? 'dopo', PORTA = process.env.PORTA ?? 5410, USCITE = process.env.USCITE ?? 'prove/uscite/tasti'; mkdirSync(USCITE, { recursive: true })
for (const f of ['tasti.html', 'scritte-stili.js']) { const qui = new URL(f, import.meta.url), nuova = new URL('../../prove/' + f, import.meta.url); if (!existsSync(qui) && existsSync(nuova)) copyFileSync(nuova, qui) } // sui Mac il gioco di prima sta in «prima/» e riceve solo questo file
const VISTE = { piedi: [412, 915], piccolo: [360, 640], traverso: [915, 412], basso: [667, 375], tavoletta: [1180, 820] }, soloV = process.env.VISTE?.split(','), soloS = process.env.SCENE?.split(',')
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'default'}`, '--ignore-gpu-blocklist', '--no-sandbox'] })
let difetti = 0; const no = (t) => { difetti++; console.log('NO  ' + t) }, p = await b.newPage(); p.on('pageerror', (e) => no('errore: ' + e.message))
const pronta = async (w, h, dita) => { await p.setViewport({ width: w, height: h, hasTouch: dita, isMobile: dita, deviceScaleFactor: 1 }); await p.goto(`http://127.0.0.1:${PORTA}/prove/tasti.html`, { timeout: 120000 }); await p.waitForFunction('window.pronto', { timeout: 120000, polling: 100 }) }
for (const [v, [w, h]] of Object.entries(VISTE)) {
  if (soloV && !soloV.includes(v)) continue; await pronta(w, h, true); const n0 = difetti, S = soloS ?? await p.evaluate('scene')
  for (const n of S) { await p.evaluate((q) => scena(q), n); for (const g of await p.evaluate('misura()')) no(`${v} ${n}: ${g}`); await p.screenshot({ path: `${USCITE}/${FASE}-${v}-${n}.png` }) }
  console.log(`${v}: ${S.length} scene, ${difetti - n0} difetti`)
}
if (!soloV || soloV.includes('pc')) { await pronta(1280, 800, false); for (const t of ['tasti', 'xbox', 'ps']) for (const n of ['sci-gente', 'sci-cubo', 'piedi-arma', 'scavalca', 'braccato', 'impara-corri']) { if (!(await p.evaluate((n) => scene.includes(n), n))) continue; await p.evaluate((n, t) => scena(n, t), n, t); await p.screenshot({ path: `${USCITE}/${FASE}-pc-${t}-${n}.png` }) } }
await b.close(); console.log(difetti ? `${difetti} difetti` : 'tutto bene')
if (process.env.PARTITA) difetti += spawnSync(process.execPath, [new URL('spigolo-tasti-partita.mjs', import.meta.url).pathname, FASE], { stdio: 'inherit', timeout: 20 * 60000, env: { ...process.env, USCITE: USCITE + '/partita' } }).status ? 1 : 0 // poi dentro il gioco vero; solo con PARTITA=1, sui Mac è lungo
process.exit(FASE === 'prima' ? 0 : difetti ? 1 : 0)
