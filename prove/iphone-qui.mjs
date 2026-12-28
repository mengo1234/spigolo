// Il conto della memoria come lo chiederebbe un iPhone, ma nel Chrome di questo PC: chi tiene i blocchi grossi, col nome di chi li ha chiesti.
//   npx vite build --minify false --outDir prove/uscite/chiaro ; node prove/iphone-servi.mjs prove/uscite/chiaro 5480 ; node prove/iphone-qui.mjs <secondi>
import puppeteer from 'puppeteer-core'
import { seguiBlocchi } from './memoria-iphone.mjs'
const linux = process.platform === 'linux'
const b = await puppeteer.launch({
  executablePath: process.env.CHROME || (linux ? '/usr/bin/chromium' : 'C:/Program Files/Google/Chrome/Application/chrome.exe'),
  headless: true, protocolTimeout: 300000,
  args: ['--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', ...(linux ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', ...(process.getuid() === 0 ? ['--no-sandbox'] : [])] : [`--use-angle=${process.env.ANGOLO || (process.platform === 'darwin' ? 'metal' : 'd3d11')}`])]
})
try {
  const p = (await b.pages())[0]
  p.on('pageerror', e => console.error(e.message))
  await p.emulate({ viewport: { width: 393, height: 760, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1' })
  await p.evaluateOnNewDocument(seguiBlocchi)
  const c = await p.createCDPSession()
  const uso = async (nome) => {
    await c.send('HeapProfiler.collectGarbage')
    // Non attribuire al gioco le tracce di allocazioni che nel frattempo sono state liberate.
    await p.evaluate(() => { const v = window.__nati; let n = 0; for (const q of v) if (q[0].deref()) v[n++] = q; v.length = n })
    await c.send('HeapProfiler.collectGarbage')
    const u = await c.send('Runtime.getHeapUsage'); console.log(nome, '· oggetti', ((u.usedSize ?? 0) / 1048576).toFixed(0), 'MB · blocchi', ((u.backingStorageSize ?? 0) / 1048576).toFixed(0), 'MB · pagina', ((u.embedderHeapUsedSize ?? 0) / 1048576).toFixed(0), 'MB')
  }
  await p.goto('http://127.0.0.1:5480/', { waitUntil: 'domcontentloaded', timeout: 120000 })
  const t0 = Date.now(), fine = (+process.argv[2] || 80) * 1000
  let k = 0, da = 0, sci = 0
  while (Date.now() - t0 < fine) {
    await new Promise((s) => setTimeout(s, 5000))
    const [schermo, tela, ora] = await p.evaluate(() => { const c = document.getElementById('pista'); return [document.body.classList.contains('sipario') ? 'sipario' : document.body.dataset.schermo, c?.width + '×' + c?.height, performance.now()] })
    da = schermo === 'sci' ? (da || ora) : 0
    sci = da ? ora - da : 0
    console.log(Math.round((Date.now() - t0) / 1000), 's', schermo, tela, '· in pista', Math.round(sci / 1000), 's')
    if (sci >= 10000) break
    if (++k % 4 === 0) await uso('intermedia')
  }
  await uso(sci >= 10000 ? 'in pista' : 'prima della pista')
  const v = await p.evaluate(() => { const g = {}, visti = new Set(); let tot = 0; for (const [w, n, s] of window.__nati) { const B = w.deref(); if (!B || visti.has(B)) continue; visti.add(B); tot += n; const f = s.split('\n').slice(1).map((r) => r.match(/at (?:new |async )?([\w.$<>]+)? ?.*?:(\d+):\d+\)?$/)).filter((m) => m && m[1] && !/construct|segna|Proxy|slice|arrayBuffer|getImageData/.test(m[1])).map((m) => m[1] + ':' + m[2]).slice(0, 4).join(' < '); const q = (g[f] ??= [0, 0]); q[0] += n; q[1]++ } return [tot, Object.entries(g).sort((a, b) => b[1][0] - a[1][0]).slice(0, 45)] })
  console.log('blocchi seguiti', (v[0] / 1048576).toFixed(0), 'MB'); for (const [f, q] of v[1]) console.log((q[0] / 1048576).toFixed(1).padStart(7), 'MB', String(q[1]).padStart(5), f)
  await p.screenshot({ path: 'prove/uscite/iphone-qui.png' })
  if (sci < 10000) throw new Error('Non sono passati 10 secondi in pista, misura incompleta')
} finally { await b.close() }
