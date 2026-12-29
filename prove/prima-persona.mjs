// node prove/prima-persona.mjs <cartella costruita> <uscita> [secondi]   (col turno) La prima apertura con un profilo nuovo: quanto ci mette ogni programma della scheda, quando la pagina si ferma, quando arriva la gente.
// Nell'uscita: misure.json, foto, e i programmi più lenti con la traduzione per Windows (da ricompilare senza browser con strumenti/cronometra-hlsl.py).
import puppeteer from 'puppeteer-core'
import http from 'node:http'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { extname, join, normalize } from 'node:path'
const ATTESA = +(process.env.ATTESA ?? 420) * 1000 // quanto si aspetta ogni passo, in ms
const [, , dist, fuori, secondi = '60'] = process.argv, dormi = (ms) => new Promise((f) => setTimeout(f, ms)); mkdirSync(fuori, { recursive: true })
const TIPI = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.wasm': 'application/wasm', '.webmanifest': 'application/json' }
const server = http.createServer((q, r) => { try { const f = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); const b = readFileSync(join(dist, f.endsWith('\\') || f.endsWith('/') ? f + 'index.html' : f)); r.writeHead(200, { 'content-type': TIPI[extname(f) || '.html'] ?? 'application/octet-stream' }); r.end(b) } catch { r.writeHead(404); r.end() } })
await new Promise((si, no) => server.once('error', no).listen(+(process.env.PORTA ?? 5451), '127.0.0.1', si))
const profilo = mkdtempSync(join(tmpdir(), 'spigolo-nuovo-')); let b
try {
  b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, userDataDir: profilo, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--mute-audio', '--autoplay-policy=no-user-gesture-required'] })
  const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 200))); await p.setViewport({ width: 1280, height: 720 })
  await p.evaluateOnNewDocument(() => {
    if (!localStorage.getItem('spigolo')) localStorage.setItem('spigolo', JSON.stringify({ pratico: true, scelto: true, modo: 'joystick', attrezzo: 'sci', livello: 'ultra' }))
    const G = WebGL2RenderingContext.prototype, X = window.__pp = { prog: [], fermi: [], lente: [], fasi: [] }, chi = new WeakMap(), testo = new WeakMap(), ora = () => Math.round(performance.now())
    const giro = (n, f) => { const v = G[n]; G[n] = function (...a) { return f.call(this, v, a) } }
    giro('shaderSource', function (v, a) { testo.set(a[0], a[1]); return v.apply(this, a) }); giro('attachShader', function (v, a) { const q = chi.get(a[0]) ?? { s: [] }; q.s.push(a[1]); chi.set(a[0], q); return v.apply(this, a) })
    giro('linkProgram', function (v, a) { const q = chi.get(a[0]) ?? { s: [] }, T = q.s.map((s) => testo.get(s) ?? ''); Object.assign(q, { gl: this, P: a[0], n: X.prog.length, da: ora(), lungo: T.map((t) => t.length), nome: /#define SHADER_NAME (\S+)/.exec(T.join())?.[1] ?? '', gente: T.some((t) => t.includes('riga3(')), schermo: document.body?.dataset.schermo }); X.prog.push(q); return v.apply(this, a) })
    for (const n of ['getProgramParameter', 'getShaderParameter', 'getProgramInfoLog', 'getActiveUniform', 'getUniformLocation', 'useProgram', 'drawElements', 'drawArrays', 'drawElementsInstanced', 'readPixels', 'finish', 'clientWaitSync', 'getError', 'texImage2D', 'texSubImage3D', 'bufferData']) giro(n, function (v, a) { const t = performance.now(); if (n === 'useProgram' && a[0]) this.__ora = chi.get(a[0]); else if (n.startsWith('draw') && this.__ora && this.__ora.uso === undefined) this.__ora.uso = ora(); const e = v.apply(this, a), d = performance.now() - t; if (d > 60) X.lente.push([ora(), n, Math.round(d), chi.get(a[0])?.n ?? this.__ora?.n]); return e })
    setInterval(() => { for (const q of X.prog) if (q.pronto === undefined && q.gl) { const x = q.x ??= q.gl.getExtension('KHR_parallel_shader_compile'); if (!x || q.gl.getProgramParameter(q.P, x.COMPLETION_STATUS_KHR)) q.pronto = ora() } }, 50)
    let prima = 0; const batti = (t) => { if (prima && t - prima > 100) X.fermi.push([Math.round(prima), Math.round(t - prima), document.body?.dataset.schermo ?? '']); prima = t; requestAnimationFrame(batti) }; requestAnimationFrame(batti)
    X.traduci = (n) => { const q = X.prog[n], x = q.gl.getExtension('WEBGL_debug_shaders'); return q.s.map((s) => ({ glsl: testo.get(s), hlsl: x?.getTranslatedShaderSource(s) ?? '' })) }
    X.dimmi = () => ({ prog: X.prog.map(({ n, da, pronto, uso, lungo, nome, gente, schermo }) => ({ n, da, pronto, uso, lungo, nome, gente, schermo })), fermi: X.fermi, lente: X.lente, ora: ora() })
  })
  const t0 = Date.now(), passo = async (n) => { console.log(`${((Date.now() - t0) / 1000).toFixed(1)} s ${n}`) }
  if (process.env.SOLO === 'programma') { // solo il programma della gente tradotto per Windows, senza aspettare che sia pronto
    await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5451}/`, { waitUntil: 'domcontentloaded', timeout: 120000 }); const c = () => p.waitForFunction('__pp.prog.some((q) => q.gente)', { timeout: ATTESA, polling: 500 })
    await p.waitForFunction('document.body.dataset.vivo || __pp.prog.some((q) => q.gente)', { timeout: ATTESA, polling: 500 }); if (!await p.evaluate(() => __pp.prog.some((q) => q.gente))) { await p.keyboard.press('ArrowDown'); await p.click('#aperta'); await c() }
    const T = await p.evaluate(() => __pp.traduci(__pp.prog.find((q) => q.gente).n)); T.forEach((t, i) => { writeFileSync(join(fuori, `gente-${i ? 'fs' : 'vs'}.glsl`), t.glsl); writeFileSync(join(fuori, `gente-${i ? 'fs' : 'vs'}.hlsl`), t.hlsl) }); console.log('programma della gente', T.map((t) => t.hlsl.length)); throw 'fatto'
  }
  let inizio = 1e9; try { await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5451}/`, { waitUntil: 'domcontentloaded', timeout: 120000 }); await p.waitForFunction('document.body.dataset.vivo', { timeout: ATTESA, polling: 200 }); await passo('prima schermata pronta')
  await p.keyboard.press('ArrowDown'); await p.click('#aperta'); await p.waitForFunction("document.body.dataset.schermo === 'sci' && !document.body.classList.contains('sipario')", { timeout: ATTESA, polling: 100 }); await passo('in montagna'); inizio = await p.evaluate(() => Math.round(performance.now()))
  for (const s of [1, 15]) { await dormi(s * 1000); await p.screenshot({ path: join(fuori, `dopo-${s}.png`) }) }
  await dormi(Math.max(0, +secondi - 16) * 1000) } catch (e) { console.log('NON ARRIVA:', e.message.slice(0, 160)) }
  for (let k = 0; k < 90; k++) { const r = await p.evaluate(() => __pp.prog.filter((q) => q.pronto === undefined).length); if (!r) break; await dormi(2000) }
  const M = await p.evaluate(() => __pp.dimmi()); M.inizio = inizio; writeFileSync(join(fuori, 'misure.json'), JSON.stringify(M)); await p.screenshot({ path: join(fuori, 'fine.png') }).catch(() => {}); const SCHEDA = await p.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'), e = g?.getExtension('WEBGL_debug_renderer_info'); return e && g.getParameter(e.UNMASKED_RENDERER_WEBGL) }); console.log('scheda:', SCHEDA)
  const dura = (q) => (q.pronto ?? M.ora) - q.da, L = [...M.prog].sort((a, c) => dura(c) - dura(a)); console.log(`programmi ${M.prog.length}, in montagna a ${inizio} ms, fine a ${M.ora} ms`)
  for (const q of [...new Set([...L.slice(0, 14), ...M.prog.filter((q) => q.gente)])]) console.log(`  n${q.n} ${q.nome}${q.gente ? ' GENTE' : ''} chiesto ${q.da} (${q.schermo}) pronto dopo ${dura(q)}${q.pronto ? '' : ' NON FINITO'} primo uso ${q.uso ?? '-'} lungo ${q.lungo}`)
  const dopo = M.fermi.filter((f) => f[0] >= inizio); console.log(`fermi oltre 100 ms: ${M.fermi.length}, in montagna ${dopo.length}, il peggiore ${Math.max(0, ...dopo.map((f) => f[1]))} ms`); console.log('  ', [...M.fermi].sort((a, c) => c[1] - a[1]).slice(0, 14).map((f) => f.join(':')).join(' ')); console.log('   chiamate lente', [...M.lente].sort((a, c) => c[2] - a[2]).slice(0, 14).map((f) => f.join(':')).join(' '))
  for (const q of [...new Set([...L.slice(0, 5), ...M.prog.filter((q) => q.gente)])].slice(0, 9)) { const T = await p.evaluate((n) => __pp.traduci(n), q.n); T.forEach((t, i) => { writeFileSync(join(fuori, `n${q.n}-${i ? 'fs' : 'vs'}.glsl`), t.glsl ?? ''); writeFileSync(join(fuori, `n${q.n}-${i ? 'fs' : 'vs'}.hlsl`), t.hlsl) }) }
} catch (e) { if (e !== 'fatto') throw e } finally { await b?.close().catch(() => {}); server.close(); try { rmSync(profilo, { recursive: true, force: true, maxRetries: 5 }) } catch {} }
