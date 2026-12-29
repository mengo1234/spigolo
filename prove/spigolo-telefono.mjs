// Il telefono di Bomba usato come lo usa chi gioca: si tira fuori toccando la mappa piccola, si aprono le app, si risponde, si scatta, si parte. Foto e misure su sette formati.
// Uso: PORTA=5424 USCITE=cartella node prove/spigolo-telefono.mjs prima|dopo   Facoltativi: VISTE=piedi,pc  CHROME=…  ANGOLO=metal  ATTESA=secondi
// «prima» fotografa la vecchia cartina e la pausa; «dopo» esce con 1 se trova difetti: testo tagliato, tasti sotto i 44 pixel, cose fuori dal vetro, scritte piccole, passi che non portano dove dicono.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { OROLOGIO } from './orologio.js'
const FASE = process.argv[2] ?? 'dopo'; if (!['prima', 'dopo'].includes(FASE)) { console.log('serve «prima» o «dopo»'); process.exit(2) }
const PORTA = process.env.PORTA ?? 5410, USCITE = process.env.USCITE ?? 'uscite/spigolo-telefono', ATTESA = +(process.env.ATTESA ?? 90) * 1000; mkdirSync(USCITE, { recursive: true })
const VISTE = {
  piedi: { w: 412, h: 915, dita: true, modo: 'joystick' }, piccolo: { w: 375, h: 667, dita: true, modo: 'joystick' }, traverso: { w: 915, h: 412, dita: true, modo: 'joystick' },
  corpo: { w: 412, h: 915, dita: true, modo: 'corpo' }, corpotraverso: { w: 915, h: 412, dita: true, modo: 'corpo' }, pc: { w: 1280, h: 800, modo: 'joystick' }, largo: { w: 2560, h: 1080, modo: 'joystick' },
}
const dorme = (ms) => new Promise((r) => setTimeout(r, ms)), esiti = {}; let difetti = 0
const MISURA = () => {
  const V = document.querySelector('.vetro'), R = V.getBoundingClientRect(), W = innerWidth, H = innerHeight, guai = [], main = V.querySelector('main'), M = main.getBoundingClientRect()
  if (R.left < 0 || R.top < 0 || R.right > W || R.bottom > H) guai.push(`il telefono esce dallo schermo ${[R.left, R.top, R.right, R.bottom].map(Math.round)}`)
  const vede = (e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && e.checkVisibility({ visibilityProperty: true }) }
  for (const b of V.querySelectorAll('button')) if (vede(b)) { const r = b.getBoundingClientRect(); if (Math.min(r.width, r.height) < 43.5) guai.push(`piccolo per il dito: «${(b.ariaLabel ?? b.textContent).slice(0, 20)}» ${Math.round(r.width)}×${Math.round(r.height)}`); if (r.left < R.left - 1 || r.right > R.right + 1) guai.push(`esce di lato: «${b.textContent.slice(0, 20)}»`) }
  let minimo = 99; for (const e of V.querySelectorAll('b, span, small, p, h2, h3, dt, dd, time, button, em')) { if (!vede(e) || ![...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) continue; const s = getComputedStyle(e), f = parseFloat(s.fontSize); if (f < minimo) minimo = f; if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth && s.display !== 'inline' && s.textOverflow !== 'ellipsis') guai.push(`tagliato: «${e.textContent.slice(0, 26)}» ${e.scrollWidth} in ${e.clientWidth}`) }
  if (minimo < 14) guai.push(`scritta di ${minimo.toFixed(1)} pixel`)
  if (main.scrollWidth > main.clientWidth + 1) guai.push(`si scorre di lato: ${main.scrollWidth} in ${main.clientWidth}`)
  const T = V.querySelector('.tasca').getBoundingClientRect(), C = V.querySelector('.cresta'), B = [...V.querySelectorAll('header > *')]; for (const e of B) if (vede(e)) { const r = e.getBoundingClientRect(); if (Math.min(r.right, T.right) - Math.max(r.left, T.left) > 1 && Math.min(r.bottom, T.bottom) - Math.max(r.top, T.top) > 1) guai.push(`${e.className} sotto «In tasca»`) }
  { const h = V.querySelector('.tasca').getBoundingClientRect().height; if (h > 90) guai.push(`«In tasca» alto ${Math.round(h)} pixel`) }
  { const s = getComputedStyle(V, '::before'); if (!['none', 'normal'].includes(s.content) && +s.opacity > .05) guai.push('il lampo bianco copre il vetro') }
  if (M.height < 90) guai.push(`schermata schiacciata: ${Math.round(M.height)} pixel`)
  if (V.dataset.app === 'scatto') { const r = V.querySelector('.rispondi').getBoundingClientRect(); if (r.bottom > R.bottom + 1) guai.push(`tasti sotto la foto fuori dal vetro: ${Math.round(r.bottom - R.bottom)} pixel`) }
  if (V.dataset.app === 'mappa') { const m = V.querySelector('.grande-m').getBoundingClientRect(), p = V.querySelector('.posti').getBoundingClientRect(); if (m.height < 100 || m.width < 140) guai.push(`mappa piccola ${Math.round(m.width)}×${Math.round(m.height)}`); if (p.height < 60) guai.push(`posti schiacciati ${Math.round(p.height)}`) }
  return { guai: [...new Set(guai)], minimo, app: V.dataset.app }
}
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'default'}`, '--ignore-gpu-blocklist', '--no-sandbox'] })
const t0 = Date.now(), quando = () => `${((Date.now() - t0) / 1000).toFixed(0)} s`
async function gruppo(viste) {
  const { w, h, dita = false } = VISTE[viste[0]], c = await b.createBrowserContext(), p = await c.newPage(); let ora = viste[0], guai = []
  const no = (t) => { guai.push(t); difetti++; console.log(`NO  ${ora}: ${t}`) }; p.on('pageerror', (e) => no(`errore: ${e.message}`)); p.on('console', (m) => { if (m.type() === 'error' && /foto|telefono/.test(m.text())) no(m.text()) })
  const scatta = (n) => p.screenshot({ path: `${USCITE}/${FASE}-${ora}-${n}.png` }), ev = (f, ...a) => p.evaluate(f, ...a)
  try {
    await p.setViewport({ width: w, height: h, hasTouch: dita, isMobile: dita }); await p.evaluateOnNewDocument(() => localStorage.setItem('spigolo', JSON.stringify({ pratico: true, scelto: true, modo: 'joystick', attrezzo: 'sci', monete: 240, trama: { fatte: { lama: 3, brodo: 2, smarrito: 3 }, gente: { greta: { b: 2, t: 1, perche: '' }, toni: { b: -1, t: 1, perche: 'urto' } } } }))); await p.evaluateOnNewDocument(OROLOGIO)
    await p.goto(`http://127.0.0.1:${PORTA}/`, { timeout: ATTESA }); await p.waitForFunction('window.__s?.scena?.mondo && document.body.dataset.schermo === "casa" && document.body.dataset.vivo', { timeout: ATTESA, polling: 250 }); await ev('__s.scena.scala = .5; __s.scena.dimensiona(); __s.scena.bloccaQualita = true')
    if (dita) await p.tap('#aperta'); else { await p.keyboard.press('ArrowDown'); await p.click('#aperta') }
    await p.waitForFunction('window.__s && __s.S?.fase === "scia"', { timeout: ATTESA, polling: 250 }); console.log(`    ${ora}: in pista a ${quando()}`)
    await ev(() => { const S = __s.S; S.passi = null; S.R.extra.gare.tregua = 900; const g = S.R.extra.gare.lista[0], P = S.R.extra.gare.posto(g, 60); S.giro.vai(P.x, P.z, Math.atan2(P.tx, -P.tz)); S.d.v = 6; corri(2) })
    for (const v of viste) {
      ora = v; guai = []; const V = VISTE[v]; await p.setViewport({ width: V.w, height: V.h, hasTouch: dita, isMobile: dita }); await dorme(700)
      await ev(() => { const S = __s.S, g = S.R.extra.gare.lista[0], P = S.R.extra.gare.posto(g, 60); S.d.caduta = null; S.giro.vai(P.x, P.z, Math.atan2(P.tx, -P.tz)); S.d.v = 6; corri(2) }) // ogni formato parte dallo stesso punto: chi è già all'impianto scelto non può vederlo arrivare
      if (V.modo === 'corpo') await ev(() => { document.body.classList.remove('leva'); document.body.dataset.leva = 'tocco' })
      if (FASE === 'prima') { await ev(() => document.getElementById('minimappa').onclick()); await dorme(500); await scatta('cartina'); await ev(() => document.getElementById('chiudiCartina').click()); await dorme(200); await ev(() => __s.pausa('')); await dorme(400); await scatta('pausa'); await ev(() => document.getElementById('riprendi').onclick()); console.log(`ok  ${v}`); esiti[v] = guai; continue }
      const T = 'window.__s.telefono', tocca = async (sel) => { const e = await p.$(sel); if (!e) { no(`manca ${sel}`); return false } await e.evaluate((x) => x.scrollIntoView({ block: 'nearest' })); if (dita) await e.tap(); else await e.click(); await dorme(140); return true }
      const app = () => ev('document.querySelector(".vetro").dataset.app'), guarda = async (n, giusta) => { await dorme(420); const q = await ev(MISURA); if (giusta && q.app !== giusta) no(`${n}: è aperta ${q.app}`); for (const g of q.guai) no(`${n}: ${g}`); await scatta(n) }, casa = async () => { for (let i = 0; i < 6 && await app() !== 'casa'; i++) await tocca('[data-fa=indietro]') }
      // arrivano i messaggi: il tempo vero di gioco, la fila vera
      await ev((T) => { const t = eval(T); t.T.T.arrivati.length = 0; t.T.calma = 0; t.T.T.batt = 78; t.annunciato = null; const S = __s.S; for (let i = 0; i < 40 && !t.T.T.arrivati.length; i++) { S.d.caduta = null; S.R.extra.gare.tregua = 900; corri(1) } }, T)
      const primi = await ev(`${T}.T.T.arrivati.map((m) => m.id)`); if (!primi.length) no('in quaranta secondi nessuno ha scritto'); await dorme(300); await scatta('avviso')
      await ev((T) => { const t = eval(T); t.annunciato = null; const ha = (id) => t.T.T.arrivati.some((m) => m.id === id); for (const id of ['dopo-smarrito', 'foto-valle', 'gatta', 'v-nebbia']) if (!ha(id)) t.T.T.arrivati.push({ id, h: 10.4, letto: false, r: null, foto: null, attesa: false }) }, T)
      if (dita && V.modo === 'joystick') await p.tap('#minimappa'); else if (!dita) await p.keyboard.press('KeyM'); else await ev(() => document.getElementById('minimappa').onclick()); await p.waitForFunction('document.body.classList.contains("cartina")', { timeout: 6000, polling: 100 }).catch(() => {}); { const G = () => ev(() => { const g = __s.scena.gesto; return g ? { u: +g.u.toFixed(2), attivo: g.attivo } : null }), prima = await G(); await dorme(350); if (V.w >= 1280) await scatta('gesto'); await dorme(1000); const poi = await G(); console.log(`    ${v}: gesto ${JSON.stringify(prima)} poi ${JSON.stringify(poi)}`); if (!poi || poi.u < .99) no('il gesto del telefono non arriva in fondo mentre il gioco è fermo'); if (V.w >= 1280) await scatta('guarda') } await dorme(300) /* il tasto M si legge al fotogramma dopo: a 2560 pixel sui Mac può volerci più di mezzo secondo */
      if (!await ev('document.body.classList.contains("cartina")')) no('il telefono non esce')
      await guarda('casa', 'casa')
      await tocca('[data-q=mappa]'); await guarda('mappa', 'mappa'); await tocca('.posti button'); await guarda('scelto', 'mappa'); if (!await p.$('.parti .forte')) no('scelto un posto manca «Portami lì»')
      for (const k of ['impianti', 'segreti', 'gare']) { await tocca(`[data-fa=fila][data-q=${k}]`); if (k !== 'segreti') await tocca('.posti button:nth-child(2)'); await guarda(k, 'mappa') }
      await casa(); await tocca('[data-q=messaggi]'); await guarda('messaggi', 'messaggi'); await tocca('[data-q="chi:fumagalli"]'); await guarda('chi', 'chi'); await tocca('[data-fa=rispondi]'); if (!await ev(`${T}.T.T.arrivati.some((m) => m.r === 0)`)) no('la risposta non resta'); await guarda('risposto', 'chi')
      await casa(); await tocca('[data-q=meteo]'); await guarda('meteo', 'meteo'); await tocca('[data-fa=mostra]'); await guarda('dalmeteo', 'mappa'); if (!await p.$('[aria-pressed=true]')) no('dal meteo l’impianto non si accende sulla mappa')
      await casa(); await tocca('[data-q=contatti]'); await guarda('contatti', 'contatti'); await tocca('[data-fa=vai][data-q^=amico]'); await guarda('amico', 'amico')
      await casa(); await tocca('[data-q=foto]'); await dorme(2500); await guarda('foto', 'foto'); const piena = () => ev(() => { const c = document.querySelector('.mirino'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let a = 255, z = 0; for (let i = 0; i < d.length; i += 4004) { const l = d[i] + d[i + 1] + d[i + 2]; a = Math.min(a, l / 3); z = Math.max(z, l / 3) } return z - a }); if (await piena() < 25) no('il mirino è vuoto')
      await tocca('[data-fa=scatta]'); await dorme(900); await tocca('[data-fa=lente]'); await dorme(2500); await guarda('selfie', 'foto'); await tocca('[data-fa=scatta]'); await dorme(900)
      await tocca('[data-q=album]'); await dorme(500); await guarda('album', 'album'); if (await ev('document.querySelectorAll(".stampe img").length') < 2) no('nell’album mancano le foto'); await tocca('.stampe button'); await dorme(400); await guarda('stampa', 'scatto')
      const quante = await ev('new Promise((r) => { const q = indexedDB.open("spigolo-foto"); q.onsuccess = () => { const s = q.result.transaction("foto").objectStore("foto").count(); s.onsuccess = () => { q.result.close(); r(s.result) } } })'); await tocca('[data-fa=butta]'); await tocca('[data-fa=butta]'); await dorme(500); if (await ev('document.querySelectorAll(".stampe img").length') !== quante - 1) no('la foto cancellata resta')
      await casa(); await ev((T) => { const t = eval(T); t.T.T.batt = 9; t.T.campo = t.T.segnale = 0; t.disegna() }, T); await guarda('gelo', 'casa'); await tocca('[data-q=foto]'); if (await p.$('.mirino')) no('con la batteria scarica la fotocamera funziona'); await casa(); await tocca('[data-q=meteo]'); await guarda('meteovecchio', 'meteo'); await casa(); await ev((T) => { const t = eval(T); t.T.T.batt = 78; t.T.campo = t.T.segnale = 4; t.disegna() }, T)
      if (!dita) { await p.keyboard.press('ArrowDown'); await dorme(80); for (const k of ['ArrowDown', 'ArrowRight', 'ArrowRight']) { await p.keyboard.press(k); await dorme(80) } if (!await ev('document.activeElement.closest(".vetro") && document.activeElement.matches("button")')) no('con le frecce non si arriva ai tasti'); await scatta('frecce') }
      await tocca('[data-q=gioco]'); await dorme(400); await scatta('gioco'); if (!await ev('document.body.classList.contains("inPausa") && !document.body.classList.contains("cartina") && ["opzMio", "scuola", "pausaScelta", "pausaImpo", "finisci"].every((i) => document.getElementById(i)?.getClientRects().length)')) no('«Gioco» non porta alla pausa intera'); { const f = await ev(() => { const r = document.getElementById('finisci').getBoundingClientRect(), t = document.querySelector('#pausa h2').getBoundingClientRect(); return [t.top, r.bottom, innerHeight].map(Math.round) }); if (f[0] < 0 || f[1] > f[2]) no(`la pausa esce dallo schermo: da ${f[0]} a ${f[1]} su ${f[2]}`) } await ev(() => document.getElementById('riprendi').onclick())
      // si parte davvero
      await ev(() => { corri(.3); document.getElementById('minimappa').onclick() }); await dorme(450); await tocca('[data-q=mappa]'); await tocca('[data-fa=fila][data-q=impianti]'); await tocca('.posti button:nth-child(3)'); const da = await ev(() => [__s.S.d.x, __s.S.d.z]); await tocca('.parti .forte'); await dorme(300)
      const via = await ev(() => [__s.S.d.x, __s.S.d.z, __s.S.fase, document.body.classList.contains('cartina')]); if (Math.hypot(via[0] - da[0], via[1] - da[1]) < 20 || via[2] !== 'scia' || via[3]) no(`«Portami lì» non porta: ${via}`)
      await ev(() => corri(.5)); await scatta('arrivato'); esiti[v] = guai; console.log(`${guai.length ? 'NO ' : 'ok '} ${v} a ${quando()}`)
    }
  } catch (e) { no(String(e.message).split('\n')[0]); esiti[ora] = guai; await scatta('guasto').catch(() => {}) }
  await c.close()
}
const quali = process.env.VISTE?.split(',') ?? Object.keys(VISTE), ordina = (L) => L.sort((a, b) => (VISTE[a].modo === 'corpo') - (VISTE[b].modo === 'corpo'))
for (const L of [quali.filter((v) => VISTE[v].dita), quali.filter((v) => !VISTE[v].dita)]) if (L.length) await gruppo(ordina(L))
await b.close(); writeFileSync(`${USCITE}/${FASE}-telefono.json`, JSON.stringify({ fase: FASE, difetti, esiti }, null, 1)); console.log(`${FASE}: ${difetti} difetti`); process.exit(FASE === 'dopo' && difetti ? 1 : 0)
