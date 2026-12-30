// Le foto dello schermo pulito nei momenti che `schermo-pulito.mjs` non tocca: missione, dialogo, cartina, seggiovia, gara, a piedi, pausa, corpo davanti alla fotocamera.
// Uso: PORTA=5424 VISTA=piedi|traverso|pc|corpo node prove/schermo-momenti.mjs cartella [momento,momento…]   Controlla anche che «Termina», nella pausa, porti fuori.
import puppeteer from 'puppeteer-core'
import { OROLOGIO } from './orologio.js'
const V = process.env.VISTA ?? 'piedi', DOVE = process.argv[2], dita = V !== 'pc', [w, h] = { piedi: [412, 915], corpo: [412, 915], traverso: [915, 412], pc: [1280, 800] }[V]
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'default'}`, '--ignore-gpu-blocklist', '--no-sandbox'] })
const p = await b.newPage(), errori = []; p.on('pageerror', (e) => errori.push(e.message)); await p.setViewport({ width: w, height: h, hasTouch: dita, isMobile: dita })
await p.evaluateOnNewDocument(() => localStorage.setItem('spigolo', JSON.stringify({ pratico: true, scelto: true, modo: 'joystick', attrezzo: 'sci', monete: 240 }))); await p.evaluateOnNewDocument(OROLOGIO)
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction('window.__s?.scena?.mondo && document.body.dataset.schermo === "casa" && document.body.dataset.vivo', { timeout: 90000 }); await p.evaluate('__s.scena.scala = .5; __s.scena.dimensiona(); __s.scena.bloccaQualita = true')
if (dita) await p.tap('#aperta'); else { await p.keyboard.press('ArrowDown'); await p.click('#aperta') }
await p.waitForFunction('window.__s && __s.S?.fase === "scia"', { timeout: 90000 })
await p.evaluate(() => { const S = __s.S; S.passi = null; S.R.extra.gare.tregua = 900; const g = S.R.extra.gare.lista[0], P = S.R.extra.gare.posto(g, 60); S.giro.vai(P.x, P.z, Math.atan2(P.tx, -P.tz)); S.d.v = 9; corri(2) })
if (V === 'corpo') await p.evaluate(() => document.body.classList.remove('leva'))
const MOMENTI = {
  scia: () => {},
  missione: () => { __s.S.fase = 'pausa'; const I = document.getElementById('impresa'), D = document.getElementById('dialogo'); I.className = 'su'; I.querySelector('b').textContent = 'Fumagalli 120 m'; I.querySelector('i').style.setProperty('--k', .5); D.className = 'su radio'; D.querySelector('.riga b').textContent = 'Fumagalli'; D.querySelector('.riga span').textContent = 'Più piano, per favore. Così non le sto dietro.'; document.getElementById('avviso').className = 'su lieve'; document.getElementById('avviso').textContent = 'Più peso fuori' },
  cartina: () => { __s.S.fase = 'scia'; document.getElementById('avviso').className = ''; corri(.6); document.getElementById('minimappa').onclick() },
  pausa: () => { document.querySelector('#telefono .tasca').click(); const c = document.body.classList; __s.S.fase = 'pausa'; c.add('inPausa') },
  seggiovia: () => { document.getElementById('riprendi').onclick(); const S = __s.S; S.giro.parti(__s.scena.ap.impianti[1]); document.body.classList.add('seggiovia'); corri(3) },
  gara: () => { const S = __s.S, G = S.R.extra.gare; S.giro.salita = null; document.body.classList.remove('seggiovia'); G.tregua = 0; const g = G.lista[0], P = G.posto(g, -3); S.giro.vai(P.x, P.z, Math.atan2(P.tx, -P.tz)); corri(7) },
  dialogo: () => { document.getElementById('avviso').className = ''; document.getElementById('impresa').className = ''; __s.S.R.extra.gare.lascia(); const H = __s.S.R.extra.vivi.H, g = H.storia.datori[0]; __s.S.giro.vai(g.x + 3, g.z + 3, Math.atan2(-3, 3)); __s.S.d.v = 0; corri(1); H.comando('parla'); corri(9) },
  piedi: () => { const S = __s.S; S.R.extra.vivi.H.interrompi(); corri(1); S.R.extra.inGiro?.scendi?.(); comandi_piedi(); corri(2) },
}
await p.evaluate(() => { window.comandi_piedi = () => { document.getElementById('leve').classList.add('piedi') } })
for (const n of process.argv[3]?.split(',') ?? Object.keys(MOMENTI)) { try { await p.evaluate(MOMENTI[n]) } catch (e) { errori.push(`${n}: ${e.message.split('\n')[0]}`) } await new Promise((r) => setTimeout(r, 900)); await p.screenshot({ path: `${DOVE}/m-${V}-${n}.png` }) }
// dal telefono alla pausa, e fuori
await p.evaluate(() => { const S = __s.S; S.fase = 'scia'; S.giro.salita = null; S.R.extra.gare.lascia(); document.body.classList.remove('seggiovia', 'inPausa'); document.getElementById('minimappa').onclick(); document.querySelector('#telefono [data-q=gioco]').click(); document.getElementById('finisci').scrollIntoView() }); await new Promise((r) => setTimeout(r, 300))
if (dita) await p.tap('#finisci'); else await p.click('#finisci'); await new Promise((r) => setTimeout(r, 1500)); const dove = await p.evaluate('document.body.dataset.schermo + (document.body.classList.contains("cartina") ? " cartina" : "")')
if (!['fine', 'casa'].includes(dove)) errori.push(`«Termina» lascia in ${dove}`); console.log(V, 'termina →', dove, errori.length ? `MALE ${errori.join(' | ')}` : 'tutto ok'); await b.close(); process.exit(errori.length ? 1 : 0)
