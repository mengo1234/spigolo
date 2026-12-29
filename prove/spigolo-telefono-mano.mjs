// Il gesto del telefono nello studio (telefono-mano.html): strisce di fotogrammi, primi piani e misure di gomito, polso e scatti.  PORTA=5424 USCITE=cartella node prove/spigolo-telefono-mano.mjs
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const PORTA = process.env.PORTA ?? 5410, USCITE = process.env.USCITE ?? 'prove/uscite/telefono-mano'; mkdirSync(USCITE, { recursive: true }); if (process.argv[2] === 'prima') process.exit(0)
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'default'}`, '--ignore-gpu-blocklist', '--no-sandbox'] })
const p = await b.newPage(); let male = 0; const no = (t) => { male++; console.log('NO  ' + t) }; p.on('pageerror', (e) => no('errore: ' + e.message)); await p.setViewport({ width: 620, height: 620 }); await p.goto(`http://127.0.0.1:${PORTA}/prove/telefono-mano.html`, { timeout: 180000 }); await p.waitForFunction('window.pronto', { timeout: 180000, polling: 200 })
const lontano = (a, c) => Math.hypot(...a.map((v, i) => v - c[i]))
for (const posa of ['fermo', 'pista', 'curva']) {
  const { foglio, MIS } = await p.evaluate((q) => window.film(q, ['davanti', 'fianco', 'gioco']), posa); writeFileSync(`${USCITE}/${posa}-film.jpg`, Buffer.from(foglio, 'base64'))
  const su = MIS.filter((m) => m.u >= 1), tra = MIS.filter((m) => m.u > 0.3), v = MIS.slice(1).map((m, i) => lontano(m.mano, MIS[i].mano) * 60), g = MIS.slice(1).map((m, i) => lontano(m.gomitoDove, MIS[i].gomitoDove) * 60), s = v.slice(1).map((q, i) => Math.abs(q - v[i])), k = s.indexOf(Math.max(...s))
  const R = { gomito: [Math.min(...su.map((m) => m.gomito)), Math.max(...su.map((m) => m.gomito))], polso: Math.max(...su.map((m) => m.polso)), polsoNelGesto: Math.max(...tra.map((m) => m.polso)), mano: +Math.max(...v).toFixed(2), gomitoVeloce: +Math.max(...g).toFixed(2), scatto: +s[k].toFixed(2), quando: MIS[k + 1].u }; console.log(posa, JSON.stringify(R))
  if (R.gomito[0] < 48 || R.gomito[1] > 125) no(`${posa}: il gomito guardando sta a ${R.gomito} gradi`); if (R.polso > 45) no(`${posa}: polso piegato di ${R.polso} gradi mentre guardi`); if (R.polsoNelGesto > 62) no(`${posa}: polso piegato di ${R.polsoNelGesto} gradi nel gesto`); if (R.mano > 3.2) no(`${posa}: mano a ${R.mano} m/s`); if (R.scatto > 0.45) no(`${posa}: la mano scatta di ${R.scatto} m/s in un quadro`)
}
for (const v of ['mano', 'occhi', 'polso', 'gioco', 'davanti']) writeFileSync(`${USCITE}/fermo-${v}.jpg`, Buffer.from(await p.evaluate((q) => window.foto('fermo', q), v), 'base64'))
writeFileSync(`${USCITE}/fermo-tasca.jpg`, Buffer.from(await p.evaluate(() => window.foto('fermo', 'polso', 0.4)), 'base64'))
await b.close(); console.log(male ? `${male} difetti` : 'tutto bene'); process.exit(male ? 1 : 0)
