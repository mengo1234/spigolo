// La memoria JavaScript in una partita lunga, prima e dopo: solo la tappa «dieci» di spigolo-unito.mjs, più corta, pulendo prima di ogni misura, e alla fine chi tiene i dati nudi (prove/spigolo-memoria-lunga-dati.mjs).
// Da spigolo-unito.mjs: PORTA=5410 USCITE=… node prove/spigolo-unito.mjs prima|dopo [tappa …]
// Si apre il gioco come lo apre chi gioca (non il giro dimostrativo) e si va avanti nella stessa pagina: quello che una tappa lascia in giro se lo trova la successiva.
// Tempo a passi esatti, tasti veri. Ogni tappa lascia un foglio (la camera di gioco, ogni tanto) e la pagina intera coi comandi nei momenti importanti.
// Foto nere: la pagina si riapre e la tappa si rifà, due volte al massimo; se resta nera si scrive.
import puppeteer from 'puppeteer-core'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { OROLOGIO } from './orologio.js'
import { execSync } from 'node:child_process'
const dice = (...q) => console.log(((Date.now() - t0) / 1000).toFixed(1).padStart(7), ...q), macchina = () => { try { return execSync('sysctl -n vm.swapusage; memory_pressure -Q | tail -1', { encoding: 'utf8', timeout: 5000 }).trim().replace(/\s+/g, ' ') } catch { return '' } }
const DATI = readFileSync(new URL('./spigolo-memoria-lunga-dati.mjs', import.meta.url), 'utf8') + '\n__datiAvvia()\n//# sourceURL=dati45.js'
const E = process.env, [versione, ...coda] = process.argv.slice(2); if (!['prima', 'dopo'].includes(versione)) { console.error('Uso: node prove/spigolo-unito.mjs prima|dopo [tappa …]'); process.exit(2) }
const cartella = `${E.USCITE ?? 'prove/uscite/spigolo'}/memoria-${versione}`, t0 = Date.now(), esiti = {}, errori = []; mkdirSync(cartella, { recursive: true })
let b, p, tappa = 'avvio', server = null
// sul PC il server se lo apre da sé; sui Mac c'è già
if (!await fetch(`http://127.0.0.1:${E.PORTA ?? 5410}/`).then((r) => r.ok, () => false)) { const { createServer } = await import('vite'); server = await createServer({ server: { port: +(E.PORTA ?? 5410), strictPort: true, host: '127.0.0.1', fs: { strict: false }, hmr: false, watch: null }, logLevel: 'error' }); await server.listen() }
const segna = (che) => { const q = `[${tappa}] ${che}`; if (!errori.includes(q) && errori.length < 80) errori.push(q) }
const scrivi = () => writeFileSync(`${cartella}/esiti.json`, JSON.stringify({ versione, secondi: Math.round((Date.now() - t0) / 1000), esiti, errori }, null, 1))
const pagina = async (n) => { await p.evaluate(async () => { if (window.T) { T.pronta(); await T.riposa(120) } }); writeFileSync(`${cartella}/${n}.jpg`, await p.screenshot({ type: 'jpeg', quality: 88 })) }

