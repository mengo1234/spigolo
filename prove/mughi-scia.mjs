// Uno che passa in mezzo agli arbusti del fuoripista, visto di fianco in otto momenti. PORTA=5410 [V=8] node prove/mughi-scia.mjs uscita.jpg
// Controlla che sotto gli sci si schiaccino, che dopo tornino su dov'erano, e che la neve caduta resti a terra.
import assert from 'node:assert/strict'
import puppeteer from 'puppeteer-core'
const [, , uscita = 'prove/uscite/mughi-scia.jpg'] = process.argv, W = +(process.env.L ?? 420), V = +(process.env.V ?? 8)
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 100000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] })
const p = await b.newPage(); await p.setViewport({ width: W, height: W }); const rotti = []; p.on('pageerror', (e) => rotti.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && rotti.push(m.text().slice(0, 900)))
try {
  await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/prove/alberi-banco.html?livello=alta`); await p.waitForFunction('window.pronto', { timeout: 60000 })
  const o = await p.evaluate(async (V) => {
    pianta([]); await arbusti([[0, 0, 1.25, 1.4, 0], [2.6, 0.4, 1.3, 1.3, 1], [-2.6, -1.9, 1.0, 1.2, 0]]); const tela = document.getElementById('c'), q = new OffscreenCanvas(96, 96).getContext('2d', { willReadFrequently: true })
    const vista = () => guarda(0.9, 1.7, 5.6, 0.9, 0.45, 0, 50), scura = () => { q.drawImage(tela, 0, 0, 96, 96); const d = q.getImageData(0, 0, 96, 96).data, r = []; for (let y = 0; y < 96; y++) { let n = 0; for (let x = 0; x < 96; x++) { const i = (y * 96 + x) * 4; if (d[i] + d[i + 1] + d[i + 2] < 260) n++ } r.push(n) } return r.slice(0, 50).reduce((a, n) => a + n, 0) } // quanto scuro sta sopra la metà
    let t = 50, n = 0, folto = 0; const foto = [], alto = [], C = B.carico, mostra = [-3, -0.9, 0, 0.8, 2.2, 3.6, 5.5, 26], prove = []
    for (let x = -7; x < 27; x += V / 60) {
      t += 1 / 60; C.tocca(x, 0, 0.1, t); folto = Math.max(folto, mughi.tocca(x, 0, 0.1, t)); ARIA.uTempo.value = t; C.passo(t)
      if (x >= mostra[n]) { n++; vista(); alto.push(scura()); foto.push(tela.toDataURL('image/jpeg', 0.9)) }
    }
    return { foto, alto, folto, polvere: window.polvere ?? 0, scritta: Math.max(...mughi.vicini[0].geometry.attributes.spoglio.array), neve: [...mughi.toccati.values()].map((s) => +(s.q.reduce((a, v) => a + v, 0) / 12).toFixed(2)) } }, V)
  await p.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(4,${W}px);gap:3px;background:#000}</style>${o.foto.map((u) => `<img src="${u}">`).join('')}`); await p.setViewport({ width: 4 * (W + 3), height: 200 }); await new Promise((r) => setTimeout(r, 200)); await p.screenshot({ path: uscita, type: 'jpeg', quality: 88, fullPage: true })
  console.log('scuro sopra', o.alto.join(' '), '· folto', o.folto.toFixed(2), '· sbuffi', o.polvere, '· neve rimasta', o.neve.join(' ')); assert.deepEqual(rotti, [])
  assert.ok(Math.min(...o.alto.slice(1, 5)) < o.alto.at(-1) * 0.8, 'al passaggio si abbassano (a confronto con sé stessi, già senza neve)'); assert.ok(o.alto.at(-1) / o.alto[0] > 0.9, 'poi tornano su'); assert.ok(o.neve[0] < 0.35 && o.scritta > 2000, 'la neve cade, e si vede'); assert.ok(o.folto > 0.5 && o.polvere > 10, 'frenano e sbuffano')
} finally { await b.close() }
