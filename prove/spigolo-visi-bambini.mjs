// I visi di bambini e ragazzi nella pagina da studio (prove/visi-studio.html): dodici, dai quattro ai quindici anni, sempre gli stessi, più un adulto accanto.
// node prove/spigolo-visi-bambini.mjs <nome>   PARTI=nudi,berretto,casco,lontano,voto,luci,teste,accanto,sei  USCITE, CHROME, ANGOLO, RADICE (la cartella del gioco da servire: per fotografare anche il codice di prima)
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import { createServer } from 'vite'
const E = process.env, CPU = E.ANGOLO === 'swiftshader', nome = process.argv[2] ?? 'dopo', dove = resolve(E.USCITE ?? 'prove/uscite/nuvola', 'bambini-' + nome), parti = (E.PARTI ?? (E.ANGOLO === 'metal' ? 'sorrisi' : 'nudi,berretto,casco,lontano')).split(','), porta = 5463 /* non PORTA: sui Mac lì c'è già il server del giro */; mkdirSync(dove, { recursive: true })
export const DODICI = [['bambina', 3], ['bambino', 21], ['bambino', 28], ['bambina', 16], ['bambino', 4], ['bambina', 35], ['bambino', 207], ['bambino', 17], ['bambina', 18], ['bambina', 6], ['bambina', 22], ['bambino', 15]], GRANDE = ['piumino', 8]
if (E.RADICE) process.chdir(E.RADICE)
const giriMale = []
// Sui Mac: le sei teste intere e quattro bambini comuni accanto a uno dei dodici, stessa luce e distanza. Ognuna è una pagina sua.
if (parti.some((q) => ['teste', 'accanto', 'sei', 'sorrisi'].includes(q))) {
  const giri = [...(parti.includes('teste') ? [['prove/teste-bimbi.mjs', dove, 'leo,tea,kofi,mei,alma,nico', E.TESTE ?? 'confronto,tutti,buio']] : []), ...(parti.includes('sorrisi') ? [['prove/luci-visi.mjs', dove, 'bambino#4=Bambino 4,bambino#41=Bambino 41,bambina#5=Bambina 5 ride,bambino#5=Bambino 5 ride,bambina#42=Bambina 42 ride,bambino#12=Bambino 12 ride,bambina#12=Bambina 12 ride,bambina#31=Bambina 31 contenta', 'secco']] /* sorrisi, labbra, attacco della mandibola */ : []), ...(parti.includes('accanto') ? [['prove/luci-visi.mjs', dove, 'milo,bambina#3,bambino#5,bambina#11,bambino#14,bambino#17,bambino#2', 'accanto']] : []), ...(parti.includes('sei') ? [['prove/luci-visi.mjs', dove, 'bambina#3,bambino#5,bambina#22', 'foto,numeri']] : [])]; let male = 0
  for (const a of giri) { const q = spawnSync(process.execPath, a, { stdio: 'inherit', timeout: 1500000, env: { ...E, PORTA: a[0].includes('teste') ? '5467' : '5439' } }); if (q.status) male = 1 } if (male) giriMale.push('una delle pagine dei visi non è riuscita'); if (!parti.some((q) => ['nudi', 'berretto', 'casco', 'lontano', 'voto', 'luci'].includes(q))) { console.log(male ? 'NON riuscita' : 'riuscita'); process.exit(male) }
}
const server = await createServer({ root: process.cwd(), logLevel: 'error', server: { port: porta, strictPort: true, host: '127.0.0.1', watch: null, hmr: false } }); await server.listen()
const errori = new Set(giriMale), dati = {}; let b = null
try {
  b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', ...(CPU ? ['--enable-unsafe-swiftshader', '--no-sandbox'] : [])] }); const p = await b.newPage(); await p.setViewport({ width: 640, height: 360 })
  p.on('pageerror', (e) => errori.add(String(e.stack ?? e).slice(0, 400))); p.on('console', (m) => { const t = m.text(); if (/Shader Error|ERROR:|\[visi\]/.test(t)) errori.add((t.match(/ERROR:.*/)?.[0] ?? t).slice(0, 300)) })
  await p.goto(`http://127.0.0.1:${porta}/prove/visi-studio.html`); await p.waitForFunction('window.pronto', { timeout: 400000 })
  const salva = (n, u) => writeFileSync(join(dove, n + '.jpg'), Buffer.from(u.split(',')[1], 'base64')), foglio = async (n, chi, o) => { const q = await p.evaluate((c, o) => window.foglio(c, o), chi, { vero: true, dist: 1, fov: 20, nuda: false, giu: .02, lato: [330, 400], angoli: [0, 45, 90], ...o }); salva(n, q.u); dati[n] = q.dati; console.log('fatto', n) }
  const due = async (n, o, L = DODICI) => { for (let i = 0; i < L.length; i += 6) await foglio(`${n}-${i / 6 + 1}`, L.slice(i, i + 6), o) }
  if (parti.includes('nudi')) await due('nudi', { nuda: true })
  if (parti.includes('berretto')) await due('berretto', { angoli: [0, 50] })
  if (parti.includes('casco')) { const P = await p.evaluate(async () => { const F = await (await import('/src/folla.js')).folla(), L = []; for (let i = 0; i < 400 && L.length < 6; i++) if (F.corporatura(i).bimbo) L.push(['pista', i]); return L }); await foglio('casco', P, { angoli: [0, 45, 90] }) }
  if (parti.includes('lontano')) await foglio('cucito', DODICI.slice(3, 9), { vero: false, angoli: [0, 45] })
  if (parti.includes('voto')) { const L = [...DODICI, GRANDE]; for (const [m, giu, fov] of [[1, .02, 22], [3, .12, 14], [8, .30, 12]]) for (const nuda of [false, true]) await foglio(`voto-${m}m${nuda ? '-senza' : ''}`, L, { dist: m, giu, fov, nuda, lato: [250, 290], angoli: nuda && m > 1 ? [0] : [0, 90, 180] }) }
  if (parti.includes('luci')) { const q = await p.evaluate((c) => window.luci(c), [DODICI[1], DODICI[9], DODICI[2]]); salva('luci', q.u); dati.luci = q.dati; for (const d of q.dati) console.log('luce', JSON.stringify(d)) }
} catch (e) { errori.add(String(e.stack ?? e).slice(0, 500)) } finally { await b?.close().catch(() => {}); await server.close() }
writeFileSync(join(dove, 'dati.json'), JSON.stringify(dati, null, 1)); for (const e of errori) console.log('ERR', e); console.log(errori.size ? 'NON riuscita' : 'riuscita'); process.exit(errori.size ? 1 : 0)
