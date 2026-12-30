// Si gioca senza corpo, dalla copertina all'arrivo di una gara: joystick finto, dita sullo schermo, tastiera e mouse; con gli sci e con la tavola.
// Uso: node prove/comandi.mjs [pad|tocco|tasti|menu|corpo …]   (senza nomi, tutte insieme) · PORTA=5410 · FOTO=cartella per tenere le schermate
import puppeteer from 'puppeteer-core'
import { OROLOGIO } from './orologio.js'

const PORTA = process.env.PORTA ?? 5410, tutte = ['pad', 'tocco', 'tasti', 'menu', 'corpo'], chieste = process.argv.slice(2), quali = chieste.length ? chieste : tutte
let male = 0; const attendi = (ms) => new Promise((r) => setTimeout(r, ms))
const browser = await puppeteer.launch({ protocolTimeout: +(process.env.ATTESA ?? 180000), executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'default'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] })

async function apri(nome, { w, h, dita = false, io = {} }) {
  const c = await browser.createBrowserContext(), p = await c.newPage(), errori = []
  p.on('pageerror', (e) => errori.push(e.message)); await p.setViewport({ width: w, height: h, hasTouch: dita, isMobile: dita })
  await p.evaluateOnNewDocument((io) => { localStorage.setItem('spigolo', JSON.stringify({ qualita: 'leggera', ...io })); window.__camera = 0; const m = navigator.mediaDevices; if (m) m.getUserMedia = async () => { window.__camera++; throw new DOMException('no', 'NotAllowedError') } }, io)
  await p.evaluateOnNewDocument(OROLOGIO); await p.goto(`http://127.0.0.1:${PORTA}/`)
  await p.waitForFunction('window.__s?.scena?.mondo && document.body.dataset.schermo === "casa" && document.body.dataset.vivo', { timeout: +(process.env.ATTESA ?? 90000), polling: 200 }); await p.evaluate('__s.scena.scala = .5; __s.scena.dimensiona(); __s.scena.bloccaQualita = true')
  const ok = (cosa, si, dati = '') => { if (!si) male++; console.log(`${si ? 'ok ' : 'NO '} ${nome}: ${cosa} ${typeof dati === 'string' ? dati : JSON.stringify(dati)}`) }
  const foto = async (n) => { if (process.env.FOTO) await p.screenshot({ path: `${process.env.FOTO}/${nome}-${n}.png` }) }
  return { p, ok, foto, ev: (f, ...a) => p.evaluate(f, ...a), inPista: () => p.waitForFunction('window.__s && __s.S?.fase === "scia"', { timeout: 200000, polling: 200 }), fine: async () => { ok('nessun errore', !errori.length, errori.join(' | ')); await c.close() } }
}

/** Dentro la pagina: chi guida verso la prossima porta. Torna quanto sterzare, −1..1. */
const PILOTA = () => {
  window.verso = (d) => {
    const G = __s.S.R.extra.gare, A = G.attiva; if (!A) return 0
    const q = A.porte.lista[A.i], s = q && q.s > A.s + 3 ? q.s : A.s + 16, l = q && q.s > A.s + 3 ? q.l + q.verso * 2 : 0, P = G.posto(A.g, Math.min(s, A.g.lunga)), x = P.x + P.tz * l, z = P.z - P.tx * l, a = Math.atan2(x - d.x, d.z - z) - (d.corsa ?? d.rotta)
    return Math.max(-1, Math.min(1, Math.atan2(Math.sin(a), Math.cos(a)) * 2.4))
  }
  /** Un volo vero coi tasti dei trick: premi(verso) usa i comandi veri. sbagli: quanti sbagliarne, dal primo. */
  window.voloCoiTasti = (premi, sbagli = 0) => {
    const S = __s.S, d = S.d, C = __s.comandi.combo, G = S.R.extra.gare, P = G.posto(G.lista[0], 140); G.lascia(); G.tregua = 90; S.ancora = null; S.giro.vai(P.x, P.z, Math.atan2(P.tx, -P.tz)); d.caduta = null; d.immune = 0; d.v = 13; corri(0.4); const monete = __s.io.monete ?? 0; d.salta(1); d.vy = 6.5; corri(0.1)
    const n = C.vive ? C.L.length : 0, V = ['su', 'des', 'giu', 'sin']; for (let i = 0; i < n; i++) { const v = C.L[i], w = i < sbagli ? V.find((q) => q !== v) : v; premi(w, true); corri(0.05); premi(w, false); corri(0.17) }
    corri(5, () => !d.aria); corri(0.1); const c = d.caduta, r = { n, monete: (__s.io.monete ?? 0) - monete, grave: c ? +(c.grave ?? 0).toFixed(2) : 0, botta: c ? +c.B.forza.toFixed(2) : 0, zaino: !!document.querySelector('#sacca3.su') }; d.caduta = null; corri(0.5); return r
  }
  /** Una gara intera: guida(sterzo, freno) muove i comandi veri. */
  window.gara = (guida, max = 150) => {
    const S = __s.S, X = S.R.extra, g = X.gare.lista[0]; S.passi = null; __s.allaPartenza(g); let via = false, arrivo = null, porte = [0, 0], cadute = 0, era = false, sopra = 0; const scrivi = __s.incontri.fatto; __s.incontri.fatto = (t, q) => { if (t === 'gara') arrivo = q; scrivi(t, q) }
    const t = corri(max, (d) => { if (X.gare.attiva) { via = true; porte = [X.gare.attiva.prese, X.gare.attiva.porte.lista.length]; if (d.caduta && !era) cadute++; era = !!d.caduta } guida(via ? verso(d) : 0, d.v > 15 ? 0.45 : 0, d); sopra = Math.max(sopra, d.v); return !!arrivo }); guida(0, 0); __s.incontri.fatto = scrivi
    return { arrivo, porte, t: +t.toFixed(1), cadute, max: +(sopra * 3.6).toFixed(0), attrezzo: S.d.attrezzo }
  }
}

