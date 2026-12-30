// Quanto si ferma il gioco quando arrivano i programmi della gente, in sviluppo e nella versione costruita, a turno, sulla stessa macchina. In sviluppo three aspetta il compilatore per leggere gli errori: qui si vede quanto conta.
// Si osserva solo da fuori, uguale per le due: ogni chiamata alla scheda grafica cronometrata, ogni quadro lungo, il primo uso di ogni programma della gente.
// PORTA=5410 USCITE=cartella node prove/spigolo-gente-primo-quadro.mjs dopo   (server di sviluppo acceso; la versione costruita la fa e la serve da sé, o DIST=cartella; ORDINE=sviluppo,costruita; SECONDI=100)
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import puppeteer from 'puppeteer-core'
const E = process.env, versione = process.argv[2] ?? 'dopo'; if (versione !== 'dopo') process.exit(0)
const dir = E.USCITE ?? 'prove/uscite/primo-quadro', DIST = resolve(E.DIST ?? `${dir}/costruita`), VITE = 'node_modules/vite/bin/vite.js', PORTE = { sviluppo: +(E.PORTA ?? 5410), costruita: +(E.PORTA2 ?? 5490) }, SECONDI = +(E.SECONDI ?? 100), ordine = (E.ORDINE ?? 'sviluppo,costruita,costruita,sviluppo').split(','); mkdirSync(dir, { recursive: true })
if (!existsSync(DIST + '/index.html')) { console.log('costruisco in', DIST); const r = spawnSync(process.execPath, [VITE, 'build', '--outDir', DIST, '--emptyOutDir'], { encoding: 'utf8', maxBuffer: 1 << 28 }); if (r.status) { console.log('NO costruzione', (r.stderr ?? '').slice(-900)); process.exit(1) } }
const server = spawn(process.execPath, [VITE, 'preview', '--outDir', DIST, '--port', String(PORTE.costruita), '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 3000))

const spia = () => {
  localStorage.setItem('spigolo', JSON.stringify({ pratico: true, scelto: true, modo: 'joystick', attrezzo: 'sci', voce: false, qualita: 'ultra', opz: { upscaling: 'spento' } })); window.__gente = 'ultra'
  if (navigator.serviceWorker) navigator.serviceWorker.register = () => new Promise(() => {}) // solo la costruita lo ha: scaricherebbe tutto il gioco durante la misura
  const X = window.__spia = { chiamate: [], quadri: [], primi: [], collegati: [], sipario: null }, nome = new WeakMap(), fonte = new WeakMap(), usati = new WeakSet(), G = WebGL2RenderingContext.prototype; let ora = null
  const chi = (v, f) => { if (/giaccaNeve\(|giaccaSvelta\(/.test(f)) return /#define RIPIEGO/.test(f) ? 'GENTE svelto' : /#define CON_FERITE/.test(f) ? 'GENTE ferite' : 'GENTE vero'; return (f.match(/#define SHADER_(?:NAME|TYPE) (\S+)/g) ?? []).map((q) => q.split(' ')[2]).join(' ') || '?' }
  const avvolgi = (n, prima) => { const era = G[n]; G[n] = function (...a) { prima?.call(this, a); const t = performance.now(), r = era.apply(this, a), d = performance.now() - t; if (d > 20) X.chiamate.push({ t, ms: Math.round(d), n, p: nome.get(a[0]) ?? nome.get(ora) ?? '?' }); return r } }
  const src = G.shaderSource; G.shaderSource = function (s, t) { fonte.set(s, t); return src.call(this, s, t) }; const att = G.attachShader; G.attachShader = function (p, s) { (p.__s ??= []).push(fonte.get(s) ?? ''); return att.call(this, p, s) }
  avvolgi('linkProgram', ([p]) => { const [v = '', f = ''] = p.__s ?? []; nome.set(p, chi(v, f)); if (/GENTE/.test(nome.get(p))) X.collegati.push({ t: performance.now(), p: nome.get(p) }) })
  const usa = G.useProgram; G.useProgram = function (p) { ora = p; const t = performance.now(), r = usa.call(this, p), d = performance.now() - t; if (d > 20) X.chiamate.push({ t, ms: Math.round(d), n: 'useProgram', p: nome.get(p) }); return r }
  const primo = () => { if (ora && !usati.has(ora)) { usati.add(ora); if (/GENTE/.test(nome.get(ora) ?? '')) X.primi.push({ t: performance.now(), p: nome.get(ora) }) } }
  for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) avvolgi(n, primo)
  for (const n of ['getProgramParameter', 'getProgramInfoLog', 'getShaderInfoLog', 'getShaderParameter', 'getActiveUniform', 'getActiveAttrib', 'getUniformLocation', 'getAttribLocation', 'compileShader', 'texImage2D', 'texImage3D', 'texSubImage3D', 'readPixels', 'clientWaitSync', 'getError', 'finish', 'bufferData']) avvolgi(n)
  let t0 = performance.now(); const q = () => { const t = performance.now(); if (t - t0 > 60) X.quadri.push({ t: t0, ms: Math.round(t - t0) }); X.n = (X.n ?? 0) + 1; t0 = t; requestAnimationFrame(q) }; requestAnimationFrame(q)
}
let male = 0; const tutto = []
for (const [giro, che] of ordine.entries()) {
  const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] }) // profilo nuovo ogni volta: nessun programma già pronto dal giro prima
  try {
    const p = await b.newPage(); await p.setViewport({ width: 1920, height: 1080 }); p.on('pageerror', (e) => { male++; console.log('ERR', che, e.message.slice(0, 300)) }); await p.evaluateOnNewDocument(spia)
    const via = Date.now(); await p.goto(`http://127.0.0.1:${PORTE[che]}/`, { timeout: 180000 }); await p.waitForFunction('document.body.dataset.vivo', { timeout: 400000 }); await p.evaluate(() => document.getElementById('giretto').click())
    await p.waitForFunction("document.body.dataset.schermo === 'sci' && !document.body.classList.contains('sipario')", { timeout: 600000, polling: 100 }); const s = await p.evaluate(() => (window.__spia.sipario = performance.now())), carica = Math.round((Date.now() - via) / 1000)
    await p.evaluate((sec) => new Promise((ok) => { const X = window.__spia, fine = performance.now() + sec * 1000, pronto = () => { const f = X.primi.find((q) => q.p === 'GENTE ferite'); if (performance.now() > fine || f && performance.now() > Math.max(f.t, X.sipario) + 10000) ok(); else setTimeout(pronto, 500) }; pronto() }), SECONDI)
    const X = await p.evaluate(() => ({ ...window.__spia, ora: performance.now() })), sec = (t) => +((t - s) / 1000).toFixed(1), quadro = (t) => X.quadri.find((q) => q.t <= t && q.t + q.ms >= t - 1)
    const r = { giro, che, carica_s: carica, osservati_s: sec(X.ora), quadri_oltre_100ms: X.quadri.filter((q) => q.t > s && q.ms > 100).length, il_piu_lungo_dopo_il_sipario: Math.max(0, ...X.quadri.filter((q) => q.t > s).map((q) => q.ms)),
      gente: X.primi.map((q) => { const c = X.collegati.find((k) => k.p === q.p && k.t <= q.t), f = quadro(q.t); return { p: q.p, collegato_s: c && sec(c.t), primo_uso_s: sec(q.t), quadro_ms: f?.ms ?? '<60', chiamate: f ? X.chiamate.filter((k) => k.t >= f.t && k.t <= f.t + f.ms).map((k) => `${k.n} ${k.ms} (${k.p})`).slice(0, 8) : [] } }),
      attese_della_gente: X.chiamate.filter((k) => /GENTE/.test(k.p)).map((k) => `${sec(k.t)}s ${k.n} ${k.ms} ${k.p}`).slice(0, 25), quadri_lunghi: X.quadri.filter((q) => q.t > s && q.ms > 150).sort((a, b) => b.ms - a.ms).slice(0, 10).map((q) => `${sec(q.t)}s ${q.ms} ms: ${X.chiamate.filter((k) => k.t >= q.t && k.t <= q.t + q.ms).sort((a, b) => b.ms - a.ms).slice(0, 3).map((k) => `${k.n} ${k.ms} ${k.p}`).join(', ') || 'nessuna chiamata lenta'}`) }
    tutto.push(r); console.log(JSON.stringify(r, null, 1)); writeFileSync(`${dir}/primo-quadro.json`, JSON.stringify(tutto, null, 1)); if (!X.primi.length) { male++; console.log('NO', che, 'la gente non si è mai vista: niente da misurare') }
  } catch (e) { male++; console.log('NO', che, e.message) } finally { await b.close() }
}
server.kill(); process.exit(male ? 1 : 0)
