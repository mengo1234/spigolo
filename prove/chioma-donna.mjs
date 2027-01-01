// Il foglio della chioma da vicino delle donne, accanto a Thea o in sei tagli. Sul PC, prova secca: SECCA=1 node …/turno-pc.mjs chiome-donne --minuti 3 -- node prove/chioma-donna.mjs [guarda|<taglio>]
import puppeteer from 'puppeteer-core'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'vite'
const E = process.env, dove = join(E.USCITE ?? 'prove/uscite/spigolo', 'chioma-donna'), che = process.argv[2] ?? 'guarda'; mkdirSync(dove, { recursive: true }); let male = 0, b
const server = await createServer({ root: process.cwd(), logLevel: 'error', server: { port: 5461 + process.pid % 400, strictPort: false, host: '127.0.0.1', watch: null, hmr: false } }); await server.listen(); const porta = server.httpServer.address().port
try {
  b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, userDataDir: E.PROFILO ?? join(tmpdir(), 'chioma-donna-profilo'), // i programmi grafici già compilati restano per il lancio dopo
    protocolTimeout: 1200000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', ...(E.ANGOLO === 'swiftshader' ? ['--enable-unsafe-swiftshader', '--no-sandbox'] : [])] }); const p = await b.newPage(); await p.setViewport({ width: 640, height: 480 })
  p.on('pageerror', (e) => { male = 1; console.log('ERR', String(e.stack ?? e).slice(0, 500)) }); p.on('console', (m) => { const t = m.text(); if (/^\[tempo/.test(t)) console.log(t); if (/Shader Error|ERROR:/.test(t)) { male = 1; console.log('ERR', t.match(/ERROR:.*/g)?.slice(0, 6).join('\n') ?? t.slice(0, 500)) } else if (/^\[(visi|chioma)/.test(t)) console.log(t.slice(0, 300)) })
  await p.goto(`http://127.0.0.1:${porta}/prove/chioma-donna.html`); await p.waitForFunction('window.pronto', { timeout: 600000 })
  const f = async (n, righe, o) => { const q = await p.evaluate((x, y) => window.foglio(x, y), righe, o); writeFileSync(join(dove, n + '.jpg'), Buffer.from(q.u.split(',')[1], 'base64')); console.log(n, JSON.stringify(q.dati)) }
  // sei donne coi loro capelli, sei tagli: una striscia per ognuna, salvata subito. Chi ha già la striscia si salta (RIFAI=1 per rifarle): se i tre minuti finiscono si riprende da lì
  const castano = { scuro: [.060, .032, .018], chiaro: [.34, .205, .118] }, SEI = [['lunghi', 'sciatrice', 57, castano], ['caschetto', 'piumino', 31], ['coda', 'sciatrice', 12], ['trecce', 'dirndl', 44], ['ricci', 'piumino', 54], ['raccolti', 'sciatrice', 103]], NOMI = { lunghi: 'lungo mosso', caschetto: 'caschetto', coda: 'coda alta', trecce: 'trecce', ricci: 'ricci larghi', raccolti: 'raccolto morbido' }
  for (const [taglio, tipo, seme, tinte] of SEI) { if (che !== 'guarda' && che !== taglio) continue; if (!E.RIFAI && existsSync(join(dove, 'striscia-' + taglio + '.jpg'))) continue
    const lei = { tipo, seme, taglio, ...(tinte ? { tinte } : {}) }; await f('striscia-' + taglio, [[NOMI[taglio] + ', ' + tipo + ' ' + seme, lei, 'sole']], { ombraA: 42, lato: [400, 500], dist: 1.1 }) }
  // i tre livelli di ogni taglio, uno sotto l'altro: intera, leggera, cucita. Devono avere la stessa sagoma e lo stesso colore
  for (const [taglio, tipo, seme] of SEI) { const n = 'livelli-' + taglio; if (che !== 'livelli' && che !== n || !E.RIFAI && existsSync(join(dove, n + '.jpg'))) continue; const lei = { tipo, seme, taglio }; await f(n, [[NOMI[taglio] + ', intera', lei, 'sole'], ['leggera', { ...lei, poca: true }, 'sole'], ['cucita', { ...lei, cucita: 1 }, 'sole']], { ombraA: 42, angoli: [0, 42, 180], lato: [400, 460], dist: 1.1 }) }
  // una persona qualunque coi suoi capelli cuciti e con quelli da vicino: node prove/chioma-donna.mjs chi:dirndl:167:lunghi,dirndl:80:lunghi
  // chi:tipo:seme[:taglio],…  Senza taglio si guarda com'è cucita davvero, cappello compreso: quattro angoli al sole e uno in ombra
  if (che.startsWith('chi:')) for (const q of che.slice(4).split(',')) { const [tipo, s, taglio] = q.split(':'), lei = { tipo, seme: +s, taglio }; await f(`chi-${tipo}-${s}`, [[`${tipo} ${s} cucita`, { ...lei, cucita: 1 }, 'sole'], ...(taglio ? [['intera', lei, 'sole']] : [])], { ombraA: 42, angoli: [0, 42, 90], lato: [460, 500], dist: .9, giu: -.02, alto: +(E.ALTO ?? .22) }) }
  // gli stessi tagli tirati, ma cuciti nel corpo: bambine e donne in partita oggi portano questi
  for (const [taglio, tipo, seme] of [['coda', 'bambina', 3], ['trecce', 'bambina', 11], ['raccolti', 'sciatrice', 103]]) { const n = 'cucita-' + taglio; if (che !== 'guarda' && che !== n) continue; if (!E.RIFAI && existsSync(join(dove, 'striscia-' + n + '.jpg'))) continue
    await f('striscia-' + n, [[NOMI[taglio] + ' cucito, ' + tipo + ' ' + seme, { tipo, seme, taglio, cucita: 1 }, 'sole']], { ombraA: 42, lato: [400, 500], dist: 1.0 }) }
} catch (e) { male = 1; console.log('ERR', String(e.stack ?? e).slice(0, 600)) } finally { await b?.close().catch(() => {}); await server.close() } process.exit(male)
