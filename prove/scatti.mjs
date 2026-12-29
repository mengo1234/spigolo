// Dove si inceppa il gioco: ogni fotogramma lungo, con il momento, i programmi grafici compilati e i triangoli. node prove/scatti.mjs [pista]
import puppeteer from 'puppeteer-core'
const pista = process.argv[2] ?? 'r-saxner2'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--disable-gpu-shader-disk-cache'] })
const p = await b.newPage(); await p.setViewport({ width: 412, height: 915, deviceScaleFactor: 2 })
p.on('pageerror', (e) => console.log('ERR', e.message))
const dormi = (ms) => new Promise((r) => setTimeout(r, ms))
await p.goto(process.env.INDIRIZZO ?? 'http://127.0.0.1:5410/'); await p.waitForFunction("document.body.dataset.vivo", { timeout: 40000 }); await dormi(1500)
await p.addScriptTag({ type: 'module', url: '/prove/attore.js' }); await p.waitForFunction('window.attore')
await p.evaluate(() => { window.lunghi = []; window.t0 = performance.now(); let u = t0; const f = (t) => { const S = __s.S, sc = __s.scena; if (t - u > 60) lunghi.push([Math.round(t - t0), Math.round(t - u), S?.passo ?? '-', S?.fase ?? '-', S?.d ? Math.round(S.d.s) : 0, sc.r.info.programs.length]); u = t; requestAnimationFrame(f) }; requestAnimationFrame(f) })
await p.evaluate(() => attore.posa(attore.POSE.dritto)); p.evaluate((i) => __s.avvia(__s.GARE.find((l) => l.id === i)), pista)
await p.waitForFunction("window.__s && __s.S?.passo === 'sci'", { timeout: 60000 }); await p.evaluate(() => attore.posa({}))
await p.waitForFunction("window.__s && __s.S?.fase === 'scia'", { timeout: 40000 }); await dormi(14000)
const inizio = await p.evaluate(() => performance.now() - t0)
for (const q of [300, 700, 1050]) { await p.evaluate((q) => { __s.S.d.s = q; if (__s.S.fase === 'pausa') __s.S.fase = 'scia' }, q); await dormi(5000) }
const tutti = await p.evaluate(() => lunghi), giu = tutti.filter((x) => x[0] > inizio - 14000 && x[3] !== 'prepara' && x[3] !== 'conto'), casa = tutti.filter((x) => x[3] === 'prepara' || x[3] === 'conto')
const somma = (l) => ({ quanti: l.length, oltre250: l.filter((x) => x[1] > 250).length, totale_ms: l.reduce((a, x) => a + x[1], 0), peggiore: Math.max(0, ...l.map((x) => x[1])) })
console.log('prima della discesa', JSON.stringify(somma(casa)), '\nin discesa', JSON.stringify(somma(giu)))
console.log(await p.evaluate(() => JSON.stringify(__s.scena.r.info.render)))
console.log('gruppo', await p.evaluate(() => { const G = __s.scena.s.children.find((o) => o.type === 'Group' && o.children.length > 20 && o !== __s.scena.mondo.rifugio); return JSON.stringify(G.children.map((m) => { let n = 0; m.traverseVisible((q) => { if (q.isMesh) n += (q.geometry.index?.count ?? q.geometry.attributes.position.count) / 3 * (q.isInstancedMesh ? q.count : 1) }); return [m.type.slice(0, 4), m.material?.color?.getHexString() ?? '', m.count ?? '', Math.round(n / 1000)] }).filter((x) => x[3] > 4)) }))
console.log('tri', await p.evaluate(() => { const conta = (o) => { let n = 0; o.traverseVisible((m) => { if (m.isMesh) n += (m.geometry.index?.count ?? m.geometry.attributes.position?.count ?? 0) / 3 * (m.isInstancedMesh ? m.count : 1) }); return Math.round(n / 1000) }; const sc = __s.scena; return JSON.stringify(sc.s.children.map((o) => [o === sc.tu.gruppo ? 'sciatore' : o === sc.mondo.rifugio ? 'rifugio' : o.name || o.type + ':' + (o.geometry?.type ?? o.children.length) + (o.isInstancedMesh ? 'x' + o.count : ''), conta(o)]).filter((x) => x[1] > 8).sort((a, b) => b[1] - a[1])) }))
await b.close()
