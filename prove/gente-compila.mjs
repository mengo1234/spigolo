// node prove/gente-compila.mjs   I programmi che disegnano la gente si compilano davvero: svelto (RIPIEGO, all'inizio), vero, con le ferite, le loro ombre e, dove c'è, la testa da vicino; con le due ombre e la foto del cielo della partita.
// Rossa se uno non si collega o legge troppe immagini: una scheda ne garantisce 16, e un programma che non si collega fa sparire la gente mentre le altre prove restano verdi. Bastano pochi secondi; su Linux va senza finestra e senza scheda grafica.
// Env: CHROME, ANGOLO (swiftshader su Linux), LIVELLO.
import { existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
const MASSIMO = 16 // immagini lette da un programma. Main il 30 dicembre 2026 ne legge già 16 col programma vero: non c'è più posto per nessuna. Chi ne toglie una abbassi anche questo numero
const E = process.env, linux = process.platform === 'linux', angolo = E.ANGOLO ?? (linux ? 'swiftshader' : process.platform === 'darwin' ? 'metal' : 'd3d11'), chrome = E.CHROME ?? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(existsSync)
let no = 0, b = null, rotta = false, avvisi = 0; const dice = (si, t) => { if (!si) no++; console.log((si ? 'ok ' : (E.GITHUB_ACTIONS ? '::error::' : '') + 'NO ') + t) }, nota = (t) => console.log((E.GITHUB_ACTIONS ? '::notice::' : '') + t)
const vite = await createServer({ root: process.cwd(), logLevel: 'error', cacheDir: join(tmpdir(), 'vite-gente-compila'), optimizeDeps: { entries: ['prove/gente-compila.html'] }, server: { port: 5461 + process.pid % 400, strictPort: false, host: '127.0.0.1', watch: null, hmr: false } }); await vite.listen()
try {
  b = await puppeteer.launch({ executablePath: chrome, headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${angolo}`, '--ignore-gpu-blocklist', ...(angolo === 'swiftshader' ? ['--enable-unsafe-swiftshader', '--no-sandbox'] : [])] }); const p = await b.newPage()
  p.on('pageerror', (e) => dice(false, 'pagina: ' + String(e.stack ?? e).slice(0, 400))); p.on('console', (m) => { const t = m.text(); if (t.startsWith('[tempo]')) console.log(t); else if (/texture units/.test(t)) { if (!avvisi++) console.log(t.slice(0, 200)) } else if (t === '[rotta]') rotta = true; else if (!rotta && /Shader Error|not compiled|INVALID_OPERATION.*program/i.test(t)) dice(false, t.replace(/\s+/g, ' ').slice(0, 400)) })
  await p.goto(`http://127.0.0.1:${vite.httpServer.address().port}/prove/gente-compila.html`); await p.waitForFunction('window.pronto', { timeout: 180000 })
  const q = await p.evaluate((l) => window.compila(l), E.LIVELLO ?? 'ultra'); nota(`${q.scheda} · ${q.posti} posti`)
  for (const e of q.esiti) dice(e.lega && e.n <= MASSIMO, `${e.nome}: ${e.lega ? `${e.n} immagini in tutto, ${e.n - e.punti} a chi colora e ${e.punti} solo a chi sposta i punti (al massimo ${MASSIMO} in tutto)${e.n > MASSIMO ? ': ' + e.L : ''}` : 'non si collega: ' + e.errore}`)
  dice(!avvisi, `${avvisi} avvisi di three.js sulle immagini (arrivano solo dove la scheda ha 16 posti)`); dice(q.accorta, 'un programma rotto di proposito viene visto')
  dice(q.esiti.length >= 4, `${q.esiti.length} programmi provati`)
} catch (e) { dice(false, String(e.stack ?? e).slice(0, 600)) } finally { await b?.close().catch(() => {}); await vite.close() }
console.log(no ? `${no} NO` : 'tutto bene'); process.exit(no ? 1 : 0)
