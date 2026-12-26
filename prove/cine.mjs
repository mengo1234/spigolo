// Le scene da film del gioco, girate davvero e salvate a fotogrammi. node prove/cine.mjs cartella scena[,scena] [t|d|g]   (server acceso; PORTA=5412, N=12 fotogrammi)
// Il ciclo vero del gioco va avanti a passo fisso (1/30 s): si vede quello che vede chi gioca, camera, tende e scritte comprese.
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'
const [cartella = 'cine', quali = 'bar,finale,seggiovia,cabinovia,arresto,valanga,arrivo,trick,caduta', misura = 'd'] = process.argv.slice(2), DOVE = `prove/uscite/${cartella}`, N = +(process.env.N ?? 12); mkdirSync(DOVE, { recursive: true })
const [w, h] = { t: [412, 915], d: [915, 412], g: [1280, 720] }[misura]
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 200000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--mute-audio'] })
const p = await b.newPage(); p.setDefaultTimeout(120000); await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: misura !== 'g', hasTouch: misura !== 'g' }); const t0 = Date.now()
let rotti = 0; p.on('pageerror', (e) => { if (rotti++ < 5) console.log('ERR', String(e.stack).split('\n').slice(0, 4).join(' | ')) })
await p.evaluateOnNewDocument(() => { const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => { if (f.name === 'ciclo') { window.__ciclo = f; if (window.__fermo) return 0 } return raf(f) } })
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5412}/`); await p.waitForFunction('document.body.dataset.vivo'); await p.evaluate(() => { try { __s.io.attrezzo = 'sci' } catch {} document.querySelector('#aperta').click() })
await p.waitForFunction("document.body.dataset.schermo === 'scelta'"); await p.evaluate((g) => { [...document.querySelectorAll('.pezzo')][1].click(); setTimeout(() => document.querySelector('.via-s').click(), 300); void g }, misura)
await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.gente?.pronti && !document.body.classList.contains('sipario')")
await p.evaluate(async () => {
  const S = __s.S, sc = __s.scena, V = await import('/src/sopravvivi.js'), { vivo } = await import('/src/vivo.js'); S.passi = null; sc.bloccaQualita = true; window.__fermo = true; await new Promise((r) => setTimeout(r, 200))
  const X = S.R.extra, d = S.d; X.gare.tregua = 1e9; X.giochi.percorsi.tregua = 1e9; __s.io.monete = 90; let ora = performance.now() + 100
  const corpo = (lato = 0, q = {}) => ({ t: performance.now(), piegaS: 48, piegaD: 48, gambe: lato, busto: lato, angolazione: 0, spalle: 0, bustoAvanti: 30, caricoD: 0.5, giroSpalle: 0, base: 0.85, largo: 1, lato: 0, asseGinocchia: 1, visto: 1, polsiSu: false, spostato: 0, uovo: 0, spazza: 0, braccia: S.m?.braccia, manoS: { alta: 0.4, v: 1 }, manoD: { alta: 0.4, v: 1 }, ...q })
  let mossa = null; const leggi = __s.comandi.leggi.bind(__s.comandi); __s.comandi.leggi = (d, dt) => (mossa ? mossa() : (void leggi, corpo()))
  const passo = () => { ora += 1000 / 30; __ciclo(ora) }, calma = () => new Promise((r) => setTimeout(r, 4)), vai = async (s, f) => { for (let i = 0; i < s * 30; i++) { passo(); if (i % 4 === 0) await calma(); if (f?.()) return i / 30 } return null }
  const svelto = async (s, f) => { const q = sc.passo; sc.passo = () => {}; try { return await vai(s, f) } finally { sc.passo = q } } // si aspetta senza disegnare
  const W = () => V.dentro(), posto = () => W().posti.find((q) => /Stub/.test(q.nome)), manda = (che) => { vivo.manda('comando', { che, giu: true, dx: 0, dy: 0 }); vivo.manda('comando', { che, giu: false, dx: 0, dy: 0 }) }
  const metti = (x, z, r, v = 8) => { d.caduta = null; S.giro.vai(x, z, r); d.v = v; sc.salta = true; sc.trAp?.azzera(); sc.ap.prepara(x, z) }, L = () => W().locanda, pista = () => S.gente.percorsi.filter((q) => q.lunga > 500)[0]
  const arriva = async () => { const P = posto(); L().lasciato = null; L().dopo = 0; metti(P.tu[0], P.tu[1], P.rotta, 1); await vai(6, () => L().fase === 'menu'); const O = W().banco.oste; for (let i = 0; i < 60 && !O.pronto; i++) { L().quando = 0; await vai(0.1); await new Promise((r) => setTimeout(r, 150)) } }
  const scegli = async (id) => { let k = 0; while (L().voci[L().i].id !== id && k++ < 20) { L().quando = 0; manda('no'); await vai(0.05) } L().quando = 0; manda('si') }
  const { cadi } = await import('/src/caduta.js')
  window.SCENE = {
    bar: [11, async () => { W().fiato.v.energia = 0.4; await arriva(); await scegli('bombardino') }], mangia: [11, async () => { W().fiato.v.energia = 0.4; await arriva(); await scegli('canederli') }],
    entra: [5, async () => { const P = posto(); metti(P.tu[0], P.tu[1], P.rotta, 1); L().lasciato = null; L().dopo = 0 }], esce: [4, async () => { await arriva(); await scegli('esci') }],
    finale: [15.6, async () => { const P = posto(), f = W().fiato; f.v.zaino = {}; f.v.tasca = false; metti(P.tu[0] - 150, P.tu[1] - 160, 0.4, 6); await vai(1); f.v.energia = 0.0001; f.sfinito = 0; await svelto(60, () => { f.v.energia = Math.min(f.v.energia, 0.0001); return W().finale.attivo }); await new Promise((r) => setTimeout(r, 2500)) }],
    sveglia: [6, async () => { const P = posto(), f = W().fiato; f.v.zaino = {}; f.v.tasca = false; metti(P.tu[0] - 150, P.tu[1] - 160, 0.4, 6); f.v.energia = 0.0001; await svelto(60, () => W().finale.attivo); await svelto(20, () => !W().finale.attivo) }],
    ...Object.fromEntries(['seggiovia', 'cabinovia'].map((t) => [t, [15, async () => { const i = sc.ap.impianti.find((q) => (q.tipo === 'cabinovia') === (t === 'cabinovia'));document.body.classList.remove('seggiovia');  metti(i.valle[0] + 9, i.valle[1] + 6, Math.atan2(-9, 6), 3); await vai(0.8); if (!S.giro.salita) { S.giro.sali(i); document.body.classList.add('seggiovia') } }]])),
    arresto: [7, async () => { const q = pista(), [x, z] = q.p(200), [u, v] = q.p(204); metti(x, z, Math.atan2(u - x, z - v), 9); const C = X.azione.carabinieri; await vai(0.5); for (let k = 0; k < 3; k++) C.caccia.reato({ x: d.x, z: d.z, gravita: 2, testimoni: 6 }); await vai(3); await svelto(60, () => { d.v = Math.min(d.v, 2); d.trattieni = true; return C.arresto || (C.caccia.unita.length && C.caccia.resa(C.come(d)) && false) }); if (!C.arresto) console.log('niente arresto') }],
    valanga: [9, async () => { const P = X.giochi.percorsi, V = P.lista.find((v) => v.id === 'slavina'), a = V.posto(-22), b = V.posto(-14); P.tregua = 0; metti(a.x, a.z, Math.atan2(b.x - a.x, a.z - b.z), 11); mossa = () => { const e = P.dove(d.x, d.z), q = V.posto((e?.V === V ? e.s : -20) + 9 + d.v * 0.5), r = Math.atan2(q.x - d.x, d.z - q.z) - d.rotta; return corpo(Math.max(-26, Math.min(26, Math.atan2(Math.sin(r), Math.cos(r)) * 60)), { piegaS: 62, piegaD: 62 }) }; await vai(30, () => (P.attiva?.sguardo ?? 0) > 0 || (P.attiva?.s ?? 0) > 60) }],
    arrivo: [6, async () => { const G = X.gare, g = G.lista[0]; const P = G.posto(g, 30); metti(P.x, P.z, Math.atan2(P.tx, -P.tz), 10); G.tregua = 0; G.parti(g, d); const Q = G.posto(g, (g.lunga ?? g.fino) - 45); d.metti(Q.x, Q.z, Math.atan2(Q.tx, -Q.tz)); d.v = 14; sc.salta = true; sc.ap.prepara(Q.x, Q.z) }],
    partenza: [6, async () => { const G = X.gare, g = G.lista[0], P = G.posto(g, 0); metti(P.x - P.tx * 3, P.z - P.tz * 3, Math.atan2(P.tx, -P.tz), 0); G.allinea(g) }],
    trick: [6, async () => { const q = X.sorprese.parco[0]; metti(q.x - q.tx * 34, q.z - q.tz * 34, Math.atan2(q.tx, -q.tz), 13); let T = null; mossa = () => { T = d.trick ?? T; const o = d.trick?.t ?? d.trick; return corpo(0, d.aria && o ? { ...(o.posa ?? {}), manoS: { alta: 1.6, larga: 0.9, v: 1 }, manoD: { alta: 1.6, larga: 0.9, v: 1 } } : {}) } }],
    caduta: [5, async () => { const q = pista(), [x, z] = q.p(200), [u, v] = q.p(204); metti(x, z, Math.atan2(u - x, z - v), 15); await vai(1.2); cadi(d, 'sbilanciato') }],
  }
  window.gira = async (n) => { mossa = null; vivo.azzera(); S.R.extra.gare.lascia(); d.caduta = null; await vai(0.3); await SCENE[n][1](); return SCENE[n][0] }; window.avanti = (s) => vai(s)
})
console.log('pronto', ((Date.now() - t0) / 1000).toFixed(0) + 's')
for (const n of quali.split(',')) {
  try { const dura = await p.evaluate((n) => gira(n), n); for (let i = 0; i < N; i++) { await p.screenshot({ path: `${DOVE}/${n}_${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 86 }); if (i < N - 1) await p.evaluate((s) => avanti(s), dura / (N - 1)) } console.log(n, dura + ' s di scena', ((Date.now() - t0) / 1000).toFixed(0) + 's') } catch (e) { console.log('NO', n, String(e).slice(0, 300)) }
}
await b.close()
