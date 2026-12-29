// Le cadute del protagonista e i bastoncini di chi scia in pista, nel gioco disegnato: PORTA=5410 USCITE=… node prove/spigolo-cadute.mjs prima|dopo
// Gli stessi istanti, da due lati, sulle due versioni. Non importa niente che manchi in quella di prima. Le misure fini stanno in prove/misura-cadute.mjs.
// I primi otto fogli sono sul banco, senza neve mossa: si guardano le pose. I fogli `neve-…` sono nella pista del gioco, con solco, impronta e sbuffi veri. I fogli `postura-…` mostrano come si sta sugli sci: stesse persone, stesso punto; in `dopo` con le righe proposte in prove/spigolo-cadute-agganci.mjs. SOLO=banco|neve|postura ne fa una parte; QUALI=salto,urto solo quelle cadute.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { arcoPista } from './arco-pista.mjs'
import { aggancia } from './spigolo-cadute-agganci.mjs'

const versione = process.argv[2]
if (versione !== 'prima' && versione !== 'dopo') { console.error('dire prima o dopo'); process.exit(2) }
const cartella = process.env.USCITE ?? 'prove/uscite/spigolo', w = 480, h = 420
mkdirSync(cartella, { recursive: true })
// nome, modo, causa, velocità, pendenza, lato; gli istanti sono quelli dell'orologio della caduta
const CADUTE = [
  ['lungo', 'tronco', 'veloce', 17, .45, 1], ['spigolo', 'fianco', 'interno', 12, .3, 1], ['incrocio', 'faccia', 'avanti', 10, .25, -1],
  ['urto', 'spalla', 'scontro', 13, .3, -1], ['arresto', 'tuffo', 'avanti', 12, .3, 1], ['salto', 'capriola', 'atterraggio', 14, .4, 1], ['scivolata', 'scivola', 'interno', 15, .45, -1],
]
const ISTANTI = [.15, .31, .46, .68, 1.05, 1.52, 1.95, 2.3, 2.58, 2.76, 2.92, 3.1], SOLO = process.env.SOLO, QUALI = process.env.QUALI?.split(','), voluta = ([n]) => !QUALI || QUALI.includes(n)
const ARCO = Array.from({ length: 60 + 360 }, (_, j) => arcoPista(2, Math.max(0, j - 60) / 60))
const b = await puppeteer.launch({ executablePath: process.env.CHROME, headless: true, protocolTimeout: 600000, args: ['--no-sandbox', '--use-angle=' + (process.env.ANGOLO ?? 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
let male = 0
try {
  const errori = [], tabella = [], salva = (nome, url) => writeFileSync(`${cartella}/cadute-${nome}-${versione}.jpg`, Buffer.from(url.split(',')[1], 'base64'))
  const apri = async () => { const p = await b.newPage(); p.setDefaultNavigationTimeout(180000); p.on('pageerror', (e) => errori.push(e.message)); p.on('console', (m) => { if (/GL_INVALID|shader error|VALIDATE_STATUS/i.test(m.text())) errori.push(m.text()) }); return p }
  if (!SOLO || SOLO === 'banco') await banco(await apri(), salva, tabella)
  if (!SOLO || SOLO === 'neve') await neve(await apri(), salva, errori)
  if (!SOLO || SOLO === 'postura') await postura(apri, salva, errori)
  if (tabella.length) console.table(tabella)
  if (errori.length) { male++; console.error(errori.join('\n')) }
} finally { await b.close() }
console.log(male ? 'da rivedere' : `fatto: fogli in ${cartella}`); process.exit(male ? 1 : 0)

/** Il banco: la palestra della gente, coi fogli su cui si fotografa. */
async function palestra(p) {
  await p.evaluateOnNewDocument((livello) => { window.__gente = livello; let s = 127; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647 }, process.env.LIVELLO ?? 'ultra')
  await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/prove/gente.html`); await p.waitForFunction('window.pronto', { timeout: 240000 })
  await p.evaluate(async (w, h) => {
    const { S, A } = window.palestra, { cadi, aTerra, posaCaduta } = await import('/src/caduta.js'), { posaIdeale } = await import('/src/sciatore.js')
    for (const n of A.lista) A.spegni(n)
    window.foglio = (colonne, righe) => { const f = document.createElement('canvas'); f.width = colonne * w; f.height = righe * h; const g = f.getContext('2d'); g.font = '600 17px sans-serif'; return { f, g } }
    window.scatta = (F, centro, az, alzo, dist, col, riga, testo) => {
      const a = az * Math.PI / 180; S.r.setPixelRatio(1); S.r.setSize(w, h, false); S.c.fov = 36; S.c.near = .05; S.c.aspect = w / h; S.c.updateProjectionMatrix()
      S.c.position.set(Math.sin(a) * dist, alzo * dist, Math.cos(a) * dist).add(centro); S.c.lookAt(centro); S.mondo.aggiorna(S.c, S.casa, S.t); S.r.render(S.s, S.c)
      F.g.drawImage(S.r.domElement, col * w, riga * h); F.g.fillStyle = '#091d2ec0'; F.g.fillRect(col * w + 8, riga * h + 8, F.g.measureText(testo).width + 16, 27); F.g.fillStyle = '#fff'; F.g.fillText(testo, col * w + 16, riga * h + 28)
    }
    window.parte = ([, modo, causa, v, pend, lato]) => {
      let s = 7919; const caso = Math.random; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647
      const d = { cade: true, v, rotta: 0, spigolo: 0, x: 0, z: 0, eventi: [], modo, fresca: .2, gelo: 0, mondo: { altezza: (x, z) => z * pend } }
      try { cadi(d, causa, lato) } finally { Math.random = caso }
      return d
    }
    window.passo = (d, dt) => { aTerra(d, dt); const r = d.caduta?.direzione ?? d.rotta; d.x += Math.sin(r) * d.v * dt; d.z -= Math.cos(r) * d.v * dt }
    window.posa = (d) => posaCaduta(posaIdeale(0), d.caduta)
  }, w, h)
  await p.evaluate((n) => { const { S } = window.palestra; S.scegli(n); S.bloccaQualita = true }, process.env.LIVELLO ?? 'ultra')
}
async function banco(p, salva, tabella) {
  await palestra(p)
  for (const caso of CADUTE.filter(voluta)) {
    const R = await p.evaluate((caso, istanti) => {
      const { S, x0, y0, z0 } = window.palestra, tu = S.tu, F = window.foglio(istanti.length / 2, 4), d = window.parte(caso), durate = {}, metri = {}; tu.gruppo.visible = true
      const centro = S.c.position.clone().set(x0, y0 + .5, z0); let k = 0, t = 0
      for (let j = 0; j < 1500 && d.caduta; j++) {
        window.passo(d, 1 / 60); t += 1 / 60; const q = window.posa(d); q.tempo = t; tu.applica(q); tu.colloca(x0, z0, S.mondo, d.rotta)
        while (d.caduta && k < istanti.length && d.caduta.t >= istanti[k]) { const c = k % (istanti.length / 2), r = 2 * Math.floor(k / (istanti.length / 2)), T = `${caso[0]} · ${t.toFixed(2)} s · ${(d.v * 3.6).toFixed(0)} km/h`; window.scatta(F, centro, 35, .35, 3.6, c, r, T); window.scatta(F, centro, -110, .28, 3.6, c, r + 1, T); k++ }
      }
      for (const hz of [30, 60, 120]) { const e = window.parte(caso); let n = 0; while (e.caduta && n < 25 * hz) { window.passo(e, 1 / hz); n++ } durate[hz] = n / hz; metri[hz] = Math.hypot(e.x, e.z) }
      return { jpg: F.f.toDataURL('image/jpeg', .93), durate, metri, scatti: k }
    }, caso, ISTANTI)
    salva(caso[0], R.jpg); const D = Object.values(R.durate), M = Object.values(R.metri), sd = Math.max(...D) - Math.min(...D), sm = Math.max(...M) - Math.min(...M)
    tabella.push({ caduta: caso[0], modo: caso[1], secondi: R.durate[60].toFixed(2), 'fra 30 e 120 Hz s': sd.toFixed(3), metri: R.metri[60].toFixed(1), 'fra 30 e 120 Hz m': sm.toFixed(2) })
    if (R.scatti < ISTANTI.length || (versione === 'dopo' && (sd > .15 || sm > Math.max(.6, .05 * M[1])))) { male++; console.error('NO', caso[0], R.scatti, sd, sm) }
  }
  if (voluta(['bastoncini'])) salva('bastoncini', await p.evaluate(async (arco) => {
    const { S, A, F, x0, z0 } = window.palestra, C = A.corpi, { tecnica } = await import('/src/tecnica.js'); S.tu.gruppo.visible = false
    const adulti = A.lista.filter((n) => !n.bimbo && !n.tavola && n.ruolo !== 'maestro'); for (const n of adulti) { n.indole = 'esperto'; n.tipo = 'esperto'; n.liv = 2 }
    const n = adulti.sort((a, b) => tecnica(b).pianta - tecnica(a).pianta)[0]; C.Q.quanti = 1; C.Q.fine = 10
    A.parte(n, 0, 10, 2); Object.assign(n, { x: x0, z: z0, curva: 0, frenata: 0, plow: 0, spinta: 0, molla: 0, alto: 0, tipo: 'esperto' }, arco[0].n); n.g.visible = true; A.posa(n, x0, z0, 0); A.muovi(n, 0, 0, 0, 0)
    for (let i = 0; i < 100 && !n.corpoVero; i++) { C.veste(n, n.stoffa ?? F.corporatura(n.i, n.taglia), 3, 1 / 60); C.fine(); await (C.lavoro ?? new Promise((r) => setTimeout(r, 10))) }
    const o = n.corpoVero; if (!o) throw Error('corpo assente'); o.stile = o.peso = o.passo = null
    const pianta = tecnica(n).pianta, da = arco.findIndex((a, j) => j >= 60 && Math.abs(a.mosse[1]) * pianta > .2); if (da < 0) throw Error('nessuna piantata nell’arco')
    const scatti = [0, 8, 14, 18, 22, 27, 34, 46], foglio = window.foglio(8, 3), centro = S.c.position.clone(), M = n.g.matrixWorld.clone(); C.giro = 0; let k = 0
    for (let j = 0; j <= da + 46; j++) {
      const a = arco[j]; A.posa(n, x0, z0, n.gira || 0); Object.assign(n, a.n); n.g.translateZ((j - da - 18) / 60 * n.vc); n.g.updateMatrixWorld(true)
      A.muovi(n, ...a.mosse); C.veste(n, n.stoffa, 3, 1 / 60); C.fine()
      if (j === da + scatti[k]) { n.g.localToWorld(centro.set(0, .85, .1)); const T = `bastoncino · ${(scatti[k] / 60).toFixed(2)} s`; window.scatta(foglio, centro, a.mosse[1] > 0 ? -65 : 65, .12, 3.4, k, 0, T); window.scatta(foglio, centro, 10, .15, 3.4, k, 1, T)
        o.aste.updateWorldMatrix(true, false); o.aste.getMatrixAt(a.mosse[1] > 0 ? 1 : 0, M); centro.set(0, -1.08, 0).applyMatrix4(M).applyMatrix4(o.aste.matrixWorld); window.scatta(foglio, centro, a.mosse[1] > 0 ? -65 : 65, .22, .75, k, 2, `puntale · ${(scatti[k] / 60).toFixed(2)} s`); k++ }
    }
    A.spegni(n); return foglio.f.toDataURL('image/jpeg', .93)
  }, ARCO))
  await p.close()
}

/** Le cadute dentro la partita: la pista vera, la fisica vera, la neve che si apre. Il tempo lo fa andare la prova. */
async function neve(p, salva, errori) {
  const livello = await gioco(p)
  console.log('neve: livello', livello)
  for (const caso of CADUTE.filter(voluta)) {
    const R = await p.evaluate(async ([nome, modo, causa, v, , lato]) => {
      const { posto, via, passi, daQui, D } = window.SCENE, { cadi } = await import('/src/caduta.js'), I = [.2, .46, .8, 1.52, 2.1, 2.6, 3.2], f = document.createElement('canvas'), g = f.getContext('2d'), w = 640, h = 480, Q = [], P = posto('pista', [.2, .42], 60)
      via(P, v); passi(20); const d = D(), da = [d.x, d.z]; d.modo = modo; d.immune = 0; cadi(d, causa, lato); d.modo = undefined
      const foto = async (col, riga, a, b, dice, fov) => { const q = daQui(a, b, dice, fov), i = new Image(); i.src = q.foto; await i.decode(); Q.push([i, col, riga, dice]) }
      let fondo = 0; const guarda = () => { const S = window.__s.scena.fxAp.impronta; for (let x = -.6; x <= .6; x += .2) for (let z = -.6; z <= .6; z += .2) fondo = Math.max(fondo, S?.fondo(d.x + x, d.z + z) ?? 0) }
      for (const [k, q] of I.entries()) { let j = 0; while (d.caduta && d.caduta.t < q && j++ < 900) { passi(1); guarda() } const T = `${nome} · ${q} · ${(d.v * 3.6).toFixed(0)} km/h`; await foto(k, 0, [1.6, 2.9, 1.2], [0, 0, .4], T, 42); await foto(k, 1, [-2, -2.7, 1.1], [0, 0, .4], T, 42) }
      const metri = Math.hypot(d.x - da[0], d.z - da[1]); await foto(7, 0, [2, 3.4, 2.4], [-1.6, 0, 0], 'la neve dopo', 52); await foto(7, 1, [1, .8, 2.6], [-5, 0, 0], 'il solco dietro', 52)
      f.width = 8 * w; f.height = 2 * h; g.font = '600 18px sans-serif'; for (const [i, c, r, t] of Q) { g.drawImage(i, c * w, r * h, w, h); g.fillStyle = '#091d2ec0'; g.fillRect(c * w + 8, r * h + 8, g.measureText(t).width + 16, 28); g.fillStyle = '#fff'; g.fillText(t, c * w + 16, r * h + 28) }
      return { jpg: f.toDataURL('image/jpeg', .9), fondo, metri }
    }, caso)
    salva('neve-' + caso[0], R.jpg); console.log('neve:', caso[0], 'impronta', (R.fondo * 100).toFixed(1), 'cm ·', R.metri.toFixed(1), 'm'); if (versione === 'dopo' && !(R.fondo > .01)) { male++; errori.push(`${caso[0]}: nessuna impronta nella neve`) }
  }
  await p.close()
}

/** Apre la partita vera e prende in mano il tempo. */
async function gioco(p) {
  await p.setViewport({ width: 640, height: 480 })
  await p.evaluateOnNewDocument(() => {
    let avanti = 0; const raf = window.requestAnimationFrame.bind(window), ora = performance.now.bind(performance); performance.now = () => (window.__fermo ? window.__qui : ora()) + avanti
    window.requestAnimationFrame = (f) => { if (f.name === 'ciclo') { window.__giro = f; if (window.__fermo) return 0 } return raf((t) => f(window.__fermo ? performance.now() : t + avanti)) }
    window.ferma = () => { window.__qui = ora(); window.__fermo = true }; window.__passo = () => {}; window.avanza = () => { avanti += 1000 / 60; window.__giro(performance.now()) }
  })
  await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 240000 })
  const livello = await p.evaluate((l) => { const s = window.__s.scena; s.scegli(l); s.bloccaQualita = true; document.getElementById('giretto').click(); return s.scelta }, process.env.LIVELLO ?? 'ultra')
  await p.waitForFunction("window.__s.S?.fase === 'scia'", { timeout: 300000 }); await p.addScriptTag({ type: 'module', url: '/prove/atterraggi-scene.js' }); await p.waitForFunction('window.SCENE'); await p.evaluate(() => { window.ferma(); window.prepara() })
  return livello
}

/** Come sta sugli sci chi scia: la gente per carattere, chi gioca, e una pista piena. */
async function postura(apri, salva, errori) {
  const con = async (p) => { if (versione !== 'dopo') return p; await p.setRequestInterception(true); p.on('request', async (r) => { const f = /\/src\/(anima|folla)\.js/.exec(r.url()); if (!f) return r.continue(); try { r.respond({ contentType: 'text/javascript', body: aggancia(f[1] + '.js', await (await fetch(r.url())).text()) }) } catch (e) { errori.push(e.message); r.continue() } }); return p }
  let p; if (process.env.PARTI !== 'pista') { p = await con(await apri()); await palestra(p) // PARTI=pista: solo la pista affollata
  const archi = [0, 1, 2].map((l) => Array.from({ length: 100 }, (_, j) => arcoPista(l, j / 30, .7)))
  salva('postura-gente', await p.evaluate(async (archi) => {
    const { S, A, F, x0, y0, z0 } = window.palestra, C = A.corpi, chi = ['imbranato', 'prudente', 'tranquillo', 'testardo', 'esperto', 'velocista', 'tavola', 'bimbo'], liv = { imbranato: 0, prudente: 0, bimbo: 0, esperto: 2, velocista: 2 }, foglio = window.foglio(chi.length, 4), centro = S.c.position.clone(), presi = new Set()
    S.tu.gruppo.visible = false; C.Q.quanti = 1; C.Q.fine = 10; A.t = 1
    for (const [col, tipo] of chi.entries()) {
      const n = A.lista.find((n) => !presi.has(n) && n.ruolo !== 'maestro' && !!n.tavola === (tipo === 'tavola') && !!n.bimbo === (tipo === 'bimbo')); if (!n) continue; presi.add(n)
      const l = liv[tipo] ?? 1, t = tipo === 'tavola' ? 'tranquillo' : tipo; A.parte(n, 0, 10, l); n.g.visible = true
      for (const [riga, v] of [[0, 3], [2, 8]]) {
        for (let j = 0; j < 100; j++) { const a = archi[l][j], piano = v < 5 || n.tavola; Object.assign(n, { x: x0, z: z0, frenata: 0, plow: 0, spinta: 0, molla: 0, alto: 0, curva: 0 }, piano ? {} : a.n, { vc: v, liv: l, tipo: t, indole: t, stato: 'scia' }); A.posa(n, x0, z0, 0); n.g.rotation.x = .2; n.g.updateMatrixWorld(true); if (piano) A.muovi(n, 0, 0, l ? 0 : .5, 0, {}); else A.muovi(n, ...a.mosse); C.veste(n, n.stoffa ?? F.corporatura(n.i, n.taglia), 3, 1 / 30); C.fine(); if (!n.corpoVero) { j = 0; await (C.lavoro ?? new Promise((r) => setTimeout(r, 10))) } }
        centro.set(x0, y0 + .85, z0); window.scatta(foglio, centro, 90, .1, 3.7, col, riga, `${tipo} · ${v * 3.6 | 0} km/h`); window.scatta(foglio, centro, 180, .15, 3.7, col, riga + 1, 'di spalle')
      }
      C.svesti(n); A.spegni(n)
    }
    return foglio.f.toDataURL('image/jpeg', .93)
  }, archi))
  salva('postura-tu', await p.evaluate(async () => {
    const { S, x0, y0, z0 } = window.palestra, { Anima } = await import('/src/anima.js'), { misura } = await import('/src/comandi.js'), { BRACCIA } = await import('/src/sciatore.js'), casi = [['fermo', 0, 0, 0], ['piano', 3, 0, 0], ['medio', 7, 0, 0], ['veloce', 14, 0, 0], ['curva', 10, .7, 0], ['avanti', 10, 0, 1], ['uovo', 16, 0, 1, 1], ['frena', 7, 0, -.7]], foglio = window.foglio(casi.length, 2), centro = S.c.position.clone(); S.tu.gruppo.visible = true
    for (const [col, [nome, v, x, y, uovo = 0]] of casi.entries()) {
      const a = new Anima(), d = { v, spigolo: 0, attrezzo: 'sci', gradi: 15, raccolto: uovo, racchette: { forza: 0, moto: 0 } }; a.gioco = true
      for (let j = 0; j < 90; j++) { const m = misura({ x, y }, d, { t: j / 30, uovo }); d.spigolo += (m.gambe * 1.5 - d.spigolo) * .1; S.tu.applica({ ...a.passo({ leva: true, spigolo: d.spigolo, piega: (m.piegaS + m.piegaD) / 2, angolazione: m.angolazione, bustoAvanti: m.bustoAvanti, giroSpalle: 0, avanti: 0, base: 1, braccia: BRACCIA }, d, 1 / 30), rotta: 0, spazza: y < 0 ? .7 : 0 }) }
      S.tu.colloca(x0, z0, S.mondo, 0); centro.set(x0, y0 + .85, z0); window.scatta(foglio, centro, 90, .1, 3.7, col, 0, `${nome} · ${v * 3.6 | 0} km/h`); window.scatta(foglio, centro, 0, .15, 3.7, col, 1, 'di spalle')
    }
    return foglio.f.toDataURL('image/jpeg', .93)
  })); await p.close() }
  p = await con(await apri()); await gioco(p)
  const R = await p.evaluate(async () => {
    const { posto, via, passi, daQui, D } = window.SCENE, A = window.__gente, C = A.corpi, S = window.__s.S, w = 1280, h = 800, f = document.createElement('canvas'), g = f.getContext('2d')
    window.__s.scena.r.setPixelRatio(1); let q = 0, dove = 0, lungo = 0; for (const [k, P] of A.percorsi.entries()) for (let s = 40; s < P.lunga - 120; s += 20) { const [ax, az] = P.p(s), [bx, bz] = P.p(s + 60), pend = (A.altezza(ax, az) - A.altezza(bx, bz)) / 60, voto = Math.min(P.w, 40) / 40 - Math.abs(pend - .26) * 6 - Math.abs(Math.hypot(bx - ax, bz - az) - 60) / 10; if (voto > lungo || !lungo) { lungo = voto; q = k; dove = s } }
    const P = A.percorsi[q], [x, z] = P.p(dove), [x1, z1] = P.p(dove + 10), rot = Math.atan2(x1 - x, z - z1); via([x, z, rot], 0); const d = D(); d.v = 0
    let s0 = 11; const caso = Math.random; Math.random = () => (s0 = s0 * 16807 % 2147483647) / 2147483647
    for (const n of A.lista) { n.vivo = false; n.g.visible = false } A.nati = true; Object.assign(C.Q, { quanti: 14, tieni: 16, entra: 60, oltre: 90 }); let messi = 0
    for (const n of A.lista) if (n.ruolo === 'scia' && messi < 14 && A.semina(n, d, rot, true, { q, s: dove + 9 + messi * 2.1, lat: ((messi * 5) % 11 - 5) * 1.35, stretto: true })) messi++
    for (let j = 0; j < 260; j++) { if (j > 200 || C.usati >= messi || j % 4 === 0) A.passo(j > 200 ? 1 / 60 : 1 / 600, { ...d, a: false }); await new Promise((r) => setTimeout(r, 25)) }
    Math.random = caso; f.width = 2 * w; f.height = 2 * h; const vivi = A.lista.filter((n) => n.vivo && n.g.visible), mezzo = (k) => { const L = vivi.map((n) => (n.x - d.x) * (k ? Math.cos(rot) : Math.sin(rot)) + (n.z - d.z) * (k ? Math.sin(rot) : -Math.cos(rot))).filter((q) => Math.abs(q) < 60).sort((a, b) => a - b); return L[L.length >> 1] ?? (k ? 0 : 16) }, U = mezzo(0), V = mezzo(1), foto = [[[U, V + 13, 2.2], [U, V, .8], 'pista piena · di lato'], [[U - 13, V, 2.6], [U, V, .8], 'pista piena · di spalle'], [[U + 14, V + 3, 2.2], [U, V, .8], 'pista piena · da valle'], [[U + 1, V - 13, 2.2], [U, V, .8], 'pista piena · altro lato']]
    window.__s.scena.tu.gruppo.visible = false
    for (const [k, [a, b, dice]] of foto.entries()) { const i = new Image(); i.src = daQui(a, b, dice, 44).foto; await i.decode(); const X = k % 2 * w, Y = (k >> 1) * h; g.drawImage(i, X, Y, w, h); g.font = '600 24px sans-serif'; g.fillStyle = '#091d2ec0'; g.fillRect(X + 10, Y + 10, g.measureText(dice).width + 20, 36); g.fillStyle = '#fff'; g.fillText(dice, X + 20, Y + 37) }
    return { jpg: f.toDataURL('image/jpeg', .92), messi, vivi: vivi.length, veri: C.usati }
  }); salva('postura-pista', R.jpg); console.log('postura: in pista', R.messi, 'visibili', R.vivi, 'da vicino', R.veri); if (R.vivi < 10) { male++; errori.push('pista con meno di dieci sciatori: ' + R.vivi) }
  await p.close()
}
