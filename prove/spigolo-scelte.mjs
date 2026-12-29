// La frase sopra le scelte, di traverso e al computer: quante righe fa e fin dove scende. Tutte quelle vere delle missioni, nella pagina scritte.html, senza la partita. Un minuto.
//   PORTA=5424 USCITE=cartella node prove/spigolo-scelte.mjs        Esce con 1 se una frase finisce sotto la X, esce dallo schermo o, al computer, passa due righe quando ci starebbe.
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'
import { MISSIONI } from '../src/trama.js'
const PORTA = process.env.PORTA ?? 5410, USCITE = process.env.USCITE ?? 'prove/uscite/scelte'; mkdirSync(USCITE, { recursive: true })
const VISTE = { traverso: [915, 412, 'tocco'], corpotraverso: [915, 412, 'corpo'], pc: [1280, 800, 'tasti'], largo: [2560, 1080, 'tasti'] }, FRASI = []
const cerca = (L) => { let u = null; for (const r of L ?? []) { if (Array.isArray(r) && r[1] && r[0] !== 'bomba') u = r; if (r?.scelte && u) FRASI.push({ riga: u, scelte: r.scelte }) } }
for (const m of MISSIONI) { cerca(m.proposta); for (const t of m.tappe) cerca(t.scena) }
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'default'}`, '--ignore-gpu-blocklist', '--no-sandbox'] })
let male = 0; const p = await b.newPage(); await p.goto(`http://127.0.0.1:${PORTA}/prove/scritte.html`, { timeout: 180000 }); await p.waitForFunction('window.pronto', { timeout: 180000, polling: 200 })
for (const [v, [w, h, modo]] of Object.entries(VISTE)) {
  const dita = modo !== 'tasti'; await p.setViewport({ width: w, height: h, hasTouch: dita, isMobile: dita }); await p.waitForFunction('window.pronto', { timeout: 180000, polling: 200 }); await p.evaluate((m) => window.modo(m), modo)
  const G = await p.evaluate(async (F) => { const o = []; for (const f of F) { window.metti(f); await new Promise((r) => setTimeout(r, 0)); const R = document.querySelector('#dialogo .riga'), s = R.querySelector('span'), a = R.getBoundingClientRect(), n = Math.round(s.getBoundingClientRect().height / (parseFloat(getComputedStyle(s).lineHeight) || 1)); o.push({ n, giu: a.bottom / innerHeight, sx: a.left, dx: a.right, W: innerWidth, t: s.textContent }) } return o }, FRASI)
  const conta = {}; for (const g of G) { conta[g.n] = (conta[g.n] ?? 0) + 1; if (g.sx < 0 || g.dx > g.W - 70) { male++; console.log(`NO  ${v}: sotto la X o fuori: ${g.t.slice(0, 60)}`) } if (modo === 'tasti' && g.n > 2) { male++; console.log(`NO  ${v}: ${g.n} righe, ${g.t.length} lettere: ${g.t.slice(0, 60)}…`) } }
  console.log(`${v}: ${G.length} frasi, righe ${JSON.stringify(conta)}, la più bassa arriva al ${Math.round(100 * Math.max(...G.map((g) => g.giu)))}%`)
  const M = FRASI.find((f) => /scritto da dicembre/.test(f.riga[1])) ?? FRASI[0]; await p.evaluate((f) => window.metti(f), M); await new Promise((r) => setTimeout(r, 120)); await p.screenshot({ path: `${USCITE}/${v}-milo.png` })
}
await b.close(); console.log(male ? `${male} difetti` : 'tutto bene'); process.exit(male ? 1 : 0)
