// Una partita sola con tutti i lavori insieme: PORTA=5410 USCITE=… node prove/spigolo-unito.mjs prima|dopo [tappa …]
// Si apre il gioco come lo apre chi gioca (non il giro dimostrativo) e si va avanti nella stessa pagina: quello che una tappa lascia in giro se lo trova la successiva.
// Tempo a passi esatti, tasti veri. Ogni tappa lascia un foglio (la camera di gioco, ogni tanto) e la pagina intera coi comandi nei momenti importanti.
// Foto nere: la pagina si riapre e la tappa si rifà, due volte al massimo; se resta nera si scrive.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { OROLOGIO } from './orologio.js'
const E = process.env, [versione, ...coda] = process.argv.slice(2); if (!['prima', 'dopo'].includes(versione)) { console.error('Uso: node prove/spigolo-unito.mjs prima|dopo [tappa …]'); process.exit(2) }
const cartella = `${E.USCITE ?? 'prove/uscite/spigolo'}/unito-${versione}`, t0 = Date.now(), esiti = {}, errori = []; mkdirSync(cartella, { recursive: true })
let b, p, tappa = 'avvio', server = null
// sul PC il server se lo apre da sé; sui Mac c'è già
if (!await fetch(`http://127.0.0.1:${E.PORTA ?? 5410}/`).then((r) => r.ok, () => false)) { const { createServer } = await import('vite'); server = await createServer({ optimizeDeps: { entries: ['index.html'] }, server: { port: +(E.PORTA ?? 5410), strictPort: true, host: '127.0.0.1', fs: { strict: false }, hmr: false, watch: null }, logLevel: 'error' }); await server.listen() }
const segna = (che) => { const q = `[${tappa}] ${che}`; if (!errori.includes(q) && errori.length < 80) errori.push(q) }
const scrivi = () => writeFileSync(`${cartella}/esiti.json`, JSON.stringify({ versione, secondi: Math.round((Date.now() - t0) / 1000), esiti, errori }, null, 1))
const pagina = async (n) => { await p.evaluate(async () => { if (window.T) { T.pronta(); await T.riposa(120) } }); writeFileSync(`${cartella}/${n}.jpg`, await p.screenshot({ type: 'jpeg', quality: 88 })) }

