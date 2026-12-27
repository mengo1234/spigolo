// Quante grandezze diverse di carattere regge Chrome prima di cadere? Sulla pagina del gioco (con o senza il gioco dentro) o su una vuota.
//   node prove/troppi-caratteri.mjs caso…     casi: vuota, senza-gioco, gioco, … (SITO=…)
import puppeteer from 'puppeteer-core'
const SITO = process.env.SITO ?? 'https://mengo1234.github.io/spigolo/', dormi = (ms) => new Promise((s) => setTimeout(s, ms))
const una = async (caso) => { const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: false, defaultViewport: null, protocolTimeout: 15000, args: ['--mute-audio', ...(process.env.ARGOMENTI ?? '').split(' ').filter(Boolean)] }), p = (await b.pages())[0], t = Date.now(); let giu = false, n = 0, r; p.on('error', () => { giu = true })
  if (caso === 'senza-gioco') { await p.setRequestInterception(true); p.on('request', (q) => (q.resourceType() === 'script' ? q.abort() : q.continue())) }
  await p.goto(caso === 'vuota' ? 'about:blank' : SITO, { waitUntil: 'load', timeout: 30000 }); if (caso === 'gioco') await p.waitForFunction(() => document.body.dataset.vivo, { timeout: 60000 }).catch(() => {}); await dormi(1000)
  for (let k = 0; k < 40 && !giu; k++) { r = await p.evaluate((k) => { const x = (window.sx ??= document.createElement('canvas').getContext('2d')); for (let i = 0; i < 25; i++) { x.font = `italic 700 ${(10 + (k * 25 + i) * 0.137).toFixed(3)}px "Barlow Condensed", sans-serif`; x.measureText('BUFERA') } return document.fonts.size }, k).catch((e) => e.message.slice(0, 50)); await dormi(60); if (!giu) n = (k + 1) * 25 }
  console.log(caso.padEnd(12), giu ? `CADE fra ${n} e ${n + 25} grandezze` : `regge ${n}`, r, Date.now() - t, 'ms'); await Promise.race([b.close().catch(() => {}), dormi(3000)]) }
for (const c of process.argv.slice(2).length ? process.argv.slice(2) : ['vuota', 'senza-gioco', 'gioco']) await una(c)
process.exit(0)
