// Chi sono le cose piene di un posto: triangoli, chiamate, superficie, ridisegni, file che le crea. I numeri non dipendono dalla scheda; i millisecondi si prendono sul PC (fase «pieni» di fluido45.mjs).
//   PORTA=5410 USCITE=cartella node prove/spigolo-pieni.mjs dopo      POSTI=veloce
import puppeteer from 'puppeteer-core'
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { spiaScheda } from './scheda-spia.mjs'
if (process.argv[2] === 'prima') { console.log('qui non c’è un prima'); process.exit(0) }
const E = process.env, U = E.USCITE ?? 'prove/uscite/spigolo'; mkdirSync(U, { recursive: true })
const env = { ...E, PORTA: E.PORTA ?? '5410', SPIA: E.SPIA ?? '9379', APRE: 'ultra', LIVELLO: 'ultra', SU: 'spento', MISURA: E.MISURA ?? '1280x720', APERTURA: E.APERTURA ?? '1200', NASCITE: '1' }
const G = spawn(process.execPath, ['prove/giro-fluido.mjs', 'apri'], { stdio: ['ignore', 'pipe', 'inherit'], env }); let b = null, male = 0
try {
  await new Promise((si, no) => { G.stdout.on('data', (d) => { const t = String(d); if (!/^·/.test(t)) process.stdout.write(t.slice(0, 600)); if (/pronta in/.test(t)) si() }); G.on('exit', () => no(Error('il gioco non è partito'))) })
  b = await puppeteer.connect({ browserURL: `http://127.0.0.1:${env.SPIA}`, defaultViewport: null, protocolTimeout: 1200000 }); const p = (await b.pages()).find((q) => q.url().includes(':' + env.PORTA)); p.on('pageerror', (e) => console.log('ERR', e.message))
  await spiaScheda(p, b, `${U}/pieni-scheda.jsonl`, () => null); // a 1920x1080 sui Mac la pagina si è ricaricata
  await p.evaluate(() => { __giro.regola('ultra', 'spento'); __s.scena.dimensiona() })
  for (const n of (E.POSTI ?? 'veloce').split(',')) {
    console.log('▪', n, JSON.stringify(await p.evaluate(async (n) => (await import('/prove/pieni45.js')).congela(n, 120000), n))); const { foto, ...o } = await p.evaluate(async () => (await import('/prove/pieni45.js')).elenco())
    foto.forEach((u, i) => writeFileSync(`${U}/pieni-${n}-${i ? 'gruppi.png' : 'vera.jpg'}`, Buffer.from(u.split(',')[1], 'base64'))); writeFileSync(`${U}/pieni-${n}.json`, JSON.stringify(o, null, 1)); const { gruppi, ...t } = o; console.log('▪', JSON.stringify(t))
    for (const g of gruppi) { if (g.vede < .05 && g.tr < 5000) continue; console.log(`▪ ${g.k} | ${g.ch} disegni | ${(g.tr / 1e3).toFixed(1)} mila triangoli | si vede ${g.vede}% | colora ${g.colora ?? '?'}%`); for (const q of g.ogg) console.log(`▪     ${q.volte}× ${q.n} | ${(q.tr / 1e3).toFixed(1)}k | ${q.lontano === 1e9 ? 'serie' : q.lontano + ' m'} | ${q.mat} mat | ${q.nato}`) }
    await p.evaluate(async () => (await import('/prove/pieni45.js')).scongela())
  }
} catch (e) { male = 1; console.log('ERR', e.stack) } finally { try { await b?.close() } catch {} G.kill(); setTimeout(() => process.exit(male), 1000) }
