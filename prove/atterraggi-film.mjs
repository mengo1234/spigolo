// Fotogrammi dello stesso atterraggio nel gioco vero, col tempo fermo fra uno e l'altro (server acceso; PORTA, W, H, LIVELLO).
// node prove/atterraggi-film.mjs cartella [pista fresca tavola curva frenata caduta valanga ...]   → prove/uscite/<cartella>/<nome>-NN.jpg
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const E = process.env, [cartella = 'atterraggi', ...voglio] = process.argv.slice(2), dir = E.CARTELLA || `prove/uscite/${cartella}`; mkdirSync(dir, { recursive: true })
const t0 = Date.now(), ora = (q) => console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`, q)
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 1200000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: +(E.W ?? 720), height: +(E.H ?? 540) }); let n = 0
  p.on('pageerror', (e) => { if (n++ < 6) console.log('ERR', e.stack?.split('\n').slice(0, 5).join(' | ')) }); p.on('console', (m) => { if (['error', 'warn'].includes(m.type()) && n++ < 40 && !/pointer|AudioContext|GPU stall|Failed to load/.test(m.text())) console.log(m.type(), m.text().slice(0, 900)) })
  p.setDefaultTimeout(+(E.ATTESA ?? 240) * 1000); p.setDefaultNavigationTimeout(+(E.ATTESA ?? 240) * 1000)
  await p.evaluateOnNewDocument(() => { // l'orologio lo tiene la prova
    let avanti = 0; const raf = window.requestAnimationFrame.bind(window), ora = performance.now.bind(performance); performance.now = () => (window.__fermo ? window.__qui : ora()) + avanti
    window.requestAnimationFrame = (f) => { if (f.name === 'ciclo') { window.__giro = f; if (window.__fermo) return 0 } return raf((t) => f(window.__fermo ? performance.now() : t + avanti)) }
    window.ferma = () => { window.__qui = ora(); window.__fermo = true }; let passo = 1000 / 60; window.__passo = (n) => { passo = 1000 / n }; window.avanza = () => { avanti += passo; window.__giro(performance.now()) }
  })
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`); await p.waitForFunction('document.body.dataset.vivo'); ora('pagina')
  await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("window.__s && __s.S?.fase === 'scia'"); ora('in pista')
  await p.addScriptTag({ type: 'module', url: '/prove/atterraggi-scene.js' }); await p.waitForFunction('window.SCENE')
  if (E.SCENE_IN_PIU) { await p.addScriptTag({ type: 'module', url: E.SCENE_IN_PIU }); await p.waitForFunction('window.TRICK_PRONTI') }
  if (E.LIVELLO) await p.evaluate((l) => { __s.scena.scegli(l) }, E.LIVELLO)
  await p.evaluate(() => { ferma(); prepara() }); ora('pronti')
  for (const nome of voglio.length ? voglio : ['pista', 'fresca']) {
    const via = Date.now(); let k = 0; await p.evaluate((n) => SCENE.metti(n), nome)
    for (;;) { const q = await p.evaluate(() => SCENE.prossimo()); if (!q) break; if (q.aspetta) { await new Promise((r) => setTimeout(r, q.aspetta)); continue } writeFileSync(`${dir}/${nome}-${String(k++).padStart(2, '0')}.jpg`, Buffer.from(q.foto.split(',')[1], 'base64')); if (q.dice) console.log(nome, q.dice) }
    console.log(`${dir}/${nome} · ${k} foto · ${((Date.now() - via) / 1000).toFixed(0)} s`)
  }
} finally { await b.close() }
