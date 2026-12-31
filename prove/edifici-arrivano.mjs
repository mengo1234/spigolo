// Gli edifici escono dall'operaio vero? PORTA=5410 node prove/edifici-arrivano.mjs (server acceso, CHROME e ANGOLO come le altre). Ogni rifugio va e torna: se la lista dei pezzi da mandare è sbagliata l'operaio dice errore e per strada l'edificio manca.
import puppeteer from 'puppeteer-core'
const E = process.env, b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--no-sandbox', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--enable-unsafe-swiftshader'] }); let male = 1
try {
  const p = await b.newPage(); await p.setRequestInterception(true); p.on('request', (q) => (q.url().endsWith('/vuota') ? q.respond({ status: 200, contentType: 'text/html', body: '<!doctype html>' }) : q.continue())); await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/vuota`)
  const r = await p.evaluate(async () => {
    const { VERI } = await import('/src/rifugi-veri.js'), W = new Worker('/src/fabbrica.worker.js?worker_file&type=module', { type: 'module' }), out = []
    for (const nome of Object.keys(VERI)) out.push(await new Promise((si) => { const t = setTimeout(() => si([nome, 'tace']), 90000); W.onmessage = ({ data: d }) => { clearTimeout(t); si([nome, d.che === 'monta' ? d.dati.maglie.length : d.testo.split('\n')[0], d.dati?.maglie.filter((m) => m.ombra).length]) }; W.onerror = (e) => { clearTimeout(t); si([nome, 'errore ' + e.message]) }; W.postMessage({ che: 'monta', id: nome, lavoro: { tipo: 'rifugio', nome } }) }))
    return out
  })
  const no = r.filter(([, v, ombra]) => typeof v !== 'number' || !ombra); for (const q of r) console.log((no.includes(q) ? 'NO ' : 'ok ') + q[0] + ': ' + q[1] + (typeof q[1] === 'number' ? ` maglie, ${q[2]} fanno ombra` : '')); male = no.length || !r.length; console.log(male ? 'edifici: ROSSA' : 'edifici: arrivano tutti')
} catch (e) { console.log(String(e.stack ?? e).slice(0, 500)) } finally { await b.close() } process.exit(male ? 1 : 0)
