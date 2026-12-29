// node prove/rifugi-da-solo.mjs <cartella> <muro|stubn|pelle|civico> [vista …]      SERA=1 di sera; FILM=12 strisce di fotogrammi (PASSO secondi fra uno e l'altro, 0.5); MS=1 misura; MONTE=1 …
// Studio, non partita: accende un suo server su una porta libera, fotografa e lo spegne. Una foto nera, una stanza incompleta o un errore fanno fallire la prova. Sul PC col turno.
import { mkdirSync, writeFileSync, existsSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { join } from 'node:path'
import puppeteer from 'puppeteer-core'
const [dir = 'prove/uscite/rifugi-da-solo', scena = 'muro', ...solo] = process.argv.slice(2), E = process.env; mkdirSync(dir, { recursive: true })
// occhio, mira, campo
const via = (x) => 14 * Math.sin((x + 120) / 4 / 13), m = (x, d) => [x, via(x) + d]
const lungo = (x, d, y, x1, d1, y1, f) => { const [a, b] = m(x, d), [e, g] = m(x1, d1); return [[a, y, b], [e, y1, g], f] }
const padi = (x, y, z) => [19.4 + x * Math.cos(0.2) - z * Math.sin(0.2), y, -4.9 + x * Math.sin(0.2) + z * Math.cos(0.2)] // dentro il padiglione a vetri della Stubn
const VISTE = {
  muro: { 'valle-10m': lungo(-8, -2.4, 1.9, 2, 3.8, 0.5, 45), 'valle-2m': lungo(0, 1.9, 1.45, 1.2, 3.8, 0.45, 50), 'valle-50cm': lungo(0, 3.15, 0.75, 0.25, 3.75, 0.36, 50), 'valle-neve': lungo(-2.5, 2.6, 1.5, 3, 4, 0.72, 40), 'valle-sotto': lungo(-5, 10, -1.2, 1, 4.3, -1.6, 50), 'monte-10m': lungo(-8, 5.5, 1.9, 2, -4, 1.2, 45), 'monte-2m': lungo(0, -1.9, 1.5, 1.2, -4, 1.1, 50), 'monte-50cm': lungo(0, -3.35, 1.15, 0.2, -4.0, 1.0, 50) },
  stubn: { 'sala-10m': [[-5.78, -3.38, -22.28], [-1.6, -4.58, -13.64], 40], 'sala-2m': [[-2.56, -4.18, -15.62], [-1.6, -4.68, -13.64], 55], 'sala-50cm': [[-1.75, -4.2, -14.1], [-1.2, -4.75, -10.5], 65], 'stube-10m': [[9.5, -3.38, -22.8], [7.1, -4.58, -13.64], 40], 'stube-2m': [[6.2, -4.18, -15.62], [7.1, -4.68, -13.64], 55], 'stube-50cm': [[7.2, -4.2, -14.1], [6.8, -4.75, -10.5], 65], 'casa-2m': [[-6.4, 2.2, -1.2], [-7, 2, -3.36], 50], 'casa-50cm': [[-7.05, 2.15, -2.86], [-6.6, 1.7, -6], 65], 'bar-2m': [[3.2, 2.1, 3.4], [3.8, 1.95, 1.44], 50], 'bar-50cm': [[3.75, 2.05, 1.94], [4.2, 1.6, -1.5], 65], 'passa-26m': [[1.7, -2.1, -39], [-1.6, -4.58, -13.64], 11], 'passa-30m': [[1.9, -2.0, -43], [-1.6, -4.58, -13.64], 10], 'banco-sopra': [padi(2.2, 2.3, 2.2), padi(0, 1.5, 0), 55], 'banco-2m': [padi(0.12, 1.9, 3.8), padi(0, 1.2, 1), 60], 'banco-50cm': [padi(0.3, 1.35, 2.45), padi(0, 1.1, 1.7), 60] },
  pelle: { '2m': [[0.7, 1.35, 1.7], [0, 0.5, 0.1], 45], '50cm': [[0.45, 0.85, 0.5], [0.33, 0.46, 0.1], 45], '10m': [[3, 1.7, 9], [0, 0.5, 0], 20] },
  civico: Object.fromEntries([0, 1, 2].flatMap((i) => [[`${i}-2m`, i], [`${i}-10m`, i]])),
}[scena]
const libera = await new Promise((f) => { const q = createServer(); q.listen(0, '127.0.0.1', () => { const { port } = q.address(); q.close(() => f(port)) }) }), vite = ['node_modules/vite/bin/vite.js', '../../../node_modules/vite/bin/vite.js'].find(existsSync)
const servo = spawn(process.execPath, [vite, '--port', String(libera), '--strictPort', '--host', '127.0.0.1'], { stdio: ['ignore', 'pipe', 'pipe'] }), errori = [], mancano = []; let b
try {
  for (let i = 0; ; i++) { try { if ((await fetch(`http://127.0.0.1:${libera}/prove/rifugi-da-solo.html`)).ok) break } catch {} if (i > 120) throw new Error('il server non parte'); await new Promise((f) => setTimeout(f, 250)) }
  b = await puppeteer.launch({ executablePath: E.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 280000, args: ['--no-sandbox', '--enable-gpu', '--use-angle=' + (E.ANGOLO || 'd3d11'), '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] })
  const p = await b.newPage(), L = +(E.L || 1200), H = +(E.A || 800); await p.setViewport({ width: L, height: H })
  p.on('pageerror', (e) => { errori.push(e.message); console.log('ERR', e.message.slice(0, 600)) }); p.on('console', (q) => { const t = q.text(); if (q.type() === 'error' && !/Failed to load resource/.test(t) || /\[stubn\]|\[persone\]/.test(t)) { errori.push(t.slice(0, 1500)); console.log('  !', t.slice(0, 900)) } })
  await p.goto(`http://127.0.0.1:${libera}/prove/rifugi-da-solo.html?scena=${scena}&livello=${E.LIVELLO || 'ultra'}${E.SERA ? '&sera' : ''}${solo.some((n) => /^(sala|stube|passa)/.test(n)) ? '&nord' : ''}`); for (let i = 0; !(await p.evaluate('window.pronto')); i++) { if (errori.length || i > 600) throw new Error('la pagina non è partita'); await new Promise((f) => setTimeout(f, 200)) }; console.log('pronto', JSON.stringify(await p.evaluate(() => ST.triangoli ?? '')))
  for (const [nome, v] of Object.entries(VISTE)) {
    if (solo.length && !solo.some((q) => nome.startsWith(q))) continue
    if (nome.startsWith('banco')) await p.evaluate(() => { ST.finita = () => true }) // dal padiglione la sala non si vede: niente da aspettare
    const q = await p.evaluate(async (v, scena, vicino, film, passo, ms) => {
      if (scena === 'civico') { const k = ST.case[v]; if (!k) return { manca: 'casa' }; const x = k.o.x - k.o.w / 2 - 0.44, [a, b] = k.dove(x + (vicino ? 0.6 : 2.5), vicino ? 1.9 : 9.5), [e, g] = k.dove(x, 0); v = [[a, k.y + 1.65, b], [e, k.y + 1.6, g], 45] }
      ST.metti(...v); const t = performance.now(); let n = 0; while ((n++ < 12 || !ST.finita()) && performance.now() - t < 90000) { ST.scatta(); await ST.fermo() } for (let i = 0; i < 20; i++) { ST.scatta(); await ST.fermo() }
      const o = { attesa: Math.round(performance.now() - t), ...ST.scatta(), finita: ST.finita(), viva: ST.V && { ...ST.V.STUBN.viva.conti } }, tela = ST.r.domElement, gl = ST.r.getContext()
      const D = new Uint8Array(4 * 64); let l = 0; for (let j = 1; j < 9; j++) { gl.readPixels((tela.width * j / 9) | 0, (tela.height / 2) | 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, D); l = Math.max(l, D[0], D[1], D[2]) } o.nera = l < 10; o.foto = tela.toDataURL('image/jpeg', 0.92)
      if (film) { const F = document.createElement('canvas'), w = tela.width / 3, h = tela.height / 3, K = 4; F.width = w * K; F.height = h * Math.ceil(film / K); const x = F.getContext('2d'); for (let i = 0; i < film; i++) { for (let k = 0; k < passo * 30; k++) { ST.scatta(1 / 30); if (ST.V || k % 5 === 0) await ST.fermo() } x.drawImage(tela, (i % K) * w, Math.floor(i / K) * h, w, h) } o.film = F.toDataURL('image/jpeg', 0.9) }
      if (ms) { const giro = async () => { const T = [], pt = new Uint8Array(4); for (let i = 0; i < 40; i++) { const t = performance.now(); ST.scatta(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pt); if (i > 7) T.push(performance.now() - t); if (i % 8 === 7) await ST.fermo() } T.sort((a, b) => a - b); return +T[16].toFixed(2) }; o.ms = await giro(); if (ST.V) { ST.V.STUBN.spenta = true; o.msSpenta = await giro(); ST.V.STUBN.spenta = false } }
      return o
    }, v, scena, nome.endsWith('2m'), +(E.FILM || 0), +(E.PASSO || 0.5), !!E.MS)
    if (q.manca) { mancano.push(nome); continue } if (q.nera) mancano.push(nome + ': nera'); if (!q.finita) mancano.push(nome + ': incompleta')
    const coda = E.SERA ? '-sera' : ''; writeFileSync(join(dir, `${scena}-${nome}${coda}.jpg`), Buffer.from(q.foto.split(',')[1], 'base64')); if (q.film) writeFileSync(join(dir, `${scena}-${nome}${coda}-film.jpg`), Buffer.from(q.film.split(',')[1], 'base64')); delete q.foto; delete q.film; console.log(nome, JSON.stringify(q))
  }
} catch (e) { errori.push(e.message); console.log('ERR', e.message) } finally { await b?.close(); servo.kill() }
console.log(errori.length, 'errori,', mancano.length, 'mancanze', mancano.join('; ')); if (errori.length || mancano.length) process.exitCode = 1
