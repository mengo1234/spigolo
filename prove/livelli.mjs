// node prove/livelli.mjs  (server acceso): gli edifici seguono qualita.nome anche mentre si gioca, stando fermi. Serve src/qualita.js con `globalThis.__q` o ?edifici= assente.
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 300000, args: ['--no-sandbox', '--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] })
const p = await b.newPage(); await p.setViewport({ width: 320, height: 200 }); p.on('pageerror', (e) => console.log('ERR', e.message))
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 90000 })
await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("document.body.dataset.schermo === 'sci'", { timeout: 150000 })
const esiti = await p.evaluate(async () => {
  const sc = window.__s.scena, M = sc.ap, F = window.__fabbrica, q = null; window.__s.S.fase = 'foto'; sc.passo = () => {}; sc.disegna = () => {}
  const c = M.case.find((c) => c.n === 'Flecknerhütte'), x = c.p[0] + 6, z = c.p[1] + 9, fuori = []; M.prepara(x, z); await F.finito()
  for (const n of ['leggera', 'media', 'alta', 'leggera', 'ultra']) {
    sc.scegli(n); for (let i = 0; i < 3; i++) { for (let k = 0; k < 8; k++) { M.aggiornaRifugi(x, z); await new Promise((r) => setTimeout(r, 20)) } await F.finito() } M.aggiornaRifugi(x, z)
    let pezzi = 0; c.o.traverse((o) => { if (o.userData.fino && o.visible) pezzi += o.userData.tri }); fuori.push([n, F.livello.nome, Math.round(pezzi / 1e3)])
  }
  return fuori
})
console.log(esiti.map((e) => e.join(' ')).join('\n')); await b.close()
const T = Object.fromEntries(esiti.map(([n, , t]) => [n, t])), bene = esiti.every(([a, c]) => a === c) && T.leggera === 0 && T.media > 0 && T.alta > T.media && T.ultra >= T.alta
console.log(bene ? 'TUTTO BENE' : 'NON VA'); process.exit(bene ? 0 : 1)
