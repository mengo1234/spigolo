// Quanto costa un ramo rispetto a un altro: le due versioni nello stesso browser, fotogrammi alternati, così il disturbo del computer pesa uguale.
// PORTE=5474,5473 node prove/confronto.mjs   (due server accesi: prima quello di riferimento) · LIVELLO=alta · LATO=1280x800
import puppeteer from 'puppeteer-core'
const PORTE = (process.env.PORTE ?? '5474,5473').split(','), [W, H] = (process.env.LATO ?? '1280x800').split('x').map(Number)
const VISTE = { bosco: [-538, -500, 1.8, 60], 'albero-5m': [-445, -437, 1.7, 200], margine: [-306, -245, 1.9, 285], pista: [-1105, 1010, 2.2, 30] }
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 300000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] })
const P = []; for (const porta of PORTE) {
  const p = await b.newPage(); await p.setViewport({ width: W, height: H }); p.on('pageerror', (e) => console.log('ERR', porta, e.message)); await p.goto(`http://127.0.0.1:${porta}/`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 200000 })
  await p.evaluate((n) => { const s = __s.scena; s.scegli(n); s.bloccaQualita = true; s.disegna = () => {}; document.getElementById('giretto').click() }, process.env.LIVELLO ?? 'alta'); await p.waitForFunction("document.body.dataset.schermo === 'sci' && window.__s.S?.R?.extra", { timeout: 200000, polling: 200 })
  await p.evaluate(() => { const sc = __s.scena, M = sc.ap; __s.S.fase = 'foto'; if (sc.guardia) sc.guardia.spenta = true; sc.passo = () => {}; const gl = sc.r.getContext(), px = new Uint8Array(4); let t = 100
    window.vai = async ([x, z, su, dir]) => { M.prepara(x, z); await M.pronto; const c = sc.c, y = M.altezza(x, z) + su, a = dir * Math.PI / 180; c.position.set(x, y, z); c.fov = 62; c.near = 0.15; c.updateProjectionMatrix(); c.lookAt(x + Math.sin(a), y, z - Math.cos(a)); c.updateMatrixWorld(); for (let i = 0; i < 12; i++) { M.aggiorna(c, { x, y, z }, t += 0.1); sc.ritrae() } return sc.r.info.render.triangles }
    window.uno = (n) => { let m = 1e9, s = 1e9; for (let i = 0; i < n; i++) { let q = performance.now(); M.boschi.aggiorna(sc.c, t += 0.016); s = Math.min(s, performance.now() - q); q = performance.now(); sc.ritrae(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); m = Math.min(m, performance.now() - q) } return [m, s] } }); P.push(p) }
for (const [nome, v] of Object.entries(VISTE)) { const o = P.map(() => [1e9, 1e9]), tri = []; for (const [i, p] of P.entries()) { await p.bringToFront(); tri[i] = await p.evaluate((v) => window.vai(v), v) }
  for (let g = 0; g < 5; g++) for (const [i, p] of P.entries()) { await p.bringToFront(); const [m, s] = await p.evaluate(() => window.uno(4)); o[i] = [Math.min(o[i][0], m), Math.min(o[i][1], s)] }
  console.log(nome.padEnd(10), PORTE.map((q, i) => `${q}: ${o[i][0].toFixed(1)} ms, bosco ${o[i][1].toFixed(2)} ms, ${(tri[i] / 1e6).toFixed(2)} M`).join('  |  ')) }
await b.close()
