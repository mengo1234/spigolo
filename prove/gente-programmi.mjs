// node prove/gente-programmi.mjs <uscita> [leva,leva]   Le varianti del programma della gente, col testo tradotto per Windows: <uscita>/<leva>-<stadio>-fs.hlsl e -vs.hlsl. Poi strumenti/cronometra-hlsl.py dice quanto ci mette ognuna.
// STADI=pieno,ferite,ripiego (di suo i primi due). Serve Chrome su Windows. Le luci sono quelle del gioco: due direzionali con ombra, un cielo, nebbia, riflessi.
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
const [, , fuori, leve = 'base'] = process.argv, E = process.env, STADI = (E.STADI ?? 'pieno,ferite').split(','); mkdirSync(fuori, { recursive: true })
const v = await createServer({ server: { port: +(E.PORTA ?? 0) || undefined, watch: null, hmr: false }, logLevel: 'error' }); await v.listen(); const base = v.resolvedUrls.local[0]
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox'] }); let male = 0
try {
  const p = await b.newPage(); p.on('pageerror', (e) => { male++; console.log('ERR', e.message.slice(0, 300)) }); await p.goto(base + 'prove/gente-programmi.html', { waitUntil: 'load', timeout: 300000 }); await p.waitForFunction('window.__pronta', { timeout: 300000 })
  for (const l of leve.split(',')) for (const s of STADI) { const r = await p.evaluate((l, s) => window.traduci(l, s), l, s); if (r.errore) { male++; console.log('NO', l, s, r.errore.slice(0, 900)); continue } for (const k of ['vs', 'fs']) { writeFileSync(`${fuori}/${l}-${s}-${k}.hlsl`, r[k]); writeFileSync(`${fuori}/${l}-${s}-${k}.glsl`, r[k + 'G']) } console.log('scritto', l, s, r.fs.length, 'definizioni', r.fsG.match(/^#define (USE_|SHADOW|ENVMAP|FOG|ALPHA)\w+/gm)?.join(' ').replaceAll('#define ', '').slice(0, 400)) }
} finally { await b.close(); await v.close() }
process.exit(male ? 1 : 0)
