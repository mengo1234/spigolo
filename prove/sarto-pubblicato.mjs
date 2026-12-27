// node prove/sarto-pubblicato.mjs — nel gioco pubblicato (vite build && vite preview --port 5420) il sarto trova i suoi file e lavora? Solo sui computer in prestito.
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: process.env.CHROME, headless: false, protocolTimeout: 600000, args: ['--ignore-gpu-blocklist', '--mute-audio', '--window-size=1000,700', ...(process.env.ANGOLO ? [`--use-angle=${process.env.ANGOLO}`] : [])] })
const p = (await b.pages())[0], avvisi = []; p.on('console', (m) => { if (/sarto|officina|persone|folla/.test(m.text())) avvisi.push(m.text().slice(0, 300)) }); p.on('pageerror', (e) => avvisi.push('ERR ' + e.message))
await p.evaluateOnNewDocument(() => localStorage.setItem('spigolo', JSON.stringify({ pratico: true, scelto: true, modo: 'joystick', attrezzo: 'sci', voce: false, qualita: 'media', opz: { upscaling: 'spento' } })))
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5420}/`, { timeout: 120000 }); await p.waitForFunction('document.body.dataset.vivo', { timeout: 240000 }); await p.evaluate(() => document.getElementById('giretto').click())
let w = null; for (let i = 0; i < 120 && !w; i++) { await new Promise((r) => setTimeout(r, 2000)); w = p.workers().find((q) => /sarto/.test(q.url())) }
if (!w) { console.log('NO il sarto non è partito', JSON.stringify(avvisi)); process.exit(1) }
await new Promise((r) => setTimeout(r, 60000)); const file = await w.evaluate(() => performance.getEntriesByType('resource').map((e) => `${e.name} ${e.responseStatus} ${e.decodedBodySize}`))
console.log('■ sarto pubblicato:', w.url(), '\n■', file.join(' | '), '\n■ avvisi:', JSON.stringify(avvisi)); await b.close(); process.exit(0)
