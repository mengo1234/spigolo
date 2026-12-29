// La tavola, gli attacchi e gli scarponi si vedono davvero? Si entra dal menu come chi gioca, col tempo vero, e si conta quando la scheda li disegna.
// node prove/spigolo-tavola-visibile.mjs [dopo]   · PORTA, CHROME, ANGOLO, USCITE; LIMITE = secondi di gioco prima della foto (3). Ogni pezzo deve essere disegnato entro 3 quadri e 2 secondi da quando si vede la pista (contando solo i quadri, un gioco fermo 17 secondi passava). «lenta» = chi ha tenuto fermo tutto: chiamate alla scheda oltre 0,3 s, col programma, e i vuoti fra due quadri
// a) dalla copertina con gli sci, poi in pausa si prende la tavola per la prima volta (mancava per sei secondi). TUTTE=1: b) da capo, partendo già in tavola.
import { mkdirSync } from 'node:fs'
import puppeteer from 'puppeteer-core'
const E = process.env, V = process.argv[2] ?? 'dopo', U = `${E.USCITE ?? 'prove/uscite/spigolo-tavola-visibile'}/${V}`, LIMITE = +(E.LIMITE ?? 3), QUADRI = 3, SECONDI = 2; mkdirSync(U, { recursive: true }); let male = 0
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--disable-renderer-backgrounding'] })
const t0 = Date.now(), ora = (...q) => console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s', ...q)
try {
  const parte = async (primo, poi) => {
  const giro = await b.createBrowserContext(), p = await giro.newPage(); await p.setViewport({ width: 960, height: 540 }); p.setDefaultTimeout(240000); p.on('pageerror', (e) => { male++; console.log('ERRORE', e.message.slice(0, 300)) })
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`, { timeout: 240000 }); await p.waitForFunction('window.__s?.scena?.mondo && document.body.dataset.schermo === "casa" && document.body.dataset.vivo'); ora('copertina')
  await p.evaluate(() => { // chi disegna davvero: si guarda se la scheda riceve un disegno, non se l'oggetto è acceso
    const s = __s.scena, r = s.r, suo = r.renderBufferDirect; window.visti = new Map(); window.conta = 0
    r.renderBufferDirect = function (...q) { const [c, scena, , , o] = q, n = r.info.render.calls; suo.apply(this, q); if (scena && r.info.render.calls > n) visti.set(o, performance.now()) }
    const giro = s.disegna; s.disegna = function (...q) { conta++; return giro.apply(this, q) }
    { // chi ferma il gioco: ogni chiamata alla scheda oltre 0,3 s, e di che programma è
      const gl = r.getContext(), testo = new WeakMap(); window.lente = []; let ora = null; const chiE = (g) => { const v = g ? (gl.getAttachedShaders(g) ?? []).map((q) => testo.get(q) ?? '').join('\n') : ''; return { nome: /#define SHADER_NAME (.*)/.exec(v)?.[1] ?? '', tipo: /#define SHADER_TYPE (.*)/.exec(v)?.[1] ?? '', zaino: v.includes('ossaZ'), persona: v.includes('ossa4'), neve: /manto|neve/i.test(v), lungo: v.length } }
      const fonte = gl.shaderSource; gl.shaderSource = function (q, t) { testo.set(q, t); return fonte.call(gl, q, t) }; const usa = gl.useProgram; gl.useProgram = function (g) { ora = g; return usa.call(gl, g) }
      for (const n of ['compileShader', 'linkProgram', 'getProgramParameter', 'getProgramInfoLog', 'getShaderInfoLog', 'getActiveUniform', 'getUniformLocation', 'drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'texImage2D', 'texSubImage2D', 'texStorage2D', 'readPixels', 'getError', 'finish', 'clientWaitSync', 'bufferData']) { const suo = gl[n]; if (suo) gl[n] = function (...q) { const t = performance.now(), v = suo.apply(gl, q), ms = performance.now() - t; if (ms > 300) lente.push({ che: n, ms: Math.round(ms), ...chiE(q[0] instanceof WebGLProgram ? q[0] : ora) }); return v } }
      let prima = performance.now(); const batte = () => { const t = performance.now(); if (t - prima > 1000 && window.prova?.da) lente.push({ che: 'vuoto fra due quadri', ms: Math.round(t - prima) }); prima = t; requestAnimationFrame(batte) }; batte() }
    window.pezzi = (che) => { const T = s.tu; if (che === 'tavola') return T.tavola3d ? { tavola: [T.tavola3d.lama], attacchi: T.tavola3d.attacchi, scarponi: T.tavola3d.scarponi.map((q) => q.maglia) } : {}
      const M = (P, f) => { const L = []; P.traverseVisible((o) => { if (o.isMesh && f(o)) L.push(o) }); return L }; return { sci: T.piedi.flatMap((P) => M(P.userData.sci, () => true)), scarponi: T.piedi.flatMap((P) => M(P, (o) => { for (let q = o; q; q = q.parent) if (q === P.userData.sci) return false; return true })) } }
    window.segui = (che) => { const io = window.prova = { che, da: 0, q0: 0, primo: {} }, g = () => { if (window.prova !== io) return; if (!io.da) { if (__s.S?.fase === 'scia' && __s.S.d?.attrezzo === che && document.body.dataset.schermo === 'sci' && !document.body.classList.contains('sipario')) { io.da = performance.now(); io.q0 = conta } requestAnimationFrame(g); return } /* il conto parte quando chi gioca vede la pista */ const P = pezzi(che); for (const k in P) if (!prova.primo[k] && P[k].length && P[k].every((o) => visti.get(o) > prova.da)) prova.primo[k] = [+((performance.now() - prova.da) / 1000).toFixed(2), conta - prova.q0]; requestAnimationFrame(g) }; g() }
    window.adesso = (che) => { const P = pezzi(che), t = performance.now(), L = Object.entries(P); return { pezzi: Object.fromEntries(L.map(([k, v]) => [k, `${v.filter((o) => visti.get(o) > t - 1500).length}/${v.length}`])), tutti: L.length > 0 && L.every(([, v]) => v.length && v.every((o) => visti.get(o) > t - 1500)), attrezzo: __s.S?.d?.attrezzo, quadri: conta - prova.q0, secondi: +((t - prova.da) / 1000).toFixed(1), fila: [s.guardia.fila.length, s.guardia.corso.length] } }
  })
  const scegli = async (che) => { await p.evaluate((q) => { const E = document.getElementById('scelta'); E.querySelector('.p-joystick').click(); E.querySelector('.p-' + q).click(); segui(q); E.querySelector('.via-s').click() }, che) }
  const guarda = async (nome, che) => {
    await p.waitForFunction('window.prova?.da > 0', { polling: 50 }); ora(nome, 'in pista')
    let q; for (let i = 0; i < 80; i++) { await new Promise((r) => setTimeout(r, 250)); q = await p.evaluate((q) => adesso(q), che); if (q.tutti && q.secondi >= LIMITE) break }
    await p.screenshot({ path: `${U}/${nome}.jpg`, type: 'jpeg', quality: 88 }); const primo = await p.evaluate(() => prova.primo), tardi = Object.values(primo).some(([secondi, quadri]) => quadri > QUADRI || secondi > SECONDI), si = q.tutti && q.attrezzo === che && !tardi; if (!si) male++
    console.log(si ? 'ok ' : 'NO ', nome, JSON.stringify({ primo, ...q })); for (const l of await p.evaluate(() => lente.splice(0))) console.log('   lenta', JSON.stringify(l))
  }
  await p.click('#aperta'); await p.waitForFunction("document.body.dataset.schermo === 'scelta'", { timeout: 20000 }); await scegli(primo[1]); await guarda(...primo)
  const cambia = async (che) => { await p.keyboard.press('Escape'); await p.waitForFunction("__s.S?.fase === 'pausa'", { timeout: 15000 }); await p.evaluate(() => document.getElementById('pausaScelta').click()); await p.waitForFunction("document.body.dataset.schermo === 'scelta'", { timeout: 15000 }); await scegli(che) }
  for (const q of poi) { await cambia(q[1]); await guarda(...q) } await giro.close() }
  await parte(['a1-parte-sci', 'sci'], [['a2-prima-volta-tavola', 'tavola']]); if (E.TUTTE) await parte(['b1-parte-tavola', 'tavola'], [])
} catch (e) { male++; console.log('ROTTO', e.message.slice(0, 400)) } finally { await b.close() }
// il salto da cui è nata la prova: METHOD in partita, cambiando attrezzo a gioco avviato
if (E.SALTO !== '0' && V === 'dopo') { const { spawnSync } = await import('node:child_process'); const q = spawnSync(process.execPath, ['prove/trick-gioco.mjs', 'tavola-method'], { stdio: 'inherit', timeout: 8 * 60000, env: { ...E, USCITE: U } }).status; if (q !== 0) male++ }
console.log(male ? 'MALE: ' + male : 'tutto a posto'); process.exit(male ? 1 : 0)
