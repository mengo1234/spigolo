// La locanda col tempo vero, senza fermare niente: chi serve è sempre vestito? c'è qualcosa davanti al banco?   PORTA=5410 USCITE=… node prove/spigolo-ostessa.mjs prima|dopo
// A ogni fotogramma si guarda che cosa è finito davvero sullo schermo: il corpo di chi serve senza il suo vestito cucito è un difetto.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const E = process.env, quando = process.argv[2] ?? 'dopo', dir = E.USCITE ?? 'prove/uscite/ostessa', t0 = Date.now(), errori = []; mkdirSync(dir, { recursive: true })
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 300000, args: ['--no-sandbox', '--enable-gpu', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist', '--mute-audio'] })
const p = await b.newPage(); p.setDefaultTimeout(240000); p.setDefaultNavigationTimeout(240000); await p.setViewport({ width: 1280, height: 720 }); p.on('pageerror', (e) => errori.push(String(e.stack ?? e).slice(0, 300)))
try {
  await p.evaluateOnNewDocument(() => localStorage.setItem('spigolo', JSON.stringify({ pratico: true, scelto: true, modo: 'joystick', attrezzo: 'sci', monete: 400 })))
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`); await p.waitForFunction("document.body.dataset.vivo && window.__s?.scena && document.body.dataset.schermo === 'casa'"); await p.evaluate((l) => { __s.scena.scegli(l); __s.scena.bloccaQualita = true; document.querySelector('#aperta').click() }, E.QUALITA ?? 'media')
  await p.waitForFunction("__s.S?.fase === 'scia' && __s.S.gente?.pronti && !document.body.classList.contains('sipario') && __s.S.R.extra.vivi?.H"); console.log('in pista', ((Date.now() - t0) / 1000).toFixed(0), 's')
  console.log('banchi', JSON.stringify(await p.evaluate(async () => {
    const S = __s.S, sc = __s.scena, M = sc.ap, u = performance.getEntriesByType('resource').map((r) => r.name).filter((q) => q.includes('/src/sopravvivi.js')).pop() ?? '/src/sopravvivi.js', V = (await import(u)).dentro(), G = (window.G = { S, sc, M, V, L: V.locanda, conta: {}, nuda: [] }); S.passi = null; M.cielo.ora(11, 0); M.cielo.meteo('sereno', 0)
    const r = sc.r, vero = Object.getPrototypeOf(r.info.render) && r.info.render, disegna = sc.disegna; let quali = new Set(); void vero
    const uno = r.renderBufferDirect; r.renderBufferDirect = function (c, s, g, m, o, k) { const n = r.info.render.calls; uno.call(this, c, s, g, m, o, k); if (s && r.info.render.calls > n) quali.add(o) }
    sc.disegna = function (...a) { quali = new Set(); const q = disegna.apply(this, a), O = V.banco.oste, P = O.gruppo?.pronto && O.gruppo.gente[0], A = O.abito?.mesh; if (P && A && G.L.attiva) { const f = G.L.quale ?? '-', C = (G.conta[f] ??= { quadri: 0, vestita: 0, nuda: 0, vuota: 0, assente: 0 }), corpo = [...P.maglie, ...P.gruppo.maglia].some((x) => x && quali.has(x)), veste = quali.has(A); C.quadri++; C[corpo ? veste ? 'vestita' : 'nuda' : veste ? 'vuota' : 'assente']++; if (corpo && !veste) G.nuda.push(f + ' ' + G.L.t.toFixed(2)) } return q }
    return V.posti.map((q) => ({ nome: q.nome, x: +q.x.toFixed(1), z: +q.z.toFixed(1), attrezzi: +Math.min(...S.R.extra.pista.tutti.map((e) => Math.hypot(e.x - q.x, e.z - q.z))).toFixed(1) }))
  })))
  const foto = async (n) => writeFileSync(`${dir}/${quando}-${n}.jpg`, await p.screenshot({ type: 'jpeg', quality: 88 })), aspetta = (c, ms = 40000) => p.waitForFunction(c, { timeout: ms, polling: 50 }).catch(() => errori.push('non succede: ' + c))
  const nomi = await p.evaluate(() => G.V.posti.filter((q) => !q.rotto && G.M.altezza(q.x, q.z) > 0).map((q) => q.nome))
  for (const [k, nome] of [...nomi.slice(0, 1), ...nomi.filter((n) => /kalcher|enzian/i.test(n) && n !== nomi[0]).slice(0, 2)].entries()) {
    await p.evaluate(async (nome) => { const q = G.V.posti.find((q) => q.nome === nome); G.S.d.caduta = null; G.S.giro.vai(q.tu[0], q.tu[1], q.rotta); G.S.d.v = 0; G.sc.salta = true; await new Promise((r) => setTimeout(r, 2500)); G.L.entra({ S: G.S, A: G.V.A, scena: G.sc, io: __s.io, posto: q }) }, nome)
    await aspetta("G.L.fase === 'menu'"); await aspetta('G.V.banco.oste.gruppo?.pronto'); await new Promise((r) => setTimeout(r, 1500)); await foto(`${k}-banco`); if (k) { await p.evaluate(() => G.L.sgombra()); continue } // degli altri rifugi basta il banco
    await p.evaluate(() => { const L = G.L, v = L.voci.find((v) => v.prezzo && !v.caro && !v.pieno && !['esci', 'lavoro'].includes(v.id)); L.prendi(v) }); await new Promise((r) => setTimeout(r, 1200)); await foto(`${k}-mani`)
    for (const t of [1.1, 3, 5]) { await aspetta(`G.L.fase !== 'tavola' ? G.L.fase === 'menu' : G.L.t > ${t}`); await foto(`${k}-tavola-${t}`) } await p.evaluate(() => G.L.sgombra())
  }
  const r = await p.evaluate(() => ({ conta: G.conta, nuda: G.nuda.slice(0, 40), volte: G.nuda.length })); writeFileSync(`${dir}/${quando}.json`, JSON.stringify({ ...r, errori }, null, 1)); console.log(quando, JSON.stringify(r)); const vuote = Object.values(r.conta).reduce((n, c) => n + c.vuota, 0); if (quando === 'dopo' && vuote) errori.push(`vestito senza nessuno dentro per ${vuote} fotogrammi`); if (quando === 'dopo' && r.volte) errori.push(`svestita per ${r.volte} fotogrammi`)
} catch (e) { errori.push(String(e.stack ?? e).slice(0, 500)) } finally { await b.close().catch(() => {}) }
for (const e of [...new Set(errori)].slice(0, 8)) console.log('ERR', e); console.log('fatto', ((Date.now() - t0) / 1000).toFixed(0), 's'); process.exit(quando === 'dopo' && errori.length ? 1 : 0)
