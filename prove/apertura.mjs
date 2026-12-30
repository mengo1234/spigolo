// Quanto ci mette ad aprirsi il gioco costruito, una versione contro l'altra, a turno e con un browser nuovo ogni volta.
//   node prove/apertura.mjs giri nome=costruita:public nome=costruita:public      LIVELLO=ultra
// Tappe dalla prima richiesta: copertina, scelta, si scia. In più: blocchi della pagina, programmi, letture delle tele e attese della scheda.
import puppeteer from 'puppeteer-core'
import { spawn } from 'node:child_process'
import { portaLibera } from './porta-libera.mjs'
import { guardaChi, confrontaChi } from './chi-lavora.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
const E = process.env, [giri, ...V] = process.argv.slice(2), VERSIONI = V.map((v) => { const [nome, r] = [v.slice(0, v.indexOf('=')), v.slice(v.indexOf('=') + 1).split('|')]; return { nome, fuori: r[0], pub: r[1] } }), T = [], DOVE = 'prove/uscite/apertura'; mkdirSync(DOVE, { recursive: true })
const una = async (v, giro) => {
  const PORTA = await portaLibera()
  const s = spawn(process.execPath, ['prove/servi-costruita.mjs', v.fuori, PORTA, v.pub], { stdio: 'ignore' }); let b
  try {
    for (let i = 0, su = false; i < 40 && !su; i++) { await new Promise((f) => setTimeout(f, 250)); su = await fetch(`http://127.0.0.1:${PORTA}/`).then((q) => q.ok, () => false) }
    if (s.exitCode !== null) throw Error('il server non è partito')
    b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 300000, args: ['--no-sandbox', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist'] }); const p = await b.newPage(); p.setDefaultTimeout(300000); await p.setViewport({ width: 1280, height: 720 }); const errori = []; p.on('pageerror', (e) => errori.push(e.message.slice(0, 160)))
    await p.evaluateOnNewDocument(() => { const A = window.__apre = { lunghi: [], programmi: 0, conti: {} }; new PerformanceObserver((l) => { for (const e of l.getEntries()) A.lunghi.push([Math.round(e.startTime), Math.round(e.duration)]) }).observe({ type: 'longtask', buffered: true })
      // i quadri: quanto passa fra uno e l'altro, da quando si scia. `inizio` è il primo quadro senza sipario, visto da qui dentro
      A.quadri = []; A.inizio = 0; let prima = 0; const giro = (t) => { requestAnimationFrame(giro); const ora = performance.now(); if (!A.inizio) { if (window.__s?.S?.fase === 'scia' && document.body && !document.body.classList.contains('sipario')) A.inizio = ora } else if (A.quadri.length < 20000) A.quadri.push([ora - A.inizio, ora - prima]); prima = ora }; requestAnimationFrame(giro)
      const avvolgi = (P, k, nome) => { const f = P?.[k]; if (f) P[k] = function (...a) { const t = performance.now(); try { return f.apply(this, a) } finally { const q = A.conti[nome] ??= [0, 0, 0], d = performance.now() - t; q[0]++; q[1] += d; if (d > q[2]) q[2] = d } } }, G = WebGL2RenderingContext.prototype
      avvolgi(CanvasRenderingContext2D.prototype, 'getImageData', 'rilegge le tele'); for (const k of ['getProgramParameter', 'getProgramInfoLog', 'getShaderInfoLog', 'getActiveUniform', 'getUniformLocation', 'readPixels', 'getError', 'finish']) avvolgi(G, k, 'aspetta la scheda'); for (const k of ['bufferData', 'texSubImage2D', 'texSubImage3D', 'texImage2D']) avvolgi(G, k, 'manda alla scheda'); const l = G.linkProgram; G.linkProgram = function (q) { A.programmi++; return l.call(this, q) } })
    const ora = () => p.evaluate(() => Math.round(performance.now())), o = { versione: v.nome, giro }
    const c0 = guardaChi(); await p.goto(`http://127.0.0.1:${PORTA}/`); await p.waitForFunction('document.body.dataset.vivo'); o.copertina = await ora()
    await p.evaluate((l) => { try { __s.io.attrezzo = 'sci' } catch { /* vecchia */ } __s.scena.scegli(l); __s.scena.bloccaQualita = true; document.querySelector('#aperta').click() }, E.LIVELLO ?? 'ultra'); await p.waitForFunction("document.body.dataset.schermo === 'scelta'"); o.scelta = await ora()
    await p.evaluate(() => { [...document.querySelectorAll('.pezzo')][1].click(); setTimeout(() => document.querySelector('.via-s').click(), 300) }); await p.waitForFunction("__s.S?.fase === 'scia' && !document.body.classList.contains('sipario')", { polling: 200 }); o.siScia = await ora(); const c1 = guardaChi(); o.processore = { apertura: confrontaChi(c0, c1, b.process().pid) }
    await p.waitForFunction('__s.S.gente?.pronti', { polling: 200 }); o.gente = await ora(); await p.waitForFunction('__apre.inizio && performance.now() - __apre.inizio > 60000', { polling: 200 })
    o.processore.primi60 = confrontaChi(c1, guardaChi(), b.process().pid); o.primi60 = await p.evaluate(() => { const Q = __apre.quadri.filter((q) => q[0] - q[1] < 60000), L = [...Q].sort((a, b) => b[1] - a[1]), t = (q) => ({ ms: Math.round(q[1]), da: +((q[0] - q[1]) / 1000).toFixed(1), a: +(q[0] / 1000).toFixed(1) }), m = [...Q].map((q) => q[1]).sort((a, b) => a - b); return { piuLungo: L[0] && t(L[0]), dopo: L.slice(1, 5).map(t), quadri: Q.length, mediano: Math.round(m[m.length >> 1] ?? 0), oltre250: Q.filter((q) => q[1] > 250).length } })
    Object.assign(o, await p.evaluate(() => ({ livello: __s.scena.scelta, programmi: __apre.programmi, blocchi: [__apre.lunghi.length, Math.round(__apre.lunghi.reduce((a, q) => a + q[1], 0))], peggiori: [...__apre.lunghi].sort((a, b) => b[1] - a[1]).slice(0, 5), conti: Object.fromEntries(Object.entries(__apre.conti).map(([k, q]) => [k, q.map(Math.round)])) })), { errori }); return o
  } finally { await b?.close().catch(() => {}); s.kill() }
}
for (let g = 0; g < +giri; g++) for (const v of g % 2 ? [...VERSIONI].reverse() : VERSIONI) { const o = await una(v, g + 1).catch((e) => ({ versione: v.nome, giro: g + 1, guasto: e.message.slice(0, 200) })); T.push(o); console.log('■', JSON.stringify(o)); writeFileSync(`${DOVE}/apertura.json`, JSON.stringify(T, null, 1)) }
for (const v of VERSIONI) { const L = T.filter((o) => o.versione === v.nome && !o.guasto), m = (k) => { const q = L.map((o) => o[k]).sort((a, b) => a - b); return q.length ? `${(q[q.length >> 1] / 1000).toFixed(1)} s (${(q[0] / 1000).toFixed(1)}…${(q.at(-1) / 1000).toFixed(1)})` : 'mai' }; console.log(`■■ ${v.nome}: ${L.length} aperture buone · copertina ${m('copertina')} · si scia ${m('siScia')} · con la gente ${m('gente')} · quadro più lungo nei primi 60 s: ${L.map((o) => `${o.primi60?.piuLungo?.ms} ms al secondo ${o.primi60?.piuLungo?.da}`).join(', ')}`) }
process.exit(0)