async function apri(prima) {
  await b?.close().catch(() => {}); b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--no-sandbox', '--enable-gpu', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist', '--mute-audio', '--autoplay-policy=no-user-gesture-required'] })
  p = await b.newPage(); p.setDefaultTimeout(300000); p.setDefaultNavigationTimeout(300000); await p.setViewport({ width: 1280, height: 720 })
  p.on('pageerror', (e) => segna('ERRORE ' + String(e.stack ?? e.message).split('\n').slice(0, 4).join(' | ').slice(0, 500)))
  p.on('console', (m) => { const t = m.text(); if (/Metal command buffer|CONTEXT_LOST/i.test(t)) return; if (m.type() === 'error' && !/Failed to load resource/.test(t) || /GL_INVALID|shader error|VALIDATE_STATUS/i.test(t)) segna('console ' + t.slice(0, 400)) })
  await p.evaluateOnNewDocument(OROLOGIO)
  await p.evaluateOnNewDocument(() => { let s = 4711; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; localStorage.setItem('spigolo', JSON.stringify({ pratico: true, scelto: true, modo: 'joystick', attrezzo: 'sci', monete: 120 })) })
  const da = Date.now(); await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`); await p.waitForFunction("window.__s?.scena?.mondo && document.body.dataset.vivo && document.body.dataset.schermo === 'casa'"); const casa = Date.now() - da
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
    T.nuovo = () => { const k = document.createElement('canvas'); k.width = 1920; k.height = 1440; T.k = k; T.max = 12; T.n = 0; T.nere = 0; T.fatti.length = T.salti.length = T.visti.length = 0; T.ora = 0; T.x = undefined }
    T.nera = () => { const k = document.createElement('canvas'); k.width = 32; k.height = 18; const x = k.getContext('2d'); x.drawImage(sc.r.domElement, 0, 0, 32, 18); const v = x.getImageData(0, 0, 32, 18).data; let l = 0; for (let i = 0; i < v.length; i += 4) l = Math.max(l, v[i], v[i + 1], v[i + 2]); return l < 14 || sc.r.getContext().isContextLost() }
    T.scritte = () => [...document.querySelectorAll('.cartello,.stampa,#avviso.su,#dialogo.su,#compito,#impresa.su,.fumetto,.tasto,#consiglio')].filter((e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 4 && r.height > 4 && s.visibility !== 'hidden' && +s.opacity > 0.3 && s.display !== 'none' })
    T.riposa = riposa; /** I modelli nuovi restano nascosti finché il gioco non ha disegnato qualche fotogramma vero: si aspetta che ci siano. */
    T.pronta = () => { unPasso(); for (let i = 0; i < 40 && sc.guardia && !sc.guardia.libera; i++) sc.disegna(0) }
    T.quadro = (nome = '') => { T.pronta(); if (T.nera()) T.nere++; if (T.n < (T.max ?? 12)) { const g = T.k.getContext('2d'), x = T.n % 3 * 640, y = Math.floor(T.n / 3) * 360; g.drawImage(sc.r.domElement, x, y, 640, 360); g.fillStyle = '#000a'; g.fillRect(x, y + 336, 640, 24); g.fillStyle = '#fff'; g.font = '600 15px sans-serif'; g.fillText(`${T.ora.toFixed(1)} s ${nome} v ${d.v.toFixed(1)}`, x + 8, y + 353); T.n++ } }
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
    // giro 0 = da dietro, 90 = dal fianco destro, 180 = davanti: attorno a dove guarda il corpo
    /** Da vicino, puntata sul viso vero: con gli sci la testa sta mezzo metro avanti ai piedi. */
    T.viso = (nome, giro, l = 1) => { const t = sc.tu, h = t.gruppo.localToWorld(t.testa.position.clone()), g = t.gruppo.position, r = Math.atan2(X.azione.armi.dir?.x ?? Math.sin(d.rotta), -(X.azione.armi.dir?.z ?? -Math.cos(d.rotta))), av = (h.x - g.x) * Math.sin(r) - (h.z - g.z) * Math.cos(r), y = h.y - M.altezza(g.x, g.z); T.foto(nome, giro, l, y + .1, y - .05, av) }
    T.foto = (nome, giro, l = 2.7, su = 1.25, alto = .95, avanti = 0) => { const A = X.azione; T.pronta(); /* un passo solo, poi si sposta la camera e si ridisegna senza far andare avanti il gioco */ const c = sc.c, k = { p: c.position.clone(), q: c.quaternion.clone(), f: c.fov, n: c.near }, H = sc.tu.atleta?.W?.Hips?.p, r = Math.atan2(A.armi.dir?.x ?? Math.sin(d.rotta), -(A.armi.dir?.z ?? -Math.cos(d.rotta))), a = r + Math.PI - giro * Math.PI / 180, y = M.altezza(d.x, d.z), g = sc.tu.gruppo.position
      const cx = g.x + Math.sin(r) * avanti, cz = g.z - Math.cos(r) * avanti, px = cx + Math.sin(a) * l, pz = cz - Math.cos(a) * l; c.position.set(px, Math.max(y + su, M.altezza(px, pz) + .25), pz); c.up.set(0, 1, 0); c.fov = 42; c.near = .05; c.lookAt(cx, M.altezza(cx, cz) + alto, cz); c.updateProjectionMatrix(); c.updateMatrixWorld(true); const pronta = T.pronta, O = A.armi.ottica, v = O?.visible; T.pronta = () => { if (sc.nitida) sc.nitida.vale = false; for (let i = 0; i < 6; i++) sc.ritrae() } /* come fa obiettivo.js: disegna() lasciava il quadro della camera di gioco */; if (O) O.visible = false; T.quadro(nome); T.pronta = pronta; if (O) O.visible = v
      c.position.copy(k.p); c.quaternion.copy(k.q); c.fov = k.f; c.near = k.n; c.updateProjectionMatrix(); c.updateMatrixWorld(true) }
    T.monete = () => T.X.segnali?.mucchio?.n.reduce((a, b) => a + b, 0) ?? null
    T.libera = async () => { T.giu.clear(); T.passo = null; X.azione.carabinieri.azzera(); X.azione.carabinieri.caccia.voci.length = 0; X.vivi?.H.interrompi?.(); if (M.mezzi?.q) { M.mezzi.q.f.v = 0; M.mezzi.scendi() } await T.va(1.5) }
    /** Solo il gesto: niente gare né percorsi che partono da sé (in gara le granate sono spente), e dai cubi niente armi. */
    T.soloGesti = async () => { await T.libera(); X.gare.lascia?.(); X.gare.tregua = 1e9; X.giochi.percorsi.lascia?.(); X.giochi.percorsi.tregua = 1e9; const C = X.giochi.cubi; if (C.armi) C.armi = { ...C.armi, trova: () => null }; if (C.ho) C.posa(); X.azione.armi.via?.(); await T.va(.5) }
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
const TAPPE = {
  /** Il fucile di precisione come lo usa chi gioca: giù dagli sci, in ginocchio, sdraiato, ottica, colpo, si striscia, ci si rialza. */
  cecchino: async () => {
    const r = await p.evaluate(async () => {
      const { X, S, d, M, sc } = T, A = X.azione, P = T.pista(), [x, z] = P.p(300), [u, w] = P.p(308); await T.metti(x, z, Math.atan2(u - x, z - w), 0); A.raccogli('cecchino', S, { avviso() {}, voce: { di() {} } }); await A.armi.gruppo?.userData.pronto; await T.va(1.5); M.pedone.scendi(); await T.va(2.5); T.quadro('a piedi')
      T.punta = async (si, s) => { si ? T.K.dita.add('mira') : T.K.dita.delete('mira'); await T.va(s) }; const o = { arma: A.armi.arma?.id, piedi: !!d.piedi }
      await T.tocca('KeyX', 0.1); await T.va(1); await T.punta(true, 1.2); o.ginocchio = M.pedone.postura.q; o.ottica1 = A.armi.ko; await T.punta(false, 1); T.quadro('in ginocchio')
      await T.tocca('KeyX', 0.6); await T.va(2); o.steso = M.pedone.postura.q; o.avviso = M.pedone.postura.avviso; T.quadro('sdraiato'); return o
    }); await pagina('cecchino-steso')
    await p.evaluate(async () => { T.K.dita.add('mira'); await T.va(1.6); T.quadro('ottica') }); await pagina('cecchino-ottica')
    return p.evaluate(async (r) => {
      const { X, d, M, vivo } = T, A = X.azione, n = A.armi.arma?.dentro; r.bimbi = 0; for (let i = 0; i < 24 && (A.armi.mirato?.fermo || !A.armi.mirato); i++) { r.bimbi++; await T.va(0.5) } /* un bambino nel mirino: non si spara, si aspetta che passi */ vivo.manda('comando', { che: 'spara', giu: true }); await T.va(0.15); vivo.manda('comando', { che: 'spara', giu: false }); T.quadro('colpo'); await T.va(0.7); T.quadro('otturatore'); r.sparato = n - A.armi.arma.dentro; await T.va(1.2); await T.punta(false, 1.5); T.quadro('riposa')
      const a = [d.x, d.z]; T.giu.add('KeyW'); await T.va(3); T.quadro('striscia'); T.giu.clear(); r.strisciati = +Math.hypot(d.x - a[0], d.z - a[1]).toFixed(1); await T.tocca('KeyX', 0.6); await T.va(3); T.quadro('in piedi'); r.su = M.pedone.postura.q
      A.raccogli('caccia', T.S, { avviso() {}, voce: { di() {} } }); await A.armi.gruppo?.userData.pronto; await T.va(1.5); await T.punta(true, 1.3); T.quadro('alla spalla'); await T.tocca('KeyC', 0.1); await T.va(0.8); r.occhi = A.armi.occ; T.quadro('con gli occhi'); await T.punta(false, 1); r.testa = T.sc.tu.testa.visible; T.quadro('dopo')
      return { ...r, ok: r.piedi && r.ginocchio === 1 && r.steso === 2 && r.sparato === 1 && r.strisciati > 0.8 && r.su === 0 && r.occhi === 1 && r.testa }
    }, r)
  },
  /** Come sta il corpo con ogni arma, a piedi, nel gioco vero: di fianco, da dietro e davanti; fermo, che cammina, in ginocchio e sdraiato. E mentre ricarica. Un foglio per arma: posa-cecchino, posa-pompa… */
  ...Object.fromEntries(['cecchino', 'caccia', 'doppietta', 'biathlon', 'pompa', 'mitraglietta', 'pistola', 'neve', 'vernice'].map((id) => ['posa-' + id, async () => p.evaluate(async (id) => {
    T.k.height = 1800; T.max = 15; const { X, S, d, M, sc } = T, A = X.azione, P = T.pista(), [x, z] = P.p(300), [u, w] = P.p(308); await T.metti(x, z, Math.atan2(u - x, z - w), 0); A.raccogli(id, S, { avviso() {}, voce: { di() {} } }); await A.armi.gruppo?.userData.pronto; await T.va(1.2); if (!d.piedi) { M.pedone.scendi(); await T.va(2.5) }
    const foto = (nome, ...q) => T.foto(id + ' ' + nome, ...q)
    const punta = async (si, s) => { si ? T.K.dita.add('mira') : T.K.dita.delete('mira'); await T.va(s) }, o = { arma: A.armi.arma?.id, piedi: !!d.piedi }
    for (let i = 0; i < 50 && (A.armi.cambio || A.armi.attesa > 0); i++) await T.va(.2) // la nuova arma prima esce dallo zaino
    foto('fermo dietro', 20); await punta(true, 1.3); foto('mira fianco', 90); foto('mira davanti', 150, 2.3, 1.45, 1.1); foto('mira sinistra', 270, 2.3, 1.45, 1.1); foto('mira spalla', 40, 1.5, 1.75, 1.3); await punta(false, .8)
    T.giu.add('KeyW'); await T.va(1.4); foto('cammina fianco', 90); T.giu.clear(); await T.va(.8)
    const { ARMI } = await import('/src/armi.js'), a = A.armi.arma, m = A.armi.maneggio; a.dentro = 0; a.colpi = Math.max(1, ARMI[id].colpi - 1); for (let i = 0; i < 60 && !A.armi.ric; i++) await T.va(.1); o.ricarica = !!A.armi.ric
    for (const [q, giro] of [[.3, 150], [.55, 110], [.8, 210]]) { for (let i = 0; i < 160 && A.armi.ric && m.t < q * A.armi.ric.S.durata; i++) await T.va(.05); foto('ricarica ' + q, giro, 1.9, 1.5, 1.1) } for (let i = 0; i < 200 && (A.armi.ric || A.armi.kr > 0); i++) await T.va(.1)
    await T.tocca('KeyX', .1); await T.va(1); await punta(true, 1.3); o.ginocchio = M.pedone.postura?.q; foto('ginocchio fianco', 90, 2.4, .9, .6); foto('ginocchio davanti', 145, 2.2, 1, .7); await punta(false, .8)
    await T.tocca('KeyX', .6); await T.va(2.6); o.steso = M.pedone.postura?.q; foto('steso fianco', 90, 2.7, .7, .2, -.2); await punta(true, 1.6); foto('steso mira fianco', 90, 2.7, .5, .2, -.2); foto('steso mira dietro', 20, 2.9, 1.3, .15, -.2); foto('steso mira davanti', 140, 2.2, .8, .2, .1); await punta(false, .8)
    await T.tocca('KeyX', .6); await T.va(2.5); o.su = M.pedone.postura?.q; return { ...o, ok: o.arma === id && o.piedi && o.ricarica && o.ginocchio === 1 && o.su === 0 }
  }, id)])),
  /** Lanciare e usare i premi, nel gioco vero: a piedi e con gli sci. Le foto si scattano quando il gesto è arrivato lì, non a secondi. */
  ...Object.fromEntries(['piedi', 'sci', 'tavola'].map((modo) => ['posa-lancio-' + modo, async () => p.evaluate(async (modo) => {
    T.k.height = 2160; T.max = 18; const { X, S, d, M } = T, A = X.azione, G = (A.crea(), A.granate), C = X.giochi.cubi, P = T.pista(), [x, z] = P.p(300), [u, w] = P.p(308), a = Math.atan2(u - x, z - w), zitto = { avviso() {}, voce: { di() {} } }, o = { ok: true }, male = (si, che) => { if (!si) { o.ok = false; (o.manca ??= []).push(che) } }
    await T.soloGesti(); d.attrezzo = modo === 'tavola' ? 'tavola' : 'sci'; await T.metti(x, z, a, 0); if (modo === 'piedi' && !d.piedi) { M.pedone.scendi(); await T.va(2.5) } const ferma = () => { if (modo !== 'piedi') d.v = Math.min(d.v, 1) }; T.passo = ferma
    const va = (s, basta) => T.va(s, { guida: ferma, basta }), foto = (n, giro, l = 2.5, su = 1.5, alto = 1.1) => T.foto(modo + ' ' + n, giro, l, su, alto), gesto = async (L, n) => { let h = 0; for (const [q, nome, giro] of [[L.ore.carico * .9, 'carica', 130], [L.ore.parte - .02, 'sta per partire', 110], [L.ore.parte + .12, 'finisce', 130]]) { for (let i = 0; i < 90 && L.attivo && L.u < q; i++) await va(1 / 60); if (L.attivo) { h++; foto(n + ' ' + nome, giro) } } return h }
    A.raccogli('granata', S, zitto); await va(2); foto('granata in mano', 140); const n0 = G.ho?.n; G.comando({ che: 'spara', giu: true }, true); await va(1 / 60); male(await gesto(G.gesto, 'granata') === 3, 'gesto della granata'); await va(1.2); male(G.ho && G.ho.n === n0 - 1, 'granata partita'); foto('dopo il lancio', 140)
    G.comando({ che: 'mira', giu: true, dx: 0, dy: 0 }, true); await va(.8); foto('mira', 20, 3.6, 2, 1.3); male(G.cerchio.visible, 'cerchio'); G.comando({ che: 'mira', giu: false }, true); await va(.5)
    G.comando({ che: 'spara', giu: true }, true); await va(.1); const n1 = G.ho.n; G.gesto.smetti(); await va(1); male(G.ho.n === n1, 'ripensata: resta in mano'); G.via(); await va(.6)
    C.dai('palla'); await va(.35); foto('palla, la pigia', 150, 1.9); await va(1.3); await T.tocca('KeyE', 1 / 60); male(await gesto(C.tiro, 'palla') >= 2, 'gesto della palla'); await va(1); C.posa(); await va(.5)
    C.dai('tazza'); await va(1.2); foto('tazza in mano', 150, 1.9); await T.tocca('KeyE', 1 / 60); for (let i = 0; i < 200 && C.sorsi.attivo && !(C.sorsi.su > .98 && C.sorsi.livello < .8); i++) await va(1 / 60); male(C.sorsi.attivo, 'beve'); await va(.1); for (const [n, g] of [['davanti', 150], ['da destra', 90], ['da sinistra', 250]]) T.viso(`${modo} beve ${n}`, g, 1.15); o.sorsi = C.sorsi.n; for (let i = 0; i < 400 && C.ho; i++) await va(1 / 30); male(!C.ho, 'finita'); await va(.5)
    C.dai('yeti'); await va(1); await T.tocca('KeyE', .25); await va(.15); foto('urlo', 155, 2.4); C.posa(); T.passo = null; await va(1); foto('di nuovo libero', 130); return o
  }, modo)])),
  /** Prendere un cubo e dei gettoni passando, a piedi e con gli sci: la foto quando la mano è quasi lì, quando prende e subito dopo. Poi le monete del baule. */
  ...Object.fromEntries(['piedi', 'sci'].map((modo) => ['posa-raccolta-' + modo, async () => p.evaluate(async (modo) => {
    T.k.height = 1440; T.max = 12; const { X, d, M } = T, C = X.giochi.cubi, R = C.coglie, o = { ok: true, prese: [] }, W = modo === 'piedi', v = W ? 1.5 : 7; await T.soloGesti()
    const P = T.pista(), prendi = async (nome, q, alto, presa, lato) => {
      const s = C.lista.includes(q) ? [q.tx, q.tz] : (() => { let best = 1e9, r = [0, -1]; for (let i = 0; i < P.lunga - 4; i += 4) { const [a, b] = P.p(i), l = Math.hypot(a - q.x, b - q.z); if (l < best) { best = l; const [u, w] = P.p(i + 4), n = Math.hypot(u - a, w - b) || 1; r = [(u - a) / n, (w - b) / n] } } return r })(), via = W ? 3.4 : 13, x = q.x - s[0] * via + s[1] * lato, z = q.z - s[1] * via - s[0] * lato, r = Math.atan2(s[0], -s[1])
      if (!W) d.attrezzo = 'sci'; if (!W && d.piedi) { M.pedone.monta?.(); d.piedi = null } await T.metti(x, z, r, W ? 0 : v); if (W && !d.piedi) { M.pedone.scendi(); await T.va(2); } d.x = x; d.z = z; if (W) M.pedone.yaw = r
      const E = { nome, k: 0, l: null }; let fase = 0, cadde = null; if (W) T.giu.add('KeyW'); for (let i = 0; i < 260 && fase < 3; i++) { await T.va(1 / 60, { guida: () => { if (W) M.pedone.yaw = r; else { d.v = v; d.rotta = r } } }); if (d.caduta && !cadde) { cadde = { i, metri: +Math.hypot(d.x - x, d.z - z).toFixed(1), v: +d.v.toFixed(1), aria: +(d.aria ?? 0) }; T.foto(`${modo} ${nome}: cade`, 145, 4, 2, 1) } const b = R.b[0].k > R.b[1].k ? R.b[0] : R.b[1]; E.k = Math.max(E.k, b.k); if (fase === 0 && b.k > .85) { fase = 1; T.foto(`${modo} ${nome}: ci arriva`, 145, 2.6, 1.5, 1) } if (fase === 1 && presa()) { fase = 2; E.l = +Math.hypot(q.x - d.x, q.z - d.z).toFixed(2); T.foto(`${modo} ${nome}: presa`, 145, 2.6, 1.5, 1) } else if (fase === 2) { await T.va(.1); fase = 3; T.foto(`${modo} ${nome}: dopo`, 200, 2.6, 1.5, 1) } } T.giu.clear(); o.prese.push(E); if (fase < 3) { o.ok = false; E.manca = 'fase ' + fase; E.caduto = d.caduta ? { causa: d.caduta.causa ?? null, t: +(d.caduta.t ?? 0).toFixed(1), cadde } : false; E.armi = +X.azione.armi.kk.toFixed(2); E.lontano = +Math.hypot(q.x - d.x, q.z - d.z).toFixed(1); E.dy = +((d.y ?? q.y) - q.y).toFixed(1) } d.caduta = null; if (C.ho) C.posa(); await T.va(.6) }
    for (const [i, lato] of [[0, 0], [1, .7]]) { const q = C.lista.filter((q) => !q.rotto)[i * 5]; await prendi('cubo', q, 1, () => !!q.rotto, lato) }
    const m = X.segnali.monete.filter((m) => !m.presa && !m.volo)[3]; if (m) await prendi('gettone', m, .9, () => !!m.presa, -.6)
    if (!W) { d.caduta = null; d.v = 0; await T.va(.5, { guida: () => { d.v = 0 } }) } const r = d.rotta; X.giochi.zampillo.parti([d.x + Math.sin(r) * 2.2, d.z - Math.cos(r) * 2.2, M.altezza(d.x + Math.sin(r) * 2.2, d.z - Math.cos(r) * 2.2) + .6]); for (const [s, n] of [[.9, 'arrivano'], [.35, 'nelle mani']]) { await T.va(s, { guida: () => { if (!W) d.v = 0 } }); T.foto(`${modo} baule: ${n}`, 150, 2.4, 1.6, 1) } o.conca = R.conca; o.caduto = !!d.caduta; if (!(R.conca > .9)) o.ok = false; return o
  }, modo)])),
  /** La merenda dallo zaino e lo zaino aperto da fermi, a piedi e con gli sci. */
  ...Object.fromEntries(['piedi', 'sci', 'tavola'].map((modo) => ['posa-zaino-' + modo, async () => p.evaluate(async (modo) => {
    T.k.height = 1440; T.max = 12; const { X, d, M, S } = T, { dentro } = await import('/src/sopravvivi.js'), W = dentro(), Z = W.zaino, W_ = modo === 'piedi', o = { ok: true }, P = T.pista(), [x, z] = P.p(300), [u, w] = P.p(308); await T.soloGesti()
    if (!W_) d.attrezzo = modo === 'tavola' ? 'tavola' : 'sci'; if (!W_ && d.piedi) { M.pedone.monta?.(); d.piedi = null } await T.metti(x, z, Math.atan2(u - x, z - w), 0); if (W_ && !d.piedi) { M.pedone.scendi(); await T.va(2.5) } const guida = () => { if (!W_) d.v = Math.min(d.v, 1) }, foto = (n, g, l = 2.2) => T.foto(`${modo} ${n}`, g, l, 1.6, 1.15)
    W.fiato.v.zaino = { panino: 1, thermos: 1 }; W.fiato.v.energia = .5; await T.va(.3, { guida }); for (const id of ['panino', 'thermos']) { o[id] = Z.apri(id); if (!o[id]) { o.ok = false; continue } for (const [t, n, g] of [[.45, 'pesca', 60], [1.3, 'primo morso', 150], [1.75, 'mastica', 150]]) { await T.va(3, { guida, basta: () => !Z.ora || Z.ora.t >= t }); foto(`${id}: ${n}`, g) } await T.va(14, { guida, basta: () => !Z.ora }); if (Z.ora) o.ok = false; await T.va(.5, { guida }) }
    W.fiato.v.zaino = { panino: 1, stecca: 1 }; d.v = 0; W.aperto.apri(S); await T.va(1.2, { guida: () => { if (!W_) d.v = 0 } }); o.aperto = W.aperto.attiva; { const tu = Z.tu, q = tu.gruppo.worldToLocal(tu.zaino.mano.getWorldPosition(tu.gruppo.position.clone())); o.mano = +q.distanceTo(tu.punti.manine[1]).toFixed(2); if (!(o.mano < .2)) o.ok = false } foto('zaino aperto, fruga', 40); foto('zaino aperto, davanti', 150); W.aperto.chiudi(true); await T.va(1, { guida }); foto('richiuso', 150); if (!o.aperto) o.ok = false; return o
  }, modo)])),
  /** Trenta secondi in pista, con le svolte. */
  discesa: async () => p.evaluate(async () => {
    const { d } = T, P = T.pista(); let s = 60; const [x, z] = P.p(s), [u, w] = P.p(s + 8); await T.metti(x, z, Math.atan2(u - x, z - w), 4); let max = 0
    await T.va(28, { ogni: 2.4, guida: () => { let m = 1e9; for (let q = s; q < s + 30 && q < P.lunga; q += 2) { const [a, c] = P.p(q), l = Math.hypot(a - d.x, c - d.z); if (l < m) { m = l; s = q } } const lato = Math.sin(T.ora * 0.9) * 5, [a, c] = P.p(Math.min(P.lunga - 1, s + 14)), [e, f] = P.p(Math.min(P.lunga, s + 15)), l = Math.hypot(e - a, f - c) || 1; T.verso(a - (f - c) / l * lato, c + (e - a) / l * lato, 15); max = Math.max(max, d.v) } }); T.giu.clear(); return { metri: Math.round(s - 60), max: +max.toFixed(1), ok: s > 160 }
  }),
  caduta: async () => {
    await p.evaluate(async () => { const P = T.pista(), [x, z] = P.p(300), [u, w] = P.p(308); await T.metti(x, z, Math.atan2(u - x, z - w), 12); T.giu.add('KeyW'); await T.va(0.8); const d = T.d; d.cade = true; d.immune = 0; d.caduta = { t: 0, causa: 'interno', lato: 1 }; d.eventi.push({ tipo: 'caduta', causa: 'interno' }); T.giu.clear(); await T.va(0.9, { ogni: 0.25, nome: 'cade' }) }); await pagina('caduta-1')
    return p.evaluate(async () => { const { d } = T, da = T.ora; await T.va(8, { ogni: 0.5, nome: 'a terra', basta: () => !d.caduta }); const su = +(T.ora - da + 0.9).toFixed(1); T.giu.add('KeyW'); await T.va(3, { ogni: 1, nome: 'riparte' }); T.giu.clear(); return { inPiediDopo: su, ripartito: +d.v.toFixed(1), ok: !d.caduta && d.v > 1.5 } })
  },
  rifugio: async () => {
    const r = await p.evaluate(async () => {
      const { S, X, d, M } = T, W = (await import('/src/sopravvivi.js')).dentro(); if (!W) return { manca: 'sopravvivi' }; T.W = W
      const q = W.posti.find((q) => /Kalcher/.test(q.nome)) ?? W.posti[0], _ = await T.daMonte(q.tu[0], q.tu[1], 9, 2)
      const entrato = await T.va(20, { ogni: 3, nome: 'arriva', guida: () => T.verso(q.tu[0], q.tu[1], 2.8), basta: () => W.locanda.attiva }); T.giu.clear(); if (!entrato) return { nome: q.nome, dove: T.dove(), lontano: +Math.hypot(d.x - q.tu[0], d.z - q.tu[1]).toFixed(1), qui: W.banco?.qui?.nome ?? null, accesa: W.accesa, puo: M.mezzi?.puo?.nome ?? null, ok: false }
      await T.va(8, { basta: () => W.locanda.fase === 'menu' }); T.quadro('menu'); return { nome: q.nome, fase: W.locanda.fase, ok: W.locanda.fase === 'menu' }
    }); await pagina('rifugio-menu'); if (!r.ok) return r
    await p.evaluate(async () => { const L = T.W.locanda, i = L.voci.findIndex((v) => v.prezzo && !v.caro && !v.pieno && !['esci', 'lavoro'].includes(v.id)); for (let k = 0; k < L.voci.length && L.i !== i; k++) await T.tocca('KeyN', 0.3); await T.tocca('KeyY'); await T.va(4, { ogni: 0.8, nome: 'servito' }) }); await pagina('rifugio-tavola')
    return { ...r, ...(await p.evaluate(async () => { const L = T.W.locanda, tutto = []; await T.va(45, { ogni: 6, nome: 'mangia', guida: () => { if (tutto.at(-1) !== L.fase) tutto.push(L.fase); if (L.fase === 'tavola' && Math.floor(T.ora * 2) % 2) T.vivo.manda('comando', { che: 'si', giu: true }) }, basta: () => L.fase === 'menu' && T.ora > 14 }); if (L.attiva) L.fase === 'menu' ? await T.tocca('KeyE') : L.esci(); await T.va(8, { basta: () => !L.attiva }); T.quadro('fuori'); return { fasi: tutto, uscito: !L.attiva, dopo: T.dove(), ok: !L.attiva && T.fatti.some((f) => f.t === 'acquisto') } })) }
  },
  dialogo: async () => {
    const r = await p.evaluate(async () => {
      const H = T.X.vivi.H, { d } = T, g = H.storia.datori.find((q) => q.storia); if (!g) return { manca: 'nessuno con una storia' }; T.g = g; T.X.vivi.tregua = 0; T.H = H; T.dette = []; await T.metti(g.x + g.tx * 5, g.z + g.tz * 5, Math.atan2(-g.tx, g.tz), 0); T.giu.clear(); T.giu.add('KeyS')
      await T.va(3, { ogni: 1, nome: 'arriva' }); T.giu.clear(); const attore = () => T.X.vivi.compagnia?.attori.get(H.storia.datori.find((q) => q === g)?.C.chi.id); for (const da = performance.now(); !attore()?.pronto && performance.now() - da < 45000;) { await T.va(0.2); await new Promise((q) => setTimeout(q, 100)) } T.attore = attore()?.pronto ?? null; await T.va(1); const prima = T.monete(); await T.tocca('KeyQ'); await T.va(1.6); T.quadro('parla'); return { monete: [prima, T.monete()], chi: g.M.id, lontano: +Math.hypot(g.x - d.x, g.z - d.z).toFixed(1), aperto: !!H.dialogo, attore: T.attore, dove: T.dove() }
    }); await pagina('dialogo-1'); if (!r.aperto) return { ...r, ok: false }
    const s = await p.evaluate(async () => { const { H } = T; let ultima = null, da = T.ora; const lunghe = []; await T.va(90, { ogni: 9, nome: 'parla', guida: () => { const R = H.dialogo?.riga; if (R !== ultima) { if (ultima) lunghe.push(+(T.ora - da).toFixed(1)); da = T.ora; ultima = R; if (R) T.dette.push(`${R.nome ?? R.chi}: ${R.testo}`) } }, basta: () => !H.dialogo || H.dialogo.scelta && H.dialogo.scelta.t > 0.8 }); return { lunghe, scelte: H.dialogo?.scelta?.opzioni.map((o) => o.parole) ?? null } }); await pagina('dialogo-scelta')
    return { ...r, ...s, ...(await p.evaluate(async () => { const { H } = T; for (let k = 0; k < 6 && H.dialogo; k++) { await T.va(90, { ogni: 9, nome: 'segue', guida: () => { const R = H.dialogo?.riga; if (R && R !== T.riga) { T.riga = R; T.dette.push(`${R.nome ?? R.chi}: ${R.testo}`) } }, basta: () => !H.dialogo || H.dialogo.scelta && H.dialogo.scelta.t > 0.8 }); if (H.dialogo?.scelta) await T.tocca('KeyY') } await T.va(3, { ogni: 1.4, nome: 'dopo' }); const o = H.storia.ora; return { dette: T.dette, missione: o?.M?.id ?? o?.id ?? null, compito: o?.t?.compito?.()?.testo ?? null, ok: !H.dialogo } })) }
  },
  furto: async () => {
    const r = await p.evaluate(async () => {
      const { M, sc, d } = T, tr = M.paese.traffico, mac = M.paese.macchine, Z = M.mezzi, V = sc.c.position.constructor; await T.libera(); T.X.vivi.H.storia.ora && T.X.vivi.H.storia.lascia?.(); await T.metti(256, -1340, 0); await T.va(12, { basta: () => mac.modelli && tr.auto.length > 1 }); if (!mac.modelli) return { manca: 'macchine' }
      M.pedone?.scendi?.(d.rotta); await T.va(4, { ogni: 2, nome: 'a piedi' }); let c = null; const G = Z.autisti?.auto, AU = (q) => { const si = !!G?.bordo(q.posa, q.seme, q); if (!si) T.protette = (T.protette ?? new Set()).add(q.seme); return si }; T.protette = null; await T.va(30, { basta: () => (c = tr.auto.filter((q) => q.posa?.m && !q.bus && AU(q) && Math.hypot(q.posa.m.elements[12] - d.x, q.posa.m.elements[14] - d.z) < 70).sort((a, b) => Math.hypot(a.posa.m.elements[12] - d.x, a.posa.m.elements[14] - d.z) - Math.hypot(b.posa.m.elements[12] - d.x, b.posa.m.elements[14] - d.z))[0]) }); if (!c) return { manca: 'nessuna auto vicina', auto: tr.auto.length }
      const vicino = () => { const w = new V(2.4, 0, -0.75).applyMatrix4(c.posa.m), a = new V(0, 0, -0.75).applyMatrix4(c.posa.m); d.x = w.x; d.z = w.z; d.y = c.posa.m.elements[13]; d.rotta = Math.atan2(a.x - w.x, w.z - a.z); if (M.pedone) M.pedone.yaw = d.rotta; M.pedone?.passi?.metti?.(M.pedone.stato()) }
      c.v = 0; c.trattenuta = true; vicino(); const visto = await T.va(14, { ogni: 2.5, nome: 'accanto', guida: () => { c.v = 0; const a = new V(0.9, 0, -0.75).applyMatrix4(c.posa.m), l = Math.hypot(a.x - d.x, a.z - d.z); if (l > 9) vicino(); if (M.pedone) M.pedone.yaw = Math.atan2(a.x - d.x, d.z - a.z); T.giu.clear(); if (l > 1.1) T.giu.add('KeyW') }, basta: () => Z.puo?.auto && Math.hypot(c.posa.m.elements[12] - d.x, c.posa.m.elements[14] - d.z) < 2.4 }); T.giu.clear(); await T.va(0.5, { guida: () => { c.v = 0 } }); T.c = c; let alti = 0, tutti = 0; for (const t of tr.tratti) for (const [a, h, e] of t.P) { tutti++; if (h - M.altezza(a, e) > 2.5) alti++ } const quote = { puntiAlti: alti, puntiStrada: tutti, d: d.y, passi: M.pedone?.neve?.(d.x, d.z), terreno: M.altezza(d.x, d.z), strada: G?.suolo(d.x, d.z), via: { ...G?.via(d.x, d.z) }, auto: c.posa.m.elements[13], figura: sc.tu.gruppo.position.y, piedi: sc.tu.piedi?.map?.((q) => +q.getWorldPosition(new V()).y.toFixed(2)) }; return { conBambini: T.protette?.size ?? 0, quote, montata: G?.cand?.montata ?? null, lavora: !!G?.cand?.lavoro, visto, scritta: Z.box?.textContent ?? '', serra: Z.puo?.serra ?? null }
    }); await pagina('furto-accanto'); if (!r.visto) return { ...r, ok: false }
    const s = await p.evaluate(async () => { const Z = T.M.mezzi; if (Z.puo.serra === 'chiusa') Z.puo.serra = 'aperta'; await T.tocca('KeyE'); const ok = await T.va(16, { ogni: 1.2, nome: 'furto', basta: () => Z.fase === 'guida' }); T.c.trattenuta = false; await T.va(0.6); return { alla_guida: ok, fase: Z.fase } }); await pagina('furto-guida')
    return { ...r, ...s, ...(await p.evaluate(async () => { const Z = T.M.mezzi; if (Z.fase !== 'guida') return { ok: false }; T.giu.add('KeyW'); let v = 0; await T.va(6, { ogni: 2, nome: 'guida', guida: () => { v = Math.max(v, Math.abs(Z.q?.f?.v ?? 0)) } }); T.giu.clear(); T.giu.add('KeyS'); await T.va(3, { basta: () => Math.abs(Z.q?.f?.v ?? 0) < 0.4 }); T.giu.clear(); const C = T.X.azione.carabinieri.caccia; return { v: +v.toFixed(1), stelle: C.stelle, ok: v > 3 } })) }
  },
  /** Dopo il furto, senza ripulire: chi ha rubato l'auto viene fermato davvero. */
  arresto: async () => {
    const r = await p.evaluate(async () => {
      const { d, X, M } = T, C = X.azione.carabinieri, Z = M.mezzi, prima = { stelle: C.caccia.stelle, stato: C.caccia.stato }; if (Z.q) { Z.q.f.v = 0; await T.tocca('KeyE'); await T.va(4, { basta: () => !Z.q && Z.fase !== 'guida' }) }
      const P = T.pista(), [x, z] = P.p(260), [u, w] = P.p(268); await T.metti(x, z, Math.atan2(u - x, z - w), 3); C.prepara(); await T.va(20, { basta: () => C.pronti }); if (!C.caccia.stelle) C.caccia.scalda({ x: d.x, z: d.z, peso: 1.2, tipo: 'auto' }); T.C = C; T.fasi = []
      const fx = Math.sin(d.rotta), fz = -Math.cos(d.rotta); for (let i = 0; i < 2; i++) C.caccia.unita.push({ tipo: 'sci', taglia: false, x: d.x - fx * (18 + 6 * i) - fz * (1.5 - 3 * i), z: d.z - fz * (18 + 6 * i) + fx * (1.5 - 3 * i), v: 7, yaw: Math.atan2(fx, fz), t: 0, fase: i, indole: 1, fiato: 40, attesa: 2, n: (C.caccia.contati = (C.caccia.contati ?? 0) + 1), vede: true, curva: 0 })
      const preso = await T.va(30, { ogni: 3, nome: 'inseguito', guida: () => { T.giu.clear(); T.giu.add('KeyS') }, basta: () => C.arresto || C.fermo?.q }); T.giu.clear(); await T.va(3); return { prima, preso, come: C.fermo?.q ? 'fermo' : C.arresto ? 'manette' : null, stelle: C.caccia.stelle, unita: C.caccia.unita.length }
    }); await pagina('arresto-1'); if (!r.preso) return { ...r, ok: false }
    const s = await p.evaluate(async () => {
      const { C } = T, dette = [], fasi = []; let ultima = null; const fine = await T.va(80, { ogni: 8, nome: 'fermo', guida: () => { const Q = C.fermo?.q, f = Q ? Q.fase : C.arresto ? 'manette' : 'libero', D = Q?.D; if (fasi.at(-1)?.[0] !== f) fasi.push([f, +T.ora.toFixed(1)]); if (D?.riga && D.riga !== ultima) { ultima = D.riga; if (D.riga.testo) dette.push(`${D.riga.nome}: ${D.riga.testo}`) } if (D?.scelta?.t > 1.4 && !D.scelta.detto) { D.scelta.detto = 1; for (const giu of [true, false]) T.vivo.manda('comando', { che: 'si', giu, dx: 0, dy: 0 }) } }, basta: () => !C.fermo?.q && !C.arresto }); await T.va(3); T.quadro('dopo'); return { finito: fine, fasi, dette }
    }); await pagina('arresto-dopo'); return { ...r, ...s, ...(await p.evaluate(async () => { T.giu.add('KeyW'); await T.va(4, { ogni: 2, nome: 'riparte' }); T.giu.clear(); return { dopo: T.dove(), libero: !T.C.arresto && !T.S.fermati, ok: !T.C.arresto && !T.S.fermati && T.d.v > 1 } })) }
  },
  acqua: async () => {
    await p.evaluate(async () => {
      const { M } = T, P = M.paesaggio, [cx, cz] = P.centro, [bx, bz] = [...P.contorno].sort((a, b) => Math.hypot(b[0] - cx, b[1] - cz) - Math.hypot(a[0] - cx, a[1] - cz))[0], r = Math.atan2(cx - bx, -(cz - bz)); await T.libera(); await T.metti(bx - Math.sin(r) * 14, bz + Math.cos(r) * 14, r, 9); T.riva = P
      T.giu.add('KeyW'); await T.va(5, { ogni: 1, nome: 'entra', basta: () => T.fatti.some((f) => f.che === 'riemerge') }); await T.va(0.5) }); await pagina('acqua-1')
    return p.evaluate(async () => { const { M, d } = T, P = M.paesaggio, Q = M.pedone; T.versoRiva = () => { if (!Q || !d.piedi) return; const [x, z] = [...P.contorno].sort((a, b) => Math.hypot(a[0] - d.x, a[1] - d.z) - Math.hypot(b[0] - d.x, b[1] - d.z))[0]; Q.yaw = Math.atan2(x - d.x, -(z - d.z)) }; T.giu.clear(); T.giu.add('KeyW'); await T.va(70, { ogni: 6.5, nome: 'nuota', guida: T.versoRiva, basta: () => T.fatti.some((f) => f.che === 'fuori') }); T.giu.clear(); await T.va(4, { ogni: 2, nome: 'gelo' }); const c = T.fatti.filter((f) => f.t === 'acqua').map((f) => f.che); return { fasi: c, dopo: T.dove(), ok: c.includes('fuori') || !d.piedi?.nuoto } })
  },
  /** Bagnati fradici si torna a sciare: niente deve restare acceso. */
  ancora: async () => { const r = await p.evaluate(async () => { const { d } = T, P = T.pista(), [x, z] = P.p(120), [u, w] = P.p(128); await T.libera(); await T.metti(x, z, Math.atan2(u - x, z - w), 5); if (d.piedi) { await T.tocca('KeyF'); await T.va(5, { basta: () => !d.piedi }) } T.giu.add('KeyW'); await T.va(8, { ogni: 1.5, nome: 'ancora' }); T.giu.clear(); return { monete: T.monete(), dopo: T.dove(), scritte: T.scritte().map((e) => e.textContent.trim().slice(0, 60)).filter(Boolean), ok: !d.piedi && d.v > 2 } }); await pagina('ancora'); return r },
  /** Dieci minuti di fila nella stessa pagina: piste diverse, cadute, seggiovie, passeggiate in paese, incontri e tempo che cambia da soli. Ogni mezzo minuto si pesa tutto: quello che cresce sempre è una perdita. */
  dieci: async () => {
    await p.evaluate(async () => { await T.libera(); const { M, X } = T; if (M.cielo) M.cielo.auto = true; for (const q of ['gare', 'vivi']) if (X[q]) X[q].tregua = 0; if (X.giochi?.percorsi) X.giochi.percorsi.tregua = 0; T.piste = T.S.gente.percorsi.filter((q) => q.lunga > 400); T.dialoghi = 0; T.eraD = null })
    const giri = []; for (let k = 0; k < 20; k++) giri.push(await p.evaluate(async (k) => {
      const { S, M, X, d, sc } = T, H = X.vivi.H, che = ['pista', 'caduta', 'seggiovia', 'paese'][k % 4], P = T.piste[k * 7 % T.piste.length], da = performance.now(), ora = T.ora; T.giu.clear(); T.salti.length = 0; let passi = 0, conti = 0
      const risponde = () => { passi++; const D = H.dialogo; if (D && D !== T.eraD) { T.dialoghi++; T.eraD = D } if (D?.scelta?.t > 0.6) H.comando('si') }
      if (d.piedi) { await T.tocca('KeyF'); await T.va(4, { basta: () => !d.piedi }) }
      if (che === 'pista' || che === 'caduta') {
        let s = 40; const [x, z] = P.p(s), [u, w] = P.p(s + 8); await T.metti(x, z, Math.atan2(u - x, z - w), 5)
        await T.va(30, { ogni: k < 12 ? 29 : 14, nome: `${k} ${che}`, guida: () => { risponde(); if (S.giro.salita || d.caduta) return; let m = 1e9; for (let q = s; q < s + 30 && q < P.lunga; q += 2) { const [a, c] = P.p(q), l = Math.hypot(a - d.x, c - d.z); if (l < m) { m = l; s = q } } const [a, c] = P.p(Math.min(P.lunga - 1, s + 14)); T.verso(a, c, 16); if (che === 'caduta' && passi === 480 && !d.aria) { d.immune = 0; d.cade = true; d.caduta = { t: 0, causa: 'interno', lato: 1 }; d.eventi.push({ tipo: 'caduta', causa: 'interno' }) } } })
      } else if (che === 'seggiovia') { const I = M.impianti[k * 3 % M.impianti.length]; S.giro.sali(I); await T.va(30, { ogni: 29, nome: `${k} ${I.nome}`.slice(0, 26), guida: risponde }) }
      else { await T.metti(256 - k, -1340 + k, 0); M.pedone?.scendi?.(d.rotta); T.giu.add('KeyW'); await T.va(30, { ogni: 29, nome: `${k} paese`, guida: () => { risponde(); if (M.pedone && passi % 240 === 0) M.pedone.yaw += 1.3 } }) }
      T.giu.clear(); const reali = performance.now() - da; sc.scenaAp.traverse(() => conti++); const I = sc.r.info, t0 = performance.now(); for (let i = 0; i < 20; i++) sc.disegna(1 / 60); const dis = (performance.now() - t0) / 20
      return { k, che, reali: +(reali / 1000).toFixed(0), sim: +(T.ora - ora).toFixed(0), disegna: +dis.toFixed(1), js: Math.round((performance.memory?.usedJSHeapSize ?? 0) / 1e6), geo: I.memory.geometries, tex: I.memory.textures, prog: I.programs.length, nodi: conti, dom: document.querySelectorAll('*').length, salti: T.salti.length, dialoghi: T.dialoghi, dove: T.dove(), scritte: T.scritte().map((e) => (e.id || e.className) + ':' + e.textContent.trim().slice(0, 40)).slice(0, 6), classi: document.body.className }
    }, k)), console.log('  dieci', JSON.stringify(giri.at(-1)))
    await pagina('dieci-fine'); const g = (q) => giri.map((o) => o[q]); return { minuti: +(g('sim').reduce((a, b) => a + b, 0) / 60).toFixed(1), js: g('js'), geo: g('geo'), tex: g('tex'), nodi: g('nodi'), dom: g('dom'), disegna: g('disegna'), dialoghi: giri.at(-1).dialoghi, ok: await p.evaluate(() => T.mai === 0 && Number.isFinite(T.d.x + T.d.z + T.d.v)) }
  },
}
const nomi = coda.length ? coda : Object.keys(TAPPE).filter((n) => !n.startsWith('posa-')); let male = 0
try {
  esiti.avvio = await apri(true); console.log('avvio', JSON.stringify(esiti.avvio))
  for (const n of nomi) for (let volta = 0; volta < 3; volta++) {
    tappa = n; const da = Date.now(); let r; try { await p.evaluate(() => T.nuovo()); r = await TAPPE[n]() } catch (e) { r = { ok: false, interrotta: String(e.message).slice(0, 400) } }
    const q = await p.evaluate(() => ({ nere: T.nere, quadri: T.n, persa: __s.scena.r.getContext().isContextLost(), salti: T.salti.slice(0, 12), numeriRotti: T.mai, fatti: T.fatti.slice(0, 40), foglio: T.k.toDataURL('image/jpeg', 0.86) })).catch(() => ({ persa: true, chiusa: true })); if (q.foglio) writeFileSync(`${cartella}/${n}-foglio.jpg`, Buffer.from(q.foglio.split(',')[1], 'base64')); delete q.foglio
    esiti[n] = { ...r, ...q, volta, secondi: Math.round((Date.now() - da) / 1000) }; scrivi(); console.log(n, JSON.stringify(esiti[n]).slice(0, 1500)); if (!q.persa && !q.nere) break
    if (volta < 2) { console.log(`${n}: grafica persa, si riapre`); await apri(false) } else segna('foto nere dopo tre volte')
  }
} catch (e) { segna('INTERROTTA ' + String(e.stack ?? e).slice(0, 600)) } finally { await b?.close().catch(() => {}); await server?.close() }
for (const n of nomi) if (!esiti[n]?.ok) { male++; console.log('NO', n) }
scrivi(); if (errori.length) console.error(errori.slice(0, 30).join('\n')); console.log(`${Math.round((Date.now() - t0) / 1000)} s · ${male} tappe non riuscite · ${errori.length} errori`); process.exit(male || errori.length ? 1 : 0)
