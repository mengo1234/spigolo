// I rilievi dei muri sul telefono (src/stoffe-telefono.js): un terzo della memoria, stessa immagine, e tornano se la scheda perde tutto.
// CHROME=… ANGOLO=swiftshader node prove/muri-telefono.mjs     (apre da sola il server; FOTO=1 tiene una foto in prove/uscite/nuvola)
import puppeteer from 'puppeteer-core'
import { spawn } from 'node:child_process'
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { LIBRO } from './libro-memoria.js'
const E = process.env, PORTA = E.PORTA ?? 5453, DOVE = readdirSync('public', { recursive: true }).map((f) => String(f).replaceAll('\\', '/')).find((f) => f.endsWith('legno_r.webp')).replace(/\/?legno_r\.webp$/, '')
let male = 0; const ok = (si, che, nota = '') => { console.log(si ? 'ok ' : 'NO ', che, nota && '· ' + nota); if (!si) male++ }
const vite = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--port', String(PORTA), '--strictPort'], { stdio: 'ignore' })
for (let i = 0; i < 90; i++) { if (await fetch(`http://127.0.0.1:${PORTA}/`).then((r) => r.ok, () => false)) break; await new Promise((f) => setTimeout(f, 1000)) }
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--no-sandbox', `--use-angle=${E.ANGOLO ?? 'swiftshader'}`, '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(), guai = []; p.on('pageerror', (e) => guai.push(e.message.slice(0, 200))); p.on('console', (m) => { if (/\[stoffe\]|shader error|INVALID_/i.test(m.text())) guai.push(m.text().slice(0, 200)) }); await p.evaluateOnNewDocument(LIBRO)
  await p.setRequestInterception(true); p.on('request', (q) => (q.url().endsWith('/vuota') ? q.respond({ status: 200, contentType: 'text/html', body: '<!doctype html>' }) : q.continue())); await p.goto(`http://127.0.0.1:${PORTA}/vuota`)
  const r = await p.evaluate(async (dove) => (await import('/prove/muri-telefono-pagina.js')).gira(dove), `/${DOVE}/`), J = JSON.stringify
  ok(r.presto, 'finché mancano dei fogli non si stringe niente'); ok(r.senza.every(([m]) => m > 2), 'il rilievo nelle foto si vede: toglierlo le cambia', J(r.senza))
  ok(r.stretta && !r.guai && !guai.length, 'la pila stretta è in uso, nessun errore', [...new Set(guai)].slice(0, 4).join(' | ')); ok(r.mb[1] < r.mb[0], 'immagini sulla scheda', `${r.mb[0]} → ${r.mb[1]} MB`)
  ok(r.conta === Math.round(r.mb[1] - r.mb[0] + 43), 'il magazzino la conta per quello che pesa, e non la manda via', `${r.conta} MB`)
  ok(r.confronto.every(([m]) => m < 1), 'stessa immagine [media, massima] su 255', J(r.confronto)); ok(r.torna && r.subito.every(([m]) => m < .05), 'cambiando app tornano subito interi', J(r.subito)); ok(r.fatte === 2 && r.dopo.every(([m]) => m < .05), 'e poi di nuovo stretti', J(r.dopo))
  if (E.FOTO) { mkdirSync('prove/uscite/nuvola', { recursive: true }); writeFileSync('prove/uscite/nuvola/muri-telefono.png', Buffer.from(r.foto.split(',')[1], 'base64')) }
} catch (e) { male++; console.log('NO ', String(e.stack ?? e).slice(0, 600)) } finally { await b.close(); vite.kill() }
console.log(male ? `muri sul telefono: ROSSA (${male})` : 'muri sul telefono: tutto bene'); process.exit(male ? 1 : 0)
