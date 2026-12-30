// I visi di donne adulte, anziani e anziane da soli, con la luce di prova del gioco (prove/visi-studio.html). Sempre le stesse venti persone.
// Su Linux di GitHub: bash strumenti/giro-nuvola.sh visi-donne "linux:guarda=ANGOLO=swiftshader PARTI=guarda USCITE=prove/uscite/nuvola node prove/spigolo-visi-donne.mjs dopo"   PARTI: guarda, sorridono, caso, voto, luci
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'vite'
const E = process.env, CPU = E.ANGOLO === 'swiftshader', FUORI = E.CI && !CPU, v = process.argv[2] ?? 'dopo', dove = join(E.USCITE ?? 'prove/uscite/spigolo', 'visi-donne-' + v), parti = (E.PARTI ?? 'guarda').split(','), porta = +(E.PORTA ?? 5447); mkdirSync(dove, { recursive: true })
const server = FUORI ? null : await createServer({ root: process.cwd(), logLevel: 'error', server: { port: porta, strictPort: true, host: '127.0.0.1', watch: null, hmr: false } }); await server?.listen(); const segno = `prove/segno-${process.pid}.txt`; writeFileSync(segno, segno)
const errori = new Set(), dati = {}; let b = null
try {
  if (!FUORI && await fetch(`http://127.0.0.1:${porta}/${segno}`).then((r) => r.text()) !== segno) throw new Error('il codice servito non è di questa cartella')
  b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, ...(E.PROFILO ? { userDataDir: E.PROFILO } : {}), protocolTimeout: +(E.ASPETTA ?? 280000), args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', ...(CPU ? ['--enable-unsafe-swiftshader', '--no-sandbox'] : [])] }); const p = await b.newPage(); await p.setViewport({ width: 640, height: 360 })
  p.on('pageerror', (e) => errori.add(String(e.stack ?? e).slice(0, 400))); p.on('console', (m) => { const t = m.text(); if (/Shader Error|ERROR:/.test(t)) errori.add('programma grafico: ' + (t.match(/ERROR:.*/)?.[0] ?? t.slice(0, 300))) })
  await p.goto(`http://127.0.0.1:${porta}/prove/visi-studio.html`); await p.waitForFunction('window.pronto', { timeout: CPU ? 280000 : 170000 })
  const foglio = async (n, chi, o) => { const q = await p.evaluate((c, o) => window.foglio(c, o), chi, o); writeFileSync(join(dove, n + '.jpg'), Buffer.from(q.u.split(',')[1], 'base64')); dati[n] = q.dati }
  const V = { vero: v !== 'cucito' }
  // dodici donne e otto anziani, sempre gli stessi: il dado li ha scelti una volta, noi no
  const DONNE = [['sciatrice', 12], ['piumino', 31], ['cameriera', 14], ['sciatrice', 57], ['dirndl', 44], ['anni80', 235], ['piumino', 54], ['sciatrice', 103], ['maestro', 83], ['cameriera', 91], ['sciatrice', 148], ['piumino', 110]], ANZIANI = [['nonna', 5], ['nonno', 9], ['nonna', 60], ['nonno', 84], ['nonna', 23], ['nonno', 31], ['nonna', 112], ['nonno', 140]]
  const parte = (L, n) => Array.from({ length: Math.ceil(L.length / n) }, (_, i) => L.slice(i * n, i * n + n)), ride = (L) => L.map(([t, s]) => [t, s, 'allegria'])
  const GRUPPI = [...parte(DONNE, 6).map((L, i) => ['donne-' + (i + 1), L]), ...parte(ANZIANI, 4).map((L, i) => ['anziani-' + (i + 1), L])]
  // per correggere: vicino, di fronte e di tre quarti, senza cappello
  if (parti.includes('guarda')) for (const [n, L] of GRUPPI) await foglio('guarda-' + n, L, { ...V, dist: .8, fov: 24, lato: [340, 400], angoli: [8, 50] })
  if (parti.includes('sorridono')) for (const [n, L] of GRUPPI) await foglio('sorridono-' + n, ride(L), { ...V, dist: 1, fov: 20, lato: [300, 350], angoli: [15] })
  if (parti.includes('caso')) for (const [n, k] of [['a', 200], ['b', 260]]) await foglio('caso-' + n, ['sciatrice', 'piumino', 'cameriera', 'nonna', 'nonno', 'anni80'].map((t, i) => [t, k + i * 7]), { ...V, dist: .8, fov: 24, lato: [340, 400], angoli: [8, 50] })
  // il foglio per il voto
  if (parti.includes('voto')) for (const [n, L] of GRUPPI) {
    for (const m of [1, 3, 8]) await foglio(`voto-${m}m-${n}`, L, { ...V, dist: m, fov: m > 1 ? 14 : 24, nuda: false, giu: m > 3 ? .3 : m > 1 ? .1 : .02, lato: [300, 340], angoli: [0, 90, 180] })
    await foglio('voto-ombra-' + n, L, { ...V, dist: 1, fov: 24, ombra: true, nuda: false, giu: .02, lato: [300, 340], angoli: [0, 45] }); await foglio('voto-senza-cappello-' + n, L, { ...V, dist: 1, fov: 24, giu: .02, lato: [300, 340], angoli: [0, 45] }); await foglio('voto-sorridono-' + n, ride(L), { ...V, dist: 1, fov: 24, giu: .02, lato: [300, 340], angoli: [0, 45] }) }
  // la luce della scena: sei luci con la palla grigia, e tutto spento
  if (parti.includes('luci')) { const q = await p.evaluate((c) => window.luci(c), [['sciatrice', 57], ['nonna', 5], ['nonno', 9]]); writeFileSync(join(dove, 'luci.jpg'), Buffer.from(q.u.split(',')[1], 'base64')); dati.luci = q.dati; for (const d of q.dati) console.log('luce', JSON.stringify(d)) }
} catch (e) { errori.add(String(e.stack ?? e).slice(0, 500)) } finally { await b?.close().catch(() => {}); rmSync(segno, { force: true }); await server?.close() }
writeFileSync(join(dove, 'dati.json'), JSON.stringify(dati, null, 1)); for (const e of errori) console.log('ERR', e); console.log(errori.size ? 'NON riuscita' : 'riuscita'); process.exit(errori.size ? 1 : 0)
