// I mezzi e la neve mossa nel gioco vero, a passo fisso (1/30 s), salvati a fotogrammi. Server acceso.
//   PORTA=5410 node prove/mezzi.mjs scena[,scena] [t|d|g] [ogni quanti fotogrammi se ne salva uno]   → prove/uscite/mezzi/<scena>-NNN.jpg
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const [quali = 'mucchio', misura = 'd', ogni = '10'] = process.argv.slice(2), DOVE = process.env.DOVE ?? 'prove/uscite/mezzi'; mkdirSync(DOVE, { recursive: true })
const [w, h] = { t: [412, 915], d: [915, 515], g: [1280, 720] }[misura]
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] })
const p = await b.newPage(); p.setDefaultTimeout(240000); p.setDefaultNavigationTimeout(240000); await p.setViewport({ width: w, height: h })
let rotti = 0; p.on('pageerror', (e) => { if (rotti++ < 6) console.log('ERR', String(e.stack).split('\n').slice(0, 5).join(' | ')) }); p.on('console', (m) => { if (['error', 'warn'].includes(m.type()) && !/favicon|404|GPU stall|GL Driver/.test(m.text()) && rotti++ < 8) console.log(m.type(), m.text().slice(0, 500)) })
await p.evaluateOnNewDocument(() => { const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => { if (f.name === 'ciclo') { window.__ciclo = f; if (window.__fermo) return 0 } return raf(f) } })
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction('document.body.dataset.vivo'); await p.evaluate(() => { try { __s.io.attrezzo = 'sci' } catch {} document.querySelector('#aperta').click() })
await p.waitForFunction("document.body.dataset.schermo === 'scelta'"); await p.evaluate(() => { [...document.querySelectorAll('.pezzo')][1].click(); setTimeout(() => document.querySelector('.via-s').click(), 300) })
await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.gente?.pronti && !document.body.classList.contains('sipario')")
await p.evaluate(async () => {
  const S = __s.S, sc = __s.scena; S.passi = null; sc.bloccaQualita = true; window.__fermo = true; await new Promise((r) => setTimeout(r, 200))
  const X = S.R.extra, d = S.d, M = sc.ap; X.gare.tregua = 1e9; X.giochi.percorsi.tregua = 1e9; if (X.vivi) X.vivi.tregua = 1e9; let ora = performance.now() + 100
  const T = window.T = { S, sc, X, d, M, L: { x: 0, y: 0 }, premi: new Set() }
  const leggi = __s.comandi.leggi.bind(__s.comandi); __s.comandi.leggi = (q, dt) => { __s.comandi.tasti.clear(); for (const [k, v] of [['KeyA', T.L.x < -0.3], ['KeyD', T.L.x > 0.3], ['KeyW', T.L.y > 0.3], ['KeyS', T.L.y < -0.3]]) if (v) __s.comandi.tasti.add(k); return leggi(q, dt) }
  T.tasto = (che) => { __s.comandi.dita.add(che); __s.comandi.colpo.add(che); T.premi.add(che) }; T.molla = (che) => { __s.comandi.dita.delete(che); T.premi.delete(che) }
  T.passo = () => { ora += 1000 / 30; __ciclo(ora) }
  T.vai = async (s, f) => { for (let i = 0; i < s * 30; i++) { T.passo(); if (i % 4 === 0) await new Promise((r) => setTimeout(r, 3)); if (f?.(i / 30)) return i / 30 } return null }
  T.svelto = async (s, f) => { const q = sc.disegna; sc.disegna = () => {}; try { return await T.vai(s, f) } finally { sc.disegna = q } } // si va avanti senza disegnare
  T.metti = (x, z, r, v = 0) => { d.caduta = null; S.giro.vai(x, z, r); d.v = v; sc.salta = true; sc.trAp?.azzera(); M.prepara(x, z) }
  T.pista = (s, lato = 0, n = 0) => { const q = S.gente.percorsi.filter((o) => o.lunga > 500)[n], [x, z] = q.p(s), [u, v] = q.p(s + 4), l = Math.hypot(u - x, v - z); return { x: x - (v - z) / l * lato, z: z + (u - x) / l * lato, r: Math.atan2(u - x, z - v), q } }
  T.fissa = null; const guarda = sc.c.lookAt.bind(sc.c); sc.c.lookAt = (...a) => { if (!T.fissa) return guarda(...a); const f = typeof T.fissa === 'function' ? T.fissa() : T.fissa; sc.c.position.set(...f.da); guarda(...f.a) }
  T.vista = (x, z, r, avanti, lato, su, guardaSu = 0.8) => { const c = Math.cos(r), s = Math.sin(r), X1 = x + s * avanti + c * lato, Z1 = z - c * avanti + s * lato; T.fissa = { da: [X1, Math.max(M.altezza(X1, Z1) + 0.6, M.altezza(x, z) + su), Z1], a: [x, M.altezza(x, z) + guardaSu, z] } }
  T.nascosti = (si) => document.body.classList.toggle('fotografia', si)
})
const scatta = async (nome) => writeFileSync(`${DOVE}/${nome}.jpg`, Buffer.from((await p.evaluate(() => { T.sc.disegna(0); return T.sc.r.domElement.toDataURL('image/jpeg', 0.92) })).split(',')[1], 'base64'))
const film = async (nome, s, cosa) => { let k = 0; for (let i = 0; i < s * 30; i += +ogni) { await p.evaluate(async (n, i, cosa) => { const f = new Function('t', 'T', cosa); for (let j = 0; j < n; j++) { f((i + j) / 30, T); j < n - 1 ? await T.svelto(1 / 30) : T.passo() } }, +ogni, i, cosa); await scatta(`${nome}-${String(k++).padStart(3, '0')}`) } }

const SCENE = {
  // un mucchio, una rampa e uno scavo messi a mano: come si vedono e se combaciano col pendio
  mucchio: async () => {
    await p.evaluate(async () => { const P = T.P = T.pista(220, 0), N = T.M.mossa, s = Math.sin(P.r), c = Math.cos(P.r), a = (av, la) => [P.x + s * av + c * la, P.z - c * av + s * la]; T.metti(...a(-14, 0), P.r, 0); T.vista(P.x, P.z, P.r, -9, 6, 3.2); await T.svelto(1.5)
      for (let i = 0; i < 60; i++) { const [x, z] = a(6, -4); N.versa(x, z, 0.25, 1.3); await T.svelto(1 / 30) }
      for (let v = -8; v < 4; v += 0.3) { const [x, z] = a(v, 1.5), [x1, z1] = a(v + 0.5, 1.5); N.raschia(x, z, s, -c, 4.6, 0.8, N.base(x, z) - 0.25, (N.base(x1, z1) - N.base(x, z)) / 0.5, 0) }
      await T.svelto(2); T.d.v = 0 })
    await p.evaluate(async () => { await T.vai(0.3) }); await scatta('mucchio-a'); await p.evaluate(async () => { const P = T.P; T.vista(P.x, P.z, P.r, 3, 9, 1.4); await T.vai(0.2) }); await scatta('mucchio-b')
    console.log(await p.evaluate(() => JSON.stringify({ quadretti: T.M.mossa.T.size, m3: T.M.mossa.volume().toFixed(1) })))
  },
}
for (const n of quali.split(',')) { const t = Date.now(); await SCENE[n](); console.log(n, ((Date.now() - t) / 1000).toFixed(0) + ' s') }
await b.close()
