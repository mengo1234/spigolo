// PORTA=5412 node prove/contatti.mjs            → in ogni posa: sci, tavola e suole toccano la neve senza entrarci, la gamba sta nello scarpone e fra pantalone, scarpone e attacco non ci sono buchi
// PORTA=5412 FOTO=cartella node prove/contatti.mjs posa,posa   → anche le foto
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 400000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
let male = 0; const mm = (q) => q.map((y) => y === null ? '-' : (y * 1000).toFixed(0)).join(' / ')
try {
  const pagina = async () => { const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.stack?.slice(0, 500))); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && console.log(m.text().slice(0, 1500)))
  await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/prove/contatti.html`); await p.waitForFunction('window.pronto', { timeout: 120000, polling: 200 }); if (process.env.FINE) await p.evaluate((l) => tu.dettaglio(+l), process.env.FINE); return p }
  const prima = await pagina(), coda = process.argv[2]?.split(',') ?? await prima.evaluate(() => nomi), uno = async (p) => { for (let n; (n = coda.shift());) {
    const o = await p.evaluate((n) => prova(n), n), giu = Math.min(...(o.che === 'suola' ? o.suola : [...o.neve, ...o.suola]).filter((y) => y !== null)), buchi = Object.entries(o.buchi).filter(([, q]) => q > (n === 'tPresa' ? 250 : 100)) // meno di 100 punti su 90.000 è una fessura da un pixel, e il materiale è a due facce; nella presa si vede in più un lembo della giacca, foderato
    // la lamina può incidere 9 mm; in caduta si affonda un poco; chi deve toccare sta entro 6 mm dalla neve
    const tocca = o.che === 'aria' || (giu > (o.che === 'giu' ? -0.03 : -0.0095) && (o.che === 'giu' || giu < 0.006)), rotte = n[0] === 't' ? [] : o.caviglia.filter(([a, l, d]) => a < -8 || a > 50 || Math.abs(l) > 20 || d > 25), si = tocca && !buchi.length && !rotte.length; if (!si) male++
    console.log(si ? 'ok ' : 'NO ', n.padEnd(18), `neve ${mm(o.neve)} · suole ${mm(o.suola)} mm`, rotte.length ? 'CAVIGLIA ' + rotte.map((q) => q.map((x) => x.toFixed(0)).join('/')).join(' ') : '', buchi.length ? 'BUCHI ' + buchi.map((q) => q.join(':')).join(' ') : '')
    if (process.env.FOTO) { mkdirSync(process.env.FOTO, { recursive: true }); for (const [i, v] of (process.env.VISTE ?? '1 sotto,1 fianco,1 dietro').split(',').map((q) => q.split(' '))) for (const rosso of process.env.ROSSO ? [false, true] : [false]) writeFileSync(`${process.env.FOTO}/${n}_${v}${rosso ? '_r' : ''}.jpg`, Buffer.from((await p.evaluate((...a) => foto(...a), n, +i, v, rosso)).split(',')[1], 'base64')) }
  } }
  await Promise.all([uno(prima), ...(coda.length > 8 ? [pagina().then(uno), pagina().then(uno)] : [])])
} finally { await b.close() }
console.log(male ? `${male} DA GUARDARE` : 'TUTTO BENE'); process.exit(male ? 1 : 0)
