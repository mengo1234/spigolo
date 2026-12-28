// Le impostazioni nel gioco vero: si aprono da copertina, cartina e pausa, ogni riga va avanti e indietro senza errori, fa quello che dice, si salva e si ripristina.
// Uso: PORTA=5424 node prove/impostazioni-gioco.mjs [cartella per le foto] (VISTA=pc|piedi|traverso, PARTE=righe per provare solo ogni valore, PARTE=resto per tutto il resto)
import puppeteer from 'puppeteer-core'
import { OROLOGIO } from './orologio.js'
const PORTA = process.env.PORTA ?? 5410, FOTO = process.argv[2], VISTA = process.env.VISTA ?? 'pc', PARTE = process.env.PARTE, dita = VISTA !== 'pc', V = { pc: { width: 1280, height: 800 }, piedi: { width: 412, height: 915, hasTouch: true, isMobile: true }, traverso: { width: 915, height: 412, hasTouch: true, isMobile: true } }[VISTA]
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'default'}`, '--ignore-gpu-blocklist', '--no-sandbox', '--autoplay-policy=no-user-gesture-required'] })
let male = 0; const ok = (cosa, si, dati = '') => { if (!si) male++; console.log(`${si ? 'ok ' : 'NO '} ${VISTA}: ${cosa} ${dati}`) }
const p = await b.newPage(), errori = []; p.on('pageerror', (e) => errori.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errori.push(m.text().slice(0, 300)) })
if (dita) await p.setUserAgent({ userAgent: 'Mozilla/5.0 (Linux; Android 16; Pixel 10 Pro XL) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36', userAgentMetadata: { brands: [{ brand: 'Chromium', version: '143' }], fullVersion: '143.0', platform: 'Android', platformVersion: '16', architecture: '', model: 'Pixel 10 Pro XL', mobile: true } })
await p.setViewport(V); await p.evaluateOnNewDocument(() => { if (!localStorage.getItem('spigolo')) localStorage.setItem('spigolo', JSON.stringify({ pratico: true, scelto: true, modo: 'joystick', attrezzo: 'sci', monete: 240, qualita: 'leggera', nitida: true, opz: { upscaling: 'boh', tutto: 9 } })) }); await p.evaluateOnNewDocument(OROLOGIO)
const attendi = (ms = 300) => new Promise((r) => setTimeout(r, ms)), foto = async (n) => { if (FOTO) { await attendi(400); await p.screenshot({ path: `${FOTO}/imp-${VISTA}-${n}.png` }) } }, tocca = async (q) => { await (dita ? p.tap(q) : p.click(q)); await attendi() }, schermo = () => p.evaluate('document.body.dataset.schermo')
const apriPagina = async () => { await p.goto(`http://127.0.0.1:${PORTA}/`, { timeout: 120000 }); await p.waitForFunction('window.__s?.scena?.mondo && document.body.dataset.schermo === "casa" && document.body.dataset.vivo', { timeout: 200000 }) }
await apriPagina(); const io = () => p.evaluate(() => JSON.parse(localStorage.getItem('spigolo')))
ok('di partenza l’upscaling è spento, anche con un salvataggio vecchio', await p.evaluate('!__s.scena.ingrandita && __s.io.opz.upscaling === "spento" && __s.io.opz.tutto === 1 && !("nitida" in __s.io)'))
ok('in copertina niente scritte sotto «Entra»', await p.evaluate('!document.querySelector(".fonti") && document.querySelector("#casa .foglio").innerText.trim().split(/\\n/).length <= 1')); await foto('casa'); await tocca('#impoCasa'); ok('si aprono dalla copertina', await schermo() === 'impostazioni'); await tocca('#impoVia'); ok('e si torna in copertina', await schermo() === 'casa')
await p.evaluate('__s.scena.bloccaQualita = true; __s.avvia(__s.LIBERO)'); await p.waitForFunction('__s.S?.fase === "scia" && document.body.dataset.schermo === "sci" && !document.body.classList.contains("sipario")', { timeout: 500000 }); await p.evaluate(() => { __s.S.passi = null; __s.S.d.v = 8; corri(2) })
if (VISTA === 'piedi' && process.env.FOTO_PUNTI === '1') await (await import('./foto-punti.mjs')).fotoPunti(p, FOTO)
await p.evaluate(() => document.getElementById('minimappa').onclick()); await attendi(500); await foto('cartina'); await tocca('#impo'); ok('si aprono dalla cartina', await schermo() === 'impostazioni')
// il gioco dietro si disegna solo quando lo chiede la prova: qui la scheda grafica è finta e lenta
await p.evaluate(() => { const s = __s.scena, vero = s.disegna, passo = window.unPasso; let si = false; s.disegna = function (dt) { if (si || document.body.dataset.schermo !== 'impostazioni') vero.call(this, dt) }; window.unPasso = () => { si = true; if (document.body.dataset.schermo === 'impostazioni') s.disegna(1 / 60); else passo(); si = false } })
// ogni pagina entra nello schermo, niente esce di lato e i tasti sono grandi abbastanza per un dito
for (const pag of ['grafica', 'suono', 'comandi', 'gioco', 'info']) {
  await tocca(`[data-pagina=${pag}]`); await foto(pag)
  const q = await p.evaluate(() => { const E = document.querySelector('.righe'), larga = E.scrollWidth <= E.clientWidth + 1, piccoli = [...document.querySelectorAll('#impostazioni button')].filter((b) => { const r = b.getBoundingClientRect(); return r.width < 40 || r.height < 34 }).length, tagliati = [...document.querySelectorAll('.opz output, .opz span b')].filter((o) => o.scrollWidth > o.clientWidth + 1).map((o) => o.textContent); return { larga, piccoli, tagliati, righe: document.querySelectorAll('.opz').length } })
  ok(`${pag}: ${q.righe} righe, tutto dentro`, q.larga && !q.piccoli && !q.tagliati.length, JSON.stringify(q))
}
// tutte le righe, avanti fino in fondo e indietro: si disegna ogni volta, senza errori
ok('in Info ci sono tutti i crediti', await p.evaluate(() => ['OpenStreetMap (ODbL)', 'Bolzano (CC0)', 'Copernicus WorldDEM-30', 'Airbus', 'Supertonic', 'Rocketbox', 'Comrade1280', 'dispositivo'].every((t) => document.querySelector('.righe').textContent.includes(t))))
if (PARTE !== 'resto') for (const pag of ['grafica', 'suono', 'comandi', 'gioco']) {
  await p.evaluate((pag) => document.querySelector(`[data-pagina=${pag}]`).click(), pag)
  for (const k of await p.evaluate(() => [...document.querySelectorAll('.opz')].map((e) => e.dataset.k))) {
    if (k === 'intero') continue
    const q = await p.evaluate(async (k, pag) => { const unPasso = () => pag === 'grafica' && window.unPasso(); const e = document.querySelector(`.opz[data-k=${k}]`), o = e.querySelector('output'); if (!o) return { visti: ['—'], torna: true, prova: true }; const da = o.textContent, visti = new Set(), aspetta = () => new Promise((r) => setTimeout(r, 60)); let passi = 0
      if (k === 'qualita' || ['ombre', 'luci', 'bosco', 'lontano', 'neve', 'trame'].includes(k)) { e.querySelector('.piu').click(); e.querySelector('.piu').click(); await aspetta(); unPasso(); visti.add(o.textContent) } else { while (e.querySelector('.meno').ariaDisabled !== 'true' && passi++ < 20) e.querySelector('.meno').click(); visti.add(o.textContent); while (e.querySelector('.piu').ariaDisabled !== 'true' && passi++ < 40) { e.querySelector('.piu').click(); visti.add(o.textContent); await aspetta(); unPasso() } }
      for (let i = 0; i < 30 && o.textContent !== da; i++) e.querySelector('.meno').click(); await aspetta(); unPasso(); return { visti: [...visti], torna: o.textContent === da, ferma: e.classList.contains('ferma') } }, k, pag)
    ok(`${pag} · ${k}: ${q.visti.join(', ')}`, q.torna && (q.prova || q.ferma || q.visti.length > 1 || q.visti[0] !== undefined) && !errori.length, errori.slice(0, 2).join(' | ')); errori.length = 0
    if (k === 'risoluzione') await p.evaluate(() => { __s.io.opz.risoluzione = 0.5; __s.scena.risoluzione = 0.35; __s.scena.rifai() }) // le altre righe si provano in piccolo: qui conta che non ci siano errori
  }
}
if (!PARTE) await p.evaluate(() => { __s.io.opz.risoluzione = __s.scena.risoluzione = 0; __s.scena.rifai() })
if (PARTE === 'righe') { ok('nessun errore', !errori.length); await b.close(); console.log(male ? `${male} cose non vanno` : 'TUTTO BENE'); process.exit(male ? 1 : 0) }
// fanno davvero quello che dicono
const fatti = await p.evaluate(async () => {
  const s = __s.scena, premi = async (pag, k, n) => { document.querySelector(`[data-pagina=${pag}]`).click(); const b = document.querySelector(`.opz[data-k=${k}] .${n > 0 ? 'piu' : 'meno'}`); for (let i = 0; i < Math.abs(n); i++) b.click(); await new Promise((r) => setTimeout(r, 200)); unPasso() }, tela = () => [s.r.domElement.width, s.r.domElement.height].join('x'), q = {}
  await premi('grafica', 'risoluzione', 1); q.meta = tela() === [innerWidth, innerHeight].map((v) => Math.floor(v * devicePixelRatio * 0.5)).join('x'); await premi('grafica', 'risoluzione', 4); q.piena = tela() === [innerWidth, innerHeight].map((v) => Math.floor(v * devicePixelRatio)).join('x')
  await premi('grafica', 'upscaling', 2); await s.nitida.prepara(); unPasso(); q.upscaling = s.ingrandita && Math.abs(s.nitida.W / s.nitida.w - 2) < 0.02 && tela() === `${s.nitida.W}x${s.nitida.H}`
  await premi('grafica', 'ombre', 3); q.ombre = s.qualita.ora.ombra === 2048 && s.qualita.livello === 'leggera'
  await premi('grafica', 'chiaro', 2); q.chiaro = Math.abs(s.r.toneMappingExposure / (s.ap.cielo.esposizione * (s.ap.cielo.occhio ?? 1)) - 1.2) < 1e-6; await premi('comandi', 'inverti', 1); q.inverti = __s.comandi.inverti === true; await premi('suono', 'musica', -10)
  return q
}); for (const k in fatti) ok(`fa quello che dice: ${k}`, fatti[k]); await p.evaluate(() => { document.querySelector('[data-pagina=grafica]').click(); unPasso() }); await foto('cambiate')
const salvate = (await io()).opz; ok('si salvano', salvate.risoluzione === 1 && salvate.upscaling === 'prestazioni' && salvate.ombre === 'alta' && salvate.musica === 0 && salvate.inverti, JSON.stringify(salvate))
await tocca('#impoVia'); ok('si torna alla cartina', await schermo() === 'sci' && await p.evaluate('document.body.classList.contains("cartina")')); await tocca('#chiudiCartina'); await p.evaluate('corri(1)'); ok('e poi in pista', await p.evaluate('__s.S.fase === "scia" && document.body.dataset.schermo === "sci"')); await foto('scia')
await p.evaluate('__s.pausa("")'); await attendi(300); await foto('pausa'); await tocca('#pausaImpo'); ok('si aprono dalla pausa', await schermo() === 'impostazioni')
if (!dita) { const su = async (k) => { await p.keyboard.press(k); await attendi(60) }; await p.evaluate(() => document.querySelector('.opz[data-k=filo] .meno').focus()); await su('ArrowRight'); const dove = await p.evaluate(() => document.activeElement.className); await su('ArrowDown'); ok('coi tasti si va da una riga all’altra', dove === 'piu' && await p.evaluate(() => document.activeElement.closest('.opz')?.dataset.k !== 'filo' && document.activeElement.className === 'piu')); await su('Escape'); ok('Esc chiude', await schermo() === 'sci' && await p.evaluate('document.body.classList.contains("inPausa")')) }
await apriPagina(); ok('riaprendo il gioco ci sono ancora', await p.evaluate('__s.io.opz.upscaling === "prestazioni" && __s.scena.risoluzione === 1 && __s.comandi.inverti === true')); await tocca('#impoCasa')
await p.evaluate(() => { const v = document.querySelector('.ripristina'); v.scrollIntoView(); v.click() }); ok('«Ripristina» chiede conferma', await p.evaluate('__s.io.opz.upscaling === "prestazioni"')); await p.evaluate(() => document.querySelector('.ripristina').click()); await attendi(500)
ok('e rimette tutto com’era', await p.evaluate('__s.io.opz.upscaling === "spento" && !__s.scena.ingrandita && __s.io.opz.ombre === "auto" && __s.io.qualita === undefined && __s.scena.scelta === "auto"'))
ok('nessun errore', !errori.length, errori.slice(0, 3).join(' | ')); await b.close(); console.log(male ? `${male} cose non vanno` : 'TUTTO BENE'); process.exit(male ? 1 : 0)
