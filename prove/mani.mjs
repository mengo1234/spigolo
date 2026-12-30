// Mani, bar e chi serve, da vicino e nel gioco vero: si gioca a passo fisso fino al momento giusto e si scatta da un metro.
// node prove/mani.mjs cartella [scene,…] [mondo]     PORTA=5410 ANGOLO=swiftshader CHROME=… LARGO=1000 ALTO=800 DENSO=1
import { mkdirSync } from 'node:fs'
const { default: puppeteer } = await import('puppeteer-core')
const [dove = 'foto-mani', scelte = '', rifugio = 'Stub'] = process.argv.slice(2), nomi = scelte.split(',').filter(Boolean); mkdirSync(dove, { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? '/opt/pw-browsers/chromium', headless: true, protocolTimeout: 900000, args: ['--no-sandbox', '--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'swiftshader'}`, '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); p.setDefaultTimeout(600000); p.setDefaultNavigationTimeout(600000); await p.setViewport({ width: +(process.env.LARGO ?? 1000), height: +(process.env.ALTO ?? 800), deviceScaleFactor: +(process.env.DENSO ?? 1) })
p.on('pageerror', (e) => console.log('ERR', e.stack.split('\n').slice(0, 4).join(' | '))); p.on('console', (m) => { if (m.type() === 'error' && !/404|GPU stall/.test(m.text())) console.log('console', m.text().slice(0, 900)) })
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction('document.body.dataset.vivo'); await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.gente?.pronti")
await p.evaluate(async (rifugio) => {
  const { BRACCIA: BR } = await import('/src/sciatore.js'), S = __s.S, sc = __s.scena, V = await import('/src/sopravvivi.js'), { vivo } = await import('/src/vivo.js'), d = S.d; S.fase = 'prova'; S.demo = false; S.passi = null; const X = S.R.extra; X.gare.tregua = 1e9; X.giochi.percorsi.tregua = 1e9; for (const n of S.gente.lista) { n.vivo = false; n.g.visible = false } S.gente.semina = () => false
  document.head.append(Object.assign(document.createElement('style'), { textContent: 'body *{visibility:hidden!important}canvas.scatto{visibility:visible!important}' }))
  sc.r.domElement.classList.add('scatto'); const vero = sc.passo.bind(sc); sc.passo = () => {}; let ora = 1000; const corpo = () => ({ t: (ora += 1000 / 60), piegaS: 48, piegaD: 48, gambe: 0, busto: 0, angolazione: 0, spalle: 0, bustoAvanti: 30, caricoD: 0.5, giroSpalle: 0, base: 0.85, largo: 1, lato: 0, asseGinocchia: 1, visto: 1, polsiSu: false, spostato: 0, uovo: 0, spazza: 0, braccia: S.m?.braccia ?? BR, manoS: { alta: 0.4, v: 1 }, manoD: { alta: 0.4, v: 1 } })
  const F = (window.F = {}); F.passo = (scia = true) => { S.m = S.fluida = corpo(); if (scia) S.giro.passo(S.m, 1 / 60); V.vivi(S, 1 / 60, __s.incontri, sc, __s.io); S.d.eventi.length = 0 }; F.passo(); const W = (F.W = V.dentro()), L = (F.L = W.locanda); F.S = S; F.sc = sc; F.V3 = sc.c.position.constructor
  F.vai = (sec, f, scia) => { for (let t = 0; t < sec; t += 1 / 60) { F.passo(scia); if (f?.(t)) return t } return sec }
  F.posa = { piega: 45, angolazione: 0, bustoAvanti: 28, giroSpalle: 0, avanti: 0, base: 1, braccia: S.m.braccia }; if (sc.guardia) sc.guardia.spenta = true; F.disegna = (n = 1, dt = 1 / 60, cieco = false) => { const r = sc.r, vera = r.render; if (cieco) r.render = () => {}; for (let i = 0; i < n; i++) { W.dopoPosa = false; vero(dt, { ...F.posa }) } r.render = vera }
  const pre = (che) => { L.quando = 0; vivo.manda('comando', { che, giu: true, dx: 0, dy: 0 }); vivo.manda('comando', { che, giu: false, dx: 0, dy: 0 }) }
  F.scegli = (id) => { let k = 0; while (L.voci[L.i].id !== id && k++ < 20) pre('no'); pre('si') }
  F.posto = W.posti.find((q) => q.nome.includes(rifugio)) ?? W.posti[0]; F.entra = () => { __s.io.monete = 200; W.fiato.v.energia = 0.4; L.lasciato = null; L.dopo = 0; S.giro.vai(F.posto.tu[0], F.posto.tu[1], F.posto.rotta); d.v = 1; return F.vai(9, () => L.fase === 'menu') }
  F.esci = () => { if (L.attiva) { F.vai(8, () => L.fase === 'menu'); F.scegli('esci'); F.vai(1) } }
  // la camera: un punto e la direzione da cui guardarlo, nel mondo
  const gira = sc.c.fov; F.scatta = (mira, da, campo) => { const v = W.ripresa.bind(W); W.ripresa = (pos, m) => { v(pos, m); pos.set(...da); m.set(...mira); return true }; sc.salta = true; F.disegna(1, 1e-4); sc.c.near = 0.03; sc.c.updateProjectionMatrix(); sc.salta = true; F.disegna(1, 1e-4); W.ripresa = v; delete W.ripresa; sc.c.near = 0.1 }
  F.banco = (x, y, z) => { const P = F.posto, c = Math.cos(P.rot), s = Math.sin(P.rot); return [P.x + x * c + z * s, P.visto + y, P.z - x * s + z * c] }
  F.mondo = (v) => sc.tu.gruppo.localToWorld(v.clone()).toArray(); F.manoVera = (i) => { const v = new F.V3(); sc.tu.guanti[i].mano.getWorldPosition(v); return v }
}, rifugio)
const bar = async () => { await p.evaluate(() => { if (!F.L.attiva) { F.entra() } F.disegna(2) }); for (let k = 0; k < 90; k++) { if (await p.evaluate(() => { F.vai(0.1); const B = F.L.banco; return !!B.oste.pronto && (B.pronta === undefined || B.pronta === B.arredo) })) break; await new Promise((r) => setTimeout(r, 400)) } await p.evaluate(() => { F.vai(1.2); F.disegna(1) }) }
const quando = (id, sec) => p.evaluate(([id, sec]) => { F.vai(12, () => F.L.fase === 'menu'); F.scegli(id); F.vai(9, () => F.L.fase === 'tavola' || F.L.fase === 'riempie'); for (let t = 0; t < sec; t += 1 / 30) { F.vai(1 / 30); if (t > sec - 0.5) F.disegna(1, 1 / 30, true) } }, [id, sec])
const mano = (i, da, campo) => p.evaluate(([i, da]) => { const m = F.manoVera(i), P = F.posto, c = Math.cos(P.rot), s = Math.sin(P.rot); F.scatta(m.toArray(), [m.x + da[0] * c + da[2] * s, m.y + da[1], m.z - da[0] * s + da[2] * c]) }, [i, da])
const banco = (mira, da) => p.evaluate(([mira, da]) => F.scatta(F.banco(...mira), F.banco(...da)), [mira, da])
const intorno = (i, viste) => p.evaluate(([i, v]) => { const m = F.manoVera(i), a = F.S.d.rotta + v[0]; F.scatta(m.toArray(), [m.x + v[1] * Math.cos(a), m.y + v[2], m.z + v[1] * Math.sin(a)]) }, [i, viste])
const avanti = (sec) => p.evaluate((sec) => { for (let t = 0; t < sec; t += 1 / 30) { F.vai(1 / 30); F.disegna(1, 1 / 30, true) } }, sec)
const ordina = async (id, sec) => { await bar(); await p.evaluate(([id, sec]) => { F.vai(12, () => F.L.fase === 'menu'); F.scegli(id); F.vai(9, () => F.L.fase === 'tavola' || F.L.fase === 'riempie'); F.L.dita.dt = 0; while (F.L.t < sec) { F.vai(1 / 30); F.disegna(1, 1 / 30, true) } }, [id, sec]) }
export const SCENE = {
  bastone: async () => { await p.evaluate(() => { F.esci(); F.S.giro.vai(F.posto.tu[0] + 25, F.posto.tu[1] + 25, 0.4); F.S.d.v = 6; F.vai(0.5); F.disegna(3); const m = F.manoVera(1), r = F.S.d.rotta, a = r - 0.9; F.scatta(m.toArray(), [m.x + 0.42 * Math.cos(a), m.y + 0.12, m.z + 0.42 * Math.sin(a)]) }) },
  bastone2: async () => { await SCENE.bastone(); await intorno(1, [0.4, 0.4, 0.1]) },
  bastone3: async () => { await SCENE.bastone(); await intorno(0, [-2.2, 0.42, 0.16]) },
  banco: async () => { await bar(); await banco([0.05, 1.22, -0.1], [-1.25, 1.62, 1.35]) },
  dettaglio: async () => { await bar(); await banco([-0.45, 1.12, 0], [-0.95, 1.42, 0.85]) },
  riposo: async () => { await bar(); await banco([-0.1, 1.08, 0.25], [-0.25, 1.5, -0.25]) },
  viso: async () => { await bar(); await banco([0.08, 1.58, -0.45], [-0.3, 1.6, 0.12]) },
  versa: async () => { await bar(); await p.evaluate(() => { F.vai(12, () => F.L.fase === 'menu'); F.scegli('bombardino'); for (let t = 0; t < 1.55; t += 1 / 30) { F.vai(1 / 30); F.disegna(1, 1 / 30, true) } }); await banco([0.02, 1.18, -0.12], [-0.4, 1.34, 0.3]) },
  paga: async () => { await bar(); await p.evaluate(() => { F.vai(12, () => F.L.fase === 'menu'); F.scegli('bombardino'); for (let t = 0; t < 0.6; t += 1 / 30) { F.vai(1 / 30); F.disegna(1, 1 / 30, true) } }); await banco([0.31, 1.07, 0.14], [0.0, 1.3, -0.12]) },
  prende: async () => { await ordina('bombardino', 1.05); await mano(1, [-0.32, 0.12, -0.3]) },
  brinda: async () => { await ordina('bombardino', 1.6); await mano(1, [-0.35, 0.08, -0.35]) },
  beve: async () => { await ordina('bombardino', 2.6); await mano(1, [-0.42, 0.06, -0.3]) },
  beve2: async () => { await ordina('bombardino', 2.6); await mano(1, [0.45, 0.1, -0.12]) },
  grappa: async () => { await ordina('grappa', 2.5); await mano(1, [-0.4, 0.05, -0.32]) },
  brule: async () => { await ordina('brule', 2.5); await mano(1, [-0.4, 0.05, -0.32]) },
  tazza: async () => { await ordina('cioccolata', 1.65); await mano(1, [-0.25, 0.14, -0.4]) },
  canederli: async () => { await ordina('canederli', 1.46); await banco([0.14, 1.12, 0.12], [-0.24, 1.42, -0.22]) },
  canederli2: async () => { await ordina('canederli', 5.5); await banco([0.14, 1.1, 0.12], [-0.02, 1.36, 0.36]) },
  mangia: async () => { await ordina('canederli', 1.9); await mano(1, [-0.42, 0.1, -0.34]) },
  strudel: async () => { await ordina('strudel', 2.58); await banco([0.12, 1.12, 0.12], [-0.24, 1.42, -0.22]) },
  speck: async () => { await ordina('tagliere', 1.9); await mano(1, [-0.4, 0.06, -0.34]) },
}
// la merenda dallo zaino, mentre si scia: sec dopo averla chiesta
const merenda = (id, sec) => async () => { await p.evaluate(([id, sec]) => { F.esci(); F.S.giro.salita = null; const S = F.S, Z = F.W.zaino; S.giro.vai(F.posto.tu[0] + 25, F.posto.tu[1] + 25, 0.4); S.d.v = 5; F.vai(0.2); F.disegna(2, 1 / 60, true); Z.ora = null; Z.dentro[id] = 1; Z.apri(id); while (Z.ora && Z.ora.t < sec) { F.vai(1 / 30); F.disegna(1, 1 / 30, true) } if (sec > 90) for (let i = 0; i < 20; i++) { F.vai(1 / 30); F.disegna(1, 1 / 30, true) } }, [id, sec]); await intorno(1, [-1.9, 0.5, 0.06]) }
Object.assign(SCENE, { panino: merenda('panino', 2.2), panino2: merenda('panino', 3.4), barretta: merenda('barretta', 1.75), stecca: merenda('stecca', 2.25), thermos: merenda('thermos', 2.3), pesca: merenda('panino', 0.5), sparisce: merenda('panino', 0.14), dopo: merenda('barretta', 99) })
// le stesse mani altrove: armi in spalla, lanci, vassoio, seggiovia, a terra
const arma = (id, da, i = 1, mira = true) => async () => {
  await p.evaluate((id) => { F.esci(); F.S.giro.vai(F.posto.tu[0] + 25, F.posto.tu[1] + 25, 0.4); F.S.d.v = 5; F.vai(0.2); F.Z = F.S.R.extra.azione; F.sc.guardia.spenta = true; const muto = () => muto; F.io ??= new Proxy({}, { get: (o, k) => k === 'mano' ? F.manoVera : k === 'voce' ? { di() {} } : k === 'suono' ? undefined : typeof __s.io?.[k] === 'function' ? __s.io[k] : () => {} }); const v = F.passo; if (!F.armata) { F.armata = true; F.passo = (s) => { v(s); F.Z.puo = () => true; F.Z.passo(F.S, 1 / 60, F.io) } } F.passo(); F.disegna(1); F.Z.granate.via(); F.Z.armi.via(); F.Z.raccogli(id, F.S, F.io) }, id)
  for (let k = 0; k < 60; k++) { if (await p.evaluate(() => { F.vai(0.05); F.disegna(1, 1 / 30, true); const Z = F.Z, g = Z.granate.ho ? Z.granate.inMano : Z.armi.gruppo; return !!g?.children.length })) break; await new Promise((r) => setTimeout(r, 300)) }
  await p.evaluate(async (mira) => { const { vivo } = await import('/src/vivo.js'); if (mira) vivo.manda('comando', { che: 'mira', giu: true, dx: 0, dy: 0 }); for (let t = 0; t < 1.3; t += 1 / 30) { F.vai(1 / 30); F.disegna(1, 1 / 30, true) } }, mira); await intorno(i, da)
}
const siede = (i, da) => async () => {
  await p.evaluate(() => { F.esci();  const G = F.S.giro, M = F.sc.ap, imp = M.impianti.find((q) => q.tipo !== 'cabinovia' && q.L > 400); F.S.d.x = imp.valle[0] + 9; F.S.d.z = imp.valle[1] + 6; M.prepara(F.S.d.x, F.S.d.z); G.salita = { imp, s: 60, velocita: 4, intera: true, v: 4, t: 9 }; F.sc.salta = true; F.disegna(4); F.disegna(14, 0.05) })
  await p.evaluate(([i, da]) => { const sc = F.sc, vera = sc.inquadra; sc.inquadra = () => { sc.tu.gruppo.updateMatrixWorld(true); const m = F.manoVera(i); sc.c.position.copy(m).add(new F.V3(...da).applyQuaternion(sc.tu.gruppo.quaternion)); sc.c.up.set(0, 1, 0); sc.c.lookAt(m); sc.c.near = 0.03; sc.c.updateProjectionMatrix() }; F.disegna(3, 1e-3); delete sc.inquadra; if (sc.inquadra !== vera) sc.inquadra = vera; sc.c.near = 0.1 }, [i, da])
}
// chi serve: gesto a scelta, o un istante del servizio; rifugio r
const oste = (che, sec, da, mira, r = null, campo = 38, io = false) => async () => {
  if (r !== null) await p.evaluate((r) => { F.L.attiva && F.esci(); F.W.banco.qui = null; F.posto = F.W.banco.posti[r]; F.W.banco.sposta(F.posto) }, r); await bar()
  await p.evaluate(async ([che, sec]) => { const O = F.L.banco.oste; F.L.banco.mondo.persone.fretta = true; for (let k = 0; k < 60 && !O.vicino; k++) { F.vai(0.05); F.disegna(1, 0.05, true); await new Promise((r) => setTimeout(r, 60)) } if (!['calmo', 'straccio', 'asciuga', 'scaffale', 'appoggio', 'spilla'].includes(che)) { F.vai(12, () => F.L.fase === 'menu'); F.scegli(che) } else { O.fai('calmo'); O.cambiaGesto(che); O.durata = 7 } for (let t = 0; t < sec; t += 1 / 30) { F.vai(1 / 30); F.disegna(1, 1 / 30, true) } }, [che, sec]); if (!io) await p.evaluate(() => { F.sc.tu.gruppo.visible = false }); await banco(mira, da, campo); await p.evaluate(() => { F.sc.tu.gruppo.visible = true })
}
Object.assign(SCENE, {
  chi0: oste('appoggio', 1.5, [-0.5, 1.6, 1.1], [0.05, 1.42, -0.4], 0), chi1: oste('straccio', 2, [-0.5, 1.6, 1.1], [0.05, 1.42, -0.4], 1), chi2: oste('asciuga', 2.6, [-0.5, 1.6, 1.1], [0.05, 1.42, -0.4], 2), chi3: oste('straccio', 2.4, [-0.5, 1.6, 1.1], [0.05, 1.42, -0.4], 3), chi4: oste('scaffale', 2.6, [-0.7, 1.7, 1.1], [0.05, 1.42, -0.6], 4),
  busto0: oste('appoggio', 1.5, [0.05, 1.5, 0.42], [0.08, 1.36, -0.4], 0), busto2: oste('appoggio', 1.5, [0.05, 1.5, 0.42], [0.08, 1.36, -0.4], 2), busto4: oste('appoggio', 1.5, [0.05, 1.5, 0.42], [0.08, 1.36, -0.4], 4), busto1: oste('appoggio', 1.5, [0.05, 1.5, 0.42], [0.08, 1.36, -0.4], 1), fianco0: oste('appoggio', 1.5, [-0.85, 1.55, -0.1], [0.08, 1.33, -0.47], 0), dietro0: oste('appoggio', 1.5, [0.75, 1.65, -1.15], [0.08, 1.33, -0.47], 0),
  bar0: oste('appoggio', 1, [-0.9, 1.75, 2.6], [0, 1.45, -0.4], 0), bar1: oste('appoggio', 1, [0.9, 1.7, 2.6], [0, 1.45, -0.4], 1), bar2: oste('appoggio', 1, [-0.9, 1.75, 2.6], [0, 1.45, -0.4], 2), bar3: oste('appoggio', 1, [0.9, 1.7, 2.6], [0, 1.45, -0.4], 3), bar4: oste('appoggio', 1, [-0.9, 1.75, 2.6], [0, 1.45, -0.4], 4),
  cassa: oste('appoggio', 1, [1.0, 1.42, 0.42], [1.27, 1.2, -0.13], 0), cassa2: oste('appoggio', 1, [1.0, 1.55, -0.62], [1.27, 1.17, -0.1], 0), caffe: oste('appoggio', 1, [0.75, 1.42, -0.62], [0.95, 1.17, -1.3], 2),
  mensola: oste('appoggio', 1, [-0.75, 1.72, -0.55], [-0.85, 1.55, -1.4], 0), spina: oste('appoggio', 1, [0.55, 1.5, 0.55], [0.95, 1.22, -0.15], 0), paiolo: oste('appoggio', 1, [-0.7, 1.65, 0.45], [-1.0, 1.18, -0.05], 0),
  spilla: oste('spilla', 3.2, [0.35, 1.62, 0.55], [0.8, 1.3, -0.25], 0.0), spilla2: oste('spilla', 6, [0.35, 1.62, 0.65], [0.7, 1.25, -0.25], 0),
  panno: oste('straccio', 2, [-0.5, 1.4, 0.35], [-0.2, 1.08, -0.1]), asciuga: oste('asciuga', 2.6, [-0.3, 1.4, 0.35], [0.05, 1.25, -0.2]), stappa: oste('bombardino', 1.0, [-0.75, 1.4, 0.35], [-0.08, 1.25, -0.15]), versa1: oste('bombardino', 1.9, [-0.6, 1.4, 0.4], [-0.05, 1.18, -0.15]), spinge: oste('bombardino', 2.75, [-0.5, 1.4, 0.5], [0.1, 1.1, -0.05]), ritira: oste('bombardino', 3.2, [-0.2, 1.4, 0.55], [0.25, 1.06, 0.02]), brocca: oste('te', 1.3, [-0.6, 1.4, 0.4], [-0.05, 1.18, -0.15]), portap: oste('canederli', 0.8, [-0.45, 1.4, 0.45], [0.08, 1.08, -0.1]), affetta: oste('tagliere', 1.7, [-0.45, 1.42, 0.35], [0.0, 1.08, -0.15]), porge: oste('panino', 0.8, [-0.5, 1.45, 0.45], [0.05, 1.15, 0]),
  fucile: arma('caccia', [-0.45, 0.42, 0.06]), fucile2: arma('caccia', [-2.4, 0.5, 0.1], 0), doppietta: arma('doppietta', [0.6, 0.5, 0.12]), sparaneve: arma('neve', [-0.5, 0.5, 0.08]),
  granata: arma('granata', [-1.4, 0.36, 0.12], 1, false), bomba: arma('granataNeve', [-1.4, 0.4, 0.12], 1, false), botti: arma('botti', [-1.4, 0.45, 0.15], 1, false),
  vassoio: async () => { await bar(); await p.evaluate(() => { F.vai(6, () => F.L.fase === 'menu'); F.L.lavora(); for (let t = 0; t < 1.6; t += 1 / 30) { F.vai(1 / 30); F.disegna(1, 1 / 30, true) } }); await intorno(1, [-1.0, 0.5, -0.2]) }, vassoio2: async () => { await intorno(0, [-0.6, -0.5, -0.12]) },
  barra: siede(1, [-0.3, 0.3, -0.45]), barra2: siede(1, [0.5, 0.25, 0.1]),
  caduta: async () => { await p.evaluate(async () => { F.esci(); const { cadi } = await import('/src/caduta.js'); F.S.giro.vai(F.posto.tu[0] + 25, F.posto.tu[1] + 25, 0.4); F.S.d.v = 8; F.vai(0.3); F.disegna(2); F.S.d.cade = true; F.S.d.immune = 0; cadi(F.S.d, 'avanti'); for (let t = 0; t < 1.5; t += 1 / 30) { F.vai(1 / 30); F.disegna(1, 1 / 30, true) } }); await intorno(1, [-1.4, 0.6, 0.35]) },
})
// un boccone di canederli (o PIATTO=selvaggina), quadro per quadro: dal piatto alla bocca. da: quando comincia
const PIATTO = process.env.PIATTO ?? 'canederli', CUCCHIAIO = PIATTO === 'selvaggina' ? 'bocconeCarne' : 'boccone'
const boccone = (da, n = 14, passo = 1 / 15) => async () => {
  if (PIATTO === 'selvaggina') await p.evaluate(async () => { const v = (await import('/src/sopravvivi.js')).dentro(); v.fiato.v.osti = Object.fromEntries(v.posti.map((q) => [q.nome, { n: 1, fra: 1e6, s: 'cervo' }])) })
  await ordina(PIATTO, da)
  for (let k = 0; k < n; k++) {
    if (k) await p.evaluate((q) => { for (let t = 0; t < q - 1e-6; t += 1 / 30) { F.vai(1 / 30); F.disegna(1, 1 / 30, true) } }, passo)
    console.log(JSON.stringify(await p.evaluate(([CUCCHIAIO, PIATTO]) => { const L = F.L, c = L.pezzo(CUCCHIAIO), P = L.pezzo(PIATTO), v = new F.V3(0, 0.004, 0.066); c.updateWorldMatrix(true, false); P.updateWorldMatrix(true, false); c.localToWorld(v); const n = Math.max(0, Math.min(5, Math.floor((L.t - 1.05) / 1.2))), q = P.localToWorld(new F.V3(...P.userData.prese[n].punto)); const m = F.sc.tu.gruppo.localToWorld(L.dita.labbra.clone()), d = F.prima ? v.distanceTo(F.prima[0]) / Math.max(1e-3, L.t - F.prima[1]) : 0; F.prima = [v.clone(), L.t]; return { t: +L.t.toFixed(2), al_secondo_m: +d.toFixed(1), dalle_labbra_cm: +(v.distanceTo(m) * 100).toFixed(1), boccone: n, cucchiaio_dal_punto_cm: +(v.distanceTo(q) * 100).toFixed(1), sul_cucchiaio: c.userData.boccone.visible, interi: P.userData.tagli.filter((o) => o.visible).length } }, [CUCCHIAIO, PIATTO])))
    await banco([0.12, 1.34, 0.3], [-0.72, 1.5, -0.5]); await p.screenshot({ path: `${dove}/boccone-${da}-${String(k).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 88 })
  }
}
Object.assign(SCENE, { boccone1: boccone(2.25, 20), boccone2: boccone(7.6, 8, 2 / 15) })
for (const n of nomi.length ? nomi : Object.keys(SCENE)) { const t = Date.now(); try { await SCENE[n](); await p.screenshot({ path: `${dove}/${n}.jpg`, type: 'jpeg', quality: 92 }); console.log(n, ((Date.now() - t) / 1000).toFixed(0) + ' s'); if (process.env.DIMMI) console.log(JSON.stringify(await p.evaluate(process.env.DIMMI))) } catch (e) { console.log('NO', n, e.message.slice(0, 500)) } }
await b.close()
