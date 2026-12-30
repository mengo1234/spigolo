// I cibi guardati da soli, a 30 cm e a 1 metro: node strumenti/turno-pc.mjs cibi --minuti 5 -- node prove/cibi-studio.mjs [strudel …]
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
const E = process.env, dir = `${E.USCITE ?? 'prove/uscite'}/cibi-studio`, chiesti = process.argv.slice(2), t0 = Date.now(), errori = []; mkdirSync(dir, { recursive: true })
const TUTTI = ['canederli', 'tagliere', 'strudel', 'panino', 'stecca', 'barretta', 'fetta', 'boccone', 'forchetta', 'terrazza', 'bombardino', 'cioccolata', 'brule', 'te', 'grappa', 'birra', 'thermos', 'ciotola', 'asse', 'piatto'], SI_MANGIA = ['strudel', 'tagliere', 'panino', 'stecca', 'barretta', 'canederli']
const porta = +(E.PORTA_STUDIO ?? 5476), server = await createServer({ server: { port: porta, strictPort: true, host: '127.0.0.1', fs: { strict: false }, hmr: false, watch: null }, logLevel: 'error' }); await server.listen()
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 240000, args: ['--no-sandbox', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: 1280, height: 800 }); p.on('pageerror', (e) => errori.push(String(e.stack ?? e.message).slice(0, 700))); p.on('console', (m) => { if (/GL_INVALID|VALIDATE_STATUS|ERROR:|\[cibi\]/i.test(m.text())) errori.push(m.text().slice(0, 500)) })
  await p.goto(`http://127.0.0.1:${porta}/prove/cibi-studio.html`); await p.waitForFunction('window.pronto', { timeout: 150000, polling: 200 })
  const foto = async (nome, m, ...v) => writeFileSync(`${dir}/${nome}.jpg`, Buffer.from(await p.evaluate((m, v) => window.scatta(m, ...v), m, v), 'base64'))
  for (const id of TUTTI) { if (chiesti.length && !chiesti.includes(id)) continue
    const m = await p.evaluate((id) => window.metti([[id]]), id); await foto(`${id}-30cm`, m.centro, 0.32, 33, 25, 40); const ms = await p.evaluate(() => window.costo()); const parti = id === 'canederli' ? JSON.stringify(await p.evaluate(() => window.pezzi())) : ''; await foto(`${id}-1m`, m.centro, 1, 30, 25, 34); console.log(id, 'triangoli', m.tri, 'disegni', m.disegni, 'costo ms', ms, parti)
    if (SI_MANGIA.includes(id)) { for (const [n, k] of [['meta', 0.5], ['quasi', 0.85], ['avanzi', 1]]) { await p.evaluate(([id, k]) => window.metti([[id, 0, 0, k]]), [id, k]); await foto(`${id}-${n}`, m.centro, 0.32, 33, 25, 40) } if (id === 'tagliere') { await p.evaluate((id) => window.metti([[id]]), id); await foto('tagliere-speck', [m.centro[0] - 0.05, m.centro[1], 0], 0.17, 48, 15, 40); await foto('tagliere-pane', [0.05, m.centro[1], 0], 0.17, 48, 20, 40) } if (id === 'canederli') { await p.evaluate(() => window.metti([['canederli', 0, 0, 0.17, 1]])); await foto('canederli-altro', m.centro, 0.20, 42, 25, 40) } } }
} catch (e) { errori.push(String(e.stack ?? e).slice(0, 700)) } finally { await b.close(); await server.close() }
console.log(errori.length ? 'ERRORI\n' + errori.join('\n') : `nessun errore, ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exit(errori.length ? 1 : 0)
