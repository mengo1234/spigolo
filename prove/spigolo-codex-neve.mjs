// La neve piccola sola sul banco: PORTA=5410 USCITE=cartella node prove/spigolo-codex-neve.mjs prima|dopo
// I pezzi di neve rotta del ciglio e dei vialetti (src/ciglio.js, blocco) a 3 m, 1 m e 40 cm, e lo sbuffo che cade da un ramo carico (Cascata) in otto istanti.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const E = process.env, versione = process.argv[2] ?? 'dopo', DOVE = join(E.USCITE ?? 'prove/uscite', 'codex-neve'); mkdirSync(DOVE, { recursive: true })
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 280000, args: ['--enable-gpu', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] }), errori = []
try {
  const p = await b.newPage(); await p.setViewport({ width: 1000, height: 700 }); p.setDefaultTimeout(240000); p.on('pageerror', (e) => errori.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && errori.push(m.text().slice(0, 700)))
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/prove/alberi-banco.html?livello=ultra`); await p.waitForFunction('window.pronto')
  const foto = async (nome, ...v) => writeFileSync(join(DOVE, `${versione}-${nome}.jpg`), Buffer.from(await p.evaluate(async (v) => { guarda(...v); await new Promise((r) => setTimeout(r, 60)); guarda(...v); return document.getElementById('c').toDataURL('image/jpeg', .92).split(',')[1] }, v), 'base64'))
  await p.evaluate(async () => {
    const { blocco } = await import('/src/ciglio.js'), s = B.scena; pianta([[0, -14, 12, 0]])
    const S = s, tutto = []; for (let i = 0; i < 90; i++) { const c = (k) => { const q = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return q - Math.floor(q) }, g = blocco(1 + i % 3, 3), r = .025 + .12 * c(1) ** 3 + (c(2) > .6 ? .02 : 0); g.rotateY(c(3) * 6.28); g.scale(r * (.8 + .6 * c(4)), r * (.7 + .4 * c(5)), r); g.translate((c(6) - .5) * 2.4, r * .12, (c(7) - .5) * 1.4 + 6); tutto.push(g) }
    let suolo; S.traverse((o) => { if (!suolo && o.isMesh && o.material?.isMeshStandardMaterial) suolo = o }); for (const g of tutto) { const o = new suolo.constructor(g, new suolo.material.constructor({ color: 0xe4eaf4, roughness: .93 })); o.castShadow = o.receiveShadow = true; S.add(o) } })
  await foto('grumi-3m', 0, 1.6, 9, 0, 0, 6, 45); await foto('grumi-1m', .3, .75, 7.3, 0, 0, 6, 45); await foto('grumi-40cm', .1, .3, 6.5, 0, .02, 6.1, 50)
  const c = await p.evaluate(async () => { const { Cascata } = await import('/src/alberi.js'); if (!Cascata) return false; const S = B.scena, C = window.CASCATA = new Cascata(S); C.u.uDa.value.set(.9, 5.2, -12.6, .75); C.u.uPunto.value = 700 * 2.1; C.o.visible = true; return true })
  if (c) for (const t of [.2, .5, .9, 1.3, 1.8, 2.3, 2.8, 3.4]) { await p.evaluate((t) => { CASCATA.u.uEta.value = t; CASCATA.o.visible = true }, t); await foto('sbuffo-' + Math.round(t * 10).toString().padStart(2, '0'), 0, 1.7, -1, .6, 3.4, -13, 51) }
  console.log(versione, 'neve fatta', c)
} finally { await b.close(); console.log(errori.length, 'errori', errori.slice(0, 3)) }
if (errori.length) process.exit(1)
