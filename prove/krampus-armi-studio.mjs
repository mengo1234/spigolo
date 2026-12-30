// Le armi dei Krampus una per una: intere, da un palmo, in ombra, e quanto costano tutte insieme: node prove/krampus-armi-studio.mjs [mazza …] [solo-costo]
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
import { CARTA } from '../src/krampus-armi.js'
const E = process.env, dir = `${E.USCITE ?? 'prove/uscite'}/krampus-armi`, arg = process.argv.slice(2), solo = arg.includes('solo-costo'), chiesti = arg.filter((a) => CARTA[a]), t0 = Date.now(), errori = []; mkdirSync(dir, { recursive: true })
const DA = { mazza: [[0, 0.54, 0], 0.6], verghe: [[0, 0.03, 0], 0.42], forcone: [[0, 0.93, 0], 0.7], catena: [[0, -0.1, 0], 0.5], pala: [[0, 0.8, 0], 0.8], slittino: [[0, 0.12, 0.05], 0.8], fionda: [[0, 0.06, 0], 0.4], fucile: [[0, 0.01, -0.09], 0.5], corno: [[0, 0.06, -0.09], 0.5], palla: [[0, 0, 0], 0.22] }
const porta = +(E.PORTA_STUDIO ?? 5478), server = await createServer({ server: { port: porta, strictPort: true, host: '127.0.0.1', fs: { strict: false }, hmr: false, watch: null }, logLevel: 'error' }); await server.listen()
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 240000, args: ['--no-sandbox', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: 900, height: 900 }); p.on('pageerror', (e) => errori.push(String(e.stack ?? e.message).slice(0, 700))); p.on('console', (m) => { if (/GL_INVALID|VALIDATE_STATUS|ERROR:/i.test(m.text())) errori.push(m.text().slice(0, 500)) })
  await p.goto(`http://127.0.0.1:${porta}/prove/krampus-armi-studio.html`); await p.waitForFunction('window.pronto', { timeout: 150000, polling: 200 })
  const foto = async (nome, ...a) => writeFileSync(`${dir}/${nome}.jpg`, Buffer.from(await p.evaluate((a) => window.scatta(...a), a), 'base64'))
  if (!solo) for (const [id, C] of Object.entries(CARTA)) { if (chiesti.length && !chiesti.includes(id)) continue; for (let v = 0; v < C.varianti; v++) { await p.evaluate((id, v) => window.metti(id, v), id, v); await foto(`${id}${v}-intero`, 'intero'); await foto(`${id}${v}-vicino`, ...DA[id]); if (v) continue
    await p.evaluate((id) => window.metti(id, 0, true), id); await foto(`${id}0-ombra`, ...DA[id]); await foto(`${id}0-dietro`, 'intero', 0, -40, -1); if (['catena', 'fionda', 'fucile'].includes(id)) { await p.evaluate((id) => window.metti(id, 0, false, 'mossa'), id); await foto(`${id}0-mossa`, 'intero') } } }
  await p.setViewport({ width: 1920, height: 1080 }); await p.evaluate(() => { window.metti('palla', 0); window.scatta('intero') }); for (const l of ['lite', false, true]) console.log(l === 'lite' ? 'lite di otto (3 vicino + 5 lontano)' : l ? 'tutti lontano' : 'tutti vicino', JSON.stringify(await p.evaluate((l) => window.costo(l), l)))
} catch (e) { errori.push(String(e.stack ?? e).slice(0, 700)) } finally { await b.close(); await server.close() }
console.log(errori.length ? 'ERRORI\n' + errori.join('\n') : `nessun errore, ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exit(errori.length ? 1 : 0)
