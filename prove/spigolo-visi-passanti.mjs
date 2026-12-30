// I visi dei passanti: ventiquattro persone prese a caso, a 1 e a 3 metri, vestite come in strada. Il dado sceglie, noi no; sempre le stesse, così prima e dopo si confrontano.
// node prove/spigolo-visi-passanti.mjs prima|dopo   PARTI, USCITE, PORTA, CHROME, ANGOLO, DADO. Sul PC sempre col turno (strumenti/turno-pc.mjs).
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
// Sui Mac non si passano argomenti: se c'è prove/visi-passanti-fogli.txt si fanno i fogli scritti lì, uno per riga: «cartella persone parti», come vuole prove/luci-visi.mjs.
if (process.env.CI && !process.env.PARTI && existsSync('prove/visi-passanti-fogli.txt')) {
  let male = 0; const co = spawnSync(process.execPath, ['prove/gente-compila.mjs'], { stdio: 'inherit', timeout: 600000 }); console.log('gente-compila: esito', co.status); if (co.status) male = 1
  for (const r of readFileSync('prove/visi-passanti-fogli.txt', 'utf8').split(/\r?\n/).filter(Boolean)) { const [n, chi, parti] = r.split(' '); console.log('foglio', n); const e = spawnSync(process.execPath, ['prove/luci-visi.mjs', `${process.env.USCITE ?? 'prove/uscite/spigolo'}/${n}`, chi, parti], { stdio: 'inherit', env: { ...process.env, PORTA: '5439' }, timeout: 1200000 }); if (e.status) { male = 1; console.log('no:', n, 'esito', e.status) } }
  process.exit(male)
}
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'vite'
const E = process.env, CPU = E.ANGOLO === 'swiftshader', FUORI = E.CI && !CPU, v = process.argv[2] ?? 'dopo', dove = join(E.USCITE ?? 'prove/uscite/spigolo', 'visi-passanti-' + v), parti = (E.PARTI ?? 'caso,forme,facce,voto,costo').split(','), porta = +(E.PORTA ?? 5441); mkdirSync(dove, { recursive: true })
let d = +(E.DADO ?? 20261230); const caso = (n) => (d = d * 48271 % 2147483647) % n, T = ['sciatore', 'sciatrice', 'piumino', 'montanaro', 'tirolese', 'dirndl', 'anni80', 'cameriere', 'cameriera', 'nonno', 'nonna', 'bambino', 'bambina', 'maestro']
export const GENTE = Array.from({ length: 24 }, () => [T[caso(T.length)], 1 + caso(300)])
const server = FUORI ? null : await createServer({ root: process.cwd(), logLevel: 'error', server: { port: porta, strictPort: true, host: '127.0.0.1', watch: null, hmr: false } }); await server?.listen(); const segno = `prove/segno-${process.pid}.txt`; writeFileSync(segno, segno)
const errori = new Set(), dati = {}; let b = null
try {
  if (!FUORI && await fetch(`http://127.0.0.1:${porta}/${segno}`).then((r) => r.text()) !== segno) throw new Error('il codice servito non è di questa cartella')
  b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, ...(E.PROFILO ? { userDataDir: E.PROFILO } : {}), protocolTimeout: +(E.ASPETTA ?? 280000), args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', ...(CPU ? ['--enable-unsafe-swiftshader', '--no-sandbox'] : [])] }); const p = await b.newPage(); await p.setViewport({ width: 640, height: 360 })
  p.on('pageerror', (e) => errori.add(String(e.stack ?? e).slice(0, 400))); p.on('console', (m) => { const t = m.text(); if (/Shader Error|ERROR:/.test(t)) errori.add('programma grafico: ' + (t.match(/ERROR:.*/)?.[0] ?? t.slice(0, 300))) })
  await p.goto(`http://127.0.0.1:${porta}/prove/visi-studio.html`); await p.waitForFunction('window.pronto', { timeout: CPU ? 280000 : 170000 })
  const foglio = async (n, chi, o) => { const q = await p.evaluate((c, o) => window.foglio(c, o), chi, o); writeFileSync(join(dove, n + '.jpg'), Buffer.from(q.u.split(',')[1], 'base64')); dati[n] = q.dati }
  const V = { vero: v !== 'prima' }
  if (parti.includes('caso')) for (let i = 0; i < 4; i++) { const Q = GENTE.slice(i * 6, i * 6 + 6); await foglio('caso-1m-' + (i + 1), Q, { ...V, dist: 1, nuda: false, lato: [340, 400], fov: 26, giu: .02, angoli: [8, 90, 180] }) }
  // il foglio per il voto: le stesse sei persone a 1, 3 e 8 metri, davanti, di lato e dietro, al sole e all'ombra, con e senza cappello
  const SEI = [['sciatrice', 12], ['sciatore', 21], ['piumino', 31], ['bambino', 4], ['nonna', 5], ['montanaro', 3]]
  if (parti.includes('voto')) { for (const m of [1, 3, 8]) await foglio('voto-' + m + 'm', SEI, { ...V, dist: m, fov: m > 1 ? 14 : 24, nuda: false, giu: m > 3 ? .3 : m > 1 ? .1 : .02, lato: [300, 340], angoli: [0, 90, 180] }); await foglio('voto-ombra', SEI, { ...V, dist: 1, fov: 24, ombra: true, nuda: false, giu: .03, lato: [300, 340], angoli: [0, 45] }); await foglio('voto-senza-cappello', SEI, { ...V, dist: 1, fov: 24, giu: .02, lato: [300, 340], angoli: [0, 45] }) }
  // chi scia: casco, berretto, mascherina sugli occhi o sul casco
  if (parti.includes('casco') && v !== 'prima') { const P = [0, 1, 2, 3, 4, 5, 6].map((i) => ['pista', i * 3 + 1]); await foglio('casco-1m', P, { ...V, dist: 1, fov: 24, nuda: false, giu: .02, lato: [280, 330], angoli: [0, 45, 90] }); await foglio('casco-3m', P, { ...V, dist: 3, fov: 14, nuda: false, giu: .1, lato: [280, 330], angoli: [20] }) }
  if (parti.includes('costo')) { const { u, ...q } = await p.evaluate(() => window.gruppo()); writeFileSync(join(dove, 'gruppo.jpg'), Buffer.from(u.split(',')[1], 'base64')); dati.costo = q; console.log('costo', JSON.stringify(q)) }
  // la luce della scena: sei luci, la palla grigia accanto, e tutto spento (nero = il punto più chiaro rimasto, 0..255)
  if (parti.includes('luci')) for (const [n, chi] of [['tre', [['sciatore', 21], ['montanaro', 3], ['sciatrice', 12]]]]) { const q = await p.evaluate((c) => window.luciPalla(c), chi); writeFileSync(join(dove, 'luci-' + n + '.jpg'), Buffer.from(q.u.split(',')[1], 'base64')); dati['luci-' + n] = q.dati; for (const d of q.dati) console.log('luce', JSON.stringify(d)) }
  if (parti.includes('primo')) { p.on('console', (m) => { if (/memoria primo/.test(m.text())) console.log(m.text()) }); const { u, ...q } = await p.evaluate(() => window.primo()); writeFileSync(join(dove, 'primo.jpg'), Buffer.from(u.split(',')[1], 'base64')); dati.primo = q; console.log('primo', JSON.stringify(q)) }
  if (parti.includes('quante')) { const { u, ...q } = await p.evaluate(() => window.quante()); writeFileSync(join(dove, 'quante.jpg'), Buffer.from(u.split(',')[1], 'base64')); dati.quante = q; console.log('quante', JSON.stringify(q)) }
  // il costo netto: la stessa scena col viso cucito e con la testa da vicino al suo posto, a coppie
  if (parti.includes('netto')) for (const [n, a] of [['netto-sei', [6, 12, 1.5, .5]], ['netto-uno', [1, 12, 1, 0]]]) { if (E.PRIMO) await p.evaluate(() => window.primoVertice(true)); const { u, ...q } = await p.evaluate((a) => window.gruppo(...a), a); writeFileSync(join(dove, n + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); dati[n] = q; console.log(n, JSON.stringify(q)) }
  // le stesse otto persone col viso cucito e con la testa da vicino, senza cappello: la faccia non deve cambiare
  const OTTO = [['sciatrice', 12], ['piumino', 31], ['dirndl', 44], ['nonna', 5], ['sciatore', 21], ['piumino', 8], ['bambina', 7], ['nonno', 9]]
  if (parti.includes('forme')) for (const [n, vero] of [['cucita', false], ['vera', true]]) await foglio('forme-' + n, OTTO, { vero, dist: 1, fov: 20, nuda: true, lato: [300, 370], angoli: [0, 45, 90] })
  if (parti.includes('facce')) { const F = ['', 'stima', 'diffida', 'paura', 'allegria']; await foglio('facce-lei', F.map((f) => ['sciatrice', 12, f]), { ...V, dist: 1, fov: 20, lato: [320, 400], angoli: [15] }); await foglio('facce-lui', F.map((f) => ['sciatore', 21, f]), { ...V, dist: 1, fov: 20, lato: [320, 400], angoli: [15] }) }
} catch (e) { errori.add(String(e.stack ?? e).slice(0, 500)) } finally { await b?.close().catch(() => {}); rmSync(segno, { force: true }); await server?.close() }
writeFileSync(join(dove, 'dati.json'), JSON.stringify(dati, null, 1)); for (const e of errori) console.log('ERR', e); console.log(errori.size ? 'NON riuscita' : 'riuscita'); process.exit(errori.size ? 1 : 0)
