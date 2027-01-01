// Il tuo gesto con la palla di neve nel gioco vero, con la camera del gioco: PORTA=5410 USCITE=cartella CASO=piedi|sci LIVELLO=leggera node prove/spigolo-palle-gesto.mjs
// piedi: ti chini, pigi, tiri. sci: tiri scendendo. Un foglio di fotogrammi e a che secondo parte la palla.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { OROLOGIO } from './orologio.js'
const E = process.env, DOVE = E.USCITE ?? 'prove/uscite/palle-neve', caso = E.CASO ?? 'piedi', errori = []; mkdirSync(DOVE, { recursive: true }); let male = 0
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 280000, args: ['--no-sandbox', '--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] })
try {
  const p = await b.newPage(); p.setDefaultTimeout(240000); await p.setViewport({ width: 640, height: 480 }); p.on('pageerror', (e) => errori.push(String(e.stack).slice(0, 400)))
  await p.evaluateOnNewDocument((q) => localStorage.setItem('spigolo', JSON.stringify({ modo: 'joystick', scelto: true, pratico: true, qualita: q, attrezzo: 'sci' })), E.LIVELLO ?? 'leggera'); await p.evaluateOnNewDocument(OROLOGIO); await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`)
  await p.waitForFunction('window.__s?.scena?.mondo && document.body.dataset.schermo === "casa" && document.body.dataset.vivo', { polling: 200 }); await p.evaluate('__s.scena.bloccaQualita = true'); await p.click('#aperta'); await p.waitForFunction('__s.S?.fase === "scia" && __s.S.R?.extra?.inGiro', { polling: 200 })
  const r = await p.evaluate(async (caso) => {
    const S = __s.S, sc = __s.scena, X = S.R.extra, I = X.inGiro, C = X.giochi.cubi; padFinto(); X.gare.tregua = 1e4; try { X.vivi.H.basta = true } catch { /* non c'è */ }
    const g = X.gare.lista[0], P = X.gare.posto(g, 120), a = Math.atan2(P.tx, -P.tz), F = [], foto = () => { for (let i = 0; i < 1; i++) sc.ritrae(); return sc.r.domElement.toDataURL('image/jpeg', 0.88) }, muovi = () => { const q = sc.ritrae; sc.ritrae = () => {}; try { unPasso() } finally { sc.ritrae = q } }
    const serie = (T, fa) => { let i = 0; for (let j = 0; i < T.length && j < 400; j++) { muovi(); fa?.(j / 60); if ((j + 1) / 60 + 1e-6 >= T[i]) { F.push([T[i].toFixed(2), foto()]); i++ } } }; let parte = null
    sc.scala = 0.3; sc.dimensiona()
    if (caso === 'piedi') {
      S.giro.vai(P.x, P.z, a + 1.4); S.d.v = 0; corri(0.6, (d) => { d.trattieni = true }); __pad.premi(13); corri(0.05); __pad.premi(13, false); corri(8, () => I.P.attivo); corri(1); if (!I.P.attivo) throw Error('non si è a piedi'); sc.scala = 1; sc.dimensiona(); const U = I.pugni
      U.comando({ che: 'usa', giu: true }); serie([0.1, 0.25, 0.4, 0.6, 0.85, 1.1, 1.4, 1.75]); if (!U.ho) throw Error('niente palla in mano'); corri(0.3); const n = U.tirate ?? 0; U.comando({ che: 'spara', giu: true }); serie([0.1, 0.2, 0.3, 0.4, 0.47, 0.53, 0.57, 0.62, 0.7, 0.85, 1.05, 1.3], (t) => { if (parte === null && (U.tirate ?? 0) > n) parte = t })
    } else {
      S.giro.vai(P.x, P.z, a); S.d.v = 8; corri(0.4); C.dai('palla'); sc.scala = 1; sc.dimensiona(); serie([0.15, 0.3, 0.45, 0.6, 0.75, 0.9]); corri(0.5); const n = C.palle.length, usa = __s.comandi.leggi.bind(__s.comandi); let una = true; __s.comandi.leggi = (...q) => { const m = usa(...q); if (una) { m.usa = true; una = false } return m }; serie([0.1, 0.2, 0.3, 0.4, 0.47, 0.53, 0.58, 0.63, 0.7, 0.85, 1.05, 1.3, 1.5, 1.8], (t) => { if (parte === null && C.palle.length > n) parte = t }); __s.comandi.leggi = usa
    }
    const w = 400, h = 300, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = w * 5; c.height = h * Math.ceil(F.length / 5); for (let k = 0; k < F.length; k++) { const m = new Image(); m.src = F[k][1]; await m.decode(); x.drawImage(m, k % 5 * w, (k / 5 | 0) * h, w, h); x.fillStyle = '#000b'; x.fillRect(k % 5 * w, (k / 5 | 0) * h, 62, 22); x.fillStyle = '#fff'; x.font = '600 15px sans-serif'; x.fillText(F[k][0] + ' s', k % 5 * w + 6, (k / 5 | 0) * h + 16) }
    return { jpg: c.toDataURL('image/jpeg', 0.9).split(',')[1], parte, caduto: !!S.d.caduta }
  }, caso); writeFileSync(`${DOVE}/gesto-${caso}.jpg`, Buffer.from(r.jpg, 'base64')); delete r.jpg; const ok = r.parte > 0.4 && r.parte < 0.8; if (!ok) male++; console.log(ok ? 'ok ' : 'NO ', 'gesto', caso, JSON.stringify(r))
} catch (e) { male++; console.log('NO ', caso, e.message.slice(0, 600)) } finally { await b.close() } if (errori.length) { male++; console.log('ERRORI', [...new Set(errori)].slice(0, 4).join('\n')) } process.exit(male ? 1 : 0)
