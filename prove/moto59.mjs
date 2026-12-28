// I mezzi e la neve mossa nel gioco vero, a passo fisso (1/30 s), salvati a fotogrammi. Server acceso.
//   PORTA=5410 node prove/mezzi.mjs scena[,scena] [t|d|g] [ogni quanti fotogrammi se ne salva uno]   → prove/uscite/mezzi/<scena>-NNN.jpg
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const [quali = 'mucchio', misura = 'd', ogni = '10'] = process.argv.slice(2), DOVE = process.env.DOVE ?? 'prove/uscite/mezzi'; mkdirSync(DOVE, { recursive: true })
const [w, h] = { t: [412, 915], d: [915, 515], g: [1280, 720] }[misura]
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] })
const p = await b.newPage(); p.setDefaultTimeout(240000); p.setDefaultNavigationTimeout(240000); await p.setViewport({ width: w, height: h })
let rotti = 0; p.on('pageerror', (e) => { if (rotti++ < 6) console.log('ERR', String(e.stack).split('\n').slice(0, 5).join(' | ')) }); p.on('console', (m) => { if (m.text().startsWith('FERMO')) console.log(m.text().slice(0, 600)); if (['error', 'warn'].includes(m.type()) && !/favicon|404|GPU stall|GL Driver/.test(m.text()) && rotti++ < 8) console.log(m.type(), m.text().slice(0, 500)) })
await p.evaluateOnNewDocument(() => { const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => { if (f.name === 'ciclo') { window.__ciclo = f; if (window.__fermo) return 0 } return raf(f) } })
await p.evaluateOnNewDocument(() => { let x = 777; Math.random = () => (x=x*16807%2147483647)/2147483647 })
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction('document.body.dataset.vivo'); await p.evaluate(() => { try { __s.io.attrezzo = 'sci' } catch {} document.querySelector('#aperta').click() })
await p.waitForFunction("document.body.dataset.schermo === 'scelta'"); await p.evaluate(() => { [...document.querySelectorAll('.pezzo')][1].click(); setTimeout(() => document.querySelector('.via-s').click(), 300) })
await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.gente?.pronti && !document.body.classList.contains('sipario')")
await p.evaluate(async () => {
  const S = __s.S, sc = __s.scena; S.passi = null; sc.bloccaQualita = true; window.__fermo = true; await new Promise((r) => setTimeout(r, 200))
  const X = S.R.extra, d = S.d, M = sc.ap; X.gare.tregua = 1e9; X.giochi.percorsi.tregua = 1e9; if (X.vivi) X.vivi.tregua = 1e9; let ora = performance.now() + 100
  const T = window.T = { S, sc, X, d, M, L: { x: 0, y: 0 }, premi: new Set() }
  const leggi = __s.comandi.leggi.bind(__s.comandi); __s.comandi.leggi = (q, dt) => { __s.comandi.tasti.clear(); for (const [k, v] of [['KeyA', T.L.x < -0.3], ['KeyD', T.L.x > 0.3], ['KeyW', T.L.y > 0.3], ['KeyS', T.L.y < -0.3]]) if (v) __s.comandi.tasti.add(k); return leggi(q, dt) }
  T.tasto = (che) => { __s.comandi.dita.add(che); __s.comandi.colpo.add(che); T.premi.add(che) }; T.molla = (che) => { __s.comandi.dita.delete(che); T.premi.delete(che) }
  T.passo = () => { ora += 1000 / (T.hz || 30); if (M.festa) M.festa.prima = performance.now() - 1000 / 30; /* il rifugio va con l'orologio vero: qui gli si dà lo stesso passo del resto */ try { __ciclo(ora) } catch (e) { if (!T.rotto) { T.rotto = 1; console.error('CICLO ' + e.stack) } } }
  T.vai = async (s, f) => { for (let i = 0; i < s * 30; i++) { T.passo(); if (i % 4 === 0) await new Promise((r) => setTimeout(r, 3)); if (f?.(i / 30)) return i / 30 } return null }
  T.svelto = async (s, f) => { const q = sc.disegna; sc.disegna = () => {}; try { return await T.vai(s, f) } finally { sc.disegna = q } } // si va avanti senza disegnare
  T.metti = (x, z, r, v = 0) => { d.caduta = null; S.giro.vai(x, z, r); d.v = v; sc.salta = true; sc.trAp?.azzera(); M.prepara(x, z) }
  T.pista = (s, lato = 0, n = 0) => { const q = S.gente.percorsi.filter((o) => o.lunga > 500)[n], [x, z] = q.p(s), [u, v] = q.p(s + 4), l = Math.hypot(u - x, v - z); return { x: x - (v - z) / l * lato, z: z + (u - x) / l * lato, r: Math.atan2(u - x, z - v), q } }
  T.fissa = null; const guarda = sc.c.lookAt.bind(sc.c); sc.c.lookAt = (...a) => { if (!T.fissa) return guarda(...a); const f = typeof T.fissa === 'function' ? T.fissa() : T.fissa; sc.c.position.set(...f.da); guarda(...f.a) }
  T.vista = (x, z, r, avanti, lato, su, guardaSu = 0.8) => { const c = Math.cos(r), s = Math.sin(r), X1 = x + s * avanti + c * lato, Z1 = z - c * avanti + s * lato; T.fissa = { da: [X1, Math.max(M.altezza(X1, Z1) + 0.6, M.altezza(x, z) + su), Z1], a: [x, M.altezza(x, z) + guardaSu, z] } }
  T.prendi = async (q, P) => { const Z = M.mezzi; Z.sveglia(q); q.f.metti(P.x, P.z, P.r, 0); q.guidato = false; T.metti(P.x + Math.cos(P.r) * 2, P.z + Math.sin(P.r) * 2, P.r, 0); await T.svelto(0.4); Z.sali(q); await T.svelto(3.2, () => Z.fase === 'guida'); await T.svelto(0.7); T.fissa = null }
  T.nascosti = (si) => document.body.classList.toggle('fotografia', si)
})
const scatta = async (nome) => writeFileSync(`${DOVE}/${nome}.jpg`, Buffer.from((await p.evaluate(() => { T.sc.disegna(0); return T.sc.r.domElement.toDataURL('image/jpeg', 0.92) })).split(',')[1], 'base64'))

try {
 await p.evaluate(async () => {
   const Z = T.M.mezzi, P=T.pista(200)
   await T.prendi(Z.lista.find(q=>q.nome.startsWith('sportiva')&&!q.guidato),P)
   if (!Z.guida) throw Error('non alla guida')
   T.hz=12; T.L.y=1
   T.vista(P.x+Math.sin(P.r)*8,P.z-Math.cos(P.r)*8,P.r,1,16,5)
 })
 for(let i=0;i<24;i++){
   const dati=await p.evaluate(()=>{
     T.passo()
     const f=T.M.mezzi.q?.f
     if(!f||T.rotto)throw Error('guida interrotta')
     return [f.x,f.z,f.v,T.fissa]
   })
   console.log(i,JSON.stringify(dati))
   await scatta('guida-'+String(i).padStart(3,'0'))
 }
} finally { await b.close() }
