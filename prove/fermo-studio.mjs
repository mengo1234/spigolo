// Il fermo guardato da solo, senza il gioco intero: node strumenti/turno-pc.mjs fermo --minuti 5 -- node prove/fermo-studio.mjs [auto erba bugia]
// Fogli con la camera del gioco, scatti a 50 cm, 2 m e 10 m, e i numeri: quando si comincia a parlare, chi copre l'obiettivo, corpi che cambiano a scena iniziata.
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
const E = process.env, SCENE = { auto: { reati: [{ tipo: 'auto', visto: 2 }], scegli: ['si'], seme: 3 }, erba: { reati: [{ tipo: 'erbaPoca', visto: 2 }], addosso: { erba: 2 }, scegli: ['si', 'si'], seme: 5 }, bugia: { reati: [{ tipo: 'urto', visto: 2 }], scegli: ['no', 'si'], seme: 8 } }
const nomi = process.argv.slice(2).filter((n) => SCENE[n]); if (!nomi.length) nomi.push(...Object.keys(SCENE)); const dir = `${E.USCITE ?? 'prove/uscite'}/fermo-studio`, porta = +(E.PORTA_STUDIO ?? 5468), errori = [], t0 = Date.now(); mkdirSync(dir, { recursive: true })
const server = await createServer({ server: { port: porta, strictPort: true, host: '127.0.0.1', fs: { strict: false }, hmr: false, watch: null }, logLevel: 'error' }); await server.listen()
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 240000, args: ['--no-sandbox', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist', '--mute-audio'] }), salva = (n, j) => writeFileSync(`${dir}/${n}.jpg`, Buffer.from(j.split(',')[1], 'base64'))
try {
  const p = await b.newPage(); await p.setViewport({ width: 960, height: 540 }); p.on('pageerror', (e) => errori.push(String(e.stack ?? e.message).slice(0, 600))); p.on('console', (m) => { if (/GL_INVALID|shader|VALIDATE_STATUS|\[(corpo|atleta|zaino)\]/i.test(m.text())) errori.push(m.text().slice(0, 500)) })
  await p.goto(`http://127.0.0.1:${porta}/prove/fermo-studio.html`); await p.waitForFunction('window.pronto', { timeout: 120000, polling: 200 }); console.log(`pronta in ${((Date.now() - t0) / 1000).toFixed(0)} s`)
  for (const n of nomi) { const { fogli = [], scatti = [], ...R } = await p.evaluate((q) => window.recita(q), { nome: n, ...SCENE[n] }); fogli.forEach((f, i) => salva(`${n}-foglio-${i + 1}`, f)); for (const [k, f] of scatti) salva(k, f); console.log(JSON.stringify(R, null, 1), `${((Date.now() - t0) / 1000).toFixed(0)} s`) }
  errori.push(...(await p.evaluate(() => window.errori)))
} catch (e) { errori.push(String(e.stack ?? e).slice(0, 700)) } finally { await b.close(); await server.close() }
console.log(errori.length ? 'ERRORI\n' + errori.join('\n') : 'nessun errore'); process.exit(errori.length ? 1 : 0)
