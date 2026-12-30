// Arrivo davanti alla terrazza più piena, in Ultra e col tempo vero: la scheda grafica regge? che cosa si crea in quei secondi, quanto pesa e chi lo vuole?
//   PORTA=5410 USCITE=cartella node prove/spigolo-terrazza.mjs dopo        CASI=intera,gente,…  VOLTE=3  LIBERO=1 non conta niente (per vedere se è la spia a cambiare le cose)
// Tre arrivi con gli sci e tre a piedi nella stessa pagina: si parte lontano, si arriva andando, si resta lì. Se la scheda cade, pagine nuove con un pezzo spento per volta.
// Rossa se la scheda si perde. Sul PC (LIMITE=200) anche se un fotogramma supera quei millesimi.
import puppeteer from 'puppeteer-core'
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { execFile, execFileSync, spawn } from 'node:child_process'
import { LIBRO } from './libro-memoria.js'
import { SPEGNI } from './spigolo-spia-scheda.mjs'
const E = process.env; if (process.argv[2] === 'prima') { console.log('qui non c’è un prima'); process.exit(0) }
const U = `${E.USCITE ?? 'prove/uscite/spigolo'}/terrazza`, MAC = process.platform === 'darwin', PORTA = +(E.PORTA ?? 5410), VOLTE = +(E.VOLTE ?? 3), T0 = Date.now(), LIMITE = +(E.LIMITE ?? 0), TX = +(E.TX ?? 268), TZ = +(E.TZ ?? -1322); mkdirSync(U, { recursive: true })
const dice = (...q) => console.log(((Date.now() - T0) / 1000).toFixed(1).padStart(7), ...q), scrivi = (f, r) => appendFileSync(`${U}/${f}`, `${new Date().toISOString().slice(11, 23)} ${r}\n`), comando = (c, a) => { try { return execFileSync(c, a, { encoding: 'utf8', timeout: 8000, stdio: ['ignore', 'pipe', 'ignore'] }) } catch (e) { return String(e.stdout ?? '') } }
const figli = []; let server = null, b = null, male = 0; const esiti = []
if (MAC) { // Metal scrive il motivo nel registro: memoria finita o disegno troppo lungo
  const g = spawn('log', ['stream', '--style', 'compact', '--predicate', '(eventMessage CONTAINS[c] "command buffer") OR (eventMessage CONTAINS[c] "IOAccel") OR (eventMessage CONTAINS[c] "GPU" AND eventMessage CONTAINS[c] "restart") OR (eventMessage CONTAINS[c] "jetsam") OR (eventMessage CONTAINS[c] "memory pressure")'], { stdio: ['ignore', 'pipe', 'ignore'] }); figli.push(() => g.kill()); let detti = 0
  g.stdout.on('data', (d) => { for (const r of String(d).split('\n')) if (r.trim()) { scrivi('sistema.txt', r); if (/command buffer|GPU.*restart/i.test(r) && detti++ < 20) dice('SISTEMA', r.slice(0, 420)) } })
  const conta = () => { const gpu = comando('ps', ['-axo', 'pid,rss,command']).split('\n').filter((r) => /type=gpu-process/.test(r)).map((r) => r.trim().split(/\s+/)); scrivi('mac.txt', `gpu ${gpu.map((g) => Math.round(g[1] / 1024) + ' MB').join(', ')} · scambio ${comando('sysctl', ['-n', 'vm.swapusage']).trim()}`); if (gpu[0]) execFile('footprint', [gpu[0][0]], { timeout: 20000 }, (e, o) => { if (o) scrivi('impronta.txt', o.split('\n').slice(0, 16).join('\n')) }) }; const t = setInterval(conta, 4000); figli.push(() => clearInterval(t))
}
const chiudi = async () => { await b?.close().catch(() => {}); for (const f of figli) f(); await server?.close() }
// dentro la pagina: ogni blocco di memoria, ogni carico e ogni programma col momento e la riga che l'ha voluto
const CONTA = () => {
  const P = WebGL2RenderingContext.prototype, V = window.__conta = { nati: [], saliti: [], prog: [], quadri: [], persa: null }, ora = () => performance.now(), peso = (x) => (typeof x === 'number' ? 0 : x?.byteLength ?? (x?.width ? x.width * (x.height ?? 1) * 4 : 0))
  const vivi = window.__libro.vivi, metti = vivi.set.bind(vivi); vivi.set = (o, q) => { V.nati.push([ora(), q.b, q.g + (q.w ? ` ${q.w}×${q.h}${q.d > 1 ? '×' + q.d : ''}` : ''), q.chi]); return metti(o, q) }
  const conta = (k, f) => { const v = P[k]; P[k] = function (...a) { const r = f(a); if (r) V.saliti.push([ora(), r]); return v.apply(this, a) } }
  conta('bufferData', (a) => peso(a[1])); conta('bufferSubData', (a) => (a[4] ? a[4] * (a[2].BYTES_PER_ELEMENT ?? 1) : peso(a[2]))); for (const k of ['texSubImage2D', 'texImage2D', 'texSubImage3D', 'compressedTexSubImage2D', 'compressedTexSubImage3D']) conta(k, (a) => peso(a.findLast((x) => x && typeof x === 'object')))
  addEventListener('webglcontextlost', (e) => { V.persa ??= Math.round(ora()); console.log('SPIA SCHEDA PERSA ' + JSON.stringify(e.statusMessage)) }, true); addEventListener('webglcontextrestored', () => console.log('SPIA SCHEDA TORNATA'), true)
}
async function apri(caso) {
  await b?.close().catch(() => {}); b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--no-sandbox', '--enable-gpu', '--use-angle=' + (E.ANGOLO ?? (MAC ? 'metal' : 'd3d11')), '--ignore-gpu-blocklist', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--enable-logging=stderr'] })
  b.process().stderr.on('data', (d) => { for (const r of String(d).split('\n')) if (/metal|angle|context|gpu|memory|lost/i.test(r)) scrivi('chrome.txt', r.slice(0, 600)) })
  const p = await b.newPage(); p.setDefaultTimeout(400000); p.setDefaultNavigationTimeout(300000); await p.setViewport({ width: 1280, height: 720 }); p.on('pageerror', (e) => dice('ERRORE', String(e.stack ?? e).slice(0, 300))); p.on('console', (m) => { const t = m.text(); if (/^SPIA/.test(t)) dice(t) })
  if (!E.LIBERO) { await p.evaluateOnNewDocument(LIBRO); await p.evaluateOnNewDocument(CONTA) } else await p.evaluateOnNewDocument(() => { window.__conta = { nati: [], saliti: [], prog: [], quadri: [], persa: null }; addEventListener('webglcontextlost', () => { __conta.persa ??= Math.round(performance.now()); console.log('SPIA SCHEDA PERSA') }, true) })
  await p.evaluateOnNewDocument(() => { let s = 4711; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; localStorage.setItem('spigolo', JSON.stringify({ pratico: true, scelto: true, modo: 'joystick', attrezzo: 'sci', monete: 120 })) })
  await p.goto(`http://127.0.0.1:${PORTA}/`); await p.waitForFunction("window.__s?.scena?.mondo && document.body.dataset.vivo && document.body.dataset.schermo === 'casa'"); await p.evaluate((l) => { __s.scena.scegli(l); __s.scena.bloccaQualita = true; document.querySelector('#aperta').click() }, E.LIVELLO ?? 'ultra')
  await p.waitForFunction("__s.S?.fase === 'scia' && __s.S.gente?.pronti && __s.S.R?.extra?.giochi && !document.body.classList.contains('sipario')"); await new Promise((r) => setTimeout(r, 8000))
  await p.evaluate(() => {
    const S = __s.S, sc = __s.scena, r = sc.r, C = window.__conta; S.durata = 1e9; if (S.passi) S.passi = null; let via = null; const passo = S.giro.passo.bind(S.giro); S.giro.passo = (m, dt) => { const q = passo(m, dt); via?.(dt); return q }
    const disegna = sc.disegna; let visti = new Set(r.info.programs), t = 0; sc.disegna = function (...a) { const c = performance.now(), n = r.info.render.frame; disegna.apply(this, a); const f = performance.now(); for (const q of r.info.programs) if (!visti.has(q)) { visti.add(q); C.prog.push([f, q.name || q.type || '?', String(q.cacheKey).slice(0, 90)]) } C.quadri.push([f, f - t, f - c, r.info.render.triangles, r.info.render.calls]); t = f; void n }
    /** Un arrivo: da `da` metri fino a `a`, a `v` metri al secondo, poi fermi lì. Torna che cosa è nato, secondo per secondo. */
    window.__arriva = async ({ x, z, da, a, v, piedi, resta }) => {
      const M = sc.ap, d = S.d, ang = 0.6, P = (m) => [x + Math.sin(ang) * m, z - Math.cos(ang) * m]; via = null; if (M.pedone.attivo) M.pedone.monta(); const L = P(420); S.giro.vai(L[0], L[1], 0); d.v = 0; via = () => { d.v = 0 }; sc.salta = true; M.prepara(...L); await new Promise((f) => setTimeout(f, 12000)); if (C.persa) return { persa: true }
      const p0 = P(da), verso = Math.atan2(x - p0[0], -(z - p0[1])); S.giro.vai(p0[0], p0[1], verso); if (piedi) M.pedone.scendi(verso); sc.salta = true; M.prepara(...p0); let m = da; for (const k of ['nati', 'saliti', 'prog', 'quadri']) C[k].length = 0; const t0 = performance.now(), js0 = performance.memory?.usedJSHeapSize ?? 0
      via = (dt) => { m = Math.max(a, m - v * dt); const [px, pz] = P(m); d.x = px; d.z = pz; if (!piedi) { d.rotta = verso; d.v = m > a ? v : 0 } d.caduta = null }
      while (performance.now() - t0 < ((da - a) / v + resta) * 1000 && !C.persa) await new Promise((f) => setTimeout(f, 200)); const fine = performance.now(), MB = (b) => +(b / 1048576).toFixed(1), S1 = []; for (let s = 0; t0 + s * 1000 < fine; s++) { const q = (L) => L.filter((o) => o[0] >= t0 + s * 1000 && o[0] < t0 + s * 1000 + 1000), F = q(C.quadri); S1.push({ s, metri: Math.round(Math.max(a, da - v * s)), nati: MB(q(C.nati).reduce((k, o) => k + o[1], 0)), saliti: MB(q(C.saliti).reduce((k, o) => k + o[1], 0)), programmi: q(C.prog).length, quadri: F.length, peggio: Math.round(Math.max(0, ...F.map((o) => o[1]))), Mtri: +(Math.max(0, ...F.map((o) => o[3])) / 1e6).toFixed(1), ch: Math.max(0, ...F.map((o) => o[4])) }) }
      const chi = new Map(); for (const [, n, g, c] of C.nati) { const k = `${g} · ${c}`, q = chi.get(k) ?? [0, 0]; q[0] += n; q[1]++; chi.set(k, q) } const pr = new Map(); for (const [, n] of C.prog) pr.set(n, (pr.get(n) ?? 0) + 1); const L2 = window.__libro?.conto()
      return { persa: !!C.persa || r.getContext().isContextLost(), a: C.persa ? Math.round(C.persa - t0) : null, secondi: S1, nati: MB(C.nati.reduce((k, o) => k + o[1], 0)), saliti: MB(C.saliti.reduce((k, o) => k + o[1], 0)), programmi: C.prog.length, quali: [...pr].sort((q, w) => w[1] - q[1]), chi: [...chi].sort((q, w) => w[1][0] - q[1][0]).slice(0, 60).map(([k, [n, c]]) => [MB(n), c, k]), scheda: L2?.totale, generi: L2?.generi, righe: L2?.righe.slice(0, 40), js: MB((performance.memory?.usedJSHeapSize ?? 0)), jsPiu: MB((performance.memory?.usedJSHeapSize ?? 0) - js0), chiavi: C.prog.slice(0, 200), peggio: Math.round(Math.max(0, ...C.quadri.map((o) => o[1]))), sopra200: C.quadri.filter((o) => o[1] > 200).length }
    }
  })
  if (caso && caso !== 'intera') dice('spento:', await p.evaluate(SPEGNI, caso)); return p
}
const racconta = (n, o) => { scrivi('arrivi.jsonl', JSON.stringify({ n, ...o })); if (!o.secondi) return dice(`■ ${n}: PERSA prima di arrivare`); dice(`■ ${n}: ${o.persa ? `SCHEDA PERSA dopo ${o.a} ms` : 'regge'} · nati ${o.nati} MB, mandati ${o.saliti} MB, programmi ${o.programmi}, scheda in tutto ${o.scheda} MB, js ${o.js} (+${o.jsPiu}), quadro peggiore ${o.peggio} ms, sopra 200 ms ${o.sopra200}`); console.log(o.secondi.map((q) => `   ${q.s}s ${q.metri}m nati ${q.nati} mandati ${q.saliti} prog ${q.programmi} quadri ${q.quadri} peggio ${q.peggio} ${q.Mtri}Mtri ${q.ch}ch`).join('\n')); console.log('   chi: ' + o.chi.slice(0, 14).map(([m, c, k]) => `${m} MB (${c}) ${k}`).join('\n        ')); console.log('   programmi: ' + o.quali.slice(0, 12).map((q) => q.join(' ')).join(' · ')) }
const CASO = { sci: { da: 100, a: 14, v: 10, resta: 12 }, piedi: { da: 45, a: 9, v: 3.4, piedi: true, resta: 12 } }
try {
  if (!await fetch(`http://127.0.0.1:${PORTA}/`).then((r) => r.ok, () => false)) { const { createServer } = await import('vite'); server = await createServer({ server: { port: PORTA, strictPort: true, host: '127.0.0.1', hmr: false, watch: null }, logLevel: 'error' }); await server.listen() }
  let persa = false
  for (const caso of (E.CASI ?? 'intera').split(',')) persa = await gira(caso) || persa
  if (persa && !E.CASI) for (const caso of ['libera', 'gente', 'ombre', 'programmi', 'festa']) { if (Date.now() - T0 > 100 * 60000) break; if (caso === 'libera') E.LIBERO = '1'; await gira(caso === 'libera' ? 'intera' : caso, 1); delete E.LIBERO } // chi la fa cadere
  async function gira(caso, volte = VOLTE) {
    let p; try { p = await apri(caso) } catch (e) { dice('NON PARTE', caso, String(e).slice(0, 300)); male++; return false } let via = false
    for (const come of ['sci', 'piedi']) for (let i = 1; i <= volte && !via; i++) { const n = `${caso}${E.LIBERO ? ' senza spia' : ''} ${come} ${i}`; let o; try { o = await p.evaluate((q) => __arriva(q), { x: TX, z: TZ, ...CASO[come] }) } catch (e) { dice('NO', n, String(e).slice(0, 300)); o = { persa: true } } racconta(n, o); esiti.push([n, o.persa ? 'PERSA' : 'regge', o.peggio, o.sopra200]); via = o.persa; await p.screenshot({ path: `${U}/${n.replaceAll(' ', '-')}.jpg`, type: 'jpeg', quality: 80 }).catch(() => {}) }
    if (via) male++; return via
  }
} catch (e) { male++; dice('INTERROTTA', String(e.stack ?? e).slice(0, 600)) } finally { await chiudi() }
if (LIMITE) for (const e of esiti) if (e[2] > LIMITE) male++
writeFileSync(`${U}/esiti.json`, JSON.stringify(esiti)); console.log('ESITI\n' + esiti.map((e) => '  ' + e.join(' · ')).join('\n')); console.log(male ? 'ROSSA' : 'TUTTO BENE'); process.exit(male ? 1 : 0)
