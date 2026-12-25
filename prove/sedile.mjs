// PORTA=5412 node prove/sedile.mjs                 → su ogni impianto (2, 4, 6, 8 posti, cabina), con sci e tavola, regular e goofy, con e senza zaino: quanto il corpo entra nel cuscino e nello schienale
// PORTA=5412 FOTO=cartella node prove/sedile.mjs   → anche le foto di fianco e da davanti
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 100000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
let male = 0; const mm = (x) => (x * 1000).toFixed(0).padStart(4)
try {
  const pagina = async () => { const p = await b.newPage(); p.on('pageerror', (e) => { male++; console.log('ERR', e.stack?.slice(0, 500)) }); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && console.log(m.text().slice(0, 900)))
  await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/prove/sedile.html`); await p.waitForFunction('window.pronto', { timeout: 60000, polling: 200 }); return p }
  const prima = await pagina(), coda = process.argv[2]?.split(',') ?? await prima.evaluate(() => window.casi), uno = async (p) => { for (let caso; (caso = coda.shift());) {
    // il cuscino cede tre centimetri, lo schienale due; ci si siede davvero (non più di 2 cm d'aria) e la schiena sta vicina
    const o = await p.evaluate((c) => window.prova(c), caso), si = o.cuscino < 0.032 && o.schienale < 0.022 && o.zaino < 0.022 && o.barra < 0.012 && o.siede < 0.02 && o.appoggia < 0.09; if (!si) male++
    console.log(si ? 'ok ' : 'NO ', caso.padEnd(22), `nel cuscino ${mm(o.cuscino)} · nello schienale ${mm(o.schienale)} · zaino ${mm(o.zaino)} · aria sotto ${mm(o.siede)} · dietro ${mm(o.appoggia)} · barra ${mm(o.barra)} mm`)
    if (process.env.FOTO) { mkdirSync(process.env.FOTO, { recursive: true }); for (const [i, v] of [[90], [20, -2.85, 2.8, 0.05]].entries()) writeFileSync(`${process.env.FOTO}/${caso.replaceAll(' ', '_')}_${i}.jpg`, Buffer.from((await p.evaluate((c, v) => window.foto(c, ...v), caso, v)).split(',')[1], 'base64')) }
  } }
  const salti = async () => { for (const a of process.argv[2] ? [] : ['sci', 'regular', 'goofy']) { // dalla panca ai piedi in venti istanti: niente scatti
    const v = await prima.evaluate((a) => [null, ...Array.from({ length: 21 }, (_, i) => i / 20)].map((k) => window.esce(a, k)), a), salto = Math.max(...v.slice(1).flatMap((q, i) => q.map((p, j) => Math.hypot(...p.map((x, n) => x - v[i][j][n]))))), si = salto < 0.16; if (!si) male++; console.log(si ? 'ok ' : 'NO ', `si alza in cabina, ${a}`.padEnd(30), `salto più grande ${mm(salto)} mm (inizio ${v[1].map((p, j) => mm(Math.hypot(...p.map((x, n) => x - v[0][j][n])))).join(' ')})`)
  } }
  await salti(); await Promise.all([uno(prima), ...(coda.length > 6 ? [pagina().then(uno)] : [])])
} finally { await b.close() }
console.log(male ? `${male} DA GUARDARE` : 'TUTTO BENE'); process.exit(male ? 1 : 0)