async function apri(prima) {
  await b?.close().catch(() => {}); b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 1800000, args: ['--no-sandbox', '--enable-gpu', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist', '--mute-audio', '--autoplay-policy=no-user-gesture-required'] })
  p = await b.newPage(); p.setDefaultTimeout(+(E.PAZIENZA ?? 300) * 1000); p.setDefaultNavigationTimeout(300000); await p.setViewport({ width: +(E.LARGO ?? 1280), height: Math.round(+(E.LARGO ?? 1280) * 9 / 16) })
  p.on('pageerror', (e) => segna('ERRORE ' + String(e.stack ?? e.message).split('\n').slice(0, 4).join(' | ').slice(0, 500)))
  p.on('console', (m) => { const t = m.text(); if (/^SCHEDA|Metal command buffer|CONTEXT_LOST|scheda\]/i.test(t)) { dice('  >>', t.slice(0, 260)); return } if (m.type() === 'error' && !/Failed to load resource/.test(t) || /GL_INVALID|shader error|VALIDATE_STATUS/i.test(t)) segna('console ' + t.slice(0, 400)) })
  p.on('framenavigated', (f) => { if (f === p.mainFrame()) dice('  >> pagina aperta', f.url()) }); p.on('error', (e) => dice('  >> pagina caduta', e.message))
  await p.evaluateOnNewDocument(() => { for (const n of ['webglcontextlost', 'webglcontextrestored', 'webglcontextcreationerror']) document.addEventListener(n, (e) => console.log(`SCHEDA ${n} a ${(performance.now() / 1000).toFixed(1)} s, js ${Math.round(performance.memory.usedJSHeapSize / 1e6)} MB, ${e.statusMessage || 'nessun motivo'}`), true) })
  await p.evaluateOnNewDocument(DATI); await p.evaluateOnNewDocument(OROLOGIO)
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
const TAPPE = {
  dieci: async () => {
    await p.evaluate(async () => { await T.libera(); const { M, X } = T; if (M.cielo) M.cielo.auto = true; for (const q of ['gare', 'vivi']) if (X[q]) X[q].tregua = 0; if (X.giochi?.percorsi) X.giochi.percorsi.tregua = 0; T.piste = T.S.gente.percorsi.filter((q) => q.lunga > 400); T.dialoghi = 0; T.eraD = null })
    const giri = []; for (let k = 0; k < GIRI; k++) { giri.push(await p.evaluate(async (k) => {
      const { S, M, X, d, sc } = T, H = X.vivi.H, che = ['pista', 'caduta', 'seggiovia', 'paese'][k % 4], P = T.piste[k * 7 % T.piste.length], da = performance.now(), ora = T.ora; T.giu.clear(); T.salti.length = 0; let passi = 0, conti = 0
      const risponde = () => { passi++; const D = H.dialogo; if (D && D !== T.eraD) { T.dialoghi++; T.eraD = D } if (D?.scelta?.t > 0.6) H.comando('si') }
      if (d.piedi) { await T.tocca('KeyF'); await T.va(4, { basta: () => !d.piedi }) }
      if (che === 'pista' || che === 'caduta') {
        let s = 40; const [x, z] = P.p(s), [u, w] = P.p(s + 8); await T.metti(x, z, Math.atan2(u - x, z - w), 5)
        await T.va(30, { ogni: k < 12 ? 29 : 14, nome: `${k} ${che}`, guida: () => { risponde(); if (S.giro.salita || d.caduta) return; let m = 1e9; for (let q = s; q < s + 30 && q < P.lunga; q += 2) { const [a, c] = P.p(q), l = Math.hypot(a - d.x, c - d.z); if (l < m) { m = l; s = q } } const [a, c] = P.p(Math.min(P.lunga - 1, s + 14)); T.verso(a, c, 16); if (che === 'caduta' && passi === 480 && !d.aria) { d.immune = 0; d.cade = true; d.caduta = { t: 0, causa: 'interno', lato: 1 }; d.eventi.push({ tipo: 'caduta', causa: 'interno' }) } } })
      } else if (che === 'seggiovia') { const I = M.impianti[k * 3 % M.impianti.length]; S.giro.sali(I); await T.va(30, { ogni: 29, nome: `${k} ${I.nome}`.slice(0, 26), guida: risponde }) }
      else { await T.metti(256 - k, -1340 + k, 0); M.pedone?.scendi?.(d.rotta); T.giu.add('KeyW'); await T.va(30, { ogni: 29, nome: `${k} paese`, guida: () => { risponde(); if (M.pedone && passi % 240 === 0) M.pedone.yaw += 1.3 } }) }
      T.giu.clear(); const reali = performance.now() - da; sc.scenaAp.traverse(() => conti++); const I = sc.r.info, t0 = performance.now(); for (let i = 0; i < 2; i++) sc.disegna(1 / 60); const dis = (performance.now() - t0) / 2
      return { k, che, reali: +(reali / 1000).toFixed(0), sim: +(T.ora - ora).toFixed(0), disegna: +dis.toFixed(1), js: Math.round((performance.memory?.usedJSHeapSize ?? 0) / 1e6), geo: I.memory.geometries, tex: I.memory.textures, prog: I.programs.length, nodi: conti, dom: document.querySelectorAll('*').length, salti: T.salti.length, dialoghi: T.dialoghi, dove: T.dove(), scritte: T.scritte().map((e) => (e.id || e.className) + ':' + e.textContent.trim().slice(0, 40)).slice(0, 6), classi: document.body.className }
    }, k)); dice(`  giro ${k} finito, js ${giri.at(-1).js} MB · ${macchina()}`); if (PULISCE) { Object.assign(giri.at(-1), await pulita()); dice('  pulizia fatta, restano', giri.at(-1).resta) } else await new Promise((r) => setTimeout(r, 1000)); console.log('  dieci', JSON.stringify(giri.at(-1))); }
    const conta = null; writeFileSync(`${cartella}/dati.json`, JSON.stringify({ giri, conta }, null, 1))
    await pagina('dieci-fine'); const g = (q) => giri.map((o) => o[q]); return { minuti: +(g('sim').reduce((a, b) => a + b, 0) / 60).toFixed(1), js: g('js'), resta: g('resta'), dati: g('dati'), geo: g('geo'), tex: g('tex'), nodi: g('nodi'), dom: g('dom'), disegna: g('disegna'), dialoghi: giri.at(-1).dialoghi, ok: await p.evaluate(() => T.mai === 0 && Number.isFinite(T.d.x + T.d.z + T.d.v)) }
  },
}
const GIRI = +(E.GIRI ?? 2)
let PULISCE = true
/** Memoria dopo la pulizia: quella che resta davvero. */
async function pulita() { const c = await p.createCDPSession(); await c.send('HeapProfiler.collectGarbage'); await new Promise((r) => setTimeout(r, 500)); await c.send('HeapProfiler.collectGarbage'); await c.detach(); return p.evaluate(() => ({ resta: Math.round(performance.memory.usedJSHeapSize / 1e6), dati: __datiConta().MB })) }
async function elenco() { const conta = await p.evaluate(() => __datiConta()); console.log(`DATI NUDI ${conta.MB} MB in ${conta.quanti} blocchi`); for (const [n, q, k] of conta.righe.slice(0, 30)) console.log(`  ${n} MB (${q})  ${k}`); return conta }
// quattro partite nuove: con la pulizia forzata, senza, con, senza. Si conta quante volte la pagina si perde
const somma = []
for (const pulisce of [true, false, true, false]) { PULISCE = pulisce; const nome = pulisce ? 'con pulizia' : 'senza pulizia'; let esito
  try { dice(`partita ${somma.length + 1}, ${nome}`); dice('avvio', JSON.stringify(await apri(false))); await p.evaluate(() => T.nuovo()); await TAPPE.dieci(); esito = await p.evaluate(() => (window.T ? 'intera' : 'pagina ricaricata')) } catch (e) { esito = 'persa: ' + String(e.message).slice(0, 160) }
  dice('ESITO', versione, nome, esito); somma.push([nome, esito]) }
await b?.close().catch(() => {}); await server?.close(); console.log('SOMMA', versione, JSON.stringify(somma), 'errori', JSON.stringify(errori).slice(0, 900))
