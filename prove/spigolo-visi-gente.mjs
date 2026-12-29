// I visi e i capelli della gente comune in posa (prove/visi-studio.html): davanti, tre quarti e profilo, a mezzo metro e a un metro, più i ms.
// node prove/spigolo-visi.mjs dopo [parti: donne,uomini,vecchi,berretti,facce,costo]   USCITE, PORTA, CHROME, ANGOLO. Sul PC sempre col turno (strumenti/turno-pc.mjs).
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'vite'
import { spawnSync } from 'node:child_process'
const E = process.env, v = process.argv[2] ?? 'dopo'
const dove = join(E.USCITE ?? 'prove/uscite/spigolo', 'visi-' + v), parti = (process.argv[3] ?? E.PARTI ?? 'donne,uomini,vecchi,berretti,facce,costo').split(','); mkdirSync(dove, { recursive: true })
const DONNE = [['sciatrice', 4], ['piumino', 12], ['cameriera', 9], ['sciatrice', 8], ['cameriera', 13], ['cameriera', 11], ['dirndl', 8], ['sciatrice', 30]]
const UOMINI = [['sciatore', 3], ['montanaro', 5], ['cameriere', 6], ['sciatore', 6]], VECCHI = [['nonno', 2], ['nonno', 5], ['nonna', 6], ['nonna', 4], ['nonna', 1], ['bambino', 8], ['bambino', 6], ['bambina', 7], ['bambina', 4], ['bambina', 6]]
const F = { donne: DONNE, uomini: UOMINI, vecchi: VECCHI }, porta = +(E.PORTA ?? 5437)
const acceso = !!E.CI /* sul Mac il giro ha già acceso il gioco giusto su PORTA */, server = acceso ? null : await createServer({ root: process.cwd(), logLevel: 'error', server: { port: porta, strictPort: true, host: '127.0.0.1', watch: null, hmr: false } }); await server?.listen(); const segno = `prove/segno-${process.pid}.txt`; writeFileSync(segno, segno)
const errori = new Set(), dati = {}; let b = null
try {
  if (!acceso && await fetch(`http://127.0.0.1:${porta}/${segno}`).then((r) => r.text()) !== segno) throw new Error('il codice servito non è di questa cartella')
  b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 280000, ...(E.PROFILO ? { userDataDir: E.PROFILO } : {}), args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] }); const p = await b.newPage(); await p.setViewport({ width: 640, height: 360 })
  p.on('pageerror', (e) => errori.add(String(e.stack ?? e).slice(0, 400))); p.on('console', (m) => { const t = m.text(); if (/Shader Error|ERROR:/.test(t)) errori.add('programma grafico: ' + (t.match(/ERROR:.*/)?.[0] ?? t.slice(0, 300))) })
  await p.goto(`http://127.0.0.1:${porta}/prove/visi-studio.html`); await p.waitForFunction('window.pronto', { timeout: 120000 })
  const foglio = async (n, chi, o) => { const q = await p.evaluate((c, o) => window.foglio(c, o), chi, o); writeFileSync(join(dove, n + '.jpg'), Buffer.from(q.u.split(',')[1], 'base64')); dati[n] = q.dati }
  for (const k in F) if (parti.includes(k)) { await foglio(k + '-50', F[k], { dist: .5 }); await foglio(k + '-1m', F[k], { dist: 1, giu: .09, angoli: [0, 45, 135] }) }
  if (parti.includes('berretti')) await foglio('berretti-1m', [...DONNE, ...UOMINI, ...VECCHI], { dist: .8, nuda: false, lato: [240, 300], giu: .03 })
  if (parti.includes('caso')) { // dodici passanti presi a caso, vestiti come in strada, a un metro: il dado sceglie, noi no
    let d = +(E.DADO ?? 20261229); const caso = (n) => (d = d * 48271 % 2147483647) % n, T = ['sciatore', 'sciatrice', 'piumino', 'montanaro', 'tirolese', 'dirndl', 'anni80', 'cameriere', 'cameriera', 'nonno', 'nonna', 'bambino', 'bambina', 'maestro'], Q = Array.from({ length: 12 }, () => [T[caso(T.length)], 1 + caso(300)])
    for (const [i, n] of ['a', 'b', 'c'].entries()) await foglio('caso-' + n, Q.slice(i * 4, i * 4 + 4), { dist: 1, nuda: false, lato: [480, 560], giu: .03, angoli: [8, 50] })
  }
  if (parti.includes('facce')) for (const f of ['allegria', 'paura', 'stima']) await foglio('facce-' + f, [...DONNE.slice(0, 4), ...VECCHI].map(([t, s]) => [t, s, f]), { dist: .5, angoli: [20], lato: [260, 320] })
  if (parti.includes('costo')) for (const [t, s] of [DONNE[0], DONNE[1], UOMINI[0]]) for (const d of [.5, 1]) { const [a, z] = await p.evaluate((...q) => window.costo(...q), t, s, d); (dati.costo ??= []).push({ tipo: t, seme: s, dist: d, ms: +(a - z).toFixed(2), scena: +z.toFixed(2) }) }
} catch (e) { errori.add(String(e.stack ?? e).slice(0, 500)) } finally { await b?.close().catch(() => {}); rmSync(segno, { force: true }); await server?.close() }
writeFileSync(join(dove, 'dati.json'), JSON.stringify(dati, null, 1)); for (const k in dati) for (const d of dati[k]) console.log(k, JSON.stringify(d))
if (E.CI && !E.PARTI || parti.includes('bocche')) { const q = spawnSync(process.execPath, ['prove/dialogo-studio.mjs', dove, 'bocche'], { stdio: 'inherit', env: { ...E, PORTA: '5437' } }); if (q.status) errori.add('bocche: non riuscita') } // denti e lingua a 20 e 50 cm
for (const e of errori) console.log('ERR', e); console.log(errori.size ? 'NON riuscita' : 'riuscita'); process.exit(errori.size ? 1 : 0)
