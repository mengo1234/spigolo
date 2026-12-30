// La prima scrittura in una pila grande di stoffe compresse: quanto ferma la scheda, e se scriverla tutta insieme lo evita. Colonne: ms del comando, ms finché la scheda ha finito.
//   node prove/prima-posa.mjs     (Mac di GitHub: spigolo-prima-posa.mjs)
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
const E = process.env, v = await createServer({ server: { port: 0, watch: null, hmr: false }, logLevel: 'error' }); await v.listen()
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 170000, args: ['--no-sandbox', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', ...(E.ANGOLO ? ['--use-angle=' + E.ANGOLO] : [])] }); let male = 0
try { const p = await b.newPage(); p.on('pageerror', (e) => { male++; console.log('ERR', e.message) }); await p.goto(v.resolvedUrls.local[0] + 'prove/prima-posa.html'); await p.waitForFunction('window.esito', { timeout: 160000 }); const e = await p.evaluate(() => window.esito); console.log(e.scheda, 'bc5', e.bc5, 'errore', e.errore); for (const q of e.O) console.log(q.join(' · ')) } catch (e) { male++; console.log('ERR', e.message) }
await b.close(); await v.close(); process.exit(male ? 1 : 0)
