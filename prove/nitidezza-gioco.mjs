// L'ingrandimento dentro il gioco vero: si accende da solo, si spegne dalla cartina e se lo ricorda, cambia livello senza errori, su computer e telefono.
// Uso: PORTA=5424 node prove/nitidezza-gioco.mjs [cartella per le foto] (VISTA=pc|piedi, LIVELLI=media,alta,estrema)
import puppeteer from 'puppeteer-core'
import { OROLOGIO } from './orologio.js'
const PORTA = process.env.PORTA ?? 5410, FOTO = process.argv[2], VISTA = process.env.VISTA ?? 'pc', LIVELLI = (process.env.LIVELLI ?? 'media').split(','), dita = VISTA === 'piedi', V = dita ? { width: 412, height: 915, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { width: 900, height: 560 }
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'default'}`, '--ignore-gpu-blocklist', '--no-sandbox'] })
let male = 0; const ok = (cosa, si, dati = '') => { if (!si) male++; console.log(`${si ? 'ok ' : 'NO '} ${VISTA}: ${cosa} ${dati}`) }
const p = await b.newPage(), errori = []; p.on('pageerror', (e) => errori.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errori.push(m.text().slice(0, 400)) })
if (dita) await p.setUserAgent({ userAgent: 'Mozilla/5.0 (Linux; Android 16; Pixel 10 Pro XL) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36' })
await p.setViewport(V); await p.evaluateOnNewDocument(() => { if (!localStorage.getItem('spigolo')) localStorage.setItem('spigolo', JSON.stringify({ pratico: true, scelto: true, modo: 'joystick', attrezzo: 'sci', monete: 240 })) }); await p.evaluateOnNewDocument(OROLOGIO)
await p.goto(`http://127.0.0.1:${PORTA}/`); await p.waitForFunction('window.__s?.scena?.mondo && document.body.dataset.schermo === "casa" && document.body.dataset.vivo', { timeout: 90000 })
const stato = () => p.evaluate(() => { const s = __s.scena, N = s.nitida; return { acceso: s.ingrandita, w: N.w, h: N.h, W: N.W, H: N.H, tempo: N.tempo, tela: [s.r.domElement.width, s.r.domElement.height], livello: s.nomeQualita, gl: s.r.getContext().getError() } })
await p.evaluate('__s.scena.bloccaQualita = true; __s.avvia(__s.LIBERO)'); await p.waitForFunction('__s.S?.fase === "scia" && document.body.dataset.schermo === "sci" && !document.body.classList.contains("sipario")', { timeout: 500000 }); ok('alla tacca più bassa è spento', !(await stato()).acceso || (await p.evaluate('__s.scena.regola.tacca')) > 0)
for (const l of LIVELLI) {
  const q = await p.evaluate(async (l) => { const s = __s.scena; s.scegli(l); await s.nitida.prepara(); await s.finitura.programmi; await new Promise((si) => setTimeout(si, 300)); corri(1.2); for (let i = 0; i < 6; i++) unPasso(); return 1 }, l); const d = await stato()
  ok(`${l}: si disegna meno e si mostra di più`, q && d.acceso && d.livello === l && d.W > d.w && d.W / d.w < 1.95 && d.tela[0] === d.W, JSON.stringify(d)); ok(`${l}: niente errori`, !d.gl && !errori.length, errori.slice(0, 2).join(' | ')); if (FOTO) await p.screenshot({ path: `${FOTO}/gioco-${VISTA}-${l}.png` })
}
// il tasto nella cartina
const tasto = await p.evaluate(async () => { const b = document.getElementById('opzNitida'), prima = b.ariaPressed; b.click(); await new Promise((r) => setTimeout(r, 200)); const s = __s.scena, spento = !s.ingrandita && !s.nitida.w, scritto = JSON.parse(localStorage.getItem('spigolo')).nitida; unPasso(); b.click(); await new Promise((r) => setTimeout(r, 200)); unPasso(); return { prima, spento, scritto, riacceso: s.ingrandita, dopo: b.ariaPressed, nomi: b.textContent.trim() } })
ok('il tasto spegne, se lo ricorda e riaccende', tasto.prima === 'true' && tasto.spento && tasto.scritto === false && tasto.riacceso && tasto.dopo === 'true', JSON.stringify(tasto))
if (dita) ok('sul telefono niente Estrema', await p.evaluate(() => { const b = document.getElementById('opzQual'), v = new Set(); for (let i = 0; i < 7; i++) { b.click(); v.add(b.textContent.trim()) } return !v.has('Estrema') && v.has('Ultra') }))
if (FOTO) { await p.evaluate(() => { document.body.classList.add('cartina') }); await new Promise((r) => setTimeout(r, 500)); await p.screenshot({ path: `${FOTO}/gioco-${VISTA}-cartina.png` }) }
ok('nessun errore', !errori.length, errori.slice(0, 3).join(' | ')); await b.close(); console.log(male ? `${male} cose non vanno` : 'TUTTO BENE'); process.exit(male ? 1 : 0)
