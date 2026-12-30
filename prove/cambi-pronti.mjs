// Chi gioca non perde mai un pezzo: sci, piedi, tavola, piedi, bocca, sci. Dopo ogni cambio si guarda ogni quadro: nessuna parte del corpo o degli attrezzi saltata perché il suo programma non è pronto, nessun blocco sopra 200 ms.
// Sul PC, col turno: PORTA=5433 USCITE=… node prove/cambi-pronti.mjs   Se manca un pezzo dice perché: materiale nuovo, forma nuova, materiale ritoccato, immagini arrivate dopo.
import puppeteer from 'puppeteer-core'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { OROLOGIO } from './orologio.js'
const E = process.env, cartella = `${E.USCITE ?? 'prove/uscite'}/cambi`, versione = 'cambi', t0 = Date.now(), esiti = {}, errori = [], PORTA = E.PORTA ?? 5433; mkdirSync(cartella, { recursive: true })
let b, p, tappa = 'avvio', server = null
// sul PC il server se lo apre da sé; sui Mac c'è già
if (!await fetch(`http://127.0.0.1:${PORTA}/`).then((r) => r.ok, () => false)) { const { createServer } = await import('vite'); server = await createServer({ server: { port: +PORTA, strictPort: true, host: '127.0.0.1', fs: { strict: false }, hmr: false, watch: null }, logLevel: 'error' }); await server.listen() }
{ const riga = readFileSync('src/guardia.js', 'utf8').split('\n').filter((l) => l.length > 90 && !/import/.test(l)).slice(2, 40), suo = await fetch(`http://127.0.0.1:${PORTA}/src/guardia.js`).then((r) => r.text()); if (!riga.every((l) => suo.includes(l.trim()))) { console.error('il codice servito non è quello di questa cartella'); process.exit(2) } }
const segna = (che) => { const q = `[${tappa}] ${che}`; if (!errori.includes(q) && errori.length < 80) errori.push(q) }
const scrivi = () => writeFileSync(`${cartella}/esiti.json`, JSON.stringify({ versione, secondi: Math.round((Date.now() - t0) / 1000), esiti, errori }, null, 1))
const pagina = async (n) => { await p.evaluate(async () => { if (window.T) { T.pronta(); await T.riposa(120) } }); writeFileSync(`${cartella}/${n}.jpg`, await p.screenshot({ type: 'jpeg', quality: 88 })) }

