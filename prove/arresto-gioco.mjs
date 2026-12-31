// L'arresto nel gioco vero accanto a cubi, case e gente, sugli sci e a piedi; e quanto ci si mette a togliersi gli sci.
// PORTA=5473 node prove/arresto-gioco.mjs [cartella foto]   (server acceso; su Linux CHROME e ANGOLO=swiftshader)
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const FOTO = process.argv[2], T0 = Date.now(); if (FOTO) mkdirSync(FOTO, { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 400000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
let male = 0; const ok = (si, che, dati = '') => { if (!si) male++; console.log(si ? 'ok ' : 'NO ', che, typeof dati === 'string' ? dati : JSON.stringify(dati)) }
const p = await b.newPage(); await p.setViewport({ width: 960, height: 540 }); p.on('pageerror', (e) => { male++; console.log('ERR', e.message, e.stack?.split('\n')[1] ?? '') })
p.on('console', (m) => { if (/persa|perso|lost|reload|STORIA/i.test(m.text())) console.log('pagina:', m.text().slice(0, 200)) }); p.on('framenavigated', (f) => { if (f === p.mainFrame()) console.log('pagina aperta', ((Date.now() - T0) / 1000).toFixed(0), 's') })
await p.evaluateOnNewDocument(() => { addEventListener('webglcontextlost', () => console.log('STORIA scheda grafica persa'), true); addEventListener('beforeunload', () => console.log('STORIA la pagina si ricarica', new Error().stack)) })
await p.evaluateOnNewDocument(() => { window.WebSocket = class { constructor() { this.readyState = 0 } addEventListener() {} send() {} close() {} } })
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5473}/`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 300000 })
await p.evaluate(() => { const s = __s.scena; s.scegli('media'); s.bloccaQualita = true; s.disegna = () => {}; document.getElementById('giretto').click() })
await p.waitForFunction("document.body.dataset.schermo === 'sci' && window.__s.S?.R?.extra?.azione && window.__s.S.fase === 'scia'", { timeout: 300000 }); console.log('in pista dopo', ((Date.now() - T0) / 1000).toFixed(0), 's')
const r = await p.evaluate(async () => {
  const S = __s.S, sc = __s.scena, M = sc.ap, d = S.giro.d, X = S.R.extra, AZ = X.azione, K = AZ.carabinieri, I = X.inGiro, F = K.fermo, { posaIdeale } = await import('/src/sciatore.js'), { incontri } = await import('/src/avventura.js')
  S.fase = 'foto'; S.demo = false; S.passi = null; const passo = sc.passo.bind(sc); sc.passo = () => {}; S.fluida = posaIdeale(0); const zitto = new Proxy({}, { get: (_, k) => (k === 'c' ? null : () => null) }), muto = new Proxy(function () {}, { get: (_, k) => (k === 'suono' ? zitto : muto), apply: () => null }), dt = 1 / 60, foto = [], esiti = [], attese = []
  AZ.gare.passo = () => []; const giro = (n) => { for (let i = 0; i < n; i++) { d.eventi.length = 0; if (S.giro.stacco) { const G = S.giro.stacco; if (G.passo(dt, d)) { S.giro.stacco = null; G.fine?.() } } else if (M.pedone?.attivo) M.pedone.passo({ passo: { x: 0, y: 0 } }, dt); else d.passo(null, dt); incontri(S, dt, muto); if (!AZ.vale) AZ.passo(S, dt, muto); passo(dt, posaIdeale(0)) } }
  const D = Object.getPrototypeOf(sc).disegna, scatta = async (nome) => { let u = ''; for (let k = 0; k < 150; k++) { D.call(sc, 1e-4); u = sc.r.domElement.toDataURL('image/jpeg', .85); if (k > 14 && u.length > 40000 && !sc.guardia.mancano) break; await new Promise((r) => setTimeout(r, 90)) } foto.push([nome, u]) }
  giro(30); K.prepara(); for (let i = 0; i < 300 && !K.pronti; i++) await new Promise((r) => setTimeout(r, 100)); if (!K.pronti) throw Error('carabinieri mai pronti')
  const casa = M.case.reduce((a, b) => (Math.hypot(b.p[0] - d.x, b.p[1] - d.z) < Math.hypot(a.p[0] - d.x, a.p[1] - d.z) ? b : a)), cubo = X.giochi.cubi.lista[0], accanto = (cx, cz, dal) => { let m = null; for (let r = dal; r < 30 && !m; r += 0.25) for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r; if (!M.urto(x, z)) { m = [x, z, Math.atan2(cx - x, z - cz) + 0.6]; break } } return m }
  const posti = { cubo: [cubo.x + 1.9, cubo.z + 0.4, 1.2], casa: accanto(casa.p[0], casa.p[1], 3), 'casa-piedi': accanto(casa.p[0], casa.p[1], 3), largo: [cubo.x + 14, cubo.z + 18, 0.4] }
  for (const [nome, [x, z, rr]] of Object.entries(posti)) {
    S.giro.vai(x, z, rr); d.v = 0; M.prepara?.(x, z); giro(20); for (let i = 0; i < 40; i++) await new Promise((r) => setTimeout(r, 25)); d.x = x; d.z = z; d.v = 0
    if (nome.endsWith('piedi')) { M.pedone.scendi(rr); giro(20) }
    const C = K.caccia; K.azzera(); K.prepara(); C.reato({ x: d.x, z: d.z, gravita: 3, testimoni: 5 }); C.stelle = 2; C.unita.length = 0; let n = 0
    for (let k = 0; k < 24 && n < 2; k++) { const a = k * 2.4, l = 7 + (k % 3), ux = d.x + Math.sin(a) * l, uz = d.z + Math.cos(a) * l; if (M.urto(ux, uz)) continue; C.unita.push({ tipo: 'sci', x: ux, z: uz, v: 1, yaw: a + Math.PI, t: 1, fase: k, indole: 1, fiato: 60, attesa: 9, n: ++n, vede: true, curva: 0 }) }
    for (let k = 0; k < 40 && !(C.unita.length > 1 && C.unita.every((u) => u.f)); k++) giro(1); d.caduta = null; C.stato = 'insegue'; C.stelle ||= 2; F.nota('sparo', 2); C.arresta('preso'); for (let k = 0; k < 5 && !K.arresto; k++) giro(1)
    const e = { partito: true, dentro: 0, manette: null, distanza: null, vista: [] }, conta = (L) => { for (const u of L) if (u && K.sede.I.solido(u.x, u.z)) e.dentro++ }
    if (F.q) { // prima ti fermano e ti parlano
      const Z = F.q; e.fermo = true; let k = 0; for (; k < 540 && F.q === Z && Z.fase === 'arriva'; k++) { giro(1); conta([Z.a, Z.b]); if (k === 75) await scatta(nome + '-1arriva'); if (k % 60 === 59) await new Promise((r) => setTimeout(r, 250)) } e.arrivano = +(k / 60).toFixed(1); e.arrivato = !!Z.a.arrivato
      for (k = 0; k < 90 && F.q === Z; k++) { giro(1); conta([Z.a, Z.b]) } await scatta(nome + '-2parla'); if (F.q === Z) { F.chiude('esito'); giro(1) } e.dopo = Z.E?.tipo
    }
    const Q = K.arresto; if (!Q) { esiti.push([nome, { partito: false, e, stelle: C.stelle, stato: C.stato, unita: C.unita.length, vesti: C.unita.map((u) => !!u.f), vale: AZ.vale }]); continue }
    const segni = [[1.0, '3mani'], [2.4, '4manette'], [3.3, '5facce']]; let i = 0
    for (; i < 900 && K.arresto === Q && !Q.fatto; i++) { const prima = Q.t; giro(1); conta([Q.agente, Q.guardia]); if (prima < 2 && Q.t >= 2 && !Q.salto) { e.manette = +(i / 60).toFixed(1); e.distanza = +Math.hypot(Q.agente.x - d.x, Q.agente.z - d.z).toFixed(2) } if (segni.length && Q.t >= segni[0][0]) { const [, l] = segni.shift(); e.vista.push(+(Q.stretta ?? 0).toFixed(2)); await scatta(`${nome}-${l}`) } }
    e.salto = !!Q.salto; e.spostato = Q.q ? +Math.hypot(Q.q.x - x, Q.q.z - z).toFixed(2) : null; e.secondi = +(i / 60).toFixed(1); esiti.push([nome, e]); K.azzera(); giro(5)
  }
  // togliersi gli sci: con calma da soli, di corsa ricercati
  for (const [nome, stelle] of [['calma', 0], ['corsa', 2]]) {
    I.azzera(); K.azzera(); const [x, z, rr] = posti.largo; S.giro.vai(x, z, rr); giro(5); d.v = 0; I.svelto = () => stelle > 0; S.fermati = null; let si = I.scendi(), k = 0; while (S.giro.stacco && k < 400) { giro(1); if (++k === (stelle ? 40 : 90)) await scatta('sci-' + nome) } attese.push([nome, si, +(k / 60).toFixed(2), !!M.pedone?.attivo])
  }
  return { foto, esiti, attese }
})
if (process.env.FOTO_REGISTRO) for (const [nome, u] of r.foto) for (let k = 0, q = u.split(',')[1]; k * 3000 < q.length; k++) console.log(`FOTO ${nome} ${k} ${q.slice(k * 3000, k * 3000 + 3000)}`)
for (const [n, e] of r.esiti) { ok(e.partito, `${n}: l'arresto parte`, e); if (e.partito) { ok(!e.dentro, `${n}: nessuno dentro le cose`, String(e.dentro)); ok(e.salto || e.distanza < 1.1, `${n}: manette solo da vicino`, String(e.distanza)) } }
ok(r.attese[0][2] > 2.6 && r.attese[1][2] < 1.7 && r.attese.every((a) => a[1] && a[3]), 'sci tolti: con calma da soli, di corsa se ricercati', r.attese)
for (const [nome, u] of r.foto) ok(u.length > 40000, `${nome}: la foto non è nera`, String(u.length))
await b.close(); console.log(male ? `DA SISTEMARE: ${male}` : 'TUTTO BENE', ((Date.now() - T0) / 1000).toFixed(0), 's'); process.exit(male ? 1 : 0)
