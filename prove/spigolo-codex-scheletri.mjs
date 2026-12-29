// I tre scheletri della latifoglia, soli sul banco: PORTA=5410 USCITE=cartella node prove/spigolo-codex-scheletri.mjs prima|dopo
// Un prato con sette alberi vicini, i tre scheletri uno per uno (12, 60, 95, 120, 160 m), e due film a fotogrammi: chi passa accanto al fusto e chi ha un ramo fra la camera e chi scia.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const E = process.env, versione = process.argv[2] ?? 'dopo', DOVE = join(E.USCITE ?? 'prove/uscite', 'codex-scheletri'); mkdirSync(DOVE, { recursive: true })
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 280000, args: ['--enable-gpu', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] }), errori = []
try {
  const p = await b.newPage(); await p.setViewport({ width: 1000, height: 700 }); p.setDefaultTimeout(240000); p.on('pageerror', (e) => errori.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && errori.push(m.text().slice(0, 700)))
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/prove/alberi-banco.html?livello=ultra`); await p.waitForFunction('window.pronto')
  const scatta = async (nome, dati) => { const foto = await p.evaluate(async (d) => { // d: alberi, occhio, mira, fov, chi (chi scia), t
    const q = window.quale ?? (() => 0), dove = (x, z, v) => { for (let k = 0; k < 90; k++) { const X = x + (k % 9) * .3, Z = z + Math.floor(k / 9) * .3; if (v === undefined || q(X, Z) === v) return [X, Z] } return [x, z] }
    if (d.alberi) { pianta(d.alberi.map(([x, z, h, v]) => { const [X, Z] = window.quale ? dove(x, z, v) : [x, z]; if (v === d.segui) window.CENTRO = [X, Z]; return [X, Z, h, 5] })); B.diradati?.clear() }
    const [cx, cz] = d.segui !== undefined ? CENTRO : [0, 0], C = ARIA.uChi.value; if (d.chi) C.set(d.chi[0] + cx, d.chi[1], d.chi[2] + cz, 1.5); else C.set(0, -1e4, 0, 0); omino?.(...(d.chi ? [d.chi[0] + cx, 0, d.chi[2] + cz] : [0, -50, 0]))
    const f = () => guarda(d.occhio[0] + cx, d.occhio[1], d.occhio[2] + cz, d.mira[0] + cx, d.mira[1], d.mira[2] + cz, d.fov); for (let i = 0; i < 3; i++) { f(); await new Promise((r) => setTimeout(r, 90)) } f(); return document.getElementById('c').toDataURL('image/jpeg', .92).split(',')[1] }, dati)
    writeFileSync(join(DOVE, `${versione}-${nome}.jpg`), Buffer.from(foto, 'base64')) }
  const PRATO = [[0, -20, 12, 0], [9, -26, 13, 1], [-9, -25, 11, 2], [17, -18, 10, 2], [-17, -19, 13, 1], [4, -38, 14, 2], [-5, -40, 12, 0]]
  await scatta('prato', { alberi: PRATO, occhio: [0, 1.7, 8], mira: [0, 5, -20], fov: 58 }); await scatta('prato-ombre', { occhio: [14, 9, 2], mira: [0, 2, -24], fov: 58 })
  for (const v of [0, 1, 2]) for (const [n, d, fov] of [['12m', 12, 62], ['60m', 60, 15], ['95m', 95, 9.6], ['120m', 120, 7.6], ['160m', 160, 5.7]]) await scatta(`scheletro${v}-${n}`, { alberi: [[13, -90, 13, v]], segui: v, occhio: [d * .34, 1.7, d * .94], mira: [0, 6, 0], fov })
  for (let k = 0; k < 10; k++) await scatta(`passa-${k}`, { alberi: [[13, -90, 11, 1]], segui: 1, occhio: [.9, 1.7, 5.5 - k * .9], mira: [.4, 2.6, -8 - k * .9], fov: 68 }) // si cammina rasente al fusto
  for (let k = 0; k < 10; k++) await scatta(`segue-${k}`, { alberi: [[13, -90, 11, 1]], segui: 1, occhio: [-7 + k * 1.5, 2.6, 5], mira: [-7 + k * 1.5, 1.2, -4], chi: [-7 + k * 1.5, .75, -2.5], fov: 62 }) // l'albero passa fra la camera e chi scia
  console.log(versione, 'scheletri fatti')
} finally { await b.close(); console.log(errori.length, 'errori', errori.slice(0, 3)) }
if (errori.length) process.exit(1)
