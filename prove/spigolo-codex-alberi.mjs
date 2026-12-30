// Gli alberi di Codex da soli sul banco, senza il gioco: PORTA=5410 node prove/spigolo-codex-alberi.mjs prima|dopo (SOLO=latifoglia per una specie)
// Abete, larice, latifoglia e cirmolo a 25, 10 m, 2 m, col piede del fusto a 50 cm da due lati, e la latifoglia nei passaggi verso il cartello (45, 80, 130 m).
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const E = process.env, versione = process.argv[2] ?? 'dopo', DOVE = join(E.USCITE ?? 'prove/uscite', 'codex-alberi'); mkdirSync(DOVE, { recursive: true })
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 280000, args: ['--enable-gpu', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] }), errori = []
try {
  const p = await b.newPage(); await p.setViewport({ width: 800, height: 800 }); p.setDefaultTimeout(240000); p.on('pageerror', (e) => errori.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && errori.push(m.text().slice(0, 500)))
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/prove/alberi-banco.html?livello=ultra`); await p.waitForFunction('window.pronto')
  for (const [nome, t, tinta] of (E.SOLO ? (L) => L.filter((q) => E.SOLO.split(',').includes(q[0])) : (L) => L)([['abete', 0, 0.95], ['larice', 3, 1], ['latifoglia', versione === 'prima' ? 3 : 5, 0.82], ['cirmolo', 4, 0.95]])) {
    const viste = { '25m': [25, 0.35, 6, 45], '10m': [10, 0.35, 5, 68], '2m': [3.6, 0.35, 1.9, 58], 'piede-a': [0.95, 0.35, 0.3, 58], 'piede-b': [0.95, 2.4, 0.3, 58], ...(nome === 'latifoglia' ? { '50cm': [4.6, 0.35, 4.3, 14], 'sotto': [2.2, 1.6, 8, 75], 'altro-lato': [14, 2.1, 6, 58], '45m': [45, 0.35, 6, 22], '80m': [80, 0.35, 6, 12.5], '130m': [130, 0.35, 6, 7.7] } : {}) }
    for (const [v, [d, a, mira, fov]] of Object.entries(viste)) {
      const [tri, foto] = await p.evaluate(async (t, tinta, segno, d, a, mira, fov) => {
        const x = 13.7, z = -90; pianta([[x, z, 13, t], [x - 9, z - 16, 11, t], [x + 10, z - 20, 15, t]]); for (const P of B.piante.values()) for (let k = 0; k < P.tipi.length; k += 4) P.tipi[k + 1] = tinta * segno
        let n; for (let i = 0; i < 3; i++) { n = guarda(x + Math.sin(a) * d, d < 2 ? 0.75 : 1.75, z + Math.cos(a) * d, x, mira, z, fov); await new Promise((r) => setTimeout(r, 120)) } guarda(x + Math.sin(a) * d, d < 2 ? 0.75 : 1.75, z + Math.cos(a) * d, x, mira, z, fov); const foto = document.getElementById('c').toDataURL('image/jpeg', 0.92).split(',')[1]; return [n, foto] // la tela: davanti c'è la copertina del gioco
      }, t, tinta, nome === 'latifoglia' && versione === 'prima' ? -1 : 1, d, a, mira, fov)
      writeFileSync(join(DOVE, `${versione}-${nome}-${v}.jpg`), Buffer.from(foto, 'base64')); console.log(versione, nome, v, tri, 'triangoli')
    }
  }
  // la latifoglia nel vento forte (11 m/s), otto istanti in due secondi: i rami devono ondeggiare senza staccarsi
  if (versione === 'dopo') for (let k = 0; k < 8; k++) {
    const foto = await p.evaluate((k) => { const x = 13.7, z = -90; pianta([[x, z, 13, 5]]); const u = ARIA.uBrezza.value, d = u.image.data; for (let i = 0; i < d.length; i += 4) { d[i] = 0x4900; d[i + 1] = 0x4400 } u.needsUpdate = true; ARIA.uVento.value = 1; ARIA.uTempo.value = 20 + k * 0.28; const f = () => { ARIA.uVento.value = 1; guarda(x + 5, 1.75, z + 13, x, 6, z, 60) }; f(); ARIA.uVento.value = 1; f(); return document.getElementById('c').toDataURL('image/jpeg', 0.9).split(',')[1] }, k); writeFileSync(join(DOVE, `vento-${k}.jpg`), Buffer.from(foto, 'base64'))
  }
} finally { await b.close(); console.log(errori.length, 'errori', errori.slice(0, 5)) }
if (errori.length) process.exit(1)
