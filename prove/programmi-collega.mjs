// Il programma vero della gente si collega davvero su Windows? programmi-windows cronometra i due pezzi da soli; qui Chrome li unisce, e si legge LINK_STATUS col messaggio, gli errori e i limiti della scheda.
// USCITE=cartella node prove/programmi-collega.mjs   (ANGOLO=d3d11-warp o d3d11; TUTTI=1 anche gli altri programmi)   Rossa se uno non si collega, o se il programma vero non si trova.
import { mkdirSync, writeFileSync } from 'node:fs'
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
const E = process.env, dir = E.USCITE ?? 'prove/uscite/programmi-collega'; mkdirSync(dir, { recursive: true })
const gente = (f) => (/giaccaNeve\(/.test(f) || f.includes('dirndlSvelto') ? (/^#define RIPIEGO/m.test(f) ? 'gente-svelto' : /^#define CON_FERITE/m.test(f) ? 'gente-ferite' : 'gente-vero') : null)
const spia = () => {
  localStorage.setItem('spigolo', JSON.stringify({ pratico: true, scelto: true, modo: 'joystick', attrezzo: 'sci', voce: false, qualita: 'ultra', opz: { upscaling: 'spento' } })); window.__gente = 'ultra'
  const G = WebGL2RenderingContext.prototype, src = G.shaderSource, att = G.attachShader, link = G.linkProgram, testo = new WeakMap(), X = window.__tutti = new Map(); window.__ultimo = performance.now()
  const VS = '#version 300 es\nvoid main() { gl_Position = vec4(2., 2., 2., 1.); }', FS = '#version 300 es\nprecision highp float; layout(location = 0) out vec4 o; void main() { o = vec4(0.); }'
  G.shaderSource = function (s, t) { testo.set(s, t); return src.call(this, s, this.getShaderParameter(s, this.SHADER_TYPE) === this.VERTEX_SHADER ? VS : FS) }
  G.attachShader = function (p, s) { (p.__s ??= {})[this.getShaderParameter(s, this.SHADER_TYPE) === this.VERTEX_SHADER ? 'v' : 'f'] = testo.get(s); return att.call(this, p, s) }
  G.linkProgram = function (p) { const { v, f } = p.__s ?? {}; if (f && !X.has(v + f)) { X.set(v + f, { v, f }); window.__ultimo = performance.now() } return link.call(this, p) }
}
let male = 0; const vite = await createServer({ logLevel: 'error', server: { port: 0, host: '127.0.0.1', watch: null, hmr: false } }); await vite.listen(); const base = `http://127.0.0.1:${vite.httpServer.address().port}/`
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 1800000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11-warp'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox', '--mute-audio', '--window-size=640,360'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: 640, height: 360 }); p.on('pageerror', (e) => console.log('pagina:', e.message.slice(0, 240))); await p.evaluateOnNewDocument(spia); await p.goto(base, { timeout: 300000 }); await p.waitForFunction('document.body.dataset.vivo', { timeout: 900000 }); await p.evaluate(() => document.getElementById('giretto')?.click())
  for (const t0 = Date.now(); Date.now() - t0 < 12 * 60e3;) { await new Promise((r) => setTimeout(r, 15000)); const q = await p.evaluate(() => [window.__tutti.size, Math.round((performance.now() - window.__ultimo) / 1000), document.body.dataset.schermo ?? '']); console.log('raccolti', JSON.stringify(q)); if (q[2] === 'sci' && q[1] > 60) break }
  const P = (await p.evaluate(() => [...window.__tutti.values()])).map((r) => ({ ...r, nome: gente(r.f) })).filter((r) => r.nome || E.TUTTI); await p.close(); const R = []
  for (const [i, r] of P.entries()) { const q = await b.newPage(); await q.goto('about:blank') // un contesto nuovo per ognuno: se uno cade non trascina gli altri
    const o = await q.evaluate(async (v, f) => {
      const c = document.createElement('canvas'); let persa = 0; c.addEventListener('webglcontextlost', () => { persa = performance.now() }); const g = c.getContext('webgl2'); g.getSupportedExtensions().forEach((e) => g.getExtension(e)); const K = g.getExtension('KHR_parallel_shader_compile'), dim = (n) => g.getParameter(g[n]), scheda = g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
      const limiti = Object.fromEntries(['MAX_VARYING_VECTORS', 'MAX_TEXTURE_IMAGE_UNITS', 'MAX_VERTEX_TEXTURE_IMAGE_UNITS', 'MAX_FRAGMENT_UNIFORM_VECTORS', 'MAX_VERTEX_UNIFORM_VECTORS'].map((n) => [n, dim(n)])), fai = (k, t) => { const s = g.createShader(k); g.shaderSource(s, t); g.compileShader(s); return s }, t0 = performance.now(), V = fai(g.VERTEX_SHADER, v), F = fai(g.FRAGMENT_SHADER, f), p = g.createProgram()
      g.attachShader(p, V); g.attachShader(p, F); if (/\bposition\b/.test(v)) g.bindAttribLocation(p, 0, 'position'); g.linkProgram(p); while (K && !g.getProgramParameter(p, K.COMPLETION_STATUS_KHR) && !g.isContextLost() && performance.now() - t0 < 6e5) await new Promise((r) => setTimeout(r, 100))
      const si = g.getProgramParameter(p, g.LINK_STATUS), o = { LINK_STATUS: si, secondi: +((performance.now() - t0) / 1000).toFixed(1), messaggio: g.getProgramInfoLog(p), vertici: g.getShaderParameter(V, g.COMPILE_STATUS), pixel: g.getShaderParameter(F, g.COMPILE_STATUS), mV: g.getShaderInfoLog(V), mF: g.getShaderInfoLog(F), errore: g.getError(), persa: g.isContextLost(), limiti, scheda } // tutto letto prima: a contesto perso non risponde più niente
      if (si) { const n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); let im = 0; for (let i = 0; i < n; i++) if (/SAMPLER/.test(Object.keys(WebGL2RenderingContext).find((k) => /SAMPLER_/.test(k) && WebGL2RenderingContext[k] === g.getActiveUniform(p, i).type) ?? '')) im++; o.uniform = n; o.immagini = im } return o
    }, r.v, r.f).catch((e) => ({ LINK_STATUS: null, messaggio: 'pagina caduta: ' + e.message }))
    await q.close().catch(() => {}); R.push({ nome: r.nome ?? 'altro', lettere: [r.v.length, r.f.length], ...o }); console.log(JSON.stringify(R.at(-1))); writeFileSync(`${dir}/${r.nome ?? 'altro'}-${i}-vs.glsl`, r.v); writeFileSync(`${dir}/${r.nome ?? 'altro'}-${i}-fs.glsl`, r.f); if (!o.LINK_STATUS) { male++; console.log('NO', r.nome, 'non si collega') } }
  writeFileSync(dir + '/collega.json', JSON.stringify(R, null, 1)); if (!R.some((r) => r.nome === 'gente-ferite')) { male++; console.log('NO il programma vero non si è visto') }
} catch (e) { male++; console.log('NO', e.stack) } finally { await b.close(); await vite.close() }
process.exit(male ? 1 : 0)
