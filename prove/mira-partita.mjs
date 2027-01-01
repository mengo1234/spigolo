// La mira nel gioco vero, coi comandi veri del mouse: sugli sci e a piedi, il mirino sta al centro e il colpo arriva lì.
// PORTA=5473 node prove/mira-partita.mjs [cartella foto]   (server acceso; su Linux CHROME e ANGOLO=swiftshader)
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const FOTO = process.argv[2], T0 = Date.now(); if (FOTO) mkdirSync(FOTO, { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 400000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
let male = 0; const ok = (si, che, dati = '') => { if (!si) male++; console.log(si ? 'ok ' : 'NO ', che, typeof dati === 'string' ? dati : JSON.stringify(dati)) }
const p = await b.newPage(); await p.setViewport({ width: 960, height: 540 }); p.on('pageerror', (e) => { male++; console.log('ERR', e.message, e.stack?.split('\n')[1] ?? '') })
await p.evaluateOnNewDocument(() => { window.WebSocket = class { constructor() { this.readyState = 0 } addEventListener() {} send() {} close() {} } })
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5473}/`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 300000 })
await p.evaluate(() => { const s = __s.scena; s.scegli('media'); s.bloccaQualita = true; s.disegna = () => {}; document.getElementById('giretto').click() })
await p.waitForFunction("document.body.dataset.schermo === 'sci' && window.__s.S?.R?.extra?.azione && window.__s.S.fase === 'scia'", { timeout: 300000 }); console.log('in pista dopo', ((Date.now() - T0) / 1000).toFixed(0), 's')
const r = await p.evaluate(async (FOTO) => {
  const { disegnabile: dis } = await import('/src/guardia.js'), stati = [], S = __s.S, sc = __s.scena, M = sc.ap, d = S.giro.d, X = S.R.extra, A = X.azione.armi, C = __s.comandi ?? null, { posaIdeale } = await import('/src/sciatore.js'), { incontri } = await import('/src/avventura.js'), { vivo } = await import('/src/vivo.js')
  S.fase = 'foto'; S.demo = false; S.passi = null; const passo = sc.passo.bind(sc); sc.passo = () => {}; S.fluida = posaIdeale(0); const zitto = new Proxy({}, { get: (_, k) => (k === 'c' ? null : () => null) }), muto = new Proxy(function () {}, { get: (_, k) => (k === 'suono' ? zitto : muto), apply: () => null }), dt = 1 / 60, out = [], foto = []
  const giro = (n, L) => { for (let i = 0; i < n; i++) { d.eventi.length = 0; const P = M.pedone; if (P?.attivo) P.passo({ passo: L ?? { x: 0, y: 0 } }, dt); else d.passo(null, dt); incontri(S, dt, muto); if (!X.azione.vale) X.azione.passo(S, dt, muto); passo(dt, posaIdeale(0)) } }
  const mira = (gx, gy) => vivo.manda('comando', { che: 'mira', giu: true, dx: 0, dy: 0, gx, gy, svelta: true }), scatta = async (nome) => { if (!FOTO) return; const D = Object.getPrototypeOf(sc).disegna; let u = ''; for (let k = 0; k < 220; k++) { giro(1); D.call(sc, 1 / 60); u = sc.r.domElement.toDataURL('image/jpeg', .88); if (k > 40 && u.length > 40000 && !sc.guardia.mancano && dis(A.mirino) && dis(A.gruppo)) break; await new Promise((r) => setTimeout(r, 120)) } foto.push([nome, u]); stati.push([nome, { mirino: A.mirino.visible, pronto: dis(A.mirino), a: A.mirino.U.uA.value, fucile: !!A.gruppo?.visible && !!A.gruppo.parent, fucilePronto: dis(A.gruppo), kk: +A.kk.toFixed(2), ko: +A.ko.toFixed(2), mancano: sc.guardia.mancano, caduta: d.caduta ? Object.keys(d.caduta).slice(0, 6).join() : null, vale: X.azione.vale, gara: gara(), bloccate: !!A.bloccate, cambio: A.cambio?.t ?? null, premuto: A.premuto, uso: A.uso, piedi: !!d.piedi }]) } // disegnato davvero, aspettando i materiali che si preparano
  const centro = () => { sc.c.updateMatrixWorld(); const v = A.mirino.position.clone().project(sc.c); return [+v.x.toFixed(3), +v.y.toFixed(3)] }
  giro(30); X.azione.raccogli('caccia', S, muto); const t0 = performance.now(); while (performance.now() - t0 < 20000 && !(A.gruppo?.userData.pezzi)) { giro(1); await new Promise((r) => setTimeout(r, 50)) } giro(90)
  const casa = [d.x, d.z, d.rotta], AZ = X.azione, gara = () => ({ attiva: !!AZ.gare.attiva, griglia: !!AZ.gare.griglia }); const primaDiSpostarsi = []; AZ.gare.passo = () => [] /* attraversando l'arco parte la gara, e in gara le armi sono spente apposta */
  for (const [nome, prima] of [['sci', () => {}], ['piedi', () => { d.v = 0; if (!M.pedone) throw Error('nessun pedone'); for (let k = 0; k < 900 && d.caduta; k++) giro(1) /* nel gioco da caduti non ci si toglie gli sci */; primaDiSpostarsi.push(gara()); d.metti(...casa); d.v = 0; giro(20) /* lontano dal cancelletto: in gara le armi sono spente apposta */; d.v = 0; M.pedone.scendi() }]]) {
    prima(); giro(30); mira(0, 0); giro(60); out.push([nome + ' avanti', centro(), +A.k.toFixed(2), d.v]); await scatta(nome + '-avanti')
    for (const [gx, gy] of [[.35, .1], [-.7, -.2]]) { if (M.pedone?.attivo) M.pedone.yaw += gx; mira(gx, gy); giro(30); out.push([`${nome} ${gx} ${gy}`, centro(), +(A.mirato?.t ?? 0).toFixed(1), A.mirato?.tipo]) } await scatta(nome + '-girato'); vivo.manda('comando', { che: 'mira', giu: false, dx: 0, dy: 0 }); giro(90)
  }
  return { out, foto, stati, primaDiSpostarsi }
}, !!FOTO)

if (process.env.FOTO_REGISTRO) for (const [nome, u] of r.foto) for (let k = 0, q = u.split(',')[1]; k * 3000 < q.length; k++) console.log(`FOTO ${nome} ${k} ${q.slice(k * 3000, k * 3000 + 3000)}`) // si rimettono insieme dal registro del giro
for (const [n, c, ...x] of r.out) ok(Math.hypot(...c) < .06, `${n}: il mirino al centro`, { c, x })
for (const [nome, u] of r.foto) ok(u.length > 40000, `${nome}: la foto non è nera`, String(u.length))
console.log('ok  stato della gara dopo la sciata', JSON.stringify(r.primaDiSpostarsi)); for (const [n, q] of r.stati) ok(q.mirino && q.pronto && q.a > .9 && q.fucile && q.fucilePronto, `${n}: fucile e mirino si vedono`, q)
await b.close(); console.log(male ? `DA SISTEMARE: ${male}` : 'TUTTO BENE', ((Date.now() - T0) / 1000).toFixed(0), 's'); process.exit(male ? 1 : 0)
