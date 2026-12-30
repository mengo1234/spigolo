// Le armi guardate da sole, senza il gioco intero: node strumenti/turno-pc.mjs oggetti --minuti 5 -- node prove/armi-studio.mjs [pompa …]
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
const E = process.env, dir = `${E.USCITE ?? 'prove/uscite'}/armi-studio`, chiesti = process.argv.slice(2), t0 = Date.now(), errori = []; mkdirSync(dir, { recursive: true })
// ogni scena: cosa mettere [id, quota], che cosa muovere, gelo, e le viste [da, a, campo]
const SCENE = {
  pompa: { armi: [['pompa', 0]], viste: { destra: [[1.9, 0.25, -0.2], [0, 0, -0.2], 34], sinistra: [[-1.9, 0.25, -0.2], [0, 0, -0.2], 34], castello: [[0.42, 0.18, -0.02], [0, 0.035, -0.07], 27], calcio: [[0.45, 0.16, 0.3], [0.01, 0, 0.14], 40], astina: [[0.40, 0.17, -0.55], [0, 0.03, -0.42], 40], bocca: [[0.16, 0.12, -0.82], [0, 0.04, -0.64], 40] } },
  pompaVicina: { armi: [['pompa', 0]], viste: { sole: [[0.30, 0.10, -0.03], [0, 0.035, -0.08], 42], ombra: [[-0.30, 0.10, -0.12], [0, 0.035, -0.07], 42], pugno: [[0.27, 0.05, 0.14], [0, 0, 0.05], 42], astina: [[0.26, 0.09, -0.34], [0, 0.02, -0.39], 42], calcioOmbra: [[-0.30, 0.08, 0.22], [0, 0, 0.16], 42] } },
  pompaBagnata: { armi: [['pompa', 0]], gelo: [0.3, 0.35], gocce: 0.7, viste: { sole: [[0.30, 0.13, -0.03], [0, 0.035, -0.08], 42], ombra: [[-0.30, 0.12, -0.12], [0, 0.035, -0.07], 42] } },
  cecchino: { armi: [['cecchino', 0]], viste: { destra: [[2.2, 0.3, -0.28], [0, 0, -0.28], 34], sinistra: [[-2.2, 0.3, -0.28], [0, 0, -0.28], 34], castello: [[0.45, 0.2, 0.0], [0, 0.06, -0.05], 40], bocca: [[0.22, 0.14, -0.98], [0, 0.05, -0.76], 40], calcio: [[-0.5, 0.2, 0.3], [0, 0.02, 0.15], 42] } },
  cecchinoConfronto: { armi: [['cecchino', 0.16], ['caccia', -0.14]], viste: { fianco: [[2.2, 0.25, -0.28], [0, 0.02, -0.28], 34] } },
  cecchinoOttica: { armi: [['cecchino', 0]], viste: { davanti: [[0.09, 0.17, -0.52], [0, 0.108, -0.22], 36], dietro: [[0.05, 0.13, 0.36], [0, 0.108, 0.06], 34] } },
  cecchinoMosso: { armi: [['cecchino', 0]], muovi: { otturatore: 1, caricatore: 0.6, bipiede: 1, munizione: 0.4 }, viste: { lato: [[0.8, 0.15, -0.05], [0, 0, -0.12], 44] } },
  pompaMossa: { armi: [['pompa', 0]], muovi: { pompa: 1, otturatore: 1, grilletto: 1, munizione: 0.35 }, viste: { finestra: [[0.40, 0.14, -0.1], [0, 0.04, -0.1], 38], sotto: [[0.26, -0.26, -0.16], [0, 0.0, -0.1], 42] } },
  pompaGelo: { armi: [['pompa', 0]], gelo: [0.75, 0.5], viste: { destra: [[1.1, 0.4, -0.3], [0, 0.03, -0.14], 40], castello: [[0.36, 0.24, -0.02], [0, 0.035, -0.07], 40] } },
  lanciavernice: { armi: [['lanciavernice', 0]], vernice: [0.72, '#ff2f7a'], viste: { destra: [[1.35, 0.3, -0.08], [0, 0.06, -0.08], 38], sinistra: [[-1.35, 0.3, -0.08], [0, 0.06, -0.08], 38], serbatoio: [[0.42, 0.2, -0.05], [0, 0.14, -0.1], 40], bocca: [[0.17, 0.13, -0.62], [0, 0.05, -0.42], 40], bombola: [[-0.36, 0.22, 0.22], [0, 0.05, 0.08], 44] } },
  lanciaverniceScossa: { armi: [['lanciavernice', 0]], gira: [0.35, 0, 0.25], vernice: [0.4, '#18b6d8', 9], viste: { serbatoio: [[0.42, 0.2, -0.05], [0, 0.14, -0.1], 40] } },
  mitraglietta: { armi: [['mitraglietta', 0]], viste: { destra: [[1.0, 0.24, -0.08], [0, 0, -0.1], 34], sinistra: [[-1.0, 0.24, -0.08], [0, 0, -0.1], 34], castello: [[0.34, 0.16, -0.02], [0, 0.05, -0.07], 40] } },
  mitragliettaMossa: { armi: [['mitraglietta', 0]], muovi: { caricatore: 0.6, otturatore: 1, grilletto: 1 }, viste: { destra: [[0.65, 0.1, -0.02], [0, -0.03, -0.1], 38] } },
  oggi: { armi: [['caccia', 0.30], ['doppietta', 0.02], ['biathlon', -0.24]], viste: { fianco: [[2.1, 0.25, -0.2], [0, 0.03, -0.22], 34] } },
  cacciaAperta: { armi: [['caccia', 0]], muovi: { otturatore: 1, munizione: 0.3 }, viste: { lato: [[0.42, 0.22, 0.05], [0, 0.05, -0.02], 42] } },
  doppiettaAperta: { armi: [['doppietta', 0]], muovi: { canne: 1, munizione: 0.35 }, viste: { lato: [[0.5, 0.3, 0.16], [0, 0.04, -0.08], 46] } },
  biathlonAperto: { armi: [['biathlon', 0]], muovi: { otturatore: 1, caricatore: 0.6 }, viste: { lato: [[0.5, 0.12, 0.02], [0, 0.01, -0.06], 42] } },
  neveAperta: { armi: [['neve', 0]], muovi: { tamburo: 1, munizione: 0.4 }, viste: { lato: [[1.0, 0.4, 0.3], [0, 0.12, -0.08], 44] } },
  pistolaAperta: { armi: [['pistola', 0]], muovi: { otturatore: 1, caricatore: 0.6 }, viste: { lato: [[0.42, 0.1, -0.03], [0, -0.01, -0.02], 40] } },
  caccia: { armi: [['caccia', 0]], viste: { castello: [[-0.42, 0.18, 0.02], [0, 0.05, -0.04], 34], calcio: [[0.5, 0.16, 0.25], [0, 0.0, 0.12], 40] } },
  doppietta: { armi: [['doppietta', 0]], viste: { castello: [[0.42, 0.18, 0.02], [0, 0.04, -0.03], 34] } },
  biathlon: { armi: [['biathlon', 0]], viste: { castello: [[-0.45, 0.18, 0.02], [0, 0.03, -0.03], 36] } },
  neve: { armi: [['neve', 0]], viste: { castello: [[0.9, 0.3, -0.25], [0, 0.08, -0.2], 38] } },
  pistola: { armi: [['pistola', 0]], viste: { castello: [[-0.34, 0.12, -0.03], [0, 0.02, -0.03], 36] } },
  granate: { armi: [['fumogena', 0]], viste: { fumogena: [[-0.16, 0.12, 0.26], [0, 0.005, 0], 34] } },
  accecante: { armi: [['accecante', 0]], viste: { accecante: [[-0.16, 0.12, 0.26], [0, 0.005, 0], 32] } },
  incendiaria: { armi: [['incendiaria', 0]], viste: { incendiaria: [[0.14, 0.10, 0.25], [0, 0, 0], 32] } },
  incendiariaGirata: { armi: [['incendiaria', 0]], gira: [0.2, 0, 0.9], viste: { incendiaria: [[0.14, 0.10, 0.25], [0, 0, 0], 32] } },
  appiccicosa: { armi: [['appiccicosa', 0]], viste: { appiccicosa: [[-0.10, 0.12, 0.20], [0, 0, 0], 32] } },
  granataVernice: { armi: [['granataVernice', 0]], viste: { granataVernice: [[0.15, 0.10, 0.22], [0, 0.002, 0], 32] } },
  granateOggi: { armi: [['granata', 0]], viste: { granata: [[-0.14, 0.11, 0.24], [0, 0.01, 0], 34] } },
  confronto: { armi: [['pompa', 0.42], ['lanciavernice', 0.14], ['caccia', -0.04], ['doppietta', -0.27]], viste: { fianco: [[2.3, 0.2, -0.22], [0, 0.03, -0.22], 34] } },
}
const porta = +(E.PORTA_STUDIO ?? 5474), server = await createServer({ server: { port: porta, strictPort: true, host: '127.0.0.1', fs: { strict: false }, hmr: false, watch: null }, logLevel: 'error' }); await server.listen()
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 240000, args: ['--no-sandbox', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: 1600, height: 900 }); p.on('pageerror', (e) => errori.push(String(e.stack ?? e.message).slice(0, 700))); p.on('console', (m) => { if (/GL_INVALID|VALIDATE_STATUS|ERROR:|\[armi\]/i.test(m.text())) errori.push(m.text().slice(0, 900)) })
  await p.goto(`http://127.0.0.1:${porta}/prove/armi-studio.html`); await p.waitForFunction('window.pronto', { timeout: 150000, polling: 200 })
  for (const [n, S] of Object.entries(SCENE)) {
    if (chiesti.length && !chiesti.some((q) => n.startsWith(q))) continue
    const m = await p.evaluate((L) => window.metti(L), S.armi); if (S.muovi) await p.evaluate((L) => window.muovi(0, L), S.muovi); if (S.gira) await p.evaluate((L) => window.gira(0, ...L), S.gira); if (S.vernice) await p.evaluate((L) => window.vernice(0, ...L), S.vernice); await p.evaluate((g) => window.gelo(...g), S.gelo ?? [0, 0]); await p.evaluate((g) => window.gocce(g), S.gocce ?? 0)
    let k = 0; for (const [q, v] of Object.entries(S.viste)) { await p.evaluate((v) => window.scatta(...v), v); writeFileSync(`${dir}/${n}-${q}.jpg`, Buffer.from(await p.evaluate((v) => window.scatta(...v), v), 'base64')); if (!k++) console.log(n, JSON.stringify(m), 'costo ms', await p.evaluate(() => window.costo())) }
  }
  if (chiesti.includes('fumoPeso')) { // solo il peso della nube a 8 secondi, sulla macchina scarica: tre giri, con e senza alternati
    await p.evaluate(() => window.metti([])); for (let g = 0; g < 3; g++) { await p.evaluate(() => window.via()); await p.evaluate(() => window.fumo(8)); const C = []; for (const [nome, ...w] of [['lontano', [0, 1.4, 12], [1, 1.2, -9], 50], ['bordo', [3, 1.3, -6], [3, 1.2, -12], 60], ['dentro', [4, 1.5, -9], [12, 1.5, -9], 60]]) { await p.evaluate((w) => { for (let k = 0; k < 40; k++) window.scatta(...w) }, w); C.push(nome, await p.evaluate(() => window.costoFumo(60))) } console.log('fumo a 8 s, giro', g + 1, ...C) } }
  if (chiesti.includes('fumoPezzi')) { // di che cosa è fatto il costo della nube, a 8 secondi
    await p.evaluate(() => { window.metti([]); window.cose(true) }); console.log('scheda', ...(await p.evaluate(() => window.scheda())))
    for (const [nome, ...w] of [['bordo', [3, 1.3, -6], [3, 1.2, -12], 60], ['dentro', [4, 1.5, -9], [12, 1.5, -9], 60]]) { await p.evaluate((w) => { window.via(); window.fumo(8); for (let k = 0; k < 90; k++) window.scatta(...w) }, w)
      const V = [['intero', 0, 0], ['foglio .4 due veli', 0.4, 2], ['foglio .4 un velo', 0.4, 1], ['foglio .28 due veli', 0.28, 2], ['foglio .28 un velo', 0.28, 1], ['foglio .2 un velo', 0.2, 1]], C = V.map(() => []); for (let g = 0; g < 2; g++) for (const [i, v] of V.entries()) { await p.evaluate((v, w) => { window.pezzo(v[1], v[2]); for (let k = 0; k < 6; k++) window.scatta(...w); window.pezzo(v[1], v[2]) }, v, w); C[i].push(await p.evaluate(() => window.costoFumo(30))) }
      for (const [i, v] of V.entries()) { await p.evaluate((v, w) => { window.pezzo(v[1], v[2]); for (let k = 0; k < 6; k++) window.scatta(...w); window.pezzo(v[1], v[2]) }, v, w); writeFileSync(`${dir}/pezzi-${nome}-${i}.jpg`, Buffer.from(await p.evaluate((w) => window.scatta(...w), w), 'base64')); console.log('pezzi', nome, v[0], 'ms', ...C[i]) } console.log('pezzi', nome, 'conti ms', await p.evaluate(() => window.conti()), 'strati', await p.evaluate(() => window.foglio(true)[1])) } }
  if (!chiesti.length || chiesti.includes('fumoFoglio')) { // la stessa nube intera e sul foglio piccolo, con corpi e un'arma dentro: foto affiancabili e punti diversi
    await p.evaluate(() => window.metti([['pompa', 1.62]])); await p.evaluate(() => { window.cose(true); window.via(); window.fumo(8) })
    for (const [nome, ...w] of [['bordo', [0.5, 1.75, -3.4], [3, 1.2, -12], 60], ['dentro', [4, 1.5, -9], [12, 1.2, -9], 60], ['arma', [0.8, 1.75, 0.5], [0.3, 1.5, -6], 60]]) { const F = {}
      for (const si of [false, true]) { const st = await p.evaluate((w, si) => { window.foglio(si); for (let k = 0; k < 90; k++) window.scatta(...w); return window.foglio(si) }, w, si); const j = await p.evaluate((w) => window.scatta(...w), w); F[si] = j; writeFileSync(`${dir}/fumoFoglio-${nome}-${si ? 'piccolo' : 'intero'}.jpg`, Buffer.from(j, 'base64')); console.log('foglio', nome, si ? 'piccolo' : 'intero', 'acceso e strati', ...st, 'costo ms', await p.evaluate(() => window.costoFumo())) }
      console.log('foglio', nome, 'differenza', await p.evaluate(async (a, b) => { const L = async (j) => { const i = new Image(); i.src = 'data:image/jpeg;base64,' + j; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, c.width, c.height).data }; const A = await L(a), B = await L(b); let s = 0, t = 0, n = 0; for (let k = 0; k < A.length; k += 4) { const d = Math.abs(A[k] - B[k]) + Math.abs(A[k + 1] - B[k + 1]) + Math.abs(A[k + 2] - B[k + 2]); s += d / 3; n++; if (d / 3 > 20) t++ } return `media ${(s / n).toFixed(2)} su 255, punti oltre 20: ${(t / n * 100).toFixed(2)}%` }, F.false, F.true)) }
    await p.evaluate(() => { window.cose(false); window.foglio(true) }) }
  if (!chiesti.length || chiesti.includes('fumo')) { await p.evaluate(() => window.metti([])); for (const t of [2, 8, 16]) { const n = await p.evaluate((t) => window.fumo(t), t), v = [[0, 1.4, 12], [1, 1.2, -9], 50]; await p.evaluate((v) => window.scatta(...v), v); writeFileSync(`${dir}/fumo-${t}s.jpg`, Buffer.from(await p.evaluate((v) => window.scatta(...v), v), 'base64')); const fuori = await p.evaluate(() => window.costoFumo()); const C = []; for (const [nome, ...w] of [['vicino', [3, 1.3, -6], [3, 1.2, -12], 60], ['dentro', [4, 1.5, -9], [12, 1.5, -9], 60]]) { await p.evaluate((w) => { for (let k = 0; k < 40; k++) window.scatta(...w) }, w); writeFileSync(`${dir}/fumo-${t}s-${nome}.jpg`, Buffer.from(await p.evaluate((w) => window.scatta(...w), w), 'base64')); C.push(nome, await p.evaluate(() => window.costoFumo())) } console.log('fumo', t, 's volute', n, 'costo da fuori', fuori, ...C) } }
} catch (e) { errori.push(String(e.stack ?? e).slice(0, 700)) } finally { await b.close(); await server.close() }
console.log(errori.length ? 'ERRORI\n' + errori.join('\n') : `nessun errore, ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exit(errori.length ? 1 : 0)
