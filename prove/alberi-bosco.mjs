// Un bosco fitto sul banco: foto da pochi punti, triangoli e tempo di disegno. PORTE=5410[,5411] [LIVELLO=media] node prove/alberi-bosco.mjs uscita.jpg   (un server per versione da confrontare)
import puppeteer from 'puppeteer-core'
const [, , uscita = 'prove/uscite/alberi-bosco.jpg'] = process.argv, righe = [], A = +(process.env.L ?? 640), H = Math.round(A * 0.5)
for (const porta of (process.env.PORTE ?? '5410').split(',')) {
  const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 100000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] })
  const p = await b.newPage(); await p.setViewport({ width: A, height: H }); p.on('pageerror', (e) => console.log('ERR', e.stack?.slice(0, 400))); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && console.log('·', m.text().slice(0, 700)))
  await p.goto(`http://127.0.0.1:${porta}/prove/alberi-banco.html?livello=${process.env.LIVELLO ?? 'media'}`); await p.waitForFunction('window.pronto', { timeout: 60000 })
  const o = await p.evaluate(() => {
    let r = 7; const caso = () => (r = (r * 16807) % 2147483647) / 2147483647, q = [] // un bosco con una pista in mezzo, fitto come quello vero
    for (let x = -330; x < 330; x += 5.1) for (let z = -500; z < 60; z += 5.1) { if (Math.abs(x + 14 * Math.sin(z / 60)) < 11 || caso() < 0.42) continue; const t = caso(); q.push([x + caso() * 4, z + caso() * 4, 8 + 11 * caso(), t < 0.35 ? 0 : t < 0.55 ? 1 : t < 0.78 ? 2 : t < 0.9 ? 3 : 4]) }
    pianta(q); const gl = B.M.r.getContext(), px = new Uint8Array(4), out = []
    const solo = (n) => { const t = []; for (let i = 0; i < 4; i++) { const a = performance.now(); guarda(...n); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); t.push(performance.now() - a) } return Math.min(...t).toFixed(0) }
    for (const v of [[0, 2, 20, 0, 1.6, -40, 62], [14, 2, -20, 40, 3, -60, 62], [0, 45, 50, 0, 0, -140, 55]]) { guarda(...v); const t = []; let tri = 0; for (let i = 0; i < 5; i++) { const a = performance.now(); tri = guarda(...v); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); t.push(performance.now() - a) } t.sort((a, b) => a - b); out.push([tri, t[1], document.getElementById('c').toDataURL('image/jpeg', 0.9)]) }
    return out })
  console.log(porta, o.map(([t, ms]) => `${(t / 1000).toFixed(0)}k tri ${ms.toFixed(0)} ms`).join(' · ')); righe.push(o); if (process.env.TIENI !== '1') await b.close()
}
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true }), p = await b.newPage(); await p.setViewport({ width: righe.length * (A + 4), height: 200 })
await p.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${righe.length},${A}px);gap:4px;background:#000}img{width:${A}px}</style>${righe[0].map((_, i) => righe.map((r) => `<img src="${r[i][2]}">`).join('')).join('')}`); await new Promise((r) => setTimeout(r, 200)); await p.screenshot({ path: uscita, type: 'jpeg', quality: 88, fullPage: true }); await b.close()
