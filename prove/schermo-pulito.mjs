// Quanto schermo coprono scritte e tasti mentre si scia, sul telefono e sul computer. Le cose si contano per superficie, senza contare due volte dove si sovrappongono.
// Uso: PORTA=5424 node prove/schermo-pulito.mjs [cartella per le foto]
import puppeteer from 'puppeteer-core'
import { OROLOGIO } from './orologio.js'
const PORTA = process.env.PORTA ?? 5410, FOTO = process.argv[2]
const VISTE = { piedi: { w: 412, h: 915, dita: true, max: 17 }, traverso: { w: 915, h: 412, dita: true, max: 19 }, pc: { w: 1280, h: 800, max: 7 }, pcgrande: { w: 1920, h: 1080, max: 6 } }
const quali = process.env.VISTE?.split(',') ?? Object.keys(VISTE)
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'default'}`, '--ignore-gpu-blocklist', '--no-sandbox'] })
let male = 0; const ok = (cosa, si, dati = '') => { if (!si) male++; console.log(`${si ? 'ok ' : 'NO '} ${cosa} ${dati}`) }
/** Dentro la pagina: ogni cosa visibile sopra la montagna, col suo rettangolo. */
const CONTA = () => {
  const W = innerWidth, H = innerHeight, N = 4, griglia = new Uint8Array(Math.ceil(W / N) * Math.ceil(H / N)), L = Math.ceil(W / N), chi = []
  const cose = '#leve .leva, #leve .tasto, .tachimetro, .pillole > span, .punteggio, .piega, .peso, #specchio, #menu, .chiudi, #minimappa, #nomePista, #compito, #garaBox, #trickCarta, #trickOra, #impresa, #armaBox, #cuboBox, #ricercato, #avviso, #dialogo .riga span, #dialogo .scelte button, .cartello, #fps, #attacca, #energia, #fiato, #salta'
  for (const e of document.querySelectorAll(cose)) {
    const r = e.getBoundingClientRect(); if (!r.width || !r.height || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
    if (e.closest('#avviso') && !document.getElementById('avviso').classList.contains('su')) continue
    let o = 1; for (let q = e; q; q = q.parentElement) o *= +getComputedStyle(q).opacity; if (o < 0.08) continue
    const x0 = Math.max(0, r.left / N | 0), x1 = Math.min(L, Math.ceil(r.right / N)), y0 = Math.max(0, r.top / N | 0), y1 = Math.min(Math.ceil(H / N), Math.ceil(r.bottom / N)); let n = 0
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { n++; griglia[y * L + x] = 1 }
    chi.push([e.id || e.className.baseVal || e.className.split(' ').slice(0, 2).join('.'), +(n / griglia.length * 100).toFixed(1), Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)])
  }
  // la fascia dove si guarda: chi scia e la pista davanti
  let centro = 0, tot = 0; for (let y = H * .3 / N | 0; y < H * .72 / N; y++) for (let x = W * .25 / N | 0; x < W * .75 / N; x++) { tot++; centro += griglia[y * L + x] }
  return { tutto: +(griglia.reduce((a, q) => a + q, 0) / griglia.length * 100).toFixed(1), centro: +(centro / tot * 100).toFixed(1), chi }
}
for (const v of quali) {
  const { w, h, dita = false, max } = VISTE[v], c = await b.createBrowserContext(), p = await c.newPage(), errori = []; p.on('pageerror', (e) => errori.push(e.message))
  await p.setViewport({ width: w, height: h, hasTouch: dita, isMobile: dita })
  await p.evaluateOnNewDocument(() => localStorage.setItem('spigolo', JSON.stringify({ pratico: true, scelto: true, modo: 'joystick', attrezzo: 'sci', monete: 240 }))); await p.evaluateOnNewDocument(OROLOGIO)
  await p.goto(`http://127.0.0.1:${PORTA}/`); await p.waitForFunction('window.__s?.scena?.mondo && document.body.dataset.schermo === "casa" && document.body.dataset.vivo', { timeout: 90000 }); await p.evaluate('__s.scena.scala = .6; __s.scena.dimensiona(); __s.scena.bloccaQualita = true')
  if (dita) await p.tap('#aperta'); else { await p.keyboard.press('ArrowDown'); await p.click('#aperta') }
  await p.waitForFunction('window.__s && __s.S?.fase === "scia"', { timeout: 90000 })
  await p.evaluate(() => { const S = __s.S; S.passi = null; S.R.extra.gare.tregua = 900; const i = __s.scena.ap.impianti[1]; S.giro.parti(i); S.giro.salita = null; document.body.classList.remove('seggiovia'); const g = S.R.extra.gare.lista[0], P = S.R.extra.gare.posto(g, 60); S.giro.vai(P.x, P.z, Math.atan2(P.tx, -P.tz)); S.d.v = 9; corri(2.5) })
  const foto = async (n) => { await p.evaluate(() => new Promise((r) => setTimeout(r, 450))); if (FOTO) await p.screenshot({ path: `${FOTO}/${v}-${n}.png` }); return p.evaluate(CONTA) }
  const stati = { scia: () => {}, avviso: () => { const a = document.getElementById('avviso'); a.className = 'su bene'; a.textContent = 'Perfetto, senti questa posizione' }, caduta: () => { const a = document.getElementById('avviso'); a.className = 'su caduta'; a.textContent = 'Ghiaccio: frena prima!' },
    missione: () => { document.getElementById('avviso').className = ''; const R = __s.S.R.extra.vivi, I = document.getElementById('impresa'), D = document.getElementById('dialogo'); __s.S.fase = 'pausa'; if (!I || !D) throw new Error('la regia non c’è'); I.className = 'su'; I.querySelector('b').textContent = 'Fumagalli 120 m'; I.querySelector('i').style.setProperty('--k', .5); D.className = 'su radio'; D.querySelector('.riga b').textContent = 'Fumagalli'; D.querySelector('.riga span').textContent = 'Più piano, per favore. Così non le sto dietro.' } }
  for (const [n, f] of Object.entries(stati)) {
    await p.evaluate(f); const q = await foto(n); console.log(`   ${v} ${n}: coperto ${q.tutto}% · in mezzo ${q.centro}%`); if (process.env.TUTTO) console.log(q.chi.map((x) => x.join(' ')).join('\n'))
    if (n === 'scia') { ok(`${v}: sciando si vede la montagna`, q.tutto <= max, `${q.tutto}% ≤ ${max}%`); ok(`${v}: in mezzo resta libero`, q.centro <= 4, `${q.centro}%`); if (dita) { ok(`${v}: niente X e niente menu in alto`, !q.chi.some((x) => ['menu', 'chiudi'].includes(x[0]))); const piccoli = q.chi.filter((x) => /tasto/.test(x[0]) && Math.min(x[4], x[5]) < 44); ok(`${v}: i tasti si prendono col pollice`, !piccoli.length, JSON.stringify(piccoli)) } }
  }
  ok(`${v}: nessun errore`, !errori.length, errori.join(' | ')); await c.close()
}
await b.close(); console.log(male ? `${male} DA SISTEMARE` : 'tutto ok'); process.exit(male ? 1 : 0)
