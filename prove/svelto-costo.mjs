// Quanto costa in più al compilatore di Windows il programma svelto della gente: quello di qui e quello di un altro commit, a coppie e a turno sulla stessa macchina. Solo Windows (Chrome, python, d3dcompiler).
//   node prove/svelto-costo.mjs [commit di confronto, di solito origin/main] [coppie]
// Rossa se lo svelto di qui ci mette oltre il 15% in più.
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
const [prima = 'origin/main', coppie = 6] = process.argv.slice(2), dir = process.env.USCITE ?? 'prove/uscite/svelto-costo', FILE = ['src/persone-corpo.js', 'src/svelto-zone.js']; mkdirSync(dir, { recursive: true })
const qui = FILE.map((f) => readFileSync(f)), metti = (k) => FILE.forEach((f, i) => writeFileSync(f, k ? execFileSync('git', ['show', `${prima}:${f}`], { maxBuffer: 1e9 }) : qui[i]))
const traduci = async (nome) => { const v = await (await createServer({ server: { port: 5483, host: '127.0.0.1', hmr: false, watch: null }, logLevel: 'error' })).listen(), b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--no-sandbox', '--use-angle=' + (process.env.ANGOLO ?? 'd3d11-warp'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-gpu'] })
  try { const p = await b.newPage(); await p.goto(`http://127.0.0.1:${v.config.server.port}/prove/persone-studio.html`, { timeout: 300000 }); await p.waitForFunction('window.pronto', { timeout: 300000 })
    const t = await p.evaluate(() => { ST.K.passaA({ RIPIEGO: '' }); ST.aggiungi('sciatore', 3); const g = ST.r.getContext(), x = g.getExtension('WEBGL_debug_shaders'), prima = g.compileShader, fatti = []; g.compileShader = function (s) { fatti.push(s); return prima.call(this, s) }; ST.r.compile(ST.s, ST.c); const s = fatti.find((s) => g.getShaderParameter(s, g.SHADER_TYPE) === g.FRAGMENT_SHADER && /^#define RIPIEGO/m.test(g.getShaderSource(s))); if (!s) return 'NO svelto'; return g.getShaderParameter(s, g.COMPILE_STATUS) ? x.getTranslatedShaderSource(s) : 'NO ' + g.getShaderInfoLog(s) })
    if (t.startsWith('NO ') || t.length < 5000) throw new Error(nome + ': ' + t.slice(0, 400)); const f = `${dir}/${nome}.hlsl`; writeFileSync(f, t); console.log(nome, Math.round(t.length / 1000) + ' mila caratteri'); return f } finally { await b.close(); await v.close() } }
let F; try { const d = await traduci('dopo'); metti(1); F = [await traduci('prima'), d] } finally { metti(0) }
const T = [[], []], crono = (f) => { const t = execFileSync('python', ['-I', 'strumenti/cronometra-hlsl.py', '--uno', f], { encoding: 'utf8', timeout: 400000 }).trim(), s = parseFloat(t); if (!/^[\d.]+ s/.test(t)) throw new Error('il compilatore dice: ' + t.slice(0, 300)); return s }
for (let k = 0; k < +coppie; k++) for (const i of k % 2 ? [1, 0] : [0, 1]) T[i].push(crono(F[i]))
const mezzo = (L) => [...L].sort((a, c) => a - c)[L.length >> 1], r = mezzo(T[1].map((d, i) => d / T[0][i])); console.log('prima', T[0].join(' '), '| dopo', T[1].join(' ')); console.log(`RAPPORTO dopo/prima ${r.toFixed(2)}   ${mezzo(T[0]).toFixed(2)} s -> ${mezzo(T[1]).toFixed(2)} s`); process.exit(r > 1.15 ? 1 : 0)
