// Quanto ci mette Windows a preparare il programma della chioma da vicino, contro quello svelto della gente: al massimo una volta e mezza. node prove/chioma-programma.mjs   (come programmi-windows.mjs, ma solo questi due)
import { spawnSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
import { portaLibera } from './porta-libera.mjs'
const E = process.env, dir = join(tmpdir(), 'chioma-programma'), porta = +await portaLibera(), VUOLE = ['svelto', 'chioma da vicino', 'testa da vicino']; mkdirSync(dir, { recursive: true }); let male = 0
const vite = await createServer({ logLevel: 'error', cacheDir: join(tmpdir(), 'vite-chiome-partita'), server: { port: porta, strictPort: true, host: '127.0.0.1', watch: null, hmr: false } }); await vite.listen(); const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 170000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'swiftshader'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox'] }), F = []
try {
  const p = await b.newPage(); p.setDefaultTimeout(160000); await p.goto(`http://127.0.0.1:${porta}/prove/gente-compila.html`); await p.waitForFunction('window.compila'); const { esiti } = await p.evaluate(() => { window.TIENI = 1; return window.compila('ultra') }); await p.close(); await b.close()
  const d = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', '--use-angle=d3d11-warp', '--ignore-gpu-blocklist', '--no-sandbox'] }); try { const q = await d.newPage(); await q.goto('about:blank')
    for (const e of esiti.filter((e) => VUOLE.includes(e.nome))) { const t = await q.evaluate((S) => { const g = window.g ??= (() => { const g = document.createElement('canvas').getContext('webgl2'); g.getSupportedExtensions().forEach((e) => g.getExtension(e)); return g })(), [, f] = S.find(([k]) => k === g.FRAGMENT_SHADER), s = g.createShader(g.FRAGMENT_SHADER); g.shaderSource(s, f); g.compileShader(s); return g.getShaderParameter(s, g.COMPILE_STATUS) ? g.getExtension('WEBGL_debug_shaders').getTranslatedShaderSource(s) : 'NO ' + g.getShaderInfoLog(s) }, e.sorgenti); if (t.startsWith('NO ')) { male++; console.log(e.nome, t.slice(0, 300)); continue } const f = join(dir, e.nome.replace(/\W/g, '-') + '-fs.hlsl'); writeFileSync(f, t); F.push([e.nome, f]) } } finally { await d.close() }
} catch (e) { male++; console.log('NO', e.stack) } finally { await b.close().catch(() => {}); await vite.close() }
const S = {}; for (const [n, f] of F) { const L = []; for (let k = 0; k < 3; k++) { const r = spawnSync('python', ['-I', 'strumenti/cronometra-hlsl.py', '--uno', f], { encoding: 'utf8', timeout: 60000 }), t = (r.stdout ?? '').trim(); L.push(parseFloat(t)); if (!/^[\d.]+ s/.test(t)) { console.log(n, t || (r.stderr ?? '').slice(-300)); break } } S[n] = L.sort((a, c) => a - c)[L.length >> 1]; console.log(n, S[n], 's') }
const k = S['chioma da vicino'] / S.svelto; console.log(k <= 1.5 ? 'ok' : 'NO', 'chioma da vicino:', k.toFixed(2), 'volte lo svelto (al massimo 1,5)'); process.exit(male || !(k <= 1.5) ? 1 : 0)
