// Quanto ci mette Windows a preparare ogni programma della scheda, dal più lento: sui Mac non si vede. Da fare prima di portare su main un programma nuovo o cambiato.
// USCITE=cartella node prove/programmi-windows.mjs   (Windows, Chrome e python; la scheda non serve: ANGOLO=d3d11-warp). PRIMA=cartella di un giro vecchio: rossa se un programma ci mette oltre una volta e mezza, o 2 s in più.
// Il gioco parte coi programmi finti, che non disegnano niente e si preparano subito; quelli veri si tengono da parte, si traducono e si cronometrano uno per volta, a computer scarico (strumenti/cronometra-hlsl.py).
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
const E = process.env, dir = resolve(E.USCITE ?? 'prove/uscite/programmi-windows'), GIRI = +(E.GIRI ?? 3); mkdirSync(dir, { recursive: true })
// tre pezzi dello svelto della gente per volta, tolti dal testo: dice quale costa
const A = '    if (strato == 5) { col = t0.rgb; dirndlSvelto', B = '    if (tipo == 2) { col = t0.rgb; vec3 t1 = tinta(1.)', C = 'step(ax, .088)); } }'
const senza = (f, dirndl, quadri) => { const k = f.indexOf(A), b = f.indexOf(B, k), z = f.indexOf(C, b) + C.length; if (k < 0 || b < 0 || z < b) return null; return f.slice(0, k) + (dirndl ? '' : f.slice(k, b)) + (quadri ? '' : f.slice(b, z)) + f.slice(z) }
const gente = (f) => (/giaccaNeve\(/.test(f) || f.includes('dirndlSvelto') ? (/^#define RIPIEGO/m.test(f) ? 'gente-svelto' : /^#define CON_FERITE/m.test(f) ? 'gente-ferite' : 'gente-vero') : null)
const spia = () => {
  localStorage.setItem('spigolo', JSON.stringify({ pratico: true, scelto: true, modo: 'joystick', attrezzo: 'sci', voce: false, qualita: 'ultra', opz: { upscaling: 'spento' } })); window.__gente = 'ultra'
  const G = WebGL2RenderingContext.prototype, src = G.shaderSource, att = G.attachShader, link = G.linkProgram, testo = new WeakMap(), X = window.__tutti = new Map(); window.__ultimo = performance.now()
  const VS = '#version 300 es\nvoid main() { gl_Position = vec4(2., 2., 2., 1.); }', FS = '#version 300 es\nprecision highp float; layout(location = 0) out vec4 o; void main() { o = vec4(0.); }'
  G.shaderSource = function (s, t) { testo.set(s, t); return src.call(this, s, this.getShaderParameter(s, this.SHADER_TYPE) === this.VERTEX_SHADER ? VS : FS) }
  G.attachShader = function (p, s) { (p.__s ??= {})[this.getShaderParameter(s, this.SHADER_TYPE) === this.VERTEX_SHADER ? 'v' : 'f'] = testo.get(s); return att.call(this, p, s) }
  G.linkProgram = function (p) { const { v, f } = p.__s ?? {}; if (f && !X.has(v + f)) { X.set(v + f, { v, f }); window.__ultimo = performance.now() } return link.call(this, p) }
}
let male = 0; const vite = await createServer({ logLevel: 'error', server: { port: 5493, host: '127.0.0.1', watch: null, hmr: false } }); await vite.listen(); const base = `http://127.0.0.1:${vite.httpServer.address().port}/`
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 1800000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11-warp'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox', '--mute-audio', '--window-size=640,360'] })
let P = []; const VERTICI = new Map() // i programmi dei vertici, uno per testo: tanti colori diversi usano gli stessi
try {
  const p = await b.newPage(); await p.setViewport({ width: 640, height: 360 }); p.on('pageerror', (e) => console.log('pagina:', e.message.slice(0, 240))); await p.evaluateOnNewDocument(spia); await p.goto(base, { timeout: 300000 })
  const quanti = () => p.evaluate(() => [window.__tutti.size, Math.round((performance.now() - window.__ultimo) / 1000), document.body.dataset.schermo ?? '', !!window.__s?.scena?.gentePronta]); await p.waitForFunction('document.body.dataset.vivo', { timeout: 900000 }); await p.evaluate(() => document.getElementById('giretto')?.click())
  for (const t0 = Date.now(); Date.now() - t0 < +(E.MINUTI ?? 12) * 60e3;) { await new Promise((r) => setTimeout(r, 15000)); const q = await quanti(); console.log('raccolti', JSON.stringify(q)); if (q[2] === 'sci' && q[1] > 60) break }
  P = await p.evaluate(() => [...window.__tutti.values()]); await p.close()
  const q = await b.newPage(); await q.goto('about:blank'); console.log(await q.evaluate(() => { const g = window.g = document.createElement('canvas').getContext('webgl2'); g.getSupportedExtensions().forEach((e) => g.getExtension(e)); window.x = g.getExtension('WEBGL_debug_shaders'); return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL) }))
  for (const r of [...P]) { const n = gente(r.f); if (n !== 'gente-svelto') continue; r.nome = n; for (const [che, d, k] of [['senza-zone', 1, 1], ['solo-dirndl', 0, 1], ['solo-quadri', 1, 0]]) { const f = senza(r.f, d, k); if (f) P.push({ v: r.v, f, nome: `${n}-${che}` }) } }
  // il nome: quello del materiale più le funzioni che hanno in pochi
  const funzioni = (f) => [...new Set([...f.matchAll(/^\s*(?:float|vec[234]|void|mat[234]) (\w+)\s*\(/gm)].map((m) => m[1]))], conto = new Map(); for (const r of P) for (const k of funzioni(r.f)) conto.set(k, (conto.get(k) ?? 0) + 1)
  for (const r of P) { r.nome ??= gente(r.f) ?? [(r.f.match(/^#define SHADER_NAME (\S*)/m)?.[1] || r.f.match(/^#define SHADER_TYPE (\S+)/m)?.[1] || 'programma'), ...funzioni(r.f).filter((k) => k !== 'main').sort((a, c) => conto.get(a) - conto.get(c)).slice(0, 3)].join('-'); r.id = createHash('sha1').update(r.v + r.f).digest('hex').slice(0, 6)
    const t = await q.evaluate((v, f) => [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]].map(([k, t]) => { const s = g.createShader(k); g.shaderSource(s, t); g.compileShader(s); const r = g.getShaderParameter(s, g.COMPILE_STATUS) ? x.getTranslatedShaderSource(s) : 'NO ' + g.getShaderInfoLog(s); g.deleteShader(s); return r }), r.v, r.f)
    if (t[1].startsWith('NO ')) { console.log('NO traduzione', r.nome, t[1].slice(0, 300)); male++; r.salta = true; continue } r.file = `${dir}/${r.nome.replace(/[^\w-]/g, '')}-${r.id}-fs.hlsl`; writeFileSync(r.file, t[1]); writeFileSync(r.file.replace('.hlsl', '.glsl'), r.f)
    if (t[0].startsWith('NO ')) { console.log('NO traduzione dei vertici', r.nome, t[0].slice(0, 300)); male++ } else { r.vs = createHash('sha1').update(r.v).digest('hex').slice(0, 6); r.fileV = `${dir}/${r.nome.replace(/[^\w-]/g, '')}-${r.vs}-vs.hlsl`; if (!VERTICI.has(r.vs)) { VERTICI.set(r.vs, { nome: r.nome, id: r.vs, file: r.fileV, lettere: r.v.length, tempi: [], di: [] }); writeFileSync(r.fileV, t[0]); writeFileSync(r.fileV.replace('.hlsl', '.glsl'), r.v) } VERTICI.get(r.vs).di.push(r.nome) } }
} catch (e) { male++; console.log('NO', e.stack) } finally { await b.close(); await vite.close() }
const crono = (f) => { const r = spawnSync('python', ['-I', 'strumenti/cronometra-hlsl.py', '--uno', f], { encoding: 'utf8', timeout: +(E.TEMPO ?? 400) * 1000 }), t = (r.stdout ?? '').trim(); return { t, s: r.error ? Infinity : /^[\d.]+ s/.test(t) ? parseFloat(t) : NaN, guasto: r.error ? 'oltre il tempo massimo' : t || (r.stderr ?? '').slice(-200) } }, tra = (L) => [...L].sort((a, c) => a - c)[L.length >> 1]
if (E.SOLO) P = P.filter((r) => new RegExp(E.SOLO).test(r.nome)) // SOLO=gente-svelto: solo quelli
const V = P.filter((r) => r.file && r.nome.startsWith('gente-')), R = P.filter((r) => r.file && !r.nome.startsWith('gente-')); for (const r of P) r.tempi = []
for (let g = 0; g < GIRI; g++) for (const r of g % 2 ? [...V].reverse() : V) { const c = crono(r.file); r.tempi.push(c.s); r.dice = c.guasto; console.log(`giro ${g + 1}`, r.nome, r.id, c.t || c.guasto) } // la gente più volte, a turno
for (const r of R) { const c = crono(r.file); r.tempi.push(c.s); r.dice = c.guasto }
const W = [...VERTICI.values()].filter((r) => !E.SOLO || r.di.some((n) => new RegExp(E.SOLO).test(n))); for (let g = 0; g < GIRI; g++) for (const r of W) if (!g || r.tempi[0] > 2) { const c = crono(r.file); r.tempi.push(c.s); r.dice = c.guasto }
const TV = W.map((r) => ({ nome: r.nome, id: r.id, s: tra(r.tempi), tempi: r.tempi, lettere: r.lettere, di: [...new Set(r.di)], dice: r.dice })).sort((a, c) => (c.s || 0) - (a.s || 0)); writeFileSync(dir + '/classifica-vertici.json', JSON.stringify(TV, null, 1))
console.log(`\nCLASSIFICA DEI VERTICI, ${TV.length} programmi, ${TV.reduce((s, r) => s + (r.s || 0), 0).toFixed(0)} s in tutto`); for (const r of TV.slice(0, 60)) console.log('VERTICI', String(r.s).padStart(7), 's ', r.nome, r.id, JSON.stringify(r.tempi), 'usato da', r.di.length); const persiV = TV.filter((r) => Number.isNaN(r.s)); if (persiV.length) { male++; console.log(`NO ${persiV.length} programmi dei vertici non cronometrati. ${persiV[0].nome}: ${persiV[0].dice}`) }
const T = [...V, ...R].map((r) => ({ nome: r.nome, id: r.id, s: tra(r.tempi), tempi: r.tempi, lettere: r.f.length, dice: r.dice })).sort((a, c) => (c.s || 0) - (a.s || 0)); writeFileSync(dir + '/classifica.json', JSON.stringify(T, null, 1))
console.log(`\nCLASSIFICA, ${T.length} programmi, ${T.reduce((s, r) => s + (r.s || 0), 0).toFixed(0)} s in tutto`); for (const r of T) console.log(String(r.s).padStart(7), 's ', r.nome, r.id, r.tempi.length > 1 ? JSON.stringify(r.tempi) : '', Number.isNaN(r.s) ? r.dice.slice(0, 200) : '')
if (E.PRIMA && existsSync(E.PRIMA + '/classifica.json')) { const era = new Map(); for (const r of JSON.parse(readFileSync(E.PRIMA + '/classifica.json', 'utf8'))) era.set(r.nome, Math.max(era.get(r.nome) ?? 0, r.s ?? 0)); for (const r of T) { const q = era.get(r.nome); if (q && r.s > 1 && (r.s > q * 1.5 || r.s > q + 2)) { male++; console.log(`NO ${r.nome}: ${q} s prima, ${r.s} adesso`) } } }
const persi = T.filter((r) => Number.isNaN(r.s)); if (persi.length) { male++; console.log(`NO ${persi.length} programmi non cronometrati: la classifica non vale. ${persi[0].nome}: ${persi[0].dice}`) }
if (T.length < (E.SOLO ? 1 : 20)) { male++; console.log('NO troppo pochi programmi: il gioco non è partito davvero') } process.exit(male ? 1 : 0)
