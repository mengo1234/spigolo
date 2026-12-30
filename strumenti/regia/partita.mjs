import puppeteer from 'puppeteer-core'
import { spawn } from 'node:child_process'
const U = process.argv[2], E = process.env, dormi = (ms) => new Promise((f) => setTimeout(f, ms))
const env = { ...E, PORTA: '5477', SPIA: '9477', APRE: 'ultra', LIVELLO: 'ultra', SU: 'spento', MISURA: '1920x1080', APERTURA: '900' }
const V = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--port', '5477', '--strictPort', '--host', '127.0.0.1'], { stdio: ['ignore', 'ignore', 'inherit'] })
let su = false; for (let i = 0; i < 60 && !su; i++) { await dormi(500); su = await fetch('http://127.0.0.1:5477/').then((r) => r.ok, () => false) }
console.log('server', su); if (!su || process.argv[3] === 'solo-server') { V.kill(); process.exit(su ? 0 : 1) }
const G = spawn(process.execPath, ['prove/giro-fluido.mjs', 'apri'], { stdio: ['ignore', 'pipe', 'inherit'], env }); let b, male = 0
try {
  await new Promise((si, no) => { G.stdout.on('data', (d) => { const t = String(d); process.stdout.write(t.slice(0, 300)); if (/pronta in/.test(t)) si() }); G.on('exit', () => no(Error('il gioco non è partito'))) })
  b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9477', defaultViewport: null, protocolTimeout: 300000 }); const p = (await b.pages()).find((q) => q.url().includes(':5477'))
  p.on('pageerror', (e) => { male++; console.log('ERR', e.message) }); p.on('console', (m) => { if (/context lost|GL_INVALID|Two textures|VALIDATE_STATUS|texture units/i.test(m.text())) { male++; console.log('SCHEDA', m.text().slice(0, 200)) } })
  await p.evaluate(() => { __giro.regola('ultra', 'spento'); __s.scena.dimensiona() })
  for (const [q, h, s] of [['terrazza', 11, 25], ['veloce', 11, 10], ['paese', 11, 25], ['festa', 11, 15], ['bosco', 15.5, 8], ['lago', 15.5, 8], ['festa', 20.5, 15], ['paese', 20.5, 15], ['terrazza', 20.5, 10]]) {
    try {
      await p.evaluate(async (q, h) => { await __giro.vai(q); __s.scena.ap.cielo.ora(h, 0) }, q, h); await dormi(s * 1000)
      const r = await p.evaluate(async () => { const s = []; let a = performance.now(); for (let i = 0; i < 40; i++) { await new Promise(requestAnimationFrame); const o = performance.now(); s.push(o - a); a = o } s.sort((x, y) => x - y); return { mediano: Math.round(s[20]), peggiore: Math.round(s[39]), persa: __s.scena.r.getContext().isContextLost(), programmi: __s.scena.r.info.programs.length } }); console.log(q, h, JSON.stringify(r)); if (r.persa) { male++; break }
      await p.screenshot({ path: `${U}/${q}-${h}.jpg`, type: 'jpeg', quality: 85 })
    } catch (e) { male++; console.log('ERR', q, e.message.slice(0, 200)) }
  }
} catch (e) { male++; console.log('ERR', e.stack) } finally { console.log(male ? 'ROSSO ' + male : 'VERDE'); try { await b?.close() } catch {} G.kill(); V.kill(); setTimeout(() => process.exit(male ? 1 : 0), 800) }
