// Le storie una scena per volta, senza il gioco intero (prove/storie-studio.html): accende da solo il suo server, controlla che il codice sia di questa cartella e lo spegne.
// node prove/storie-studio.mjs cartella [scena,scena:10,scena:2,scena:.5 | tempi:missione:tappa[:prima] …]     VISTE=telefono,steso,computer PORTA CHROME ANGOLO
// Il numero dopo i due punti è la distanza in metri dalla persona. Sul PC sempre col turno: node strumenti/turno-pc.mjs trama --minuti 5 -- node prove/storie-studio.mjs cartella …
import puppeteer from 'puppeteer-core'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'vite'
import { TUTTE as SCENE } from './storie-scene.mjs'
const [dove = 'prove/uscite/storie', che] = process.argv.slice(2), E = process.env, lista = che ? che.split(',') : Object.keys(SCENE), MISURE = { telefono: [412, 915], steso: [915, 412], computer: [1280, 800] }, VISTE = (E.VISTE ?? 'computer').split(','); mkdirSync(dove, { recursive: true })
const server = await createServer({ root: process.cwd(), logLevel: 'error', server: { port: +(E.PORTA ?? 5467), strictPort: true, host: '127.0.0.1', watch: null, hmr: false } }); await server.listen()
const casa = `http://127.0.0.1:${server.config.server.port}/`, segno = `prove/segno-${process.pid}.txt`, errori = new Set(), esiti = []; writeFileSync(segno, segno); let b = null, no = 0
const lancia = () => puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 200000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] });
const pagina = async (coda = '', B = b) => {
  const p = await B.newPage(); await p.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 }); p.on('pageerror', (e) => errori.add(String(e.stack ?? e).slice(0, 500))); p.on('console', (m) => { const t = m.text(); if (/Shader Error|ERROR:/.test(t)) errori.add('programma grafico: ' + (t.match(/ERROR:[^]{0,300}/)?.[0] ?? t.slice(0, 300))) })
  const t0 = Date.now(); await p.goto(casa + 'prove/storie-studio.html' + coda); await p.waitForFunction('window.pronto', { timeout: 120000 }); console.log('· pagina pronta in', ((Date.now() - t0) / 1000).toFixed(1), 's', 'vestiti', await p.evaluate(() => window.guardaroba), 'ms'); return p }
try {
  if (await fetch(casa + segno).then((q) => q.text()) !== segno) throw new Error('il codice servito non è di questa cartella')
  b = await lancia(); let p = null
  for (const voce of lista) try {
    const [nome, a, tipo, come] = voce.split(':')
    if (nome === 'tempi') { const B = await lancia(); let t; try { t = await (await pagina(come ? '?prima' : '', B)).evaluate((x, y) => window.tempi(x, y), a, tipo) } finally { await B.close() } /* un browser nuovo ogni volta: nessun programma già pronto */ esiti.push({ voce, ...t }); console.log('·', voce, JSON.stringify(t)); continue }
    p ??= await pagina(); const q = await p.evaluate((x) => window.scena(x), SCENE[nome]), viste = {}; const da = a ? { 10: [10, 2.2], 2: [2, 1.6], 0.5: [0.62, 1.55, 0.5] }[+a] ?? [+a, 1.6] : null
    for (const v of a ? ['computer'] : VISTE) { await p.setViewport({ width: MISURE[v][0], height: MISURE[v][1], deviceScaleFactor: 1 }); await new Promise((f) => setTimeout(f, 80)); viste[v] = await p.evaluate((x) => window.quadri(x), da); await p.screenshot({ path: join(dove, `${nome}${a ? '-' + a + 'm' : ''}-${v}.jpg`), type: 'jpeg', quality: 88 }) }
    const ok = q.ok && Object.values(viste).every((v) => v.pronti && v.triangoli); if (!ok) no++; esiti.push({ voce, ok, ...q, viste }); console.log(ok ? '✓' : '✗ NO', voce, JSON.stringify(q).slice(0, 260), ok ? '' : JSON.stringify(viste))
  } catch (e) { no++; console.log('✗ NO', voce, e.message.slice(0, 400)); await p?.close().catch(() => {}); p = null }
} catch (e) { errori.add(String(e.stack ?? e).slice(0, 500)) } finally { await b?.close().catch(() => {}); rmSync(segno, { force: true }); await server.close() }
writeFileSync(join(dove, 'esiti.json'), JSON.stringify({ no, errori: [...errori], esiti }, null, 1)); for (const e of errori) console.log('ERR', e); console.log(no || errori.size ? `${no} NON riuscite, ${errori.size} errori` : 'Tutte riuscite'); process.exit(no || errori.size ? 1 : 0)
