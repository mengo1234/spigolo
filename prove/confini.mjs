// Storia e incontri stanno solo nel mondo aperto: nel browser vero si entra e si esce da demo, primi passi, seggiovia e Scuola
// con una missione di notte in corso, e non deve restare niente (dialoghi, riquadri, buio, comparse). node prove/confini.mjs (server acceso)
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); p.setDefaultNavigationTimeout(150000); await p.setViewport({ width: 412, height: 915, deviceScaleFactor: 0.5 })
let no = 0; const vero = (ok, t, nota = '') => { console.log(ok ? 'ok ' : 'NO ', t, ok ? '' : nota); if (!ok) no++ }, errori = []
p.on('pageerror', (e) => errori.push(e.stack.split('\n').slice(0, 4).join(' | '))); const dormi = (ms) => new Promise((r) => setTimeout(r, ms))
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("document.body.dataset.vivo && document.body.dataset.schermo==='casa'", { timeout: 200000 })
await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.gente?.pronti", { timeout: 400000 })
await p.evaluate(() => { window.R = __s.S.R; window.H = R.extra.vivi.H; H.salva = () => {}; window.luce = __s.scena.r.toneMappingExposure
  window.stato = () => ({ attivo: !!H.attivo, missione: H.storia.ora?.M?.id ?? null, dialogo: !!H.dialogo, riquadro: getComputedStyle(document.getElementById('impresa') ?? document.createElement('i')).opacity !== '0' && !!document.getElementById('impresa')?.classList.contains('su'), scena: document.body.classList.contains('dialogo'), luce: ((h) => h > 18.8 || h < 6 ? 0.2 : 1)(__s.scena.ap?.cielo?.h ?? 12) /* la notte la fa il cielo, l'esposizione si adatta */, comparse: H.comparse.length })
  window.notte = async () => { __s.S.leva = true; __s.comandi.accendi(true); __s.S.fase = 'scia'; __s.S.demo = false; /* con le levette: qui nessuno sta davanti alla fotocamera */ __s.S.passi = null; __s.S.d.cade = false; await new Promise((r) => setTimeout(r, 1200)); H.storia.T.fatte = { lama: 3, brodo: 3, smarrito: 3 }; H.storia.aggiorna(); const g = H.storia.datori.find((q) => q.M.id === 'gatta'); __s.S.giro.vai(g.x, g.z - 4, 0); __s.S.d.v = 0; H.storia.parte(g, H.storia.datori.find((q) => q.M.id === 'gatta').M.tappe.findIndex((t) => t.tipo)); await new Promise((r) => setTimeout(r, 2500)) } })
const vuoto = (s) => !s.attivo && !s.missione && !s.dialogo && !s.riquadro && !s.scena && s.luce > 0.95, stato = () => p.evaluate(() => stato())
await dormi(4000); let s = await stato(); vero(vuoto(s) && !s.comparse, 'nella demo non succede niente', JSON.stringify(s))
await p.evaluate(() => notte()); s = await stato(); vero(s.attivo && s.missione === 'gatta' && s.luce < 0.5, 'nel mondo aperto parte la missione di notte', JSON.stringify(s))
await p.evaluate(() => { __s.S.demo = true }); await dormi(2500); s = await stato(); vero(vuoto(s), 'torna la demo: missione chiusa, luce tornata', JSON.stringify(s))
await p.evaluate(() => notte()); await p.evaluate(() => { const S = __s.S; S.giro.sali(S.giro.M.impianti[0]) }); await dormi(3500); s = await stato(); vero(!s.missione && !s.dialogo && !s.riquadro && s.luce > 0.95, 'in seggiovia: missione lasciata, luce tornata', JSON.stringify(s))
await p.evaluate(() => notte())
await p.evaluate(() => { H.puo = ((f) => (q) => f.call(H, q) && !window.gara)(H.puo); window.gara = true }); await dormi(2500); s = await stato(); vero(vuoto(s), 'comincia una gara: missione chiusa', JSON.stringify(s)); await p.evaluate(() => { window.gara = false })
await p.evaluate(() => notte()); s = await stato(); vero(s.missione === 'gatta', 'e poi si può ripartire', JSON.stringify(s))
await p.evaluate(() => { __s.avvia(__s.LEZIONI.find((l) => l.id === 'spigolo'), true) }); await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && !__s.S.giro", { timeout: 200000 }); await dormi(3000)
s = await stato(); vero(!s.missione && !s.dialogo && !s.riquadro && !s.scena && s.luce > 0.95, 'a Scuola non resta niente', JSON.stringify(s))
vero(!errori.length, 'nessun errore nella pagina', errori.slice(0, 3).join('\n')); console.log(no ? `DA SISTEMARE: ${no}` : 'TUTTO BENE'); await b.close(); process.exit(no ? 1 : 0)