const PROVE = {
  // ── il joystick: la scelta, i primi passi, gara in tavola, salti, camera, seggiovia, pausa
  async pad() {
    const { p, ok, ev, foto, inPista, fine } = await apri('pad', { w: 1280, h: 800 }); await ev(PILOTA)
    await ev(() => { padFinto(); corri(0.1); __pad.premi(0); corri(0.05); __pad.premi(0, false); corri(0.05) })
    const fuoco = await ev(() => document.activeElement?.id); await ev(() => { __pad.premi(0); corri(0.05); __pad.premi(0, false) }); await attendi(200)
    ok('dalla copertina si entra col joystick', fuoco === 'aperta' && await ev(() => document.body.dataset.schermo) === 'scelta', fuoco)
    const scelte = await ev(() => { const premi = (n) => { __pad.premi(n); corri(0.05); __pad.premi(n, false); corri(0.05) }; premi(13); premi(15); premi(0); premi(13); premi(0); premi(13); premi(0); return [__s.io.modo, __s.io.attrezzo, document.body.dataset.leva] })
    ok('con la croce si scelgono levette e tavola', scelte[0] === 'joystick' && scelte[1] === 'tavola' && scelte[2] === 'xbox', scelte); await inPista(); await foto('passi')
    const passi = await ev(() => { const S = __s.S, q = __pad, F = []; corri(90, () => { const P = S.passi; if (!P) return true; const id = P.lista[P.i]?.id; q.axes = [0, 0, 0, 0]; if (P.pausa > 0) { q.premi(0, false); return } if (F.at(-1) !== id) F.push(id); const c = { destra: [0.8, 0], sinistra: [-0.8, 0], avanti: [0, -1], uovo: [0, -0.6], frena: [0, 1], foglia: [0.6, 0.8] }[id]; if (c) [q.axes[0], q.axes[1]] = c; if (id === 'guarda') q.axes[2] = 0.8; q.premi(10, id === 'uovo' && !__s.comandi.uovo); q.premi(1, id === 'spingi' && P.t % 0.4 < 0.2); q.premi(0, id === 'salta' && P.t % 1.2 < 0.5) }); q.premi(10, false); q.axes = [0, 0, 0, 0]; q.premi(0, false); return { F, monete: __s.io.monete, finiti: !S.passi } })
    ok('i primi passi insegnano le levette, tutti riusciti', passi.finiti && passi.F.length === 10 && passi.monete >= 50, passi)
    const pronta = await ev(() => { const S = __s.S, d = S.d, q = __pad; d.metti(d.x, d.z, d.rotta); corri(1.2); const s0 = d.spigolo; q.axes[0] = 1; let n = 0; corri(1, () => { n++; return Math.abs(d.spigolo - s0) > 8 }); q.axes[0] = 0.4; corri(0.8); const mezza = Math.abs(d.spigolo); q.axes[0] = 1; corri(0.8); const piena = Math.abs(d.spigolo); q.axes[0] = 0.08; corri(0.8); const morta = Math.abs(d.spigolo); q.axes[0] = 0; return { n, mezza, piena, morta } })
    ok('risponde in tre fotogrammi, è graduale e ha la zona morta', pronta.n <= 4 && pronta.mezza > 4 && pronta.mezza < pronta.piena * 0.7 && pronta.piena > 40 && pronta.morta < 1, pronta)
    const giu = await ev(() => { const S = __s.S, d = S.d, q = __pad, C = __s.comandi; C.uovo = false; d.caduta = null; q.axes[1] = -1; corri(0.8); const a = [S.m.piegaS, d.raccolto]; q.premi(10); corri(0.05); q.premi(10, false); corri(0.6); const b = [S.m.piegaS, d.raccolto]; q.axes[1] = 0; corri(0.5); const c = d.raccolto; q.axes[1] = 0.6; corri(0.5); const e = d.raccolto; q.axes[1] = 0; corri(0.3); return { avanti: a, uovo: b, mollata: c, indietro: e } }); await foto('uovo')
    ok('avanti si va giù ma non a uovo; l’uovo è la levetta schiacciata, e indietro si apre', giu.avanti[0] > 50 && giu.avanti[1] < 0.05 && giu.uovo[1] > 0.9 && giu.mollata > 0.9 && giu.indietro < 0.1, giu)
    // La lezione può finire con lo sguardo già ruotato. Misuriamo lo
    // spostamento a destra, anche se durante la panoramica si supera π.
    const cam = await ev(() => {
      const C = __s.comandi.camera, q = __pad, inizio = C.giro
      q.axes[2] = 1
      corri(0.5)
      const fine = C.giro, delta = fine - inizio
      q.axes[2] = 0
      corri(5)
      return { inizio, fine, spostamento: Math.atan2(Math.sin(delta), Math.cos(delta)), ritorno: C.giro }
    })
    ok('la camera gira subito e torna dietro da sola', cam.spostamento > 1 && Math.abs(cam.ritorno) < .1, cam)
    const g = await ev(() => gara((s, f) => { __pad.axes[0] = s; __pad.axes[1] = f })); await foto('arrivo'); ok('gara in tavola fino all’arrivo', !!g.arrivo && g.porte[0] >= g.porte[1] * 0.6 && g.attrezzo === 'tavola' && g.cadute < 3, g)
    const rifa = await ev(() => { corri(0.5); __pad.premi(3); corri(0.1); __pad.premi(3, false); corri(5); return !!__s.S.R.extra.gare.attiva }); ok('con un tasto si rifà la gara', rifa)
    const salto = await ev(() => { const S = __s.S, d = S.d, q = __pad; S.R.extra.gare.lascia(); S.R.extra.gare.tregua = 30; const monete = __s.io.monete; let fatto = 0, giri = 0; for (let k = 0; k < 4 && !fatto; k++) { d.metti(d.x, d.z, d.corsa ?? d.rotta); d.v = 11; corri(0.6); q.premi(0); corri(0.6); q.premi(0, false); corri(0.06); d.vy += 3; q.premi(5); q.axes[3] = -1; corri(0.55); q.premi(5, false); q.axes[3] = 0; corri(2, () => !d.aria); corri(0.4); fatto = __s.io.pro?.trick?.nose ?? 0; giri++ } return { fatto, giri, su: (__s.io.monete ?? 0) - monete, targa: document.getElementById('avviso').textContent } }); await foto('trick')
    ok('ollie con presa NOSE sulla levetta destra', salto.fatto > 0 && salto.su >= 5, salto)
    const V = { giu: 0, des: 1, sin: 2, su: 3 }, volo = (s) => ev((V, s) => voloCoiTasti((v, si) => __pad.premi(V[v], si), s), V, s), bene = await volo(0); await foto('tasti-bene'); const uno = await volo(1), tutti = await volo(9); await foto('tasti-male')
    ok('i tasti a schermo: giusti pagano, uno sbagliato si salva, tutti sbagliati fanno male', bene.n >= 3 && !bene.grave && bene.monete >= 10 * bene.n && uno.monete > 0 && uno.monete < bene.monete && !uno.grave && tutti.grave > 0.6 && tutti.botta > 0.5 && !tutti.monete && !bene.zaino && !tutti.zaino, { bene, uno, tutti })
    const mondo = await ev(async () => { const F = [], { vivo } = await import('/src/vivo.js'), via = vivo.su('comando', (e) => F.push([e.che, e.giu, +e.dx.toFixed(1)])), q = __pad; for (const n of [3, 2, 14, 15]) { q.premi(n); corri(0.05); q.premi(n, false); corri(0.05) } q.premi(6); q.axes[2] = 0.9; corri(0.5); q.premi(7); corri(0.05); q.premi(7, false); q.premi(6, false); q.axes[2] = 0; corri(0.05); q.premi(12); corri(2); q.premi(12, false); corri(0.05); via(); return F })
    const c = (k, g) => mondo.some((e) => e[0] === k && e[1] === g); ok('i comandi del mondo vivo arrivano, con inizio e fine', ['parla', 'zaino', 'si', 'no', 'mira', 'spara', 'usa', 'resa'].every((k) => c(k, true) && c(k, false)) && mondo.some((e) => e[0] === 'mira' && e[2] > 0.5), [...new Set(mondo.map((e) => e[0]))])
    const cubo = await ev(() => { const S = __s.S, C = S.R.extra.giochi.cubi; S.d.caduta = null; S.d.immune = 3; if (S.giro.salita) { __pad.premi(0); corri(0.05); __pad.premi(0, false); corri(20, () => !S.giro.salita) } const G = S.R.extra.gare, g = G.lista[0], P = G.posto(g, 150); S.giro.vai(P.x, P.z, Math.atan2(P.tx, -P.tz)); corri(4, () => !S.d.aria && !S.d.trick && !S.d.caduta); C.dai('tazza'); corri(1); const n = C.ho?.n; __pad.premi(12); corri(0.05); __pad.premi(12, false); corri(2); return [n, C.ho?.n ?? 0] }); ok('l’oggetto dei cubi si usa col tasto', cubo[1] < cubo[0], cubo)
    // il tempo del gioco è a caso: in una bufera la seggiovia chiude davvero (impianti-vento.js). Qui lo si decide: prima chiusa, poi sereno e si sale
    const vento = await ev(() => { const S = __s.S, C = S.R.mondo.cielo, i = __s.scena.ap.impianti.find((q) => q.tipo !== 'cabinovia'), prima = i.vento?.stato, arriva = () => { S.giro.vai(i.valle[0] + 14, i.valle[1] + 14, Math.atan2(-14, 14)); S.d.v = 5; S.giro.riposo = 0; corri(12, () => { __pad.axes[1] = -0.5; return !!S.giro.salita }); __pad.axes[1] = 0; return !!S.giro.salita }
      window.quieto = () => { C.fronte.smetti(); C.meteo('sereno'); C.prossimo = 1e9; corri(1) }; C.meteo('bufera'); corri(1); const chiusa = i.vento?.stato, su = arriva(); quieto(); return { prima, chiusa, su, dopo: i.vento?.stato } })
    ok('con la bufera la seggiovia in quota è ferma, col sereno riapre', vento.chiusa === 'chiuso' && !vento.su && vento.dopo === 'aperto', vento)
    const sale = await ev(() => { const S = __s.S, i = __s.scena.ap.impianti.find((q) => q.tipo !== 'cabinovia'); quieto(); S.giro.vai(i.valle[0] + 14, i.valle[1] + 14, Math.atan2(-14, 14)); S.d.v = 5; S.giro.riposo = 0; corri(12, (d) => { __pad.axes[1] = -0.5; return !!S.giro.salita }); __pad.axes[1] = 0; const su = !!S.giro.salita, dove = { su, caduta: S.d.caduta?.perche ?? !!S.d.caduta, x: +(S.d.x - i.valle[0]).toFixed(1), z: +(S.d.z - i.valle[1]).toFixed(1), v: +S.d.v.toFixed(1), riposo: S.giro.riposo, vento: i.vento?.stato, ora: S.ora ?? null }; corri(4); return dove }); await foto('seggiovia')
    const cima = await ev(() => { __pad.premi(0); corri(0.05); __pad.premi(0, false); const t = corri(20, () => !__s.S.giro.salita); return [t, !__s.S.giro.salita] }); ok('seggiovia con la tavola e salita saltata col tasto', sale.su && cima[1], [cima, sale])
    // quasi fermi sul piatto: il tasto rosso racchetta (con la tavola, spinge il piede), e battendolo in fretta si va di più; non apre né usa altro
    const rosso = await ev(async () => { const { vivo } = await import('/src/vivo.js'), F = [], via = vivo.su('comando', (e) => F.push(e.che)), S = __s.S, d = S.d, q = __pad, M = d.mondo, prova = (ogni) => { d.caduta = null; d.immune = 5; let k = [0, 9]; for (let a = 0; a < 6.28; a += 0.2) { const p = Math.abs(M.altezza(d.x + Math.sin(a) * 9, d.z - Math.cos(a) * 9) - M.altezza(d.x, d.z)); if (p < k[1]) k = [a, p] } S.giro.vai(d.x, d.z, k[0]); d.v = 0; q.axes = [0, 0, 0, 0]; let t = 9, su = 0; corri(5, () => { t += 1 / 60; if (t >= ogni) { t = 0; q.premi(1) } else if (t > ogni / 2) q.premi(1, false); su = Math.max(su, d.v) }); q.premi(1, false); corri(0.2); return +su.toFixed(1) }, x = d.x, z = d.z, no = prova(99); S.giro.vai(x, z, 0); const lento = prova(1.1); S.giro.vai(x, z, 0); const svelto = prova(0.22); via(); return { no, lento, svelto, usa: F.includes('usa') } })
    ok('col tasto rosso ci si spinge, e più lo si batte più si va', rosso.svelto > rosso.lento + 0.3 && rosso.lento >= rosso.no && !rosso.usa, rosso)
    const pausa = await ev(() => { const q = __pad, premi = (n) => { q.premi(n); corri(0.05); q.premi(n, false); corri(0.05) }; premi(9); const a = __s.S.fase; premi(9); const b = __s.S.fase; premi(8); const c = document.body.classList.contains('cartina'); premi(1); return [a, b, c, __s.S.fase] }); ok('pausa e cartina', pausa.join() === 'pausa,scia,true,scia', pausa)
    ok('vibra e non ha mai chiesto la fotocamera', await ev(() => __pad.vibrazioni > 0 && window.__camera === 0)); await fine()
  },
  // ── le dita: leva, salto, trick trascinato, sguardo; gara con gli sci
  async tocco() {
    const { p, ok, ev, foto, inPista, fine } = await apri('tocco', { w: 412, h: 915, dita: true, io: { pratico: true } }); await ev(PILOTA)
    await p.tap('#aperta'); await p.waitForFunction('document.body.dataset.schermo === "scelta"'); await attendi(300); await p.tap('.p-joystick'); await p.tap('.p-sci'); await foto('scelta'); await p.tap('.via-s'); await inPista()
    ok('si entra a dita, con gli sci', await ev(() => __s.S.leva && __s.S.d.attrezzo === 'sci' && document.body.dataset.leva === 'tocco' && document.getElementById('leve').offsetParent !== null && document.querySelector('.t-salto').getClientRects().length > 0))
    await ev(() => { // un dito: gli stessi eventi del browser, dentro i passi dell'orologio
      window.dito = (el, id) => { const T = (t, x, y) => el.dispatchEvent(new PointerEvent(t, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true })); return { giu: (x, y) => T('pointerdown', x, y), va: (x, y) => T('pointermove', x, y), su: (x, y) => T('pointerup', x, y) } }
      window.leva1 = dito(document.querySelector('.z-sin'), 11)
    })
    const s = await ev(() => { const d = __s.S.d; leva1.giu(100, 760); corri(0.05); leva1.va(150, 760); let n = 0; corri(1, () => { n++; return Math.abs(d.spigolo) > 8 }); corri(0.4); const dx = d.spigolo; leva1.va(60, 760); corri(0.6); const sx = d.spigolo; leva1.va(100, 700); corri(0.6); const giu = __s.S.m.piegaS; leva1.va(100, 662); corri(0.6); const uovo = __s.S.d.raccolto; leva1.va(100, 700); corri(0.5); const aperto = __s.S.d.raccolto; leva1.su(100, 700); corri(0.4); return { n, dx, sx, giu, uovo, aperto, molla: Math.abs(d.spigolo) } }); ok('la leva nasce sotto il pollice; oltre il bordo c’è l’uovo', s.n <= 4 && s.dx > 25 && s.sx < -15 && s.giu > 55 && s.giu < 70 && s.uovo > 0.9 && s.aperto < 0.1 && s.molla < 5, s); await foto('leva')
    const g = await ev(() => { leva1.giu(110, 760); const r = gara((s, f) => leva1.va(110 + s * 58, 760 + f * 58)); leva1.su(110, 760); return r }); ok('gara con gli sci fino all’arrivo', !!g.arrivo && g.porte[0] >= g.porte[1] * 0.6 && g.attrezzo === 'sci' && g.cadute < 3, g); await foto('arrivo')
    const t = await ev(() => { const S = __s.S, d = S.d, A = dito(document.querySelector('.t-salto'), 12), B = dito(document.querySelector('.t-trick'), 13); S.ancora = null; S.R.extra.gare.tregua = 60; let n = 0, k = 0; for (; k < 4 && !n; k++) { d.metti(d.x, d.z, d.corsa ?? d.rotta); d.v = 11; corri(0.5); A.giu(1, 1); corri(0.5); A.su(1, 1); corri(0.08); d.vy += 3; B.giu(300, 800); B.va(300, 740); corri(0.5); B.su(300, 740); corri(2, () => !d.aria); corri(0.4); n = __s.io.pro?.trick?.razzo ?? 0 } return { n, k } }); ok('salto e trick trascinando il tasto in su', t.n > 0, t)
    const v = await ev(() => voloCoiTasti((v, si) => { if (si) document.querySelector(`#trickDita .v-${v}`).dispatchEvent(new PointerEvent('pointerdown', { pointerId: 21, pointerType: 'touch', bubbles: true, cancelable: true })) })); ok('i tasti dei trick si toccano', v.n >= 3 && !v.grave && v.monete >= 10 * v.n, v)
    const c = await ev(() => { const D = dito(document.querySelector('.z-des'), 14), C = __s.comandi.camera; D.giu(300, 400); D.va(360, 400); corri(0.05); const g = C.giro; D.su(360, 400); corri(5); return [g, C.giro] }); ok('col dito a destra ci si guarda attorno', c[0] > 0.3 && Math.abs(c[1]) < 0.1, c)
    const colpo = await ev(() => { const A = dito(document.querySelector('.t-salto'), 15), d = __s.S.d; d.caduta = null; corri(1, () => !d.aria); A.giu(1, 1); A.su(1, 1); let n = 0; corri(0.3, () => { n++; return d.aria > 0 }); return [n, d.aria] }); ok('un tocco brevissimo salta lo stesso', colpo[1] > 0 && colpo[0] <= 4, colpo)
    ok('mai chiesta la fotocamera', await ev(() => window.__camera === 0)); await fine()
  },
  // ── tastiera e mouse; tavola goofy; gara
  async tasti() {
    const { p, ok, ev, foto, inPista, fine } = await apri('tasti', { w: 915, h: 412, io: { pratico: true, modo: 'joystick', attrezzo: 'tavola', guardia: 'goofy', scelto: true } }); await ev(PILOTA)
    await p.click('#aperta'); await inPista(); ok('la scelta è ricordata: si entra subito', await ev(() => __s.S.d.attrezzo === 'tavola' && __s.S.d.guardia === 'goofy' && __s.S.leva))
    await p.keyboard.down('d'); await ev(() => corri(0.7)); const dx = await ev(() => __s.S.d.spigolo); await p.keyboard.up('d'); await p.keyboard.down('ArrowLeft'); await ev(() => corri(0.8)); const sx = await ev(() => __s.S.d.spigolo); await p.keyboard.up('ArrowLeft'); await ev(() => corri(0.5)); ok('A/D e frecce', dx > 25 && sx < -20 && await ev(() => document.body.dataset.leva) === 'tasti', [dx, sx])
    await p.keyboard.down('s'); const f = await ev(() => { __s.S.d.v = 10; corri(3); return [__s.S.d.v, __s.S.d.trav] }); await foto('frena'); await p.keyboard.up('s'); ok('S mette la tavola di traverso e ferma', f[0] < 1.5 && f[1] > 0.8, f)
    const g = await ev(() => { const K = {}, tasto = (k, si) => { if (!!K[k] === si) return; K[k] = si; dispatchEvent(new KeyboardEvent(si ? 'keydown' : 'keyup', { code: k, bubbles: true, cancelable: true })) }; return gara((s, fr) => { tasto('KeyD', s > 0.3); tasto('KeyA', s < -0.3); tasto('KeyS', fr > 0.4) }) }); ok('gara da tastiera fino all’arrivo', !!g.arrivo && g.porte[0] >= g.porte[1] * 0.6 && g.cadute < 4, g); await foto('arrivo')
    await ev(() => corri(1)); const spazio = await ev(() => { const d = __s.S.d; d.caduta = null; corri(1, () => !d.aria); const T = (t) => dispatchEvent(new KeyboardEvent(t, { code: 'Space', cancelable: true })); T('keydown'); corri(0.3); const c = d.carica; T('keyup'); corri(0.05); return [c, d.aria] }); ok('Spazio carica e salta', spazio[0] > 0.3 && spazio[1] > 0, spazio)
    const u = await ev(() => { const S = __s.S, T = (t) => dispatchEvent(new KeyboardEvent(t, { code: 'ShiftLeft', cancelable: true })); corri(2, () => !S.d.aria && !S.d.trick); S.d.caduta = null; T('keydown'); corri(0.6); const a = S.m.uovo; T('keyup'); corri(0.6); return [a, S.m.uovo] }); ok('Maiuscolo tenuto è l’uovo', u[0] > 0.9 && u[1] < 0.1, u)
    const v = await ev(() => { const K = { su: 'KeyR', des: 'KeyE', giu: 'KeyF', sin: 'KeyQ' }; return voloCoiTasti((v, si) => dispatchEvent(new KeyboardEvent(si ? 'keydown' : 'keyup', { code: K[v], cancelable: true }))) }); ok('i trick coi tasti attorno alla mano sinistra', v.n >= 3 && !v.grave && v.monete >= 10 * v.n, v)
    await p.mouse.move(400, 200); await p.mouse.down(); await p.mouse.move(520, 200, { steps: 4 }); const m = await ev(() => { corri(0.05); return __s.comandi.camera.giro }); await p.mouse.up(); ok('col mouse ci si guarda attorno', Math.abs(m) > 0.1, m)
    await p.keyboard.press('Escape'); await ev(() => corri(0.1)); if (await ev(() => __s.S.fase) !== 'pausa') { await p.keyboard.press('p'); await ev(() => corri(0.1)) } const leg = await ev(() => [__s.S.fase, document.getElementById('legenda').textContent]); await foto('pausa'); ok('Esc ferma e mostra i tasti', leg[0] === 'pausa' && /Spazio/.test(leg[1]), leg); await fine()
  },
  // ── cambiare idea dal menu di pausa; un pad che si attacca; il giretto e la scuola restano come prima
  async menu() {
    const { p, ok, ev, foto, inPista, fine } = await apri('menu', { w: 412, h: 915, dita: true, io: { pratico: true, modo: 'joystick', attrezzo: 'sci', scelto: true } })
    const cop = await ev(() => { const T = [...document.querySelectorAll('#casa button')].filter((b) => b.getClientRects().length); __s.comandi.vai(0, 1); const primo = document.activeElement.id; document.activeElement.blur(); return [T.map((b) => b.id).sort().join(), T.filter((b) => b.classList.contains('grande')).length, primo] }); ok('la copertina ha un tasto solo per entrare, più l’ingranaggio, e i comandi partono da «Entra»', cop[0] === 'aperta,impoCasa' && cop[1] === 1 && cop[2] === 'aperta', cop)
    await p.tap('#aperta'); await inPista(); await ev(() => corri(2)); await p.tap('#minimappa'); await attendi(500); await p.tap('#telefono [data-q=gioco]'); await attendi(200); await p.tap('#pausaScelta'); await attendi(300)
    const dove = await ev(() => { const { x, z } = __s.S.d; return [x, z] }); await p.tap('.p-tavola'); await attendi(300); await foto('cambia'); await p.tap('.via-s'); await attendi(300)
    const ora = await ev(() => { corri(1); const d = __s.S.d; return [__s.S.fase, d.attrezzo, d.x, d.z, __s.scena.posaT?.T.addosso, __s.scena.modo] }); ok('sci → tavola dal menu, senza spostarsi', ora[0] === 'scia' && ora[1] === 'tavola' && Math.hypot(ora[2] - dove[0], ora[3] - dove[1]) < 25 && ora[4] === true && ora[5] === 'libero', ora)
    const pad = await ev(() => { const a = document.body.dataset.leva; padFinto('DualSense Wireless Controller (Vendor: 054c)'); __pad.axes[0] = 0.8; corri(0.1); const b = document.body.dataset.leva; return [a, b, document.querySelector('.bottoni').getClientRects().length] }); ok('attacchi un pad: cambiano i segni e spariscono i tasti a schermo', pad.join() === 'tocco,ps,0', pad)
    await ev(() => { __s.avvia(__s.LEZIONI.find((l) => l.id === 'spigolo'), true) }); await inPista(); ok('la scuola resta con gli sci', await ev(() => { corri(0.5); return __s.S.d.attrezzo !== 'tavola' && !__s.scena.posaT.T.addosso && !document.body.classList.contains('leva') && __s.scena.modo === 'sci' })); await fine()
  },
  // ── il corpo messo di fianco sulla tavola: una persona sintetica (prove/finto.js) al posto della fotocamera, dall'inquadratura alla discesa
  async corpo() {
    const { ok, ev, foto, p, inPista, fine } = await apri('corpo', { w: 412, h: 915, dita: true, io: { modo: 'corpo', attrezzo: 'tavola', guardia: 'regular', scelto: true, voce: false, sicuro: (await import('../src/progressi.js')).giornoDi() } })
    await ev(async () => { const { persona } = await import('/prove/finto.js'); window.chi = { yaw: -90, base: 0.5 }; window.Q = { piegaS: 42, piegaD: 42, dietro: 0.1, bustoAvanti: 22, manoAlta: 0.3, manoAvanti: 0.2 }; __s.posa.accendi = async () => {}; __s.posa.prepara = async () => {}; let t = 1000
      window.vedi = () => __s.posa.suPosa({ ...persona({ rumore: 0.003, ...chi }), t: (t += 33) }); window.finto = setInterval(vedi, 33) })
    await p.tap('#aperta'); await p.waitForFunction('window.__s && __s.S?.fianco'); await ev(() => { __s.S.spazio = false }); await attendi(1500); await foto('prepara')
    await p.waitForFunction('window.__s && __s.S.fianco.passo === "posa"', { timeout: 40000 }); await ev(() => { Object.assign(chi, Q) }); await foto('posizione'); await inPista()
    ok('di fianco: ha visto che stai goofy', await ev(() => __s.S.d.guardia === 'goofy' && __s.S.d.attrezzo === 'tavola' && !__s.S.leva)); await foto('passi')
    const r = await ev(() => { clearInterval(finto); const S = __s.S, F = []; let n = 0; corri(75, () => { const P = S.passi; if (n++ % 2 === 0) vedi(); if (!P) return true; const id = P.lista[P.i]?.id; Object.assign(chi, { torce: 0, pende: 0 }, Q); if (P.pausa > 0) return; if (F.at(-1) !== id) F.push(id); if (id === 'punte') chi.pende = 3.5; if (id === 'talloni') chi.pende = -3.5; if (id === 'uovo') Object.assign(chi, { piegaS: 85, piegaD: 85, dietro: 0.17, bustoAvanti: 44 }); if (id === 'frena') chi.torce = -55 }); Object.assign(chi, { torce: 0, pende: 0 }, Q); return { F, riusciti: __s.io.monete / 5, amp: S.fianco.ampiezza } })
    ok('i primi passi della tavola riescono col corpo', r.F.length === 6 && r.riusciti === 6, r)
    const c = await ev(() => { const d = __s.S.d; let n = 0; d.metti(d.x, d.z, d.rotta); d.v = 8; const va = (q, s) => { Object.assign(chi, { torce: 0, pende: 0 }, Q, q); corri(s, () => { if (n++ % 2 === 0) vedi() }) }; va({}, 1); va({ pende: 3.5 }, 0.7); const a = d.spigolo; va({ pende: -3.5 }, 0.9); const b = d.spigolo; return [a, b] }); await foto('talloni'); ok('goofy: sulle punte va a sinistra, sui talloni a destra', c[0] < -20 && c[1] > 20, c)
    const f = await ev(() => { let n = 0; const d = __s.S.d; Object.assign(chi, Q, { pende: 0, torce: -55 }); d.v = 9; corri(5, () => { if (n++ % 2 === 0) vedi() }); return [d.v, d.trav, d.caduta?.causa] }); await foto('frena'); ok('aprendo il petto al telefono ci si ferma', f[0] < 1 && f[1] > 0.8 && !f[2], f); await fine()
  },
}
const t0 = Date.now(), esiti = []; for (const q of quali) esiti.push(...await Promise.allSettled([PROVE[q]()])) // una alla volta: cinque giochi aperti insieme non stanno in memoria
esiti.forEach((e, i) => { if (e.status === 'rejected') { male++; console.log(`NO  ${quali[i]}: si è rotta — ${e.reason?.stack?.split('\n').slice(0, 4).join(' ')}`) } })
await browser.close(); console.log(male ? `${male} DA GUARDARE` : 'TUTTO BENE', `(${((Date.now() - t0) / 1000).toFixed(0)} s)`); process.exit(male ? 1 : 0)
