// Chi parla seduto nella neve, da vicino e da più lati (la neve scavata sotto si vede solo nel gioco: scene «vicino» in storie-scene.mjs): sopra la posa della caduta, sotto quella vera di src/attori.js. node strumenti/turno-pc.mjs trama --minuti 5 -- node prove/seduti-studio.mjs
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
const E = process.env, dir = `${E.USCITE ?? 'prove/uscite'}/seduti`, porta = +(E.PORTA_STUDIO ?? 5469), errori = [], src = readFileSync('src/attori.js', 'utf8'), leggi = (n) => Function('return ' + src.match(new RegExp(`const ${n} = (\\{.*\\}|\\d+)`))[1])(); mkdirSync(dir, { recursive: true })
const D = { SEDUTO: leggi('SEDUTO'), GAMBE: leggi('GAMBE_SEDUTE'), SU: leggi('TESTA_SU') }
const server = await createServer({ server: { port: porta, strictPort: true, host: '127.0.0.1', fs: { strict: false }, hmr: false, watch: null }, logLevel: 'error' }); await server.listen()
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 240000, args: ['--no-sandbox', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist', '--mute-audio'] })
try {
  const p = await b.newPage(); p.on('pageerror', (e) => errori.push(String(e.stack ?? e.message).slice(0, 500))); await p.goto(`http://127.0.0.1:${porta}/prove/studio.html`); await p.waitForFunction('window.pronto', { timeout: 150000, polling: 200 })
  const foto = await p.evaluate(async (D) => {
    const { posaCaduta } = await import('/src/caduta.js'), { TALLONI } = await import('/src/solco-seduti.js'), posa = (dopo) => () => { const q = posaCaduta({ ...POSE.sci(), rotta: 0 }, { ...D.SEDUTO }); q.caduto.a = [q.caduto.a[0], dopo ? 0.045 : 0.07, q.caduto.a[2]]; if (dopo) { q.caduto.affonda = TALLONI.giu; q.caduto.m = q.caduto.m.map(([x, , z]) => [x, 0.06, z]) } q.caduto.te = [D.SU, 0]; if (dopo) Object.assign(q.caduto, structuredClone(D.GAMBE)); return q }
    POSE.prima = posa(0); POSE.dopo = posa(1); const viste = [['di fronte', 180], ['tre quarti', 215], ['di lato', 270], ['altro lato', 95], ['dall’alto', 180, 0.9]]
    return foglio(['prima', 'dopo'].flatMap((n) => viste.map(([v, az, alzo = 0.2]) => [`${n} ${v}`, 'tu', n, [az, 0.4, 3, alzo, 30, 0.15, 0]])), 5, 420, 460)
  }, D); writeFileSync(`${dir}/seduti.jpg`, Buffer.from(foto.split(',')[1], 'base64'))
} catch (e) { errori.push(String(e.stack ?? e).slice(0, 600)) } finally { await b.close(); await server.close() }
console.log(errori.length ? 'ERRORI\n' + errori.join('\n') : 'nessun errore'); process.exit(errori.length ? 1 : 0)
