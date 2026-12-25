// node prove/passi.mjs [nomi]  (server acceso; PORTA, CHROME, ANGOLO, LIVELLO): quanto dura ogni passo quando un rifugio e il paese nascono
// a fotogrammi, come in gioco. Nessuno deve bloccare il disegno: si guarda il peggiore e quanti passano gli 8 millesimi.
import puppeteer from 'puppeteer-core'
const [nomi = ''] = process.argv.slice(2)
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 300000, args: ['--no-sandbox', '--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] })
const p = await b.newPage(); await p.setViewport({ width: 320, height: 200 }); p.on('console', (m) => m.text().startsWith('passo') && console.log(m.text().slice(6))); p.on('pageerror', (e) => console.log('ERR', e.message))
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/?edifici=${process.env.LIVELLO ?? 'media'}`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 90000 })
await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("document.body.dataset.schermo === 'sci'", { timeout: 150000 })
await p.evaluate(async (nomi) => {
  const sc = window.__s.scena, M = sc.ap, F = window.__fabbrica; window.__s.S.fase = 'foto'; sc.passo = () => {}; sc.disegna = () => {}; sc.scorri = () => {} // il resto del gioco sta fermo
  const avvolgi = (o, n, t) => { const f = o[n].bind(o); o[n] = (...a) => { const i = performance.now(), v = f(...a); t.push(performance.now() - i); return v } }
  const rif = [], pae = []; avvolgi(M, 'aggiornaRifugi', rif); if (M.paese?.quartiere) avvolgi(M.paese.quartiere, 'aggiorna', pae)
  for (const c of M.case) {
    if (nomi && !nomi.toLowerCase().split(',').some((n) => c.n.toLowerCase().includes(n))) continue
    rif.length = pae.length = 0; const da = F?.passi.length ?? 0, t0 = performance.now(); let fermo = 0
    for (let k = 0; k < 4000 && fermo < 40; k++) { M.aggiornaRifugi(c.p[0] + 6, c.p[1] + 12); await new Promise((ok) => setTimeout(ok, 4)); fermo = c.neve && !M.paese?.quartiere?.lavoro ? fermo + 1 : 0 }
    const coda = (F?.passi.slice(da) ?? []).map((q) => q[1]), s = (a) => ({ peggiore: +Math.max(0, ...a).toFixed(1), sopra8: a.filter((x) => x > 8).length, passi: a.length, quale: a.indexOf(Math.max(...a)) })
    console.log('passo', c.n, JSON.stringify( { secondi: +((performance.now() - t0) / 1000).toFixed(1), rifugio: s(rif), paese: s(pae), coda: s(coda), lenti: (F?.passi.slice(da) ?? []).filter((q) => q[1] > 8).slice(0, 5).map(([n, t]) => n + ' ' + t.toFixed(0)) }))
  }
}, nomi)
await b.close()
