// I carabinieri a piedi nel gioco vero: scappi con gli scarponi, loro lasciano gli sci e ti corrono dietro; riparti, e tornano a riprenderli.
// PORTA=5473 node prove/agenti-piede-gioco.mjs [cartella foto]   (server acceso; su Linux senza foto come prove/mosse-gioco.mjs)
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const FOTO = process.argv[2], T0 = Date.now(); if (FOTO) mkdirSync(FOTO, { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 400000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', ...(process.env.ANGOLO === 'swiftshader' ? ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] : [])] })
let male = 0; const ok = (si, che, dati = '') => { if (!si) male++; console.log(si ? 'ok ' : 'NO ', che, typeof dati === 'string' ? dati : JSON.stringify(dati)) }
const p = await b.newPage(); await p.setViewport({ width: 960, height: 540 }); p.on('pageerror', (e) => { male++; console.log('ERR', e.message, e.stack?.split('\n')[1] ?? '') })
p.on('console', (m) => { if (/persa|perso|lost|reload|STORIA/i.test(m.text())) console.log('pagina:', m.text().slice(0, 200)) }); p.on('framenavigated', (f) => { if (f === p.mainFrame()) console.log('pagina aperta', ((Date.now() - T0) / 1000).toFixed(0), 's') })
await p.evaluateOnNewDocument(() => { addEventListener('webglcontextlost', () => console.log('STORIA scheda grafica persa'), true); addEventListener('beforeunload', () => console.log('STORIA la pagina si ricarica', new Error().stack)) })
if (process.env.SENZA_FOTO) await p.evaluateOnNewDocument(() => { window.__senzaFoto = true })
await p.evaluateOnNewDocument(() => { window.WebSocket = class { constructor() { this.readyState = 0 } addEventListener() {} send() {} close() {} } })
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5473}/`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 300000 })
await p.evaluate(() => { const s = __s.scena; s.scegli('media'); s.bloccaQualita = true; s.disegna = () => {}; document.getElementById('giretto').click() })
await p.waitForFunction("document.body.dataset.schermo === 'sci' && window.__s.S?.R?.extra?.azione && window.__s.S.fase === 'scia'", { timeout: 300000 }); console.log('in pista dopo', ((Date.now() - T0) / 1000).toFixed(0), 's')
const r = await p.evaluate(async () => {
  const S = __s.S, sc = __s.scena, M = sc.ap, d = S.giro.d, X = S.R.extra, AZ = X.azione, K = AZ.carabinieri, I = X.inGiro, F = K.fermo, { posaIdeale } = await import('/src/sciatore.js'), { incontri } = await import('/src/avventura.js')
  S.fase = 'foto'; S.demo = false; S.passi = null; const passo = sc.passo.bind(sc); sc.passo = () => {}; S.fluida = posaIdeale(0); const zitto = new Proxy({}, { get: (_, k) => (k === 'c' ? null : () => null) }), muto = new Proxy(function () {}, { get: (_, k) => (k === 'suono' ? zitto : muto), apply: () => null }), dt = 1 / 60, foto = [], esiti = [], attese = [], { vivo } = await import('/src/vivo.js'); let leva = { x: 0, y: 0 }
  AZ.gare.passo = () => []; const giro = (n) => { for (let i = 0; i < n; i++) { d.eventi.length = 0; if (S.giro.stacco) { const G = S.giro.stacco; if (G.passo(dt, d)) { S.giro.stacco = null; G.fine?.() } } else if (M.pedone?.attivo) M.pedone.passo({ passo: { ...leva } }, dt); else d.passo(null, dt); incontri(S, dt, muto); if (!AZ.vale) AZ.passo(S, dt, muto); passo(dt, posaIdeale(0)) } }
  const D = Object.getPrototypeOf(sc).disegna, scatta = async (nome) => { if (window.__senzaFoto) return; let u = ''; for (let k = 0; k < 150; k++) { D.call(sc, 1e-4); u = sc.r.domElement.toDataURL('image/jpeg', .85); if (k > 14 && u.length > 40000 && !sc.guardia.mancano) break; await new Promise((r) => setTimeout(r, 90)) } foto.push([nome, u]) }
  giro(30); const respira = (n = 10) => new Promise((r) => setTimeout(r, n)), tasto = (giu) => vivo.manda('comando', { che: 'china', giu }), cala = async (x, z, r) => { S.giro.vai(x, z, r); d.v = 0; M.prepara?.(x, z); giro(5); M.pedone.scendi(r); M.pedone.yaw = r; M.pedone.postura.vai(0); leva = { x: 0, y: 0 }; for (let k = 0; k < 120; k++) { giro(1); await respira(k < 60 ? 25 : 5); if (k > 40 && M.pedone.calp.pronto) break } }
  K.prepara(); for (let i = 0; i < 300 && !K.pronti; i++) await respira(100); if (!K.pronti) throw Error('carabinieri mai pronti')
  const X0 = d.x, Z0 = d.z, R0 = d.rotta, C = K.caccia, P = M.pedone
  const chiama = (lontani, stelle = 2) => { K.azzera(); K.prepara(); C.reato({ x: d.x, z: d.z, gravita: 3, testimoni: 5 }); Object.assign(C, { stelle, calore: stelle, stato: 'insegue', visto: true, ultimo: { x: d.x, z: d.z }, raggio: 26, attesa: 1e9, avvisato: 2 }); let n = 0; for (let k = 0; k < 40 && n < 2; k++) { const a = d.rotta + Math.PI + (k % 2 ? 1 : -1) * k * .12, x = d.x + Math.sin(a) * lontani, z = d.z - Math.cos(a) * lontani; if (M.urto(x, z)) continue; C.unita.push({ tipo: 'sci', x, z, v: 3, yaw: Math.atan2(d.x - x, d.z - z), t: 1, fase: k, indole: 1, fiato: 90, attesa: 9, n: ++n, vede: true, curva: 0 }) } }
  const giri = async (s, fine, dopo) => { let n = 0; for (; n < s * 60 && !fine?.(); n++) { giro(1); dopo?.(n); if (n % 4 === 0) await respira(8) } return n / 60 }, sano = (u) => { const o = u.f?.ossuto; return !o || [...o.X].every(Number.isFinite) }
  const corpi = async () => { for (let k = 0; k < 500 && !C.unita.some((u) => u.corpo); k++) { giro(1); await respira(20) } return C.unita.filter((u) => u.corpo).length }
  // 1: a piedi, di passo svelto: scendono, ti corrono dietro, ti prendono
  await cala(X0, Z0, R0); chiama(12); const e1 = { corpi: 0, scesi: 0, dentro: 0, rotti: 0, max: 0 }; e1.corpi = await corpi(); leva = { x: 0, y: 1 }; let visto = 0
  e1.scende = +(await giri(20, () => C.unita.some((u) => u.piede))).toFixed(1); giro(32); await scatta('1scende'); e1.corre = +(await giri(8, () => C.unita.some((u) => u.piede?.fase === 'corre'))).toFixed(1)
  let fatto = 0; const t1 = await giri(30, () => !!K.arresto || C.stato === 'arresto', () => { for (const u of C.unita) { if (u.piede) { visto = Math.max(visto, C.unita.filter((q) => q.piede).length); e1.max = Math.max(e1.max, u.v); if (K.sede.I.solido(u.x, u.z)) e1.dentro++ } if (!sano(u)) e1.rotti++ } fatto++ })
  e1.scesi = visto; e1.preso = C.stato === 'arresto' || !!K.arresto; e1.dopo = +t1.toFixed(1); e1.max = +e1.max.toFixed(1); await scatta('3preso'); await giri(2); await scatta('4fermo'); esiti.push(['a piedi', { ...e1, via: e1.scesi > 0 && e1.preso && !e1.rotti && e1.max < 5.6 }])
  // 2: scappi a piedi, poi riparti sugli sci: loro tornano indietro a riprendere i loro
  K.azzera(); F.lascia?.(); vivo.azzera?.(); await cala(X0 + 3, Z0, R0); chiama(12); const e2 = {}; await corpi(); leva = { x: 0, y: 1, corri: true }; await giri(20, () => C.unita.some((u) => u.piede?.fase === 'corre' && u.v > 3)); await scatta('2corre'); await giri(1.5)
  const U = C.unita.filter((u) => u.piede); e2.scesi = U.length; e2.sciGiu = U.map((u) => u.f?.aPiedi?.lascia.length ?? -1); leva = { x: 0, y: 0 }; P.monta(); d.v = 7; e2.tornano = +(await giri(30, () => U.every((u) => !u.piede), () => { d.v = Math.min(d.v, 6) })).toFixed(1); e2.rimessi = U.filter((u) => !u.piede).length; e2.rimasti = U.filter((u) => u.f?.aPiedi).length; giro(3); e2.puliti = U.every((u) => !u.f?.aPiedi)
  esiti.push(['riparti', { ...e2, via: e2.scesi > 0 && e2.rimessi === e2.scesi && e2.puliti }]); K.azzera(); giro(5)
  // 3: al terzo livello, se corri, uno si butta e ti tira giù
  await cala(X0 + 3, Z0, R0); chiama(8, 3); const e3 = { giu: false, vuoti: 0, rotti: 0 }; await corpi(); C.caso = () => 0.2; leva = { x: 0, y: 1, corri: true }; let preso = null, scattata = false
  const manda = C.manda.bind(C); C.manda = (tipo, q) => { if (tipo === 'placca') preso = q.u; if (tipo === 'vuoto') e3.vuoti++; manda(tipo, q) }
  e3.dopo = +(await giri(30, () => !!d.caduta || !!K.arresto, () => { for (const u of C.unita) if (!sano(u)) e3.rotti++; if (C.unita.some((u) => u.piede?.fase === 'corre')) leva = { x: 0, y: 1, corri: false } })).toFixed(1); e3.giu = !!d.caduta; e3.daLui = !!preso; giro(10); await scatta('5placcato'); await giri(3); e3.fermo = C.stato === 'arresto' || !!K.arresto; C.manda = manda
  esiti.push(['placcato', { ...e3, via: e3.giu && e3.daLui && !e3.rotti }]); K.azzera(); giro(5)
  return { foto, esiti }
})
if (process.env.FOTO_REGISTRO) for (const [nome, u] of r.foto) for (let k = 0, q = u.split(',')[1]; k * 3000 < q.length; k++) console.log(`FOTO ${nome} ${k} ${q.slice(k * 3000, k * 3000 + 3000)}`)
for (const [n, e] of r.esiti) ok(e.via, n, e)
for (const [nome, u] of r.foto) { ok(u.length > 40000, `${nome}: la foto non è nera`, String(u.length)); if (FOTO) writeFileSync(`${FOTO}/${nome}.jpg`, Buffer.from(u.split(',')[1], 'base64')) }
await b.close(); console.log(male ? `DA SISTEMARE: ${male}` : 'TUTTO BENE', ((Date.now() - T0) / 1000).toFixed(0), 's'); process.exit(male ? 1 : 0)
