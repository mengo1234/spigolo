// node prove/negozio.mjs <cartella> [fuori|dentro|reparto|compera …]      TELEFONO=1 schermo dritto; LIVELLO=…; MS=1
// Il negozio di sci da solo, nello studio dei rifugi: la facciata, la stanza, ogni reparto con la scheda vera, e una compera intera coi comandi del gioco.
// Studio, non partita. Una foto nera, un pezzo che manca o un errore fanno fallire la prova. Sul PC col turno.
import { mkdirSync, existsSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { join } from 'node:path'
import puppeteer from 'puppeteer-core'
const [dir = 'prove/uscite/negozio', ...solo] = process.argv.slice(2), E = process.env, vuole = (n) => !solo.length || solo.some((q) => n.startsWith(q)); mkdirSync(dir, { recursive: true })
const libera = await new Promise((f) => { const q = createServer(); q.listen(0, '127.0.0.1', () => { const { port } = q.address(); q.close(() => f(port)) }) }), vite = ['node_modules/vite/bin/vite.js', '../../../node_modules/vite/bin/vite.js'].find(existsSync)
const servo = spawn(process.execPath, [vite, '--port', String(libera), '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore' }), errori = []; let b
const no = (t) => { errori.push(t); console.log('NO ', t) }, va = (s, t) => s ? console.log('ok ', t) : no(t)
try {
  const U = `http://127.0.0.1:${libera}/`; for (let i = 0; ; i++) { try { if ((await fetch(U + 'prove/rifugi-da-solo.html')).ok) break } catch {} if (i > 120) throw new Error('il server non parte'); await new Promise((f) => setTimeout(f, 250)) }
  b = await puppeteer.launch({ executablePath: E.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 280000, args: ['--no-sandbox', '--enable-gpu', '--use-angle=' + (E.ANGOLO || 'd3d11'), '--ignore-gpu-blocklist', '--mute-audio'] })
  const p = await b.newPage(), [L, H] = E.TELEFONO ? [430, 932] : [1400, 788]; await p.setViewport({ width: L, height: H })
  p.on('pageerror', (e) => no(e.message.slice(0, 700))); p.on('console', (q) => { const t = q.text(); if (q.type() === 'error' && !/Failed to load resource/.test(t) || /\[negozio\]/.test(t)) no(t.slice(0, 900)) })
  await p.goto(U + `prove/rifugi-da-solo.html?scena=stubn&livello=${E.LIVELLO || 'ultra'}`); for (let i = 0; !(await p.evaluate('window.pronto')); i++) { if (errori.length || i > 600) throw new Error('la pagina non parte'); await new Promise((f) => setTimeout(f, 200)) }
  const conti = await p.evaluate(async (dritto) => {
    const T = ST.THREE, testo = await (await fetch('/index.html')).text(), doc = new DOMParser().parseFromString(testo, 'text/html'); document.body.append(doc.querySelector('svg')); const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: '/src/stile.css' }); document.head.append(css); document.body.append(Object.assign(document.createElement('div'), { id: 'nero' }))
    const { NEGOZIO } = await import('/src/negozio-merce.js'), { Negozio } = await import('/src/negozio.js'), { REPARTI } = await import('/src/negozio-reparti.js'), { NOME_CASA } = await import('/src/negozio-misure.js'), { Progressi } = await import('/src/progressi.js'), { vivo } = await import('/src/vivo.js')
    document.body.style.cssText = 'display:block;margin:0'; ST.r.domElement.style.cssText = 'position:fixed;inset:0;display:block;width:100%;height:100%'
    ST.metti([2.75, -4.2, -24], [2.75, -4.5, -13.75], 45); const t0 = performance.now(); while (!NEGOZIO.merce?.finita && performance.now() - t0 < 60000) { ST.scatta(); await ST.fermo() }
    const io = { monete: 700, exp: 0 }, pro = new Progressi(io, () => {}), d = { x: 0, z: 0, v: 0, rotta: 0, attrezzo: 'sci' }, S = { d, m: {}, giro: { staccati: (v, f) => (f?.(), true), vai: (x, z, r) => Object.assign(d, { x, z, rotta: r }) } }, detti = []
    const scena = { c: ST.c, t: 0, verticale: dritto, tu: { gruppo: new T.Group() } }, mondo = { scena: ST.s, altezza: () => -5.72, M: { rifugi: [{ n: NOME_CASA, p: [0, 0], rot: 0 }] } }, N = new Negozio({ mondo, scena }), pos = new T.Vector3(), mira = new T.Vector3()
    const A = { voce: { di: (q) => detti.push(q) }, suono: { nota() {} }, negozio: { monete: () => io.monete, capi: (f) => pro.capi(f), prendi: (f, id) => pro.prendi(f, id) } }
    const passo = async (n, gioca) => { for (let i = 0; i < n; i++) { if (gioca && N.attiva) { N.passo(1 / 30, S.m); scena.t += 1 / 30; if (N.attiva && N.ripresa(pos, mira)) ST.metti(pos.toArray(), mira.toArray(), 52) } ST.scatta(); if (i % 3 === 0) await ST.fermo() } }
    window.NG = { N, S, A, d, io, pro, detti, passo, vivo, NEGOZIO, REPARTI }; const tri = (o) => { let n = 0; o.traverse((q) => { if (q.isMesh) n += (q.geometry.index ?? q.geometry.attributes.position).count / 3 * (q.count ?? 1) }); return Math.round(n) }
    return { finita: NEGOZIO.merce?.finita, pezzi: NEGOZIO.merce?.pezzi.size, attesi: REPARTI.reduce((n, r) => n + r.capi.length, 0), triangoli: NEGOZIO.merce && tri(NEGOZIO.merce.G), secondi: +((performance.now() - t0) / 1000).toFixed(1) }
  }, !!E.TELEFONO); console.log(JSON.stringify(conti)); va(conti.finita && conti.pezzi === conti.attesi, 'la merce è tutta al suo posto')
  const foto = async (n) => { await p.screenshot({ path: join(dir, n + '.jpg'), type: 'jpeg', quality: 92 }); const nera = await p.evaluate(() => { const c = ST.r.domElement, x = Object.assign(document.createElement('canvas'), { width: 32, height: 32 }).getContext('2d'); ST.scatta(); x.drawImage(c, 0, 0, 32, 32); const D = x.getImageData(0, 0, 32, 32).data; let l = 0; for (let i = 0; i < D.length; i += 4) l += D[i] + D[i + 1] + D[i + 2]; return l / 3072 < 8 }); if (nera) no(n + ': nera') }
  const F = { 'fuori-10m': [[5.5, -4.1, -24], [2.75, -4.3, -13.75], 50], 'fuori-3m': [[3.9, -4.2, -17.6], [2.2, -4.5, -11.5], 55], 'fuori-insegna': [[-3, -4.2, -17], [3, -3.6, -13.7], 50], 'dentro-porta': [[2.75, -4.2, -13.9], [2.2, -4.7, -8], 72], 'dentro-sci': [[5.2, -4.2, -8.6], [8.8, -4.9, -12.2], 65], 'dentro-banco': [[5.6, -4.2, -12.6], [-1.5, -4.8, -8.5], 65] }
  for (const [n, v] of Object.entries(F)) if (vuole(n)) { const q = await p.evaluate(async (v, ms) => { ST.metti(...v); await NG.passo(20); const o = ST.scatta(); if (ms) { const gl = ST.r.getContext(), t = [], pt = new Uint8Array(4); for (let i = 0; i < 40; i++) { const a = performance.now(); ST.scatta(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pt); if (i > 7) t.push(performance.now() - a) } o.ms = +t.sort((a, b) => a - b)[16].toFixed(2) } return o }, v, !!E.MS); console.log(n, JSON.stringify(q)); await foto(n) }
  if (vuole('reparto') || vuole('compera')) {
    await p.evaluate(async () => { NG.N.entra(NG.S, NG.A); await NG.passo(40, true) }); va(await p.evaluate('NG.N.fase') === 'menu', 'si entra e si apre il primo reparto')
    if (vuole('reparto')) for (let k = 0; k < 7; k++) { await p.evaluate(async (k) => { NG.N.reparto(k); NG.N.altro(1); NG.N.altro(1); await NG.passo(45, true) }, k); await new Promise((f) => setTimeout(f, 400)); await foto('reparto-' + (k + 1)) }
    const q = await p.evaluate(async () => { const { N, S, io, pro, vivo, passo } = NG, o = {}; N.reparto(3); const cerca = (s) => { for (let i = 0; i < 40; i++) { const q = N.q; if (s(q)) return true; N.altro(1) } return false }, preme = async (che) => { vivo.manda('comando', { che, giu: true }); await passo(3, true); await new Promise((f) => setTimeout(f, 180)) }
      o.trovato = cerca((c) => !c.mio && !c.chiuso && !c.caro); const id = N.q.id, prima = io.monete, costa = N.q.costa, fila = NG.REPARTI[N.r].fila; await preme('si'); o.pagato = prima - io.monete === costa; o.addosso = pro.capi(fila).find((c) => c.id === id).addosso; o.guarda = N.fase; await passo(90, true); o.dopo = N.fase
      o.caro = cerca((c) => c.caro || c.chiuso); const m = io.monete; await preme('si'); o.intatte = io.monete === m; await preme('usa'); await passo(30, true); o.fuori = !N.attiva && !document.body.classList.contains('inNegozio'); o.detti = NG.detti; o.id = id; return o })
    console.log(JSON.stringify(q)); va(q.trovato && q.pagato && q.addosso, 'si compra, si paga il prezzo giusto e il capo è addosso'); va(q.guarda === 'guarda' && q.dopo === 'menu', 'ci si guarda col capo addosso e si torna fra i reparti'); va(!q.caro || q.intatte, 'quello che non puoi permetterti non toglie monete'); va(q.fuori, 'si esce')
  }
} catch (e) { no(e.message) } finally { await b?.close(); servo.kill() }
console.log(errori.length ? errori.length + ' errori' : 'tutto ok'); if (errori.length) process.exitCode = 1
