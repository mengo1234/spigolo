// I mezzi e le macchine dentro il gioco vero: PORTA=5410 USCITE=… node prove/spigolo-mezzi.mjs prima|dopo [oggetto …]
// Ogni oggetto sta dove il gioco lo mette; stessa ora, stesso tempo, stesso seme e stesse camere sulle due versioni. Distanze: 50 cm, 2 m, 10 m e quella di gioco.
// Il gioco si riavvia ogni pochi oggetti: sui Mac virtuali la scheda grafica cede e da lì in poi le foto escono nere. Una foto nera ferma il gruppo e lo si rifà.
// Dentro un gruppo si avvia il gioco una volta sola e si aspetta finché la scorta ha finito di costruire, non un tempo fisso. Quello che manca in una versione si annota e si va avanti.
import puppeteer from 'puppeteer-core'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'

const [versione, ...chiesti] = process.argv.slice(2), E = process.env
if (versione !== 'prima' && versione !== 'dopo') { console.error('Uso: node prove/spigolo-mezzi.mjs prima|dopo [oggetto …]'); process.exit(2) }
// Camere nelle coordinate dell'oggetto, che guarda +z: [da, a, gradi]. x è la sua sinistra, y parte dal suolo sotto di lui.
const GATTO = { 'cm50-cingolo': [[2.75, 0.75, 1.35], [1.7, 0.5, 0.9], 58], 'cm50-muso': [[0.75, 1.35, 2.95], [0.5, 1.15, 2.2], 58], 'cm50-cabina': [[1.65, 2.2, 0.55], [0, 1.75, 0.6], 62], 'm2-fronte': [[2.6, 2, 5.6], [0, 1.3, 1.6], 58], 'm2-dietro': [[-2.6, 2.3, -5.6], [0, 1.2, -1.6], 58], 'm10': [[8, 3.2, 8.5], [0, 1.3, 0], 34], 'm10-destra': [[-8, 3.2, 8.5], [0, 1.3, 0], 34], gioco: [[-2.5, 4.7, -11], [0, 1, 4], 48] }
const MOTO = { 'cm50-muso': [[0.62, 0.95, 1.65], [0.05, 0.65, 0.8], 58], 'cm50-sella': [[0.75, 1.35, -0.45], [0, 0.85, 0.15], 58], 'cm50-cingolo': [[0.85, 0.42, -1.2], [0.05, 0.25, -0.6], 58], 'm2-fronte': [[1.5, 1.25, 2.6], [0, 0.55, 0.1], 48], 'm2-dietro': [[-1.5, 1.35, -2.8], [0, 0.55, -0.2], 48], 'm10': [[7, 2.2, 7.5], [0, 0.6, 0], 24], gioco: [[0, 2.1, -5.4], [0, 0.95, 4.5], 48] }
const AUTO = { 'cm50-maniglia': [[1.4, 1.1, 0.2], [0.75, 0.85, -0.12], 50], 'cm50-guida': [[-0.12, 1.16, -0.3], [0.36, 0.86, 0.5], 74], 'cm50-faro': [[1.35, 0.95, 2.6], [0.55, 0.6, 1.8], 58], 'cm50-dentro': [[1.45, 1.4, 0.35], [0, 0.9, 0.35], 62], 'cm50-ruota': [[1.6, 0.6, 1.75], [0.8, 0.35, 1.25], 58], 'm2-fronte': [[2.4, 1.5, 4.1], [0, 0.7, 0.4], 50], 'm2-dietro': [[-2.4, 1.6, -4.1], [0, 0.7, -0.4], 50], 'm10': [[7.5, 2.4, 8], [0, 0.7, 0], 28] }
const VENTOLA = { 'cm50-bocca': [[0.55, 3.55, 1.75], [0.1, 3.4, 0.7], 60], 'cm50-quadro': [[1, 1.6, 1], [0, 1.4, 0], 60], 'm2-fronte': [[2, 1.8, 3.2], [0, 2.3, 0], 62], 'm2-dietro': [[-2, 1.9, -3.2], [0, 2.3, 0], 62], 'm10': [[7, 2.2, 7.5], [0, 2, 0], 32] }
const LANCIA = { 'cm50-piede': [[0.8, 1.35, 0.8], [0, 0.95, 0], 60], 'm2-fronte': [[1.9, 1.8, 2.7], [0, 2.4, 0], 70], 'm10': [[7, 2.2, 7.5], [0, 3.4, 0], 48] }
const BASSA = { 'cm50-punta': [[0.5, 0.75, 1.45], [0, 0.2, 0.7], 58], 'cm50-dietro': [[-0.55, 0.8, -1.4], [0, 0.2, -0.6], 58], 'm2-fronte': [[1.4, 1.4, 2], [0, 0.2, 0], 48], 'm10': [[6.5, 2.4, 7.5], [0, 0.3, 0], 20] }
/** nome: [da dove viene, camere] */
const OGGETTI = {
  'gatto-pista': [{ mezzo: 'gatto0' }, GATTO], 'gatto-verricello': [{ mezzo: 'gatto1' }, GATTO], 'gatto-navetta': [{ mezzo: 'gatto2' }, GATTO],
  'moto-soccorso': [{ serie: 'motoslitta' }, MOTO], 'moto-sportiva': [{ serie: 'slitta-sportiva0' }, MOTO], 'moto-montagna': [{ serie: 'slitta-montagna0' }, MOTO], 'moto-carabinieri': [{ pattuglia: 1 }, MOTO],
  'auto-compatta': [{ auto: 0 }, AUTO], 'auto-due-volumi': [{ auto: 1 }, AUTO], 'auto-berlina': [{ auto: 2 }, AUTO], 'auto-familiare': [{ auto: 3 }, AUTO], 'auto-pickup': [{ auto: 6 }, AUTO], 'auto-fuoristrada': [{ auto: 7 }, AUTO], 'auto-suv': [{ auto: 4 }, AUTO], 'auto-furgoncino': [{ auto: 5 }, AUTO],
  'cannone-nuovo': [{ serie: 'ventolaNuova' }, VENTOLA], 'cannone-vecchio': [{ serie: 'ventola' }, VENTOLA], 'lancia-nuova': [{ serie: 'lanciaNuova' }, LANCIA], 'lancia-vecchia': [{ serie: 'lancia' }, LANCIA],
  akja: [{ serie: 'akja' }, BASSA], slittino: [{ serie: 'slittino' }, BASSA],
}
const GUIDE = ['guida-gatto', 'guida-moto', 'memoria'], nomi = chiesti.length ? chiesti : [...Object.keys(OGGETTI), 'guida-gatto', 'guida-moto'] // memoria: giri fra gli stessi posti, si chiede per nome
for (const n of nomi) if (!OGGETTI[n] && !GUIDE.includes(n)) { console.error('Oggetto sconosciuto', n); process.exit(2) }
const cartella = `${E.USCITE ?? 'prove/uscite/spigolo'}/mezzi-${versione}`, t0 = Date.now(), errori = [], misure = {}, manca = []; mkdirSync(cartella, { recursive: true })
if (!E.GRUPPO) { // chi guida la prova: un processo per gruppo, fino a tre tentativi, l'ultimo a qualità alta
  const quante = (n) => (OGGETTI[n] ? Object.keys(OGGETTI[n][1]).length : n === 'memoria' ? 1 : 5), tutto = { versione, secondi: 0, manca: [], errori: [], livelli: {}, misure: {} }; let restano = nomi, c = 0
  for (const [giro, livello] of [E.LIVELLO ?? 'ultra', E.LIVELLO ?? 'ultra', 'alta'].entries()) {
    const da = restano, passo = giro ? 1 : +E.PASSO || 3; restano = []
    for (let i = 0; i < da.length; i += passo) {
      if (Date.now() - t0 > (+E.MINUTI || 38) * 60e3) { restano.push(...da.slice(i)); break } // il Mac chiude a 50 minuti: meglio fermarsi prima e dire che cosa manca
      const g = da.slice(i, i + passo), f = `${cartella}/gruppo-${c++}.json`; spawnSync(process.execPath, [process.argv[1], versione, ...g], { stdio: 'inherit', timeout: g.includes('memoria') ? 1080000 : 420000, env: { ...E, GRUPPO: f, LIVELLO: livello } })
      const q = existsSync(f) ? JSON.parse(readFileSync(f)) : { misure: {}, manca: [], errori: ['gruppo senza esito: ' + g] }; rmSync(f, { force: true }); for (const k of Object.keys(q.misure)) if (k !== 'modelli' && k !== 'pattini') tutto.livelli[k] = livello
      Object.assign(tutto.misure, q.misure); tutto.errori.push(...q.errori.map((e) => `[tentativo ${giro + 1}: ${g}] ${e}`)); for (const n of g) { const no = q.manca.find((m) => m.split(':')[0] === n); if (no) tutto.manca.push(no); else if (Object.keys(tutto.misure).filter((k) => k.startsWith(n + '-')).length < quante(n)) restano.push(n) }
    }
    if (!restano.length || Date.now() - t0 > (+E.MINUTI || 38) * 60e3) break; console.log(`tentativo ${giro + 1}: da rifare ${restano.join(', ')}`)
  }
  tutto.manca.push(...restano.map((n) => n + ':foto nere')); tutto.secondi = (Date.now() - t0) / 1000; writeFileSync(`${cartella}/misure.json`, JSON.stringify(tutto, null, 1)); console.log(`${Object.keys(tutto.livelli).length} foto buone in ${tutto.secondi.toFixed(0)} s · mancano: ${tutto.manca.join(', ') || 'niente'}`)
  const gravi = tutto.errori.filter((e) => !/Metal command buffer|foto nera/.test(e)); if (tutto.errori.length) console.error([...new Set(tutto.errori)].slice(0, 14).join('\n')); process.exit(tutto.manca.length || gravi.length ? 1 : 0)
}
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 300000, args: [...(nomi.includes('memoria') ? ['--js-flags=--expose-gc'] : []), '--no-sandbox', '--use-angle=' + (E.ANGOLO ?? 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); p.setDefaultTimeout(240000); p.setDefaultNavigationTimeout(240000); await p.setViewport({ width: +(E.L ?? 1280), height: +(E.A ?? 720) })
  p.on('pageerror', (e) => errori.push(String(e.stack ?? e.message).slice(0, 400))); p.on('console', (m) => { if (/GL_INVALID|shader error|VALIDATE_STATUS|\[(macchine|sostanze|armi)\]|^CICLO/i.test(m.text())) errori.push(m.text().slice(0, 400)) })
  if (nomi.includes('memoria')) await p.evaluateOnNewDocument(() => { // quanto c'è davvero sulla scheda: byte vivi di vertici e trame, e chi li ha chiesti
    // Ogni geometria e ogni trama di three.js con chi l'ha creata: three dà il numero con defineProperty, lì si legge la pila.
    const O = window.__opere = new Set(), morte = new FinalizationRegistry((q) => { q.morta = true }), def = Object.defineProperty, DI = new WeakMap(); let agganciato = false
    // il disegnatore si mette in ascolto di 'dispose' quando carica un pezzo e smette quando lo libera: q.su dice se è ancora nel suo conto, anche se il pezzo muore fra due conti
    const pila = () => (new Error().stack ?? '').split('\n').filter((r) => /\/src\//.test(r)).slice(0, 2).map((r) => r.replace(/^\s*at\s+/, '').replace(/\(?https?:.*\/src\//, '').replace(/\?[^:]*/, '').replace(')', '')).join(' < '), aggancia = (o) => { let P = o; while (P && !Object.hasOwn(P, 'addEventListener')) P = Object.getPrototypeOf(P); if (!P) return; agganciato = true; const piu = P.addEventListener, meno = P.removeEventListener; P.addEventListener = function (t, f) { const q = t === 'dispose' && DI.get(this); if (q && !this.hasEventListener(t, f)) { q.ascolta++; if (q.liberata) { Error.stackTraceLimit = 30; q.ripresa = pila() } } return piu.call(this, t, f) }; P.removeEventListener = function (t, f) { const q = t === 'dispose' && DI.get(this); if (q && this.hasEventListener(t, f)) { q.ascolta--; q.liberata = true } return meno.call(this, t, f) } }
    Object.defineProperty = function (o, k, d) { if (k === 'id' && o && (o.isBufferGeometry || o.isTexture)) { Error.stackTraceLimit = 30; const chi = (new Error().stack ?? '').split('\n').filter((r) => /\/src\//.test(r)).slice(0, 3).map((r) => r.replace(/^\s*at\s+/, '').replace(/\(?https?:.*\/src\//, '').replace(/\?[^:]*/, '').replace(')', '')).join(' < ') || 'three', q = { t: o.isTexture ? 'trama' : 'forma', chi, r: new WeakRef(o), ascolta: 0 }; if (!agganciato) aggancia(o); DI.set(o, q); O.add(q); morte.register(o, q) } return def.call(Object, o, k, d) }
    const W = WebGL2RenderingContext.prototype, G = window.__gpu = { vertici: 0, n: 0 }, B = new WeakMap(), ora = {}, via = new FinalizationRegistry((q) => { if (!q.via) { G.vertici -= q.n; G.n-- } }) // byte vivi davvero: scende anche quando il browser raccoglie da solo
    const lega = W.bindBuffer, dati = W.bufferData, leva = W.deleteBuffer; W.bindBuffer = function (t, b) { ora[t] = b; return lega.call(this, t, b) }; W.bufferData = function (...a) { const b = ora[a[0]]; if (b) { const n = typeof a[1] === 'number' ? a[1] : a[1]?.byteLength ?? 0; let q = B.get(b); if (!q) { B.set(b, q = { n: 0 }); G.n++; via.register(b, q) } G.vertici += n - q.n; q.n = n } return dati.apply(this, a) }; W.deleteBuffer = function (b) { const q = b && B.get(b); if (q && !q.via) { q.via = true; G.vertici -= q.n; G.n-- } return leva.call(this, b) }
    /** scene: dove si guarda se un oggetto è ancora usato. */
    window.__conto = (r, scene) => {
      const usa = new Set(), P = r.properties, mat = (m) => { if (!m || usa.has(m)) return; usa.add(m); for (const v of [...Object.values(m), ...Object.values(m.uniforms ?? {}).map((u) => u?.value), ...Object.values(P.get(m).uniforms ?? {}).map((u) => u?.value)]) for (const t of [v].flat()) if (t?.isTexture) usa.add(t) }
      for (const s of scene) { for (const t of [s.background, s.environment]) if (t?.isTexture) usa.add(t); s.traverse((o) => { if (o.geometry) usa.add(o.geometry); for (const m of [o.material, o.customDepthMaterial].flat()) mat(m); if (o.skeleton?.boneTexture) usa.add(o.skeleton.boneTexture); for (const t of [o.instanceTexture, o.morphTexture, o._matricesTexture, o._indirectTexture, o._colorsTexture]) if (t) usa.add(t) }) }
      const per = {}, tot = { forma: [0, 0, 0], trama: [0, 0, 0] }; let mbT = 0; const riprese = {} // riprese: tornate nel conto dopo essere state liberate, e da chi · [in scena, tenute fuori scena, buttate senza liberarle]
      for (const q of O) { const o = q.r.deref(); if (!o && !q.ascolta) { O.delete(q); continue } if (!q.ascolta) continue; if (o) { if (q.t === 'trama') { const I = o.image, a = Array.isArray(I) ? I[0] : I, d = o.type === 1015 ? 16 : o.type === 1016 ? 8 : o.format === 1028 ? 1 : 4; q.mb = (a?.width ?? 0) * (a?.height ?? 0) * (a?.depth ?? 1) * d * (Array.isArray(I) ? I.length : 1) * (o.generateMipmaps || o.mipmaps?.length ? 4 / 3 : 1) / 2 ** 20 } if (!q.nome) q.nome = q.t === 'trama' ? `${o.constructor.name} ${o.image?.width ?? '?'}x${o.image?.height ?? '?'}` : `${o.name || o.type} ${Object.keys(o.attributes ?? {}).join('.')}`.slice(0, 90) } const i = o ? (usa.has(o) ? 0 : 1) : 2; tot[q.t][i]++; const v = (per[`${q.t}|${q.chi}`] ??= { n: [0, 0, 0], es: q.nome, mb: 0 }); v.n[i]++; v.es ??= q.nome; if (q.ripresa) { const k = q.t + ' ' + q.ripresa; riprese[k] = (riprese[k] ?? 0) + 1 } if (o && q.mb) { v.mb += q.mb; mbT += q.mb } }
      return { geometrie: r.info.memory.geometries, texture: r.info.memory.textures, formeScena: tot.forma[0], formeFuori: tot.forma[1], formePerse: tot.forma[2], trameScena: tot.trama[0], trameFuori: tot.trama[1], tramePerse: tot.trama[2], mbTrame: +mbT.toFixed(0), mbVertici: +(G.vertici / 2 ** 20).toFixed(0), buffer: G.n, riprese, per }
    }
  })
  await p.evaluateOnNewDocument(() => {
    let s = 127; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647
    const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => { if (f.name === 'ciclo') { window.__ciclo = f; if (window.__fermo) return 0 } return raf(f) }
  })
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`); await p.waitForFunction('document.body.dataset.vivo')
  await p.evaluate((livello) => { try { __s.io.attrezzo = 'sci' } catch { /* versione vecchia */ } __s.scena.scegli(livello); __s.scena.bloccaQualita = true; document.querySelector('#aperta').click() }, E.LIVELLO ?? 'ultra')
  await p.waitForFunction("document.body.dataset.schermo === 'scelta'"); await p.evaluate(() => { [...document.querySelectorAll('.pezzo')][1].click(); setTimeout(() => document.querySelector('.via-s').click(), 300) })
  await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.gente?.pronti && !document.body.classList.contains('sipario')"); console.log(`avvio ${((Date.now() - t0) / 1000).toFixed(0)} s`)
  await p.evaluate(async () => {
    const S = __s.S, sc = __s.scena, M = sc.ap, d = S.d, X = S.R.extra; S.passi = null; sc.bloccaQualita = true; window.__fermo = true; await new Promise((r) => setTimeout(r, 150))
    try { X.gare.tregua = X.giochi.percorsi.tregua = 1e9; if (X.vivi) X.vivi.tregua = 1e9 } catch { /* non c'è */ }
    M.cielo.ora(11, 0); M.cielo.meteo('sereno', 0); document.body.classList.add('fotografia')
    const { scorta } = await import('/src/scorta.js'), SC = scorta(M.scena), T = window.T = { S, sc, M, d, SC, L: { x: 0, y: 0 }, fissa: null }; let ora = performance.now() + 100
    const leggi = __s.comandi.leggi.bind(__s.comandi); __s.comandi.leggi = (q, dt) => { const t = __s.comandi.tasti; t.clear(); if (T.L.y > 0.3) t.add('KeyW'); if (T.L.x > 0.3) t.add('KeyD'); return leggi(q, dt) }
    const guarda = sc.c.lookAt.bind(sc.c); sc.c.lookAt = (...a) => { if (!T.fissa) return guarda(...a); sc.c.position.set(...T.fissa.da); sc.c.up.set(0, 1, 0); if (sc.c.fov !== T.fissa.fov || sc.c.near !== 0.05) { sc.c.fov = T.fissa.fov; sc.c.near = 0.05; sc.c.updateProjectionMatrix() } guarda(...T.fissa.a) }
    T.passo = () => { ora += 1000 / 30; try { __ciclo(ora) } catch (e) { if (!T.rotto) { T.rotto = 1; console.error('CICLO ' + e.stack) } } }
    T.muto = async (n, basta) => { const q = sc.disegna; sc.disegna = () => {}; try { for (let i = 0; i < n; i++) { T.passo(); if (i % 3 === 0) await new Promise((r) => setTimeout(r, 0)); if (basta?.(i)) return i } } finally { sc.disegna = q } return n }
    T.metti = (x, z, r) => { d.caduta = null; S.giro.vai(x, z, r); d.v = 0; sc.salta = true; sc.trAp?.azzera(); M.prepara(x, z) }
    /** La posa di un oggetto: origine, davanti e sinistra già sul pendio. */
    const posa = (x, y, z, giro) => { const s = Math.sin(giro), c = Math.cos(giro), e = 0.9, gx = (M.altezza(x + e, z) - M.altezza(x - e, z)) / 1.8, gz = (M.altezza(x, z + e) - M.altezza(x, z - e)) / 1.8; return { x, z, giro, punto: ([a, h, v]) => { const X = x + a * c + v * s, Z = z - a * s + v * c; return [X, y + h + (X - x) * gx * 0.9 + (Z - z) * gz * 0.9, Z] } } }
    T.trova = (o) => {
      if (o.mezzo) { const q = M.mezzi.lista.find((q) => q.nome === o.mezzo); return q && posa(q.x, M.altezza(q.x, q.z), q.z, q.giro) }
      if (o.serie) { const L = SC.serie.get(o.serie)?.lista.filter((e) => e.acceso); const e = L?.[0]; return e && posa(e.x, e.y, e.z, e.giro) }
      if (o.auto !== undefined) { const p = M.paese.macchine.posti.find((p) => p.k === o.auto && !p.chi); if (!p) return null; const e = p.m.elements; return posa(e[12], e[13], e[14], Math.atan2(e[8], e[10])) }
      if (o.pattuglia) { const q = S.gente.percorsi.filter((o) => o.lunga > 500)[0], [x, z] = q.p(220), [u, w] = q.p(224), yaw = Math.atan2(u - x, w - z); T.moto?.togli(); T.moto = new T.Motoslitta(M.scena, (a, b) => M.altezza(a, b)); T.moto.passo(1 / 30, { x, z, yaw, v: 0, curva: 0 }); return posa(x, M.altezza(x, z), z, yaw) }
    }
    T.calma = () => { if (sc.guardia && !sc.guardia.libera) { T.zitta = 0; return false } if (T.auto && !M.paese.macchine.maglie) return false; return (T.zitta = (T.zitta ?? 0) + 1) > 4 }
    T.Motoslitta = (await import('/src/mezzi.js')).Motoslitta
    /** Si va all'oggetto: chi gioca sta qualche metro dietro la camera, poi si aspetta che la scorta abbia finito di costruire. */
    T.vai = async (q, da) => { const v = q.punto(da), dx = v[0] - q.x, dz = v[2] - q.z, l = Math.hypot(dx, dz) || 1, k = (l + 3) / l; T.metti(q.x + dx * k, q.z + dz * k, Math.atan2(-dx, dz)); d.v = 0; let calmi = 0; return T.muto(420, (i) => { d.v = 0; calmi = SC.coda ? 0 : calmi + 1; return i > 12 && calmi > 8 }) }
    T.scatta = async (n = 3) => { for (let i = 0; i < n; i++) { d.v = 0; T.passo(); await new Promise((r) => setTimeout(r, 15)) } for (let i = 0; i < 150 && !T.calma(); i++) { d.v = 0; T.passo(); await new Promise((r) => setTimeout(r, 25)) } /* la guardia prepara un programma per fotogramma: prima di allora i pezzi nuovi mancano */ sc.disegna(0); const I = sc.r.info, jpg = sc.r.domElement.toDataURL('image/jpeg', 0.92), k = document.createElement('canvas'); k.width = 32; k.height = 18; const x = k.getContext('2d'); x.drawImage(sc.r.domElement, 0, 0, 32, 18); const v = x.getImageData(0, 0, 32, 18).data; let luce = 0; for (let i = 0; i < v.length; i += 4) luce = Math.max(luce, v[i], v[i + 1], v[i + 2]); return { jpg, nera: luce < 24 || sc.r.getContext().isContextLost(), triangoli: I.render.triangles, chiamate: I.render.calls, geometrie: I.memory.geometries, trame: I.memory.textures } }
  })
  const salva = (nome, r) => { if (r.nera) throw new Error('foto nera: ' + nome); delete r.nera; writeFileSync(`${cartella}/${nome}.jpg`, Buffer.from(r.jpg.split(',')[1], 'base64')); delete r.jpg; misure[nome] = r }
  // quanto pesano i modelli, senza disegnarli: triangoli per grado
  if (nomi.includes('gatto-pista')) misure.modelli = await p.evaluate(async () => {
    const { Banco } = await import('/src/banco.js'), m = await import('/src/macchine.js'), c = await import('/src/cannoni.js'), s = await import('/src/slitte.js'), g = await import('/src/gatti.js'), out = {}
    for (const [n, fa] of Object.entries({ gatto: (B) => g.gatto(B), verricello: (B) => g.gatto(B, 'verricello'), navetta: (B) => g.gatto(B, 'navetta'), motoslitta: (B) => m.motoslitta(B), sportiva: (B) => s.slitta(B, 'sportiva'), montagna: (B) => s.slitta(B, 'montagna'), cannone: (B) => c.ventola(B), 'cannone-vecchio': (B) => m.ventola(B), lancia: (B) => c.lancia(B), 'lancia-vecchia': (B) => m.lancia(B), akja: (B) => m.akja(B), slittino: (B) => m.slittino(B) })) {
      out[n] = [2, 1, 0].map((grado) => { const B = new Banco(grado); try { for (const _ of fa(B) ?? []); return { triangoli: B.k / 3, vertici: B.n } } catch (e) { return String(e) } }) }
    return out
  })
  if (nomi.includes('moto-soccorso')) { misure.pattini = await p.evaluate(async () => { // quanto la neve disegnata sta sopra la base della moto, sotto i pattini: raggi sui triangoli veri
    const { Raycaster, Vector3 } = await import('/@id/three'), q = T.SC.serie.get('motoslitta').lista[0]; T.metti(q.x + 4, q.z + 4, 0); await T.muto(200); const R = new Raycaster(), giu = new Vector3(0, -1, 0), s = Math.sin(q.giro), c = Math.cos(q.giro), L = [...T.M.tasselli.values()].filter((o) => o.visible), e = 0.9, gx = (T.M.altezza(q.x + e, q.z) - T.M.altezza(q.x - e, q.z)) / 1.8, gz = (T.M.altezza(q.x, q.z + e) - T.M.altezza(q.x, q.z - e)) / 1.8
    return [[-0.56, 0.4], [0.56, 0.4], [-0.56, 0.8], [0.56, 0.8], [-0.56, 1.1], [0.56, 1.1], [0, 0], [0, -1.1]].map(([a, b]) => { const dx = a * c + b * s, dz = -a * s + b * c; R.set(new Vector3(q.x + dx, q.y + 30, q.z + dz), giu); const k = R.intersectObjects(L, false)[0]; return [a, b, k && +(k.point.y - q.y - dx * gx - dz * gz).toFixed(3), +(T.M.altezza(q.x + dx, q.z + dz) - q.y - dx * gx - dz * gz).toFixed(3), k?.object.userData.n] }) }).catch((e) => String(e)); console.log('pattini [di fianco, avanti, neve disegnata, calcolata, finezza]', JSON.stringify(misure.pattini)) }
  for (const n of nomi.filter((n) => OGGETTI[n])) {
    const [dove, camere] = OGGETTI[n], t = Date.now(); let prima = true
    for (const [vista, [da, a, fov]] of Object.entries(camere)) {
      const r = await p.evaluate(async (dove, da, a, fov, nuovo) => {
        if (nuovo) { T.ora = T.trova(dove); T.auto = dove.auto !== undefined } const q = T.ora; if (!q) return null; const A = q.punto(da), B = q.punto(a); A[1] = Math.max(A[1], T.M.altezza(A[0], A[2]) + 0.18); T.fissa = { da: A, a: B, fov }; const passi = await T.vai(q, da); return { passi, ...await T.scatta(nuovo ? 6 : 3) }
      }, dove, da, a, fov, prima); prima = false
      if (!r) { manca.push(n); break } salva(`${n}-${vista}`, r)
    }
    console.log(n, `${((Date.now() - t) / 1000).toFixed(1)} s`)
  }
  if (nomi.includes('memoria')) { // stessi tre posti: 3 giri con la gente viva, 5 con gente e traffico fermi, poi un minuto fermi con la gente viva. Quel che cresce ancora a gente ferma non è gente nuova
    await p.exposeFunction('__riga', (q) => console.log('conto', JSON.stringify(q))) // si scrive subito: se il tempo finisce i numeri fatti restano
    const giri = await p.evaluate(async (cura) => {
      const { M, S, sc } = T, R = S.gente.percorsi.filter((o) => o.lunga > 500), g = M.mezzi.lista.find((q) => q.nome === 'gatto0'), P = [[g.x + 9, g.z + 9], R[0].p(220), R[R.length - 1].p(200)], out = []; T.fissa = null; if (cura && !sc.anticipo) throw Error('manca anticipo')
      if (cura) { const A = sc.anticipo, passo = A.passo, cerca = A.cerca; A.cerca = function (scena, c) { cerca.call(this, scena, c); const di = new Map(); scena.traverse((o) => { if (o.geometry) di.set(o.geometry, o) }); for (const q of this.fila) q.o = di.get(q.g) } // la correzione proposta per src/anticipo.js: chi non è più in scena esce dalla fila
        A.passo = function (scena, ...q) { this.fila = this.fila.filter(({ g, o }) => { let p = o; while (p?.parent) p = p.parent; if (p === scena && o.geometry === g) return true; this.salite.delete(g); return false }); return passo.call(this, scena, ...q) } }
      const conta = async (dove) => { for (let i = 0; i < 3; i++) { window.gc?.(); await new Promise((r) => setTimeout(r, 60)) } const { per, ...c } = __conto(sc.r, [M.scena, sc.s].filter(Boolean)); out.push({ dove, ...c, per }); __riga({ dove, ...c }) }
      const gira = async () => { for (let k = 0; k < 8; k++) { T.metti(T.d.x, T.d.z, k * Math.PI / 4); T.d.v = 0; T.passo(); sc.disegna(0); await new Promise((r) => setTimeout(r, 20)) } }
      const giro = async (n) => { for (const [x, z] of P) { T.metti(x, z, 0); await T.muto(90); await gira() } await conta(n) }
      for (let n = 1; n <= 3; n++) await giro(`viva ${n}`)
      const pg = S.gente.passo, pp = M.paese.passa; S.gente.passo = () => null; M.paese.passa = () => {}; for (let n = 1; n <= 5; n++) await giro(`ferma ${n}`)
      S.gente.passo = pg; M.paese.passa = pp; for (let k = 1; k <= 2; k++) { await T.muto(900, () => { T.d.v = 0 }); await gira(); await conta(`fermo ${k * 30} s`) } return out
    }, E.CURA === '1')
    const cresce = (a, b) => Object.keys(b.per).map((k) => [k, b.per[k].n.map((n, i) => n - (a.per[k]?.n[i] ?? 0)), b.per[k].n, b.per[k].es, +(b.per[k].mb - (a.per[k]?.mb ?? 0)).toFixed(1)]).filter(([, d]) => d[0] + d[1] + d[2] > 0).sort((x, y) => (y[1][0] + y[1][1] + y[1][2]) - (x[1][0] + x[1][1] + x[1][2])).slice(0, 30)
    const V = Object.fromEntries(giri.map((q) => [q.dove, q])), G = { viva: cresce(V['viva 1'], V['viva 3']), ferma: cresce(V['ferma 2'], V['ferma 5']), fermo: cresce(V['ferma 5'], V['fermo 60 s']), fuori: Object.entries(V['fermo 60 s'].per).filter(([, v]) => v.n[1] + v.n[2] > 5).sort((a, b) => b[1].n[1] + b[1].n[2] - a[1].n[1] - a[1].n[2]).slice(0, 30).map(([k, v]) => [k, v.n, v.es]) }
    misure['memoria-giri'] = { giri: giri.map(({ per, ...q }) => q), ...G }; for (const [k, L] of Object.entries(G)) { console.log('==', k, k === 'fuori' ? '[in scena, fuori scena, buttate]' : 'crescita [in scena, fuori scena, buttate] · totale'); for (const q of L) console.log(JSON.stringify(q)) }
  }
  // alla guida: la camera del gioco, poi quello che si vede dal posto di guida
  for (const n of nomi.filter((n) => n.startsWith('guida-'))) {
    const ok = await p.evaluate(async (gatto) => {
      const { M, S, sc } = T, Z = M.mezzi, q = Z.lista.find((q) => (gatto ? q.nome === 'gatto0' : q.nome.startsWith('sportiva')) && !q.perso); if (!q) return false
      const o = S.gente.percorsi.filter((o) => o.lunga > 500)[0], [x, z] = o.p(gatto ? 200 : 260), [u, w] = o.p(gatto ? 204 : 264), r = Math.atan2(u - x, z - w); T.fissa = null; sc.c.near = 0.2; Z.sveglia(q); q.f.metti(x, z, r, 0); q.guidato = false; T.metti(x + Math.cos(r) * 2, z + Math.sin(r) * 2, r); await T.muto(12); Z.sali(q); await T.muto(110, () => Z.fase === 'guida'); await T.muto(20); T.L.y = 1; await T.muto(gatto ? 60 : 45); T.L.y = 0; T.q = q; return Z.fase
    }, n === 'guida-gatto'); if (ok !== 'guida') { manca.push(n + ':' + ok); continue }
    salva(`${n}-gioco`, await p.evaluate(() => T.scatta(5)))
    const V = n === 'guida-gatto' ? { posto: [[0, 2.36, 0.42], [0, 1.9, 2.4], 74], cruscotto: [[0.05, 2.25, 0.7], [0.3, 1.6, 1.35], 62], fianco: [[4.6, 2.2, 1.6], [0, 1.3, 0.3], 52], retro: [[-2.4, 2.4, -5.4], [0, 1.1, -1.4], 52] } : { posto: [[0, 1.52, -0.32], [0, 0.95, 1.3], 72], cruscotto: [[0.08, 1.42, -0.1], [0, 0.98, 0.32], 58], fianco: [[2.6, 1.1, 0.4], [0, 0.65, 0], 50], fronte: [[1.3, 1.1, 2.9], [0, 0.7, 0.2], 48] }
    for (const [v, [da, a, fov]] of Object.entries(V)) salva(`${n}-${v}`, await p.evaluate(async (da, a, fov, io) => {
      const g = T.q.visto.telaio, V3 = T.sc.c.position.constructor, w = (p) => g.localToWorld(new V3(...p)).toArray(); g.updateWorldMatrix(true, false); T.fissa = { da: w(da), a: w(a), fov }; const G = T.sc.tu.gruppo, f = G.onBeforeRender; if (io) G.scale.setScalar(0.001); try { return await T.scatta(2) } finally { G.scale.setScalar(1); G.onBeforeRender = f }
    }, da, a, fov, v === 'posto' || v === 'cruscotto'))
    await p.evaluate(async () => { T.M.mezzi.molla(); T.fissa = null; await T.muto(5) })
  }
} catch (e) { errori.push(String(e.stack ?? e).slice(0, 600)) } finally { await b.close() }
writeFileSync(E.GRUPPO, JSON.stringify({ manca, errori, misure }))
if (misure.modelli) console.table(Object.fromEntries(Object.entries(misure.modelli).map(([k, v]) => [k, Object.fromEntries(v.map((q, i) => ['grado ' + (2 - i), q.triangoli ?? q]))])))
