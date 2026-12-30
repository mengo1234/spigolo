// I programmi della gente fatti nascere davvero in Chrome, uno per volta e ognuno in un Chrome nuovo: dice quale fa cadere la scheda. Va sulle macchine Windows di GitHub (giro-nuvola.sh, windows).
//   ANGOLO=d3d11-warp node prove/programmi-nascono.mjs
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
const E = process.env; let male = 0; const v = await createServer({ server: { port: 0, watch: null, hmr: false }, logLevel: 'error' }); await v.listen(); const base = v.resolvedUrls.local[0]
for (const q of ['stadio=pieno', 'stadio=ferite', 'stadio=ripiego', 'stadio=pieno&ferite=1&gioco=1', 'stadio=ferite&ferite=1&gioco=1', 'stadio=ripiego&ferite=1&gioco=1', 'stadio=pieno&ombra=1']) {
  const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 300000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox'] })
  try { const p = await b.newPage(); p.on('pageerror', (e) => console.log('  ERR', (e.stack ?? e.message).slice(0, 500))); await p.goto(`${base}prove/programmi-nascono.html?${q}`, { timeout: 200000 }); await p.waitForFunction('window.esito', { timeout: 90000 }); const e = await p.evaluate(() => window.esito), ok = !e.persa && e.nati.length > 0 && e.nati.every((n) => n[0]); if (!ok) male++; console.log(ok ? 'ok' : 'NO', q, JSON.stringify(e)) } catch (e) { male++; console.log('NO', q, e.message.slice(0, 200)) } finally { await b.close() }
}
await v.close(); console.log(male ? `${male} difetti` : 'tutto ok'); process.exit(male ? 1 : 0)
