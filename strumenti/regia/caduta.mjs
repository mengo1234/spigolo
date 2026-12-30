// node prove/uscite/caduta.mjs <cartella> [magri]: perché la scheda cade. Server senza ricarica, registro di Chrome, ogni secondo che programma è in cottura
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
import { writeFileSync, mkdirSync } from 'node:fs'
import { spawn } from 'node:child_process'
const U = process.argv[2], spegni = process.argv[3], dormi = (ms) => new Promise((f) => setTimeout(f, ms)); mkdirSync(U, { recursive: true })
const V = await createServer({ root: process.cwd(), logLevel: 'info', server: { port: 5477, strictPort: true, host: '127.0.0.1', watch: null, hmr: false } }); await V.listen()
const t0 = Date.now(), dice = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(0).padStart(4), ...a), righe = []
const G = spawn(process.execPath, ['prove/giro-fluido.mjs', 'apri'], { env: { ...process.env, PARLA: '1', PORTA: '5477', SPIA: '9477', APRE: 'ultra', LIVELLO: 'ultra', SU: 'spento', MISURA: '1920x1080', APERTURA: '600' } }); let b, male = 0
const pronta = new Promise((si, no) => { for (const s of [G.stdout, G.stderr]) s.on('data', (d) => { for (const r of String(d).split('\n')) { if (!r.trim() || /X3577|X3570|X4008/.test(r)) continue; righe.push(((Date.now() - t0) / 1000).toFixed(0) + ' ' + r.slice(0, 600)); if (/PERSA|gpu.process|GPU process|exit_code|Watchdog|watchdog|crash|device removed|DXGI|out of memory|ERR /i.test(r)) dice('*', r.slice(0, 300)); if (/pronta in/.test(r)) { dice(r.slice(0, 60)); si() } } }); G.on('exit', () => no(Error('chiuso'))) })
try {
  await pronta; b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9477', defaultViewport: null, protocolTimeout: 120000 }); const p = (await b.pages()).find((q) => q.url().includes(':5477'))
  let dove = '?', prima = '', caduta = false; p.on('framenavigated', (f) => { if (f === p.mainFrame()) { male++; caduta = true; dice('PAGINA RICARICATA a', dove) } })
  if (spegni === 'magri') await p.evaluate(async () => { (await import('/src/magri.js')).MAGRI.accesi = false }); await p.evaluate(() => { __giro.regola('ultra', 'spento'); __s.scena.dimensiona() })
  let via = true; const guarda = (async () => { while (via && !caduta) { await dormi(1000); try { const r = await Promise.race([p.evaluate(() => { const g = __s.scena.guardia, c = [...new Set(g.corso.map((q) => (q.m.name || q.m.type) + '/' + (q.o?.name || q.o?.parent?.name || '')))]; return { persa: __s.scena.r.getContext().isContextLost(), n: g.corso.length, fila: g.fila.length, c: c.slice(0, 5), geo: __s.scena.r.info.memory.geometries, img: __s.scena.r.info.memory.textures, tri: __s.scena.r.info.render.triangles } }), dormi(8000).then(() => 'non risponde da 8 s')]), t = JSON.stringify(r); if (t !== prima) { prima = t; righe.push(((Date.now() - t0) / 1000).toFixed(0) + ' STATO ' + dove + ' ' + t); if (r.persa || typeof r === 'string') dice(dove, t.slice(0, 400)) } if (r.persa) { male++; caduta = true } } catch (e) { righe.push('stato: ' + e.message) } } })()
  for (const [q, h, s] of [['terrazza', 11, 45], ['veloce', 11, 12], ['paese', 11, 30], ['festa', 20.5, 25], ['bosco', 15.5, 8], ['lago', 15.5, 10], ['terrazza', 20.5, 10]]) { if (caduta) break; dove = q; dice('vado', q, h)
    try { await p.evaluate(async (q, h) => { await __giro.vai(q); __s.scena.ap.cielo.ora(h, 0) }, q, h); for (let i = 0; i < s && !caduta; i++) await dormi(1000); if (caduta) break
      const r = await p.evaluate(async () => { const s = []; let a = performance.now(); for (let i = 0; i < 40; i++) { await new Promise(requestAnimationFrame); const o = performance.now(); s.push(o - a); a = o } s.sort((x, y) => x - y); return { mediano: Math.round(s[20]), peggiore: Math.round(s[39]) } }); dice(q, h, JSON.stringify(r)); await p.screenshot({ path: `${U}/${q}-${h}.jpg`, type: 'jpeg', quality: 85 })
    } catch (e) { male++; dice('ERR', q, e.message.slice(0, 200)); break } }
  via = false; await guarda
} catch (e) { male++; dice('ERR', e.message) } finally { writeFileSync(`${U}/registro.txt`, righe.join('\n')); console.log(male ? 'ROSSO ' + male : 'VERDE'); try { await b?.close() } catch {} G.kill(); await V.close(); setTimeout(() => process.exit(male ? 1 : 0), 800) }
