// La valanga giocata davvero, nel gioco disegnato: PORTA=5410 USCITE=… node prove/spigolo-valanga.mjs prima|dopo
// Ogni foglio è una partita dall'inizio alla fine: `dritto` (ti prende, buio, ti tirano fuori), `lato` (schivi e cerchi tu), `airbag`, `uovo`. In `prima` c'è solo quello che c'era.
// Le foto con la scritta «come si gioca» sono la schermata intera, coi segni e i comandi; le altre sono da una macchina messa di lato. QUALI=lato,airbag ne fa una parte.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const versione = process.argv[2]; if (versione !== 'prima' && versione !== 'dopo') { console.error('dire prima o dopo'); process.exit(2) }
const cartella = process.env.USCITE ?? 'prove/uscite/valanga', w = +(process.env.LARGO ?? 960), h = +(process.env.ALTO ?? 540), QUALI = process.env.QUALI?.split(',') ?? (versione === 'dopo' ? ['dritto', 'lato', 'airbag', 'uovo'] : ['dritto', 'uovo']); mkdirSync(cartella, { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME, headless: true, protocolTimeout: 900000, args: ['--no-sandbox', '--use-angle=' + (process.env.ANGOLO ?? 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] })
let male = 0; const errori = [], misure = {}
try { for (const come of QUALI) { try { await partita(come) } catch (e) { errori.push(`${come}: ${e.stack?.slice(0, 500)}`) } } } finally { await b.close() }
writeFileSync(`${cartella}/valanga-${versione}.json`, JSON.stringify(misure, null, 1)); if (errori.length) { male++; console.error(errori.join('\n')) }
console.log(male ? 'da rivedere' : `fatto: fogli in ${cartella}`); process.exit(male ? 1 : 0)

async function partita(come) {
  const p = await b.newPage(); p.setDefaultNavigationTimeout(180000); p.on('pageerror', (e) => errori.push(`${come}: ${e.stack?.slice(0, 400)}`)); p.on('console', (m) => { if (m.type() === 'error' && !/favicon|404/.test(m.text()) || /GL_INVALID|shader error|VALIDATE_STATUS/i.test(m.text())) errori.push(`${come}: ${m.text().slice(0, 300)}`) })
  await p.setViewport({ width: w, height: h })
  await p.evaluateOnNewDocument(() => {
    let s = 127, avanti = 0; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; const raf = window.requestAnimationFrame.bind(window), ora = performance.now.bind(performance); performance.now = () => (window.__fermo ? window.__qui : ora()) + avanti; window.__vero = ora
    window.requestAnimationFrame = (f) => { if (f.name === 'ciclo') { window.__giro = f; if (window.__fermo) return 0 } return raf((t) => f(window.__fermo ? performance.now() : t + avanti)) }
    window.ferma = () => { window.__qui = ora(); window.__fermo = true }; window.__passo = () => {}; window.avanza = () => { avanti += 1000 / 60; window.__giro(performance.now()) }
  })
  await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 240000 })
  await p.evaluate((l) => { const s = window.__s.scena; s.scegli(l); s.bloccaQualita = true; document.getElementById('giretto').click() }, process.env.LIVELLO ?? 'ultra')
  await p.waitForFunction("window.__s.S?.fase === 'scia'", { timeout: 300000 }); await p.addScriptTag({ type: 'module', url: '/prove/atterraggi-scene.js' }); await p.waitForFunction('window.SCENE'); await p.evaluate(() => { window.ferma(); window.prepara() })
  await p.evaluate((come) => {
    const S = __s.S, s = __s.scena, X = S.R.extra, P = X.giochi.percorsi, V = P.lista.find((v) => v.id === 'slavina'), d = S.d, giro = (a) => Math.atan2(Math.sin(a), Math.cos(a)), { via } = window.SCENE, disegna = Object.getPrototypeOf(s).disegna.bind(s)
    S.demo = false; S.passi = null; S.leva = true; X.gare.tregua = 1e9; d.cade = true; document.body.classList.remove('sipario'); delete s.ap.mira // gli aiuti alla guida sono quelli veri
    s.ap.mira = (x, z, r) => P.mira(x, z, r)
    const base = { piegaS: 48, piegaD: 48, gambe: 0, busto: 0, angolazione: 0, spalle: 0, bustoAvanti: 30, caricoD: 0.5, giroSpalle: 0, base: 0.85, asseGinocchia: 1, manoS: { alta: 0.4, v: 1 }, manoD: { alta: 0.4, v: 1 }, spostato: 0, visto: 1, polsiSu: false, largo: 1, lato: 0, leva: true, braccia: S.pilota?.(d, 0, 0.016)?.braccia }
    const G = window.G = { t: 0, fatti: [], detti: [], S, P, V, d, X, ms: [], get L() { return V.vivo.L }, get Z() { return X.giochi.valanga }, get R() { return X.giochi.valanga?.R } }
    G.stato = () => { const L = G.L, R = G.R, c = X.inGiro?.P; return { t: +G.t.toFixed(2), s: P.attiva && +P.attiva.s?.toFixed(0), v: +(d.v * 3.6).toFixed(0), fase: L?.fase ?? '-', esito: L?.esito ?? '-', fronte: L?.f == null ? '-' : +L.f.toFixed(0), gap: L?.gap && +L.gap.toFixed(1), lei: L?.lei?.stato ?? '-', aPiedi: !!c?.attivo, ricerca: R?.stato ?? '-', metri: R?.metri ?? '-', caduta: d.caduta ? +d.caduta.t.toFixed(1) : '-', attiva: P.attiva?.V.id ?? '-' } }
    const giochi = X.giochi, rac = giochi.racconta.bind(giochi); giochi.racconta = (e, ...a) => { if (e.V === V) G.fatti.push([+G.t.toFixed(1), e.tipo]); return rac(e, ...a) }
    if (X.vivi) { const radio = X.vivi.radio.bind(X.vivi); X.vivi.radio = (chi, t, f) => { G.detti.push([+G.t.toFixed(1), chi.nome, t]); return radio(chi, t, f) } }
    const scia = () => {
      const e = P.attiva?.V === V ? P.attiva : null, L = G.L, S1 = e?.s ?? -16, l = e?.l ?? 0, corre = L?.corre && !L.esito, scappa = come === 'lato' && corre && L.t > 0.7, m = V.posto(S1 + 7 + d.v * 0.5, scappa ? l + Math.sign(l || 1) * 14 : Math.max(-7, Math.min(7, l * 0.8))), er = giro(Math.atan2(m.x - d.x, d.z - m.z) - d.rotta), g = Math.max(-26, Math.min(26, er * 60)), q = come === 'uovo' ? 92 : 48
      return { ...base, gambe: g, angolazione: g, caricoD: 0.5 - Math.sign(g) * 0.22, piegaS: q, piegaD: q }
    }
    const piedi = () => { const R = G.R, I = X.inGiro.P; if (!R || I.porta || R.lavoro) return { ...base, passo: { x: 0, y: 0 } }
      let a; if (R.stato === 'cerca' && R.freccia !== null) a = d.rotta + R.freccia; else a = Math.atan2(R.x - d.x, d.z - R.z); const l = Math.hypot(R.x - d.x, R.z - d.z), basta = R.stato !== 'cerca' ? l < 1.5 : l < 0.5, y = giro(a - I.yaw); return { ...base, passo: basta ? { x: 0, y: 0 } : { x: Math.sin(y) * (l < 3 ? 0.6 : 1), y: Math.cos(y) * (l < 3 ? 0.6 : 1), corri: l > 6 } } }
    __s.comandi.leggi = () => (X.inGiro?.P.attivo ? piedi() : scia()); s.disegna = () => {}
    let quando = 0; G.passo = () => { const L = G.L, c = (che, giu) => X.vivi && window.__vivo.manda('comando', { che, giu, dx: 0, dy: 0 }); if (come === 'airbag' && L?.maniglia && L.gap < 9 && !L.airbag && window.__vivo) c('zaino', true)
      if (come !== 'uovo' && L?.corre && !L.esito && L.fase === 'corsa' && come === 'airbag') d.v = Math.min(d.v, 9); const R = G.R, I = X.inGiro; if (R && I?.P.attivo && !I.P.porta && !R.lavoro && (quando += 1 / 60) > 0.5) { const q = I.P.vicino(); if (q && ['Sonda', 'Scava', 'Libera il viso', 'Chiama il 112'].includes(q.nome) && (R.stato !== 'cerca' || Math.hypot(R.x - d.x, R.z - d.z) < 0.7)) { quando = 0; G.offerto = q.nome; q.fai() } }
      G.t += 1 / 60; avanza() }
    G.fino = (cond, max) => { const f = new Function('G', 'return ' + cond); let n = 0; while (n++ < max * 60) { G.passo(); if (f(G)) return true } return false }
    /** L'ultimo mezzo secondo si disegna davvero: pose, neve e camera sono quelle che si vedrebbero. */
    G.disegna = (n = 24) => { s.disegna = (dt) => disegna(dt); for (let i = 0; i < n; i++) G.passo(); s.disegna = () => {} }
    G.costo = (n = 90) => { const gl = s.r.getContext(), T = [], q = new Uint8Array(4); s.disegna = (dt) => disegna(dt); for (let i = 0; i < n; i++) { const a = window.__vero(); G.passo(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, q); T.push(window.__vero() - a) } s.disegna = () => {}; T.sort((a, b) => a - b); return { ms: +T[n >> 1].toFixed(2), p95: +T[Math.floor(n * 0.95)].toFixed(2) } }
    /** Una macchina messa dove si vuole: [avanti, destra, su] da un punto del mondo e un verso. */
    G.da = (x, z, r, da, a, fov = 46, su) => { const c = s.c, y = su ?? s.ap.altezza(x, z), W = ([q, l, k]) => { const X1 = x + Math.sin(r) * q + Math.cos(r) * l, Z1 = z - Math.cos(r) * q + Math.sin(r) * l; return [X1, Math.max(y + k, s.ap.altezza(X1, Z1) + 0.5), Z1] }; s.disegna = (dt) => { const pos = c.position.clone(), qt = c.quaternion.clone(), f = c.fov; c.position.set(...W(da)); c.up.set(0, 1, 0); c.lookAt(...W(a)); c.fov = fov; c.updateProjectionMatrix(); c.updateMatrixWorld(); disegna(dt); c.position.copy(pos); c.quaternion.copy(qt); c.fov = f; c.updateProjectionMatrix() }; G.passo(); s.disegna = () => {} }
    P.lascia(); P.tregua = 0; const a = V.posto(-16), q = V.posto(-10); via([a.x, a.z, Math.atan2(q.x - a.x, a.z - q.z)], 9); P.tregua = 0; d.immune = 0
  }, come)
  await p.evaluate(async () => { const u = performance.getEntriesByType('resource').map((r) => r.name).filter((u) => u.includes('/src/vivo.js')).pop() ?? '/src/vivo.js'; window.__vivo = (await import(u)).vivo })
  const foto = [], fino = (c, max = 40) => p.evaluate((c, m) => G.fino(c, m), c, max), stato = () => p.evaluate(() => G.stato())
  const scatta = async (dice, tipo) => { const st = await stato(); foto.push({ jpg: Buffer.from(await p.screenshot({ type: 'jpeg', quality: 88 })).toString('base64'), dice: `${dice}${tipo ? '' : ' · come si gioca'} · ${st.t} s · ${st.v} km/h` }); console.log(come, dice, JSON.stringify(st)) }
  const gioco = async (dice, n = 24) => { await p.evaluate((n) => G.disegna(n), n); await scatta(dice) }
  const lato = async (dice, dove, da, a, fov) => { await p.evaluate((dove, da, a, fov) => { const q = new Function('G', 'return ' + dove)(G); G.da(q.x, q.z, q.r ?? G.d.rotta, da, a, fov, q.y) }, dove, da, a, fov); await scatta(dice, 1) }
  const deve = async (c, max, che) => { if (!(await fino(c, max))) { errori.push(`${come}: non succede «${che}» · ${JSON.stringify(await stato())}`); await gioco('NON SUCCEDE ' + che); return false } return true }
  const fatto = (t) => `G.fatti.some((f) => f[1] === '${t}')`, TU = '({ x: G.d.x, z: G.d.z, y: G.d.y })', via = "({ ...G.V.posto(G.V.vivo.f ?? 60, 0), r: Math.atan2(G.V.posto(G.V.vivo.f ?? 60, 0).tx, -G.V.posto(G.V.vivo.f ?? 60, 0).tz) })", M = (misure[come] = {})
  await deve("G.P.attiva?.V.id === 'slavina'", 12, 'entrare nella via')
  if (versione === 'prima') {
    if (come === 'dritto') { await fino('G.P.attiva?.s > 26', 10); await gioco('stesso punto delle crepe') } await fino('G.V.vivo.f !== null', 20); await gioco('stacco', 40); await lato('fronte di lato', via, [14, 26, 8], [0, 0, 3]); M.fronte = await p.evaluate(() => G.costo())
    await fino('G.d.caduta || !G.P.attiva', 60); await gioco('presa o fine', 50); await fino('!G.d.caduta', 8); await gioco('due secondi dopo', 30)
  } else {
    M.prima = await p.evaluate(() => G.costo())
    if (come === 'dritto') { await deve(fatto('crepe'), 15, 'crepe'); await gioco('le crepe', 45); await deve(fatto('tonfo'), 15, 'tonfo'); await gioco('il tonfo', 14); await lato('la crepa che scappa', TU, [6, 5, 3.2], [1, 0, 0]); await deve(fatto('cede'), 15, 'cede'); await gioco('la placca cede', 18) }
    await deve(fatto('stacco'), 25, 'stacco'); await gioco('si stacca', 50); M.fronte = await p.evaluate(() => G.costo()); await lato('il fronte di lato', via, [14, 26, 8], [0, 0, 3])
    if (come === 'dritto') { await deve("G.L.fase === 'preso'", 40, 'preso'); await gioco('presa', 14); await lato('trascinamento', TU, [2, 5, 1.8], [0, 0, 0.5]); await gioco('trascinamento', 40); await deve("G.L.fase === 'sotto'", 20, 'sotto'); await gioco('il buio', 90); await deve(fatto('voce'), 25, 'voce'); await gioco('la voce', 60); await deve(fatto('pala'), 25, 'pala'); await gioco('la luce', 100); await deve(fatto('liberi'), 25, 'liberi'); await gioco('fuori', 40); await fino('!G.d.caduta', 10); await gioco('in piedi con Nives', 90); await lato('in piedi, di lato', TU, [2.5, 4, 1.7], [0, 0, 0.9]) }
    if (come === 'uovo') { await gioco('a uovo, col fronte dietro', 200); await deve("G.L.esito === 'seminata' || !G.P.attiva", 60, 'seminata'); await gioco('seminata', 60) }
    if (come === 'airbag') { await deve('G.L.airbag > 0', 30, 'airbag'); await gioco('la maniglia tirata', 20); await lato('airbag, di spalle', TU, [-3, 1.4, 1.9], [0, 0, 1]); await deve("G.L.fase === 'preso'", 20, 'preso'); await gioco('a galla nella neve', 40); await lato('a galla, di lato', TU, [2, 5, 1.8], [0, 0, 0.5]) }
    if (come === 'lato') { await deve(fatto('schivata'), 25, 'schivata'); await gioco('di lato, fuori', 40) }
    if (come === 'lato' || come === 'airbag') {
      if (await deve('G.R', 40, 'la ricerca')) { await gioco('dov’è Nives', 40); if (await deve('G.X.inGiro.P.attivo', 25, 'a piedi')) {
        await gioco('Artva in ricerca', 60); await lato('Artva in mano', TU, [2.3, 1.6, 1.6], [0, 0, 1.1]); await deve('G.R.metri !== null && G.R.metri < 9', 90, 'segnale vicino'); await gioco('la freccia', 20); await deve('G.R.lavoro', 60, 'sonda'); await fino('G.R.lavoro?.t > 1', 3); await gioco('la sonda', 6); await lato('la sonda, di lato', TU, [1.6, 2.8, 1.5], [0.3, 0, 0.8]); await deve("G.R.stato === 'colpita'", 60, 'colpita'); await deve("G.R.lavoro?.che === 'scava'", 20, 'scava'); await fino('G.R.lavoro?.t > 1.2', 5); await gioco('la pala', 6); await lato('la pala, di lato', TU, [1.4, 3, 1.5], [0.5, 0, 0.5]); await deve("G.R.stato === 'scavata'", 30, 'scavata'); await deve("G.R.lavoro?.che === 'viso'", 20, 'viso'); await fino('G.R.lavoro?.t > 1', 5); await lato('libera il viso', '({ x: G.R.x, z: G.R.z, r: G.d.rotta })', [0.8, 2.6, 1.9], [-0.2, 0, 0.4]); await deve("G.R.stato === 'viva'", 20, 'viva'); await gioco('respira', 80); await lato('fuori dalla buca', '({ x: G.R.x, z: G.R.z, r: G.d.rotta })', [1.4, 2.8, 1.9], [-0.2, 0, 0.5]); await deve("!G.R || G.R.stato === 'salva'", 30, 'salva'); await gioco('il 112', 80) } } }
  }
  Object.assign(M, await p.evaluate(() => ({ fatti: G.fatti, detti: G.detti, fine: G.stato() })))
  const jpg = await p.evaluate(async (foto, w, h) => { const n = Math.min(3, foto.length), f = document.createElement('canvas'), g = f.getContext('2d'); f.width = n * w; f.height = Math.ceil(foto.length / n) * h; g.font = '600 20px sans-serif'; for (const [i, q] of foto.entries()) { const m = new Image(); m.src = 'data:image/jpeg;base64,' + q.jpg; await m.decode(); const x = i % n * w, y = Math.floor(i / n) * h; g.drawImage(m, x, y, w, h); g.fillStyle = '#091d2ec0'; g.fillRect(x + 8, y + h - 38, g.measureText(q.dice).width + 18, 30); g.fillStyle = '#fff'; g.fillText(q.dice, x + 17, y + h - 16) } return f.toDataURL('image/jpeg', 0.88) }, foto.map((q) => ({ ...q })), w, h)
  writeFileSync(`${cartella}/valanga-${come}-${versione}.jpg`, Buffer.from(jpg.split(',')[1], 'base64')); console.log(come, 'costo', JSON.stringify({ prima: M.prima, fronte: M.fronte }), 'fatti', M.fatti.map((f) => f.join(' ')).join(' · ')); await p.close()
}
