// L'ingrandimento di qualità a confronto: la stessa veduta disegnata intera, a due terzi e tirata, e a due terzi ricostruita. Ferma e mentre si scia.
// Uso: PORTA=5424 node prove/nitidezza.mjs [cartella per le foto] (LIVELLO=media|alta, LARGO=960, ALTO=600)
import puppeteer from 'puppeteer-core'
import { OROLOGIO } from './orologio.js'
const PORTA = process.env.PORTA ?? 5410, FOTO = process.argv[2], LIVELLO = process.env.LIVELLO ?? 'media', W = +(process.env.LARGO ?? 960), H = +(process.env.ALTO ?? 600)
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 500000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'default'}`, '--ignore-gpu-blocklist', '--no-sandbox'] })
let male = 0; const ok = (cosa, si, dati = '') => { if (!si) male++; console.log(`${si ? 'ok ' : 'NO '} ${cosa} ${dati}`) }
const p = await b.newPage(), errori = []; p.on('pageerror', (e) => errori.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' || /THREE.*(error|warn)/i.test(m.text())) errori.push(m.text().slice(0, 600)) })
await p.setViewport({ width: W, height: H }); await p.evaluateOnNewDocument(() => localStorage.setItem('spigolo', JSON.stringify({ pratico: true, scelto: true, modo: 'joystick', attrezzo: 'sci', monete: 240 }))); await p.evaluateOnNewDocument(OROLOGIO)
await p.goto(`http://127.0.0.1:${PORTA}/`); await p.waitForFunction('window.__s?.scena?.mondo && document.body.dataset.schermo === "casa" && document.body.dataset.vivo', { timeout: 90000 })
await p.evaluate('__s.scena.bloccaQualita = true; __s.avvia(__s.LIBERO)'); await p.waitForFunction('__s.S?.fase === "scia" && document.body.dataset.schermo === "sci" && !document.body.classList.contains("sipario")', { timeout: 400000 })
const D = await p.evaluate(async (livello, W, H) => {
  const s = __s.scena, r = s.r, g = r.getContext(), T = await import('/src/qualita.js'), { LUCE } = await import('/src/luce.js'), aspetta = (n) => new Promise((si) => setTimeout(si, n)); window.requestAnimationFrame = () => 0; await aspetta(600)
  s.regola.fissa(T.taccaDi(livello)); s.scelta = livello; s.applica(true); await s.nitida.prepara(); if (s.finitura.programmi) await s.finitura.programmi; await aspetta(200); s.ritrae(); await aspetta(1500)
  const tela = document.createElement('canvas'), x = tela.getContext('2d', { willReadFrequently: true }); tela.width = W; tela.height = H
  const presa = () => { x.imageSmoothingQuality = 'high'; x.drawImage(r.domElement, 0, 0, W, H); return { px: x.getImageData(0, 0, W, H).data, png: tela.toDataURL('image/png') } }
  const senza = (scala) => { s.ingrandisce = 'spento'; s.scala = scala; s.dimensiona(); s.ritrae(); return presa() }
  const con = (giri, prima = () => {}) => { s.ingrandisce = 'qualita'; s.scala = 1 / 1.5; const vero = s.finale; s.finale = () => 1; s.dimensiona(); delete s.finale; for (let i = 0; i < giri; i++) { prima(i, giri); s.ritrae() } return presa() }
  const scarto = (a, q) => { let e = 0, n = 0; for (let i = 0; i < a.px.length; i += 4) for (let k = 0; k < 3; k++) { const d = a.px[i + k] - q.px[i + k]; e += d * d; n++ } return +(10 * Math.log10(65025 / (e / n))).toFixed(2) }
  // quanto è inciso: differenze fra vicini
  const inciso = (a) => { let e = 0; for (let y = 0; y < H; y++) for (let i = 0; i < W - 1; i++) { const q = (y * W + i) * 4; e += Math.abs(a.px[q + 1] - a.px[q + 5]) } return +(e / W / H).toFixed(2) }
  // il metro: quattro punti per punto, ma con trame e disegni scelti per la finezza dello schermo, come nelle altre
  const vera = () => { const tiene = (u, v) => Object.defineProperty(u, 'value', { get: () => v, set() {}, configurable: true }), torna = (u, v) => Object.defineProperty(u, 'value', { value: v, writable: true, configurable: true, enumerable: true }); senza(1); const uno = LUCE.uPixel.value; tiene(LUCE.uScarto, 1); tiene(LUCE.uPixel, uno); const q = senza(2); torna(LUCE.uScarto, 0); torna(LUCE.uPixel, uno); return q }
  const F = { vero: vera(), intero: senza(1), tirato: senza(1 / 1.5), solo: con(1), fermo: con(40) }
  // in movimento: la camera avanza e gira come in pista, e arriva nello stesso posto
  const P = s.c.position.clone(), Q = s.c.quaternion.clone(), G = s.tu.gruppo.position.clone(), av = s.c.getWorldDirection(s.pos.clone())
  F.moto = con(30, (i, n) => { const k = i - n + 1; s.c.position.copy(P).addScaledVector(av, k * 0.2); s.tu.gruppo.position.copy(G).addScaledVector(av, k * 0.2); s.c.quaternion.copy(Q); s.c.rotateY(k * 0.004); s.c.updateMatrixWorld(); s.tu.gruppo.updateMatrixWorld(true) })
  // lo stesso percorso con SGSR 2 di Qualcomm, stessi dati in ingresso (prove/sgsr2.js)
  const { conQualcomm } = await import('/prove/sgsr2.js'), nostro = s.nitida.mTempo, via = (k) => { s.c.position.copy(P).addScaledVector(av, k * 0.2); s.tu.gruppo.position.copy(G).addScaledVector(av, k * 0.2); s.c.quaternion.copy(Q); s.c.rotateY(k * 0.004); s.c.updateMatrixWorld(); s.tu.gruppo.updateMatrixWorld(true) }
  s.nitida.mTempo = conQualcomm(nostro); via(0); F.qualcommFermo = con(40); s.nitida.vale = false; F.qualcommMoto = con(30, (i, n) => via(i - n + 1)); s.nitida.mTempo = nostro
  const dati = {}; for (const k in F) dati[k] = { db: k === 'vero' ? 0 : scarto(F.vero, F[k]), inciso: inciso(F[k]) }
  return { dati, foto: Object.fromEntries(Object.entries(F).map(([k, v]) => [k, v.png])), errore: g.getError(), misure: [s.nitida.w, s.nitida.h, s.nitida.W, s.nitida.H, s.nitida.tempo], e: s.c.projectionMatrix.elements[8] }
}, LIVELLO, W, H)
console.log(LIVELLO, JSON.stringify(D.dati), D.misure.join(' ')); const d = D.dati
if (FOTO) { const fs = await import('node:fs'); fs.mkdirSync(FOTO, { recursive: true }); for (const [k, v] of Object.entries(D.foto)) fs.writeFileSync(`${FOTO}/${LIVELLO}-${k}.png`, Buffer.from(v.split(',')[1], 'base64')) }
ok('fermo: più vicino al vero dell’immagine tirata', d.fermo.db > d.tirato.db + 1, `${d.tirato.db} → ${d.fermo.db} dB`)
ok('in movimento: anche', d.moto.db > d.tirato.db, `${d.moto.db} dB`)
ok('in movimento: meglio di SGSR 2', d.moto.db >= d.qualcommMoto.db - 0.05, `${d.qualcommMoto.db} → ${d.moto.db} dB`)
ok('più inciso dell’immagine tirata', d.moto.inciso > d.tirato.inciso * 1.1, `${d.tirato.inciso} → ${d.moto.inciso}, vero ${d.vero.inciso}`)
ok('la camera torna al suo posto', Math.abs(D.e) < 1e-9); ok('nessun errore', !errori.length && !D.errore, errori.slice(0, 3).join(' | '))
await b.close(); console.log(male ? `${male} cose non vanno` : 'TUTTO BENE'); process.exit(male ? 1 : 0)