async function apri(prima) {
  await b?.close().catch(() => {}); b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 1800000, args: ['--no-sandbox', '--enable-gpu', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist', '--mute-audio', '--autoplay-policy=no-user-gesture-required'] })
  p = await b.newPage(); p.setDefaultTimeout(+(E.PAZIENZA ?? 300) * 1000); p.setDefaultNavigationTimeout(300000); await p.setViewport({ width: +(E.LARGO ?? 1280), height: Math.round(+(E.LARGO ?? 1280) * 9 / 16) })
  p.on('pageerror', (e) => { segna('ERRORE ' + String(e.stack ?? e.message).split('\n').slice(0, 4).join(' | ').slice(0, 500)); if (!esiti.avvio) setTimeout(() => b.close().catch(() => {}), 5000) }) // un errore all'avvio: inutile aspettare
  p.on('console', (m) => { const t = m.text(); if (/Metal command buffer|CONTEXT_LOST/i.test(t)) return; if (m.type() === 'error' && !/Failed to load resource/.test(t) || /GL_INVALID|shader error|VALIDATE_STATUS/i.test(t)) segna('console ' + t.slice(0, 400)) })
  await p.evaluateOnNewDocument(OROLOGIO)
  await p.evaluateOnNewDocument(() => { let s = 4711; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; localStorage.setItem('spigolo', JSON.stringify({ pratico: true, scelto: true, modo: 'joystick', attrezzo: 'sci', monete: 120 })) })
  const da = Date.now(); await p.goto(`http://127.0.0.1:${PORTA}/`); await p.waitForFunction("window.__s?.scena?.mondo && document.body.dataset.vivo && document.body.dataset.schermo === 'casa'"); const casa = Date.now() - da
  if (prima) await pagina('01-casa')
  await p.keyboard.press('ArrowDown'); await p.click('#aperta'); await p.waitForFunction("__s.S?.fase === 'scia' && __s.S.gente?.pronti && __s.S.R?.extra?.giochi && !document.body.classList.contains('sipario')"); const pista = Date.now() - da
  await p.evaluate((l) => { __s.scena.scegli(l); __s.scena.bloccaQualita = true }, E.LIVELLO ?? 'ultra'); await new Promise((r) => setTimeout(r, 3000)); await p.waitForFunction('__s.scena.guardia.libera', { timeout: 60000 }).catch(() => {}); if (prima) await pagina('02-in-pista')
  await p.evaluate(async () => {
    const S = __s.S, sc = __s.scena, M = sc.ap, X = S.R.extra, d = S.d, K = __s.comandi, { vivo } = await import('/src/vivo.js'), riposa = (ms) => new Promise((r) => setTimeout(r, ms)); unPasso(); if (S.passi) S.passi = null
    const T = window.T = { S, sc, M, X, d, K, vivo, ora: 0, giu: new Set(), fatti: [], visti: [], k: null, salti: [], mai: 0 }
    // che cosa succede nel mondo mentre si gioca: si annota tutto, così si vede chi parla sopra a chi
    for (const t of ['caduta', 'acqua', 'gelo', 'sparo', 'ricercato', 'missione', 'rifugio', 'acquisto', 'furto', 'fermo', 'mezzo', 'aereo', 'pacco', 'paracadute', 'fumo', 'sballo']) vivo.su(t, (q) => T.fatti.push({ t, s: +T.ora.toFixed(1), ...Object.fromEntries(Object.entries(q ?? {}).filter(([, v]) => typeof v !== 'object' && typeof v !== 'function').slice(0, 6)) }))
    const leggi = K.leggi.bind(K); K.leggi = (q, dt) => { for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD']) T.giu.has(k) ? K.tasti.add(k) : K.tasti.delete(k); return leggi(q, dt) }
    T.tocca = async (k, ms = 0.12) => { dispatchEvent(new KeyboardEvent('keydown', { code: k, bubbles: true })); await T.va(ms); dispatchEvent(new KeyboardEvent('keyup', { code: k, bubbles: true })); await T.va(0.05) }
    // il foglio: dodici fotogrammi della camera di gioco
    T.nuovo = () => { const k = document.createElement('canvas'); k.width = 1920; k.height = 1440; T.k = k; T.n = 0; T.nere = 0; T.fatti.length = T.salti.length = T.visti.length = 0; T.ora = 0; T.x = undefined }
    T.nera = () => { const k = document.createElement('canvas'); k.width = 32; k.height = 18; const x = k.getContext('2d'); x.drawImage(sc.r.domElement, 0, 0, 32, 18); const v = x.getImageData(0, 0, 32, 18).data; let l = 0; for (let i = 0; i < v.length; i += 4) l = Math.max(l, v[i], v[i + 1], v[i + 2]); return l < 14 || sc.r.getContext().isContextLost() }
    T.scritte = () => [...document.querySelectorAll('.cartello,.stampa,#avviso.su,#dialogo.su,#compito,#impresa.su,.fumetto,.tasto,#consiglio')].filter((e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 4 && r.height > 4 && s.visibility !== 'hidden' && +s.opacity > 0.3 && s.display !== 'none' })
    T.riposa = riposa; /** I modelli nuovi restano nascosti finché il gioco non ha disegnato qualche fotogramma vero: si aspetta che ci siano. */
    T.pronta = () => { unPasso(); for (let i = 0; i < 40 && sc.guardia && !sc.guardia.libera; i++) sc.disegna(0) }
    T.quadro = (nome = '') => { T.pronta(); if (T.nera()) T.nere++; if (T.n < 12) { const g = T.k.getContext('2d'), x = T.n % 3 * 640, y = Math.floor(T.n / 3) * 360; g.drawImage(sc.r.domElement, x, y, 640, 360); g.fillStyle = '#000a'; g.fillRect(x, y + 336, 640, 24); g.fillStyle = '#fff'; g.font = '600 15px sans-serif'; g.fillText(`${T.ora.toFixed(1)} s ${nome} v ${d.v.toFixed(1)}`, x + 8, y + 353); T.n++ } }
    /** Va avanti: ogni quarto di secondo lascia respirare i caricamenti. `basta` ferma prima. `ogni`: un fotogramma nel foglio ogni tanti secondi. */
    T.va = async (sec, { guida, basta, ogni = 0, nome, passo } = {}) => {
      const fine = T.ora + sec; let prossima = T.ora
      while (T.ora < fine - 1e-6) {
        let stop = false; corri(Math.min(0.25, fine - T.ora), () => {
          if (stop) return true; guida?.(d); passo?.(); T.ora += 1 / 60
          const l = Math.hypot(d.x - (T.x ?? d.x), d.z - (T.z ?? d.z)); if (l > 2.5) T.salti.push([+T.ora.toFixed(2), +l.toFixed(1)]); T.x = d.x; T.z = d.z; if (!Number.isFinite(d.x + d.z + d.v)) T.mai++
          if (basta?.()) stop = true
        }); unPasso(); T.ora += 1 / 60; await riposa(0); if (ogni && T.ora >= prossima) { T.quadro(nome); prossima = T.ora + ogni } if (stop) return true
      } return false
    }
    T.metti = async (x, z, r, v = 0) => { d.caduta = null; S.giro.vai(x, z, r); d.v = v; sc.salta = true; sc.trAp?.azzera?.(); M.prepara(x, z); await Promise.race([M.pronto, riposa(8000)]); T.x = undefined; await T.va(0.3); T.x = undefined; T.salti.length = 0 }
    T.monete = () => T.X.segnali?.mucchio?.n.reduce((a, b) => a + b, 0) ?? null
    T.libera = async () => { T.giu.clear(); T.passo = null; X.azione.carabinieri.azzera(); X.azione.carabinieri.caccia.voci.length = 0; X.vivi?.H.interrompi?.(); if (M.mezzi?.q) { M.mezzi.q.f.v = 0; M.mezzi.scendi() } await T.va(1.5) }
    /** Tiene la rotta verso un punto coi tasti A e D, come farebbe un dito. */
    T.verso = (x, z, max = 99) => { const a = Math.atan2(x - d.x, d.z - z) - (d.corsa ?? d.rotta), w = Math.atan2(Math.sin(a), Math.cos(a)); T.giu.delete('KeyA'); T.giu.delete('KeyD'); if (w > 0.09) T.giu.add('KeyD'); else if (w < -0.09) T.giu.add('KeyA'); d.v > max ? (T.giu.delete('KeyW'), T.giu.add('KeyS')) : (T.giu.delete('KeyS'), T.giu.add('KeyW')) }
    /** Da che parte arrivare: il punto più alto e libero a r metri, girati verso la meta. */
    T.daMonte = async (x, z, r, v) => { let m = -1e9, a0 = 0; for (let i = 0; i < 32; i++) { const a = i * Math.PI / 16; let q = M.altezza(x + Math.sin(a) * r, z + Math.cos(a) * r); for (let k = 1; k <= r + 2; k++) if (M.urto(x + Math.sin(a) * k, z + Math.cos(a) * k)) q -= 50; if (q > m) { m = q; a0 = a } } await T.metti(x + Math.sin(a0) * r, z + Math.cos(a0) * r, Math.atan2(-Math.sin(a0), Math.cos(a0)), v) }
    T.pista = () => S.gente.percorsi.filter((q) => q.lunga > 500)[0]
    T.dove = () => ({ x: +d.x.toFixed(1), z: +d.z.toFixed(1), v: +d.v.toFixed(1), caduto: !!d.caduta, mezzo: d.mezzo ? 1 : 0, piedi: d.piedi ? 1 : 0, padrone: vivo.padrone ?? null })
    if (M.cielo) { M.cielo.auto = false; M.cielo.meteo?.('sereno', 0); M.cielo.ora?.(11, 0) } for (const q of ['gare', 'vivi']) if (X[q]) X[q].tregua = 1e9; if (X.giochi?.percorsi) X.giochi.percorsi.tregua = 1e9; await T.va(1)
  })
  return { casa_s: +(casa / 1000).toFixed(1), pista_s: +(pista / 1000).toFixed(1) }
}
const dice = (...q) => console.log(((Date.now() - t0) / 1000).toFixed(0), ...q)
try {
  esiti.avvio = await apri(true); dice('avvio', JSON.stringify(esiti.avvio))
  await p.evaluate(() => {
    const sc = __s.scena, G = sc.guardia, r = sc.r, tu = sc.tu, C = window.C = { salti: new Map(), quadro: 0, passo: '', blocchi: [] }, vero = performance.now.vero, noti = new WeakMap(), nome = (o) => { const L = []; for (let q = o; q && q !== tu.gruppo; q = q.parent) L.push(q.name || q.type); return L.join('<') + ' · ' + (o.material?.name || o.material?.customProgramCacheKey?.().slice(0, 40) || o.material?.type) }
    const mio = (o) => { for (let q = o; q; q = q.parent) if (q === tu.gruppo) return true; return false }, vede = G.vede, tiene = G.tiene; let ultima = null
    G.tiene = function (...q) { const si = tiene.apply(this, q); if (si && ultima) ultima.tenuti++; return si } // disegnato com'era prima: non manca
    G.vede = function (m, o, camera, dove, ombra) {
      const si = vede.call(this, m, o, camera, dove, ombra), prima = noti.get(o); if (this.viva && !ombra) ultima = null
      if (this.viva && !ombra && mio(o)) {
        if (si) noti.set(o, { m, g: o.geometry, v: m.version, ch: this.stati.get(m)?.chiave })
        else { const k = nome(o), perche = !prima ? 'mai visto prima' : prima.m !== m ? 'materiale nuovo' : prima.g !== o.geometry ? `forma nuova (morph ${prima.g.morphAttributes.position?.length ?? 0}→${o.geometry.morphAttributes.position?.length ?? 0}, attributi ${Object.keys(prima.g.attributes)}→${Object.keys(o.geometry.attributes)})` : prima.v !== m.version ? `ritoccato (${prima.v}→${m.version}, chiave ${prima.ch === m.customProgramCacheKey() ? 'uguale' : 'cambiata'})` : 'stesso pezzo, altra immagine o immagini arrivate dopo', su = dove ? `${dove.width}x${dove.height}${dove.isXRRenderTarget ? '' : ' ALTROVE'}` : 'schermo', c = C.passo + k + perche + su, q = C.salti.get(c) ?? { passo: C.passo, k, perche, su, da: C.quadro, n: 0, tenuti: 0, stato: [...(this.stati.get(m)?.entries() ?? [])].join(' ') }; q.n++; q.a = C.quadro; C.salti.set(c, q); ultima = q }
      } return si
    }
    /** n quadri veri, uno per volta, col tempo vero fra l'uno e l'altro. */
    C.guarda = async (passo, n) => { C.passo = passo; C.quadro = 0; const foto = []; let peggio = 0
      for (let i = 0; i < n; i++) { const pr = new Set(r.info.programs), t = vero(); unPasso(); const ms = vero() - t; C.quadro++; peggio = Math.max(peggio, ms); if (ms > 200) C.blocchi.push({ passo, quadro: i, ms: Math.round(ms), nuovi: r.info.programs.filter((q) => !pr.has(q)).map((q) => (q.name + '|' + q.cacheKey).slice(0, 120)) }); if ([0, 5, 25].includes(i)) foto.push(r.domElement.toDataURL('image/jpeg', .85)); await T.riposa(8) }
      return { passo, peggio: Math.round(peggio), foto } }
  })
  const cd = await p.createCDPSession(); await cd.send('Profiler.enable'); await cd.send('Profiler.setSamplingInterval', { interval: 5000 })
  // un blocco si racconta subito, con le funzioni in cui il processore è rimasto fermo: se il turno scade non si perde niente
  const dove = (P, ms) => { const N = new Map(P.nodes.map((o) => [o.id, o])), su = new Map(), F = {}; for (const o of P.nodes) for (const f of o.children ?? []) su.set(f, o.id); P.samples.forEach((id, i) => { const L = []; for (let k = id; k && L.length < 9; k = su.get(k)) { const c = N.get(k).callFrame; if (!/^\((idle|program|root)/.test(c.functionName)) L.push(`${c.functionName || '?'} ${c.url.split('/').pop().split('?')[0]}:${c.lineNumber + 1}`) } const k = L.join(' < ') || '(fuori)'; F[k] = (F[k] ?? 0) + P.timeDeltas[i] / 1000 }); return Object.entries(F).filter(([, v]) => v > ms).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => `   ${Math.round(v)} ms ${k}`).join('\n') }
  const prova = async (nome, fai, n = 30) => { await cd.send('Profiler.start'); const da = Date.now(), dopo = await p.evaluate(`(async () => { C.passo = '${nome}'; C.quadro = 0; const t = performance.now.vero(); await (${fai})(); return Math.round(performance.now.vero() - t) })()`), q = await p.evaluate((n, k) => C.guarda(n, k), nome, nome === 'sci' ? 8 : n), { profile } = await cd.send('Profiler.stop'), fermi = await p.evaluate((n) => C.blocchi.filter((q) => q.passo === n), nome); q.foto.forEach((f, i) => writeFileSync(`${cartella}/${nome}-${i}.jpg`, Buffer.from(f.split(',')[1], 'base64'))); dice('CAMBIO', nome, 'cambio', dopo, 'ms, quadro peggiore', q.peggio, 'ms, in tutto', Date.now() - da, 'ms'); if (fermi.length || dopo > 1000) console.log(fermi.slice(0, 4).map((q) => '   ' + JSON.stringify(q).slice(0, 700)).join('\n') + '\n' + dove(profile, 150)); const salti = await p.evaluate((n) => [...C.salti.values()].filter((q) => q.passo === n), nome); console.log(`   pezzi mancanti ${salti.filter((q) => q.n > q.tenuti).length}, tenuti com'erano ${salti.filter((q) => q.n === q.tenuti).length}`); scrivi() }
  const passi = {
    'sci': 'async () => {}',
    'piedi': 'async () => { await T.metti(256, -1340, 0); T.M.pedone.scendi(T.d.rotta) }', // in paese e di colpo, come nella partita di dieci minuti
    'tavola': "() => { const P = T.M.pedone; T.X.inGiro.proprio({ tipo: 'tavola' }); P.monta(); P.nudo = null; P.spoglia(T.sc.tu, false) }",
    'piedi-da-tavola': '() => { T.M.pedone.scendi(T.d.rotta) }',
    'ritocco': '() => { T.S.R.extra.sopravvivi?.finale?.scalda(T.sc); if (!T.S.R.extra.sopravvivi) C.senza = true }', // quando si resta senza forze si prepara il finale
    'ritocco-forte': "() => { let i = 0; T.sc.tu.gruppo.traverse((o) => { for (const m of [o.material].flat()) if (m?.isMeshStandardMaterial && !m.userData.toccato) { m.userData.toccato = true; const k = m.customProgramCacheKey, f = m.onBeforeCompile; m.onBeforeCompile = function (s, r) { f.call(this, s, r); s.fragmentShader += '\\n// prova ' + Math.random() }; m.customProgramCacheKey = function () { return k.call(this) + '|prova' }; m.needsUpdate = true; i++ } }) }", // il caso peggiore: tutti i materiali cambiano programma insieme
    'bocca': 'async () => { const { VisoMio } = await import("/src/viso-mio.js"), tu = T.sc.tu, Y = tu.viso ??= new VisoMio(tu); Y.comincia() }',
    'sci-alla-fine': "() => { const P = T.M.pedone; T.X.inGiro.proprio({ tipo: 'sci' }); P.monta(); P.nudo = null; P.spoglia(T.sc.tu, false) }",
  }
  for (const [n, f] of Object.entries(passi)) { tappa = n; await prova(n, f) }
} catch (e) { segna('INTERROTTA ' + String(e.stack ?? e).slice(0, 600)) } finally {
  Object.assign(esiti, await p?.evaluate(() => ({ salti: [...C.salti.values()], blocchi: C.blocchi })).catch(() => null)); await b?.close().catch(() => {}); await server?.close()
}
for (const q of esiti.salti ?? []) console.log(`${q.n > q.tenuti ? 'MANCA' : 'tenuto'} [${q.passo}] ${q.k} — ${q.perche}, su ${q.su}: ${q.n} volte, ${q.tenuti} col vecchio, quadri ${q.da}-${q.a}, stati ${q.stato}`); for (const q of esiti.blocchi ?? []) console.log('BLOCCO', JSON.stringify(q))
scrivi(); if (errori.length) console.log(errori.slice(0, 20).join('\n')); esiti.salti = esiti.salti?.filter((q) => q.n > q.tenuti); const male = (esiti.salti?.length ?? 1) + (esiti.blocchi?.length ?? 1) + errori.length
console.log(male ? `${esiti.salti?.length ?? '?'} pezzi mancanti, ${esiti.blocchi?.length ?? '?'} blocchi sopra 200 ms, ${errori.length} errori` : 'TUTTO BENE', `· ${Math.round((Date.now() - t0) / 1000)} s`); process.exit(male ? 1 : 0)
