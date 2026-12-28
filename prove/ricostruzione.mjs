// Il banco dell'upscaling: gli stessi fotogrammi, registrati una volta sola dal gioco, passati a ogni versione del ricostruttore e confrontati con l'immagine vera.
//   node prove/ricostruzione.mjs cattura <posto> [quanti]   dal gioco già aperto (prove/giro-fluido.mjs apri; PORTA, SPIA=9333, MISURA=1920x1024). Posti: quelli del giro, o saxner+altri
//   node prove/ricostruzione.mjs confronta <posto,posto…>   in una pagina leggera; VERSIONI='nome=indirizzo?opzioni;…', MODI=p4,q4, FOTO=fotogrammi da salvare
import { createServer } from 'node:http'
import { createReadStream, createWriteStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import puppeteer from 'file:///C:/Progetti/Spigolo/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js'
import { WebSocketServer } from 'file:///C:/Progetti/Spigolo/node_modules/ws/wrapper.mjs'
const E = process.env, [, , che, quali = '', quanti = '40'] = process.argv, SPIA = E.SPIA ?? 9334, PORTA = E.PORTA ?? 5414, DATI = E.DATI ?? 'C:/Progetti/Spigolo-dati/ricostruzione', [W, H] = (E.MISURA ?? '1920x1024').split('x').map(Number), FUORI = E.FUORI ?? 'prove/uscite/ricostruzione'
mkdirSync(DATI, { recursive: true }); mkdirSync(FUORI, { recursive: true })
const MODI = [{ n: 'p4', k: 2 }, { n: 'p4b', k: 2, piu: 1, fondo: false }, { n: 'q4', k: 1.5 }, { n: 'q4b', k: 1.5, piu: 1, fondo: false }]
if (che === 'cattura') {
  const srv = createServer().listen(5417, '127.0.0.1'), ws = new WebSocketServer({ server: srv, maxPayload: 1e9 }); let f, nome, scritto
  ws.on('connection', (c) => { f = createWriteStream(`${DATI}/${nome}.bin`); c.on('message', (d, bin) => { if (bin) f.write(d); else { writeFileSync(`${DATI}/${nome}.json`, d); f.end(); scritto() } }) })
  const b = await puppeteer.connect({ browserURL: `http://127.0.0.1:${SPIA}`, defaultViewport: null, protocolTimeout: 600000 }), p = (await b.pages()).find((q) => q.url().includes(`:${PORTA}`)), cd = await p.createCDPSession(); await p.bringToFront(); await cd.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false }); await new Promise((r) => setTimeout(r, 800))
  for (const posto of quali.split(',')) { nome = posto; const intero = new Promise((r) => { scritto = r }); try { const q = await p.evaluate(async (o) => (await import('/prove/ricostruzione-cattura.js?' + Date.now())).cattura(o), { posto, quanti: +quanti, modi: MODI, attesa: +(E.ATTESA ?? 4000) }); await Promise.race([intero, new Promise((r) => setTimeout(r, 60000))]); console.log(posto, JSON.stringify(q, null, E.MOBILI ? 1 : 0).slice(0, E.MOBILI ? 30000 : 600)) } catch (e) { console.log(posto, 'GUASTO', e.message.slice(0, 400)) } await new Promise((r) => setTimeout(r, 500)) }
  await b.disconnect(); process.exit(0)
}
if (che === 'confronta') {
  const srv = createServer((q, r) => { const u = new URL(q.url, 'http://x'), n0 = decodeURIComponent(u.pathname.slice(1)), f = /^(src|prove)\//.test(n0) ? n0 : n0.startsWith('node_modules/') ? `C:/Progetti/Spigolo/${n0}` : `${DATI}/${n0}`; if (/\.m?js$/.test(f)) r.setHeader('Content-Type', 'text/javascript'); if (/html$/.test(f)) r.setHeader('Content-Type', 'text/html'); r.setHeader('Cache-Control', 'no-store'); r.setHeader('Access-Control-Allow-Origin', '*'); if (q.method === 'POST') { const f = createWriteStream(`${DATI}/${n0}`, { flags: u.searchParams.has('primo') ? 'w' : 'a' }); q.pipe(f); f.on('close', () => r.end('ok')); return } if (q.method === 'OPTIONS') return r.end(); if (!existsSync(f)) { r.statusCode = 404; return r.end() } const da = +(u.searchParams.get('da') ?? 0), n = +(u.searchParams.get('n') ?? statSync(f).size - da); r.setHeader('Content-Length', n); createReadStream(f, { start: da, end: da + n - 1, highWaterMark: 1 << 22 }).pipe(r) }).listen(5417, '127.0.0.1')
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--ignore-gpu-blocklist', '--force_high_performance_gpu', '--disable-renderer-backgrounding'] }), p = (await b.pages())[0]; p.on('console', (m) => console.log('·', m.text().slice(0, 1500))); p.on('pageerror', (e) => console.log('ERR', e.message))
  try {
    await p.goto(`http://127.0.0.1:5417/prove/ricostruzione.html`); await p.waitForFunction('window.confronta')
    const versioni = (E.VERSIONI ?? 'prima=/prove/uscite/nitidezza-prima.js;ora=/src/nitidezza.js').split(';').filter(Boolean).map((v) => { const i = v.indexOf('='), [u, o = ''] = v.slice(i + 1).split('?'); return { nome: v.slice(0, i), u, o: Object.fromEntries(new URLSearchParams(o)) } }), tutto = {}
    if (!E.SOLOPASSI) for (const posto of quali.split(',')) {
      const q = await p.evaluate((o) => confronta(o), { posto, versioni, modi: (E.MODI ?? 'p4').split(','), foto: (E.FOTO ?? '').split(',').filter(Boolean).map(Number), ritagli: E.RITAGLIO ? E.RITAGLIO.split(',').map(Number) : null, salta: +(E.SALTA ?? 10), fino: +(E.FINO ?? 99) }); tutto[posto] = q.numeri
      for (const k in q.foto) writeFileSync(`${FUORI}/${posto}-${k}.png`, Buffer.from(q.foto[k].split(',')[1], 'base64'))
      for (const [k, v] of Object.entries(q.numeri)) console.log(`${posto.padEnd(14)} ${k.padEnd(22)} ${Object.entries(v).map(([a, x]) => `${a} ${typeof x === 'number' ? x.toFixed(2).padStart(6) : x}`).join(' · ')}`)
    }
    if (E.SCRIVI) writeFileSync(`${FUORI}/${E.SCRIVI}.json`, JSON.stringify(tutto, null, 1))
    if (E.PASSI) for (const posto of quali.split(',')) for (const m of E.PASSI.split(',')) console.log('passi', posto, m, await p.evaluate((o) => scriviPassi(o), { posto, modo: m, versione: versioni[versioni.length - 1] }))
    if (E.COSTO) { const J = JSON.parse(readFileSync(`${DATI}/${quali.split(',')[0]}.json`, 'utf8')), [w, h] = E.COSTO.split('x').map(Number); for (const [n, k] of [['p4', 2], ['q4', 1.5]]) console.log('costo', n, JSON.stringify(await p.evaluate((o) => costo(o), { versioni, W: w, H: h, modo: { n, k }, riga: J.righe[12] }))) }
  } finally { await b.close(); srv.close() } process.exit(0)
}
