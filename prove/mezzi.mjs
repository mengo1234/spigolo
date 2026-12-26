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
  T.prendi = async (q, P) => { const Z = M.mezzi; Z.sveglia(q); q.f.metti(P.x, P.z, P.r, 0); q.guidato = false; T.metti(P.x + Math.cos(P.r) * 2, P.z + Math.sin(P.r) * 2, P.r, 0); await T.svelto(0.4); Z.sali(q); await T.svelto(3.2, () => Z.fase === 'guida'); await T.svelto(0.7); T.fissa = null }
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
  // si va accanto a una motoslitta con qualcuno sopra, la si ruba, si parte
  furto: async () => {
    console.log(await p.evaluate(async () => { const Z = T.M.mezzi, L = Z.lista; const q = T.q = L.filter((q) => q.T.di === 'slitta' && q.guidato).sort((a, b) => Math.hypot(a.x - T.d.x, a.z - T.d.z) - Math.hypot(b.x - T.d.x, b.z - T.d.z))[0]; const r = Math.PI - q.giro; T.accanto = (q, di = 2.2) => { const r = q.f?.rotta ?? Math.PI - q.giro, c = Math.cos(r), s = Math.sin(r), x = q.f?.x ?? q.x, z = q.f?.z ?? q.z; T.metti(x + c * di, z + s * di, r, 0) }
      T.accanto(q); await T.svelto(4, () => q.chi); await T.svelto(0.5); return JSON.stringify({ mezzi: L.map((q) => q.nome + (q.guidato ? '*' : '')), puo: Z.puo?.nome, chi: !!q.chi, d: [T.d.x, T.d.z, T.d.v] }) }))
    await p.evaluate(async () => { const q = T.q; T.vista(q.f?.x ?? q.x, q.f?.z ?? q.z, Math.PI - q.giro, 3.2, 3.4, 1.5); await T.vai(0.1) }); await scatta('furto-prima')
    await p.evaluate(async () => { T.tasto('usa'); await T.vai(0.1); T.molla('usa') }); await film('furto', 2.6, 'void 0')
    await p.evaluate(async () => { T.fissa = null; T.L.y = 1; await T.vai(1.2) }); await scatta('furto-guida-a'); await p.evaluate(async () => { T.L.x = 0.7; await T.vai(0.8) }); await scatta('furto-guida-b'); await p.evaluate(async () => { T.L.x = 0; await T.vai(1) }); await scatta('furto-guida-c')
    console.log(await p.evaluate(() => { const Z = T.M.mezzi, f = Z.q?.f; return JSON.stringify({ fase: Z.fase, v: f?.v, vita: Z.q?.vita, giu: f?.giu, reato: T.X.azione?.carabinieri?.stelle }) }))
  },
  // il gatto: salire, la lama, il mucchio, la rampa
  gatto: async () => {
    console.log(await p.evaluate(async () => { const Z = T.M.mezzi, P = T.pista(200, 0), q = T.q = Z.lista.find((q) => q.nome === (T.nome ?? 'gatto0')); await T.prendi(q, P); T.M.mossa.vero = 1; return JSON.stringify({ fase: Z.fase, x: q.f.x, z: q.f.z }) }))
    await scatta('gatto-guida'); await p.evaluate(() => { const f = T.q.f; T.vista(f.x, f.z, f.rotta, 7, 5, 2.2, 1.4) }); await p.evaluate(async () => { await T.vai(0.1) }); await scatta('gatto-fermo')
    for (const n of [1, 2, 3]) { console.log(await p.evaluate(async () => { T.fissa = null; T.L.y = 0.8; T.tasto('trick'); await T.vai(0.5); T.molla('trick'); await T.svelto(4); const l = T.M.mezzi.lama; return JSON.stringify({ v: T.q.f.v, lama: l.b, carico: l.carico, vol: T.M.mossa.volume(), y: T.q.f.y - T.M.mossa.quotaBase(T.q.f.x, T.q.f.z) }) })); await scatta(`gatto-spinge-${n}`) }
    await p.evaluate(async () => { T.L.y = 0; await T.svelto(1); const f = T.q.f; T.vista(f.x + Math.sin(f.rotta) * 4, f.z - Math.cos(f.rotta) * 4, f.rotta, 4, 9, 2.6, 0.8); await T.vai(0.1) }); await scatta('gatto-mucchio')
    console.log(await p.evaluate(async () => { T.tasto('salto'); await T.vai(1.5); T.molla('salto'); await T.vai(0.2); return JSON.stringify({ inPala: T.M.mezzi.lama.inPala, b: T.M.mezzi.lama.b }) })); await scatta('gatto-alza')
    await p.evaluate(async () => { T.fissa = null; T.L.y = -0.8; await T.svelto(3); T.L.y = 0; const f = T.q.f; T.vista(f.x, f.z, f.rotta, 9, 8, 3.5, 1); await T.vai(0.3) }); await scatta('gatto-dietro'); console.log(await p.evaluate(() => { const f = T.q.f, h = (a, l) => T.M.altezza(f.x + Math.sin(f.rotta) * a + Math.cos(f.rotta) * l, f.z - Math.cos(f.rotta) * a + Math.sin(f.rotta) * l); return JSON.stringify({ y: f.y, h: [h(0, 0), h(1.7, -1.4), h(1.7, 1.4), h(-1.7, -1.4), h(-1.7, 1.4)].map((v) => +(v - f.y).toFixed(2)), g: T.q.visto.g.position.y - f.y, quota: T.M.mezzi.T.h(f.x, f.z) - f.y, vista: T.M.mossa.vista(f.x, f.z) - f.y, extra: T.M.mezzi.peso.rampe?.(f.x, f.z), tetto: T.M.mezzi.peso.tetto(f.x, f.z, f.y), becco: f.becco, rollio: f.rollio, vy: f.vy }) })); await p.evaluate(async () => { const f = T.q.f; T.vista(f.x - Math.sin(f.rotta) * 7, f.z + Math.cos(f.rotta) * 7, f.rotta, -8, 3, 2.4, 0.2); await T.vai(0.1) }); await scatta('gatto-righe');
    console.log(await p.evaluate(async () => { const { orme } = await import('/src/orme-mezzi.js'), O = orme(T.M), g = O.viva.geometry, P = g.attributes.position, out = []; for (let i = 0; i < Math.min(O.k, O.n); i += 6) { const v = i * 38; out.push(+(P.getY(i * (P.count / O.n) + 9) - T.M.altezza(P.getX(i * (P.count / O.n) + 9), P.getZ(i * (P.count / O.n) + 9))).toFixed(2)) } return JSON.stringify({ k: O.k, vis: O.viva.visible, tetto: T.M.mossa.usa, quadretti: T.M.mossa.T.size, out: out.slice(0, 40) }) })); await p.evaluate(async () => { const f = T.q.f, s = Math.sin(f.rotta), c = Math.cos(f.rotta); T.vista(f.x - s * 24, f.z + c * 24, f.rotta, -5, 0, 1.6, 0); await T.vai(0.1) }); await scatta('gatto-schegge'); for (const [n, h] of [['a', 1.3], ['b', 5]]) { await p.evaluate(async (h) => { const f = T.q.f, s = Math.sin(f.rotta), c = Math.cos(f.rotta), x = f.x - s * 9, z = f.z + c * 9, y = T.M.altezza(x, z); T.fissa = { da: [x - s * 3.5, y + h, z + c * 3.5], a: [x, y, z] }; await T.vai(0.1) }, h); await scatta('gatto-riga-' + n) }
  },
  // il gatto e la motoslitta contro le cose: cartello, rete, albero piccolo e grande
  urti: async () => {
    const giro = async (nome, mezzo, trova, corsa, secondi) => {
      const r = await p.evaluate(async (mezzo, trova, corsa, secondi) => { const Z = T.M.mezzi, o = await new Function('T', `return (async () => { ${trova} })()`)(T); if (!o) return 'non trovato'; const a = o.r ?? 0, q = Z.lista.find((q) => q.nome.startsWith(mezzo) && !q.guidato && !q.perso && q.vita > 0.6 && q !== Z.q); if (Z.q) Z.molla(); T.L.x = T.L.y = 0; T.S.giro.stacco = null
        await T.prendi(q, { x: o.x - Math.sin(a) * corsa, z: o.z + Math.cos(a) * corsa, r: a }); T.q = q; T.o = o; const c = Math.cos(a), s = Math.sin(a); const da = [o.x + c * 6.5 - s * 5, 0, o.z + s * 6.5 + c * 5]; da[1] = Math.max(T.M.altezza(da[0], da[2]) + 1.7, T.M.altezza(o.x, o.z) + 2); T.fissa = { da, a: [o.x, T.M.altezza(o.x, o.z) + 1, o.z] }; T.L.y = 1; const t = await T.svelto(14, () => Math.hypot(q.f.x - o.x, q.f.z - o.z) < (q.T.di === 'gatto' ? 4.4 : 2.6) || Z.q !== q); return JSON.stringify({ t, v: q.f.v }) }, mezzo, trova, corsa, secondi); console.log(nome, r); if (r === 'non trovato') return
      await scatta(`urto-${nome}-0`); for (let i = 1; i < 4; i++) { await p.evaluate(async (s) => { await T.vai(s) }, i === 1 ? 0.27 : 0.6); await scatta(`urto-${nome}-${i}`) }
      console.log(nome, await p.evaluate(() => JSON.stringify({ v: T.q.f.v, vita: T.q.vita, sopra: T.M.mezzi.q === T.q, conti: T.M.urti.conti, brucia: T.q.brucia, acceso: T.o.e?.acceso, nome: T.o.e?.s?.nome, h: T.o.h, corpi: T.M.urti.corpi?.size, pezzi: [...(T.M.urti.giu ?? [])].slice(-3).map((g) => [g.s.nome, +g.e.x.toFixed(1), +g.e.y.toFixed(1), g.c.dorme]), pos: T.o.e && [T.o.e.x, T.o.e.y] }))) }
    const oggetto = (nomi) => `const S = T.M.urti.S; for (const n of ${JSON.stringify(nomi)}) for (const s of S.serie.values()) if (s.nome === n) for (const e of s.lista) if (e.acceso) { for (const r of [0, 1.6, 3.1, 4.7]) { const m = (k) => T.M.urto(e.x - Math.sin(r) * k, e.z + Math.cos(r) * k); if (![5, 8, 11, 14, 17].some(m) && Math.abs(T.M.altezza(e.x - Math.sin(r) * 15, e.z + Math.cos(r) * 15) - e.y) < 4.5) return { x: e.x, z: e.z, r, e } } } return null`
    const albero = (da, a) => `const B = T.M.boschi, G = T.S.gente.percorsi.filter((q) => q.lunga > 300); for (const q of G) for (let k = 60; k < q.lunga - 40; k += 50) { const [x, z] = q.p(k), F = B.foresta(Math.floor((x - T.M.min[0]) / 160), Math.floor((z - T.M.min[1]) / 160)) ?? []; for (let i = 0; i < F.length; i += 5) { const X = F[i], Z = F[i + 2], h = F[i + 3]; if (h < ${da} || h > ${a} || Math.hypot(X - x, Z - z) > 40) continue; for (let r = 0; r < 6.2; r += 0.4) { let ok = true; for (let l = 2.5; l < 15 && ok; l += 1.25) { const u = X - Math.sin(r) * l, v = Z + Math.cos(r) * l; for (let m = 0; m < F.length && ok; m += 5) if (m !== i && Math.hypot(F[m] - u, F[m + 2] - v) < 3) ok = false; if (T.M.urto(u, v)) ok = false } if (ok && Math.abs(T.M.altezza(X - Math.sin(r) * 13, Z + Math.cos(r) * 13) - F[i + 1]) < 3.6) return { x: X, z: Z, r, h } } } } return null`
    const quale = process.env.QUALE?.split(',') ?? ['cartello', 'rete', 'albero', 'tronco', 'slitta-albero', 'slitta-palina']
    if (quale.includes('cartello')) await giro('cartello', 'gatto', oggetto(['cartellone', 'insegna', 'paloBivio', 'avviso', 'bollo']), 12)
    if (quale.includes('rete')) await giro('rete', 'gatto', `for (const b of T.M.barriere.lista) if (b.tipo === 'rete' && b.maglia && Math.hypot(b.bx - b.ax, b.bz - b.az) > 1.5) { const x = (b.ax + b.bx) / 2, z = (b.az + b.bz) / 2, r0 = Math.atan2(b.bz - b.az, b.bx - b.ax); for (const r of [r0, r0 + Math.PI]) { let ok = true; for (const l of [3, 6, 9, 12, 15]) if (T.M.urto(x - Math.sin(r) * l, z + Math.cos(r) * l)) ok = false; if (ok && Math.abs(T.M.altezza(x - Math.sin(r) * 12, z + Math.cos(r) * 12) - T.M.altezza(x, z)) < 3) return { x, z, r } } } return null`, 12)
    if (quale.includes('albero')) await giro('albero', 'gatto', albero(2.5, 4.3), 11)
    if (quale.includes('tronco')) await giro('tronco', 'gatto', albero(8, 14), 11)
    if (quale.includes('slitta-albero')) await giro('slitta-albero', 'sportiva', albero(8, 20), 14)
    if (quale.includes('slitta-palina')) await giro('slitta-palina', 'sportiva', oggetto(['palina']), 14)
  },
  // neve rovesciata sulla gente, che resta sepolta fino alla vita
  gente: async () => {
    console.log(await p.evaluate(async () => { const Z = T.M.mezzi, P = T.pista(240), q = T.q = Z.lista.find((q) => q.nome === 'gatto1'); await T.prendi(q, P); Z.lama.b = 1.1; Z.lama.inPala = 3.2; Z.lama.di = q; const f = q.f, L = T.S.gente.lista.filter((n) => n.vivo && n.g).slice(0, 3); let i = 0; for (const n of L) { n.x = f.x + Math.sin(f.rotta) * 4.9 + Math.cos(f.rotta) * (i - 1) * 1.1; n.z = f.z - Math.cos(f.rotta) * 4.9 + Math.sin(f.rotta) * (i - 1) * 1.1; n.v = n.vc = 0; i++ } T.vista(f.x + Math.sin(f.rotta) * 4, f.z - Math.cos(f.rotta) * 4, f.rotta, 4, 5, 2, 0.9); T.tasto('trick'); await T.vai(0.7); return JSON.stringify({ chi: L.length, sepolti: Z.lama.sepolti.length, pala: Z.lama.inPala }) }))
    await scatta('gente-0'); for (let i = 1; i < 5; i++) { await p.evaluate(async (s) => { T.molla('trick'); await T.vai(s) }, i === 1 ? 0.3 : 1.7); await scatta(`gente-${i}`) }
  },
  // lago: la motoslitta sul ghiaccio, che cede; il gatto sfonda subito
  lago: async () => {
    for (const [n, m] of [['slitta', 'montagna0'], ['gatto', 'gatto3']]) { console.log(n, await p.evaluate(async (m) => { const Z = T.M.mezzi, W = T.M.paesaggio, c = W.centro, q = Z.lista.find((q) => q.nome === m); if (Z.q) Z.molla(); T.S.giro.stacco = null; let r = 0.4, k = 0; while (W.riva(c[0] + Math.sin(r) * k, c[1] - Math.cos(r) * k) < 4) k++; T.metti(c[0] + Math.sin(r) * k, c[1] - Math.cos(r) * k, r + Math.PI); await T.svelto(1); await T.prendi(q, { x: c[0] + Math.sin(r) * k, z: c[1] - Math.cos(r) * k, r: r + Math.PI }); T.q = q; T.vista(q.f.x - Math.sin(r) * 9, q.f.z + Math.cos(r) * 9, r + Math.PI, -4, 9, 3, 0.4); T.L.y = 0.5; const t = await T.svelto(12, () => q.rotto || q.perso); await T.vai(0.2); return JSON.stringify({ t, dentro: Z.peso.dentro(q.f.x, q.f.z), v: q.f.v, y: q.f.y - W.livello }) }, m)); await scatta(`lago-${n}-0`)
      for (let i = 1; i < 4; i++) { await p.evaluate(async () => { T.L.y = 0; await T.vai(0.8) }); await scatta(`lago-${n}-${i}`) } console.log(await p.evaluate(() => JSON.stringify({ perso: T.q.perso, fase: T.M.mezzi.fase, d: [T.d.x, T.d.z, T.d.y] }))) }
  },
  // il cannone in mano a chi gioca
  cannone: async () => {
    console.log(await p.evaluate(async () => { const Z = T.M.mezzi, e = Z.cannone.lista[1]; T.e = e; const s = Math.sin(e.giro), c = Math.cos(e.giro); T.metti(e.x + c * 1.7, e.z - s * 1.7, Math.PI - e.giro + 1.57); await T.svelto(0.3); const r = Z.spara === e; T.tasto('usa'); await T.svelto(0.1); T.molla('usa'); T.tasto('salto'); const L = T.S.gente.lista.filter((n) => n.vivo && n.g)[0]; T.chi = L; await T.vai(2.5); return JSON.stringify({ r, attivo: !!Z.cannone.e, forza: Z.cannone.forza, punto: Z.cannone.punto, d: Math.hypot(Z.cannone.punto.x - e.x, Z.cannone.punto.z - e.z) }) })); await scatta('cannone-a')
    await p.evaluate(async () => { T.L.x = 0.6; T.L.y = 0.5; await T.vai(1); T.L.x = T.L.y = 0; const P = T.M.mezzi.cannone.punto; T.chi.x = P.x; T.chi.z = P.z; T.chi.v = 0; await T.vai(3) }); await scatta('cannone-b'); await p.evaluate(async () => { const P = T.M.mezzi.cannone.punto; await T.svelto(5); T.vista(P.x, P.z, 0, 4, 6, 2.4, 0.8); await T.vai(0.2) }); await scatta('cannone-c'); console.log(await p.evaluate(() => JSON.stringify({ vol: T.M.mossa.volume(), sepolti: T.M.mezzi.lama.sepolti.length }))); await p.evaluate(async () => { const e = T.e; T.vista(e.x, e.z, Math.PI - e.giro, 4, 4, 2.6, 2.6); await T.vai(0.2) }); await scatta('cannone-d')
  },
  // ammaccata, fumo, fuoco, scoppio
  fuoco: async () => {
    await p.evaluate(async () => { const Z = T.M.mezzi, P = T.pista(200, 6), q = T.q = Z.lista.find((q) => q.nome === 'sportiva0' && !q.guidato); Z.sveglia(q); q.f.metti(P.x, P.z, P.r, 0); const u = T.u = Z.lista.find((q) => q.nome === 'gatto1'); Z.sveglia(u); u.f.metti(P.x + 9, P.z + 3, P.r, 0); T.metti(P.x - Math.sin(P.r) * 9, P.z + Math.cos(P.r) * 9, P.r); await T.svelto(1); T.S.R.extra.azione?.granate?.crea(T.M.scena); T.vista(P.x, P.z, P.r, 3.4, 2.6, 1.3); const f = q.f, s = Math.sin(f.rotta), c = Math.cos(f.rotta); Z.danni.botta(q, 0.3, { x: f.x + s * 1.4 - c * 0.2, y: f.y + 0.5, z: f.z - c * 1.4, dx: -s, dz: c, vn: 9 }); Z.danni.botta(q, 0.3, { x: f.x + c * 0.5, y: f.y + 0.6, z: f.z + s * 0.5, dx: -c, dz: -s, vn: 9 }); await T.vai(1.2) }); await scatta('fuoco-ammaccata')
    await p.evaluate(async () => { T.M.mezzi.danni.botta(T.q, 0.4, null); await T.vai(3.5) }); await scatta('fuoco-brucia'); console.log(await p.evaluate(async () => { const t = await T.vai(8, () => T.q.bruciato); await T.vai(0.15); return JSON.stringify({ t, vita: T.q.vita }) })); await scatta('fuoco-scoppia'); await p.evaluate(async () => { await T.vai(3) }); await scatta('fuoco-dopo')
  },
  // sulla pista: di fianco e da dietro, dritti, in curva, di traverso
  motoslitta: async () => {
    await p.evaluate(async () => { const Z = T.M.mezzi; 
      await T.prendi(Z.lista.find((q) => q.nome.startsWith('sportiva') && !q.guidato), T.pista(200)) })
    for (const [n, L, tasto, s] of [['dritto', [0, 1], null, 2.2], ['curva', [0.8, 1], null, 0.7], ['derapa', [-1, 1], 'salto', 0.8]]) { await p.evaluate(async (L, tasto, s) => { T.L.x = L[0]; T.L.y = L[1]; if (tasto) T.tasto(tasto); await T.vai(s) }, L, tasto, s); await scatta(`moto-${n}`)
      for (const [k, v] of [['lato', [0.3, 3.6, 1.3]], ['fronte', [3.6, 1.8, 1.2]]]) { await p.evaluate((v) => { const f = T.M.mezzi.q?.f ?? T.d; T.vista(f.x, f.z, f.rotta, ...v); T.sc.c.lookAt(0, 0, 0) }, v); await scatta(`moto-${n}-${k}`) } await p.evaluate(() => { T.fissa = null; T.molla('salto') }) }
    console.log(await p.evaluate(() => { const f = T.M.mezzi.q?.f; return JSON.stringify(f ? { v: f.v, lato: f.lato, rollio: f.rollio } : 'a terra') }))
  },
}
for (const n of quali.split(',')) { const t = Date.now(); await SCENE[n](); console.log(n, ((Date.now() - t) / 1000).toFixed(0) + ' s') }
await b.close()
