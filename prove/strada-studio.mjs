// Fotografa la strada in sala di posa: PORTA=5437 node prove/strada-studio.mjs [cartella] [vista …]   (sul PC con strumenti/turno-pc.mjs, un minuto)
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const E = process.env, [cartella = 'prove/uscite/strada', ...scelte] = process.argv.slice(2), t0 = Date.now()
const STRETTA = 'largo=4.5&lati=valle,monte', LARGA = 'largo=7&lati=piano,piano'
const VISTE = {
  'stretta-10m': [STRETTA, [0.4, 1.7, 14], [0, 0.4, 3], 50], 'stretta-2m': [STRETTA, [-0.3, 1.5, 4.2], [-2.3, 0.1, 2.4], 50], 'stretta-50cm': [STRETTA, [-1.45, 0.42, 1.5], [-2.35, 0.08, 1.15], 50], 'stretta-monte': [STRETTA, [0.2, 1.5, 4], [2.6, 0.1, 1.6], 50], 'stretta-asfalto': [STRETTA, [0.3, 0.9, 1.6], [0.1, 0, 0.6], 50],
  'larga-10m': [LARGA, [0.6, 1.7, 14], [0.5, 0.3, 2], 50], 'larga-2m': [LARGA, [-1.6, 1.5, 3.5], [-3.8, 0.1, 1.8], 50], 'larga-50cm': [LARGA, [-2.6, 0.45, 1.5], [-3.6, 0.1, 1.1], 50], 'larga-asfalto': [LARGA, [0.9, 1.5, 3], [0.2, 0, 0.8], 50], 'larga-lontano': [LARGA, [1.8, 4, 30], [0, 0, 0], 42],
}
const FURTI = { 'furto-strattone': ['strattone', 1], 'furto-aggrappa': ['aggrappa', 2] }, ISTANTI = [1.5, 3.6, 4.3, 4.8, 6.4, 9.6, 10.6, 12] // scelti a mano: node … furto-strattone
mkdirSync(cartella, { recursive: true }); const nomi = scelte.length ? scelte : Object.keys(VISTE)
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), errori = []
try {
  const p = await b.newPage(); p.setDefaultTimeout(120000); await p.setViewport({ width: +(E.L ?? 1280), height: +(E.A ?? 800) }); await p.evaluateOnNewDocument(() => { window.WebSocket = class extends EventTarget { close() {} send() {} } })
  p.on('console', (m) => { if (/context|webgl/i.test(m.text())) console.log('  pagina:', m.text().slice(0, 300)) }); p.on('pageerror', (e) => errori.push(e.stack ?? e.message)); p.on('console', (m) => { if (['error', 'warn'].includes(m.type()) && !/Failed to load|has been removed|deprecat|Slow network/.test(m.text())) errori.push(m.text()) }); let era = ''
  for (const n of nomi) {
    if (FURTI[n]) {
      await p.goto(`http://127.0.0.1:${E.PORTA ?? 5437}/prove/strada-studio.html?${LARGA}&furto=1&livello=${E.LIVELLO ?? 'ultra'}`); era = ''; await p.waitForFunction('window.pronto', { timeout: 60000 }).catch(() => {}); if (errori.length) break
      const foto = await p.evaluate((come, k, I) => { const passi = []; ST.vedi([3, 1.6, 4], [0, 0.5, 0], 45); passi.push('prima ' + ST.luceFoto().toFixed(0)); if (!ST.furto(come, k)) return null; ST.vedi([3, 1.6, 4], [0, 0.5, 0], 45); passi.push('con auto ' + ST.luceFoto().toFixed(0)); const s = document.createElement('canvas'), w = 800, h = 500, R = []; s.width = w * 4; s.height = h * 2; const g = s.getContext('2d'); I.forEach((t, i) => { const [x, y, z] = ST.fino(t); ST.vedi([x - 3.4, 1.5, z - 2.2], [x + 0.5, 0.55, z], 40); passi.push(t + ' s ' + ST.luceFoto().toFixed(0)); g.drawImage(ST.r.domElement, i % 4 * w, Math.floor(i / 4) * h, w, h); if (i === 4 || i === 5) { ST.vedi([x - 1.9, 1.0, z - 1.3], [x, 0.2, z], 48); R.push(ST.r.domElement.toDataURL('image/jpeg', 0.92).split(',')[1]) } }); return { passi, stato: ST.stato(), foto: [s.toDataURL('image/jpeg', 0.9).split(',')[1], ...R] } }, ...FURTI[n], ISTANTI)
      if (!foto) { errori.push(n + ': niente comando'); continue } console.log(n, 'luce media:', foto.passi.join(' · ')); if (JSON.parse(foto.stato).vuoto) errori.push(n + ': VALORE VUOTO ' + JSON.parse(foto.stato).vuoto); if (foto.passi.some((q) => +q.split(' ').at(-1) < 8)) errori.push(n + ': FOTO NERA ' + foto.stato); foto.foto.forEach((f, i) => writeFileSync(`${cartella}/${n}${['', '-terra', '-su'][i]}.jpg`, Buffer.from(f, 'base64'))); console.log(n, 'fatto'); continue
    }
    const [q, da, a, fov] = VISTE[n]; if (q !== era) { await p.goto(`http://127.0.0.1:${E.PORTA ?? 5437}/prove/strada-studio.html?${q}&livello=${E.LIVELLO ?? 'ultra'}`); await p.waitForFunction('window.pronto', { timeout: 60000 }).catch(() => {}); era = q; if (errori.length) break }
    const [tri, foto, luce] = await p.evaluate((da, a, f) => { const t = ST.vedi(da, a, f); return [t, ST.r.domElement.toDataURL('image/jpeg', 0.92).split(',')[1], ST.luceFoto()] }, da, a, fov); writeFileSync(`${cartella}/${n}.jpg`, Buffer.from(foto, 'base64')); console.log(n, tri, 'triangoli, luce media', luce.toFixed(0)); if (luce < 8) errori.push(n + ': FOTO NERA')
  }
} finally { await b.close() }
console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s'); if (errori.length) { console.error([...new Set(errori)].slice(0, 6).join('\n').slice(0, 4000)); process.exit(1) }
