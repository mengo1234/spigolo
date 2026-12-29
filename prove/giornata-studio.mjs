// La giornata vista da sola, a strisce di fotogrammi, senza il gioco intero: node prove/giornata-studio.mjs cartella [serve stubn saxner ritrovo lavagna invita lite]
// Accende da solo il suo server (PORTA, 5437). Sul PC sempre col turno: node …/turno-pc.mjs gesti --minuti 5 -- node prove/giornata-studio.mjs studio serve
import puppeteer from 'puppeteer-core'
import { spawn, execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
const [cartella = 'studio', ...voglio] = process.argv.slice(2), E = process.env, dir = E.USCITE && cartella === 'mac' ? E.USCITE : 'prove/uscite/' + cartella, porta = E.PORTA ?? '5437'; mkdirSync(dir, { recursive: true })
let srv = null; if (!await fetch('http://127.0.0.1:' + porta).then((r) => r.ok, () => false)) { const comune = resolve(execFileSync('git', ['rev-parse', '--git-common-dir'], { encoding: 'utf8' }).trim()), vite = [resolve('node_modules/vite/bin/vite.js'), join(comune, '../node_modules/vite/bin/vite.js')].find(existsSync), _ = 0; srv = spawn(process.execPath, [vite, '--port', porta, '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore' }) } // sul Mac il server c'è già
for (let i = 0; i < 100; i++) { try { if ((await fetch('http://127.0.0.1:' + porta)).ok) break } catch { } await new Promise((f) => setTimeout(f, 300)) }
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 280000, args: ['--no-sandbox', '--enable-gpu', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist'] })
const SCENE = {
  async serve(nome) { // il cameriere: arriva alle spalle di chi è seduto, posa il boccale, torna al giro
    await T.terrazza(nome, 12.6); const w = T.g.gente.find((p) => p.d.fa === 'vassoio'); if (!w) throw new Error('nessun cameriere'); const F = {}, giro = (n) => T.va(120, () => !(w.m.serve?.fase === 'va' && w.m.serve.chi && w.m.serve.tv < 0.1 && (n ? w.m.serve.chi !== T.prima : true)))
    if (!await giro(0)) throw new Error('non serve nessuno'); T.prima = w.m.serve.chi; const S = w.m.serve, k = S.chi.corpo, a = () => [S.a2.x * 0.6 + S.a2.posto[0] * 0.4, 1.0, S.a2.z * 0.6 + S.a2.posto[1] * 0.4]; T.vista(a(), [w, S.chi], 3.1, 0.75, S.a2.giro + 2.2); void k; await T.scalda([w, S.chi]); F.striscia = await T.striscia(16, 0.35)
    if (await giro(1)) { const q = w.m.serve; T.vista([q.a2.x, 0.95, q.a2.z], [w, q.chi], 2, 0.6, q.a2.giro + 2.2); await T.scalda([w, q.chi]); await T.va(6, () => !(q.fase === 'posa' && q.giu > 0)); F.mano2m = await T.foto(); T.da([q.a2.x, 0.86, q.a2.z], 0.7, 0.3); F.mano50 = await T.foto(); T.da([q.a2.x, 0.9, q.a2.z], 9, 3); F.lontano = await T.foto() }
    return F
  },
  async mezzo(nome) { // chi sta in mezzo alla panca: il boccale resta in testa al tavolo e glielo passa il vicino
    await T.terrazza(nome, 12.6); const w = T.g.gente.find((p) => p.d.fa === 'vassoio'), F = {}; for (const q of T.g.gente) if (q.m.panca && Math.abs(q.m.panca.u) >= 0.28) q.m.servito = 1e9
    if (!await T.va(200, () => !(w.m.serve?.fase === 'posa' && w.m.serve.a2?.passa && w.m.serve.passato !== 1))) throw new Error('nessuno in mezzo'); const S = w.m.serve, W = S.a2.passa, k = W.chi.corpo; const C = S.chi.m.centro, z = Math.atan2(C.x - S.a2.posto[0], C.z - S.a2.posto[1]); void k; T.da([(S.a2.x + W.a[0]) / 2, 0.88, (S.a2.z + W.a[1]) / 2], 1.75, 1.15, z) /* dall'altra testata, dall'alto: di lato chi riceve copre tutto */; await T.scalda([w, S.chi, W.chi]); F.striscia = await T.striscia(20, 0.3, 5); return F
  },
  async sci(h) { // uno con gli sci in spalla incontra gente: li alza dritti, poi li rimette su
    await T.paese(h); const J = T.V.giornata, F = {}; J.prossima = 1e9; T.eroe.set(256, 0, -1318); T.camera.position.set(256, T.V.oy + 6, -1326); T.camera.lookAt(256, T.V.oy, -1346); let p = null; await T.va(8)
    if (!await T.va(120, () => !(p = T.g.gente.find((q) => q.d.sci && q.rif.stato === 'festa' && q.m.piano?.[q.m.n]?.k === 'vai' && q.m.stretti > 1.5 && q.m.alti < 0.1 && q.dist < 32)))) throw new Error('nessuno alza gli sci'); const m = () => [[p.corpo.x, p.corpo.y + 1.05, p.corpo.z], 3.4, 0.6]; T.vista(m()[0], [p], 3.4, 0.6, p.corpo.giro - 0.8); await T.scalda([p]); F.striscia = await T.striscia(20, 0.3, 5, m)
    if (await T.va(60, () => !(p.m.alti === 1))) { T.vista(m()[0], [p], 1.7, 0.35, p.corpo.giro - 0.5); await T.scalda([p]); F.mani = await T.foto() } T.eroe.set(262, 0, -1340); const X = T.V.G.position; T.guarda(new T.THREE.Vector3(266, X.y + 4, -1332), new T.THREE.Vector3(256, X.y + 0.8, -1350), 45); await T.va(6); F.folla = await T.striscia(9, 1.2, 3); return F
  },
  async storia(nome, passo, h = 10.6) {
    await T.paese(h); const J = T.V.giornata, F = {}; J.solo = nome; J.prossima = 0; let S = null; for (const [x, z] of [[256, -1348], [272, -1346], [262, -1366], [240, -1350]]) { T.eroe.set(x, 0, z); T.camera.position.set(x, T.V.oy + 5, z - 9); T.g.calma = 99; if (await T.va(110, () => !(S = J.storia))) break } if (!S) throw new Error('nessuna storia ' + nome)
    const [p, q] = S.chi, o = (q ?? p), m = (dist, alto = 0.5) => [[(p.corpo.x + o.corpo.x) / 2, (p.corpo.y + o.corpo.y) / 2 + 1.05, (p.corpo.z + o.corpo.z) / 2], dist, alto], largo = () => m(3.0 + 0.95 * Math.hypot(p.corpo.x - o.corpo.x, p.corpo.z - o.corpo.z)), asse = Math.atan2(o.corpo.x - p.corpo.x, o.corpo.z - p.corpo.z); T.vista(m(4)[0], S.chi, 5, 0.6, asse + Math.PI / 2 + 0.25); await T.scalda(S.chi)
    F.striscia = await T.striscia(20, passo, 5, largo); F.vicini = JSON.stringify(T.g.gente.filter((x) => !S.chi.includes(x) && x.rif.stato === 'festa').map((x) => +Math.min(...S.chi.map((c) => Math.hypot(c.corpo.x - x.corpo.x, c.corpo.z - x.corpo.z))).toFixed(2)).sort((a, b) => a - b).slice(0, 4)); return F
  },
  async dialogo(chi, az) {
    await T.dialogo(chi, ['No, aspetta! Tutta questa neve è mia, e la pista pure.', 'Io la porto fino al rifugio, tu pensa al resto. Ci vediamo lassù.', 'Tre giorni che nevica e nessuno ha battuto niente: ti sembra normale?', 'Va bene. Ti ascolto, però fai presto che ho da fare.']); const F = {}; T.camera.position.set(0, 1.5, 3); T.da([0, 1.0, 0], 3.1, 0.35, az); F.striscia = await T.striscia(30, 0.2, 6); await T.va(6); T.da([0, 1.0, 0], 3.1, 0.35, az); F.seconda = await T.striscia(30, 0.4, 6); return F
  },
  async conserte(chi, striscia) { // le braccia conserte di chi parla: davanti, di tre quarti dai due lati, da vicino, e mentre le incrocia, si volta e torna a parlare
    await T.dialogo(chi, ['Va bene. Ti ascolto, però fai presto che ho da fare.']); const F = {}, g = (az, d = 1.75, a = 0.12, y = 1.2) => (T.camera.position.set(0, 1.5, 3), T.da([0, y, 0], d, a, az), T.foto()), frasi = T.passa; T.chi.detto = null; T.chi.riposo = 'conserte'
    if (striscia) { T.chi.riposo = null; await T.va(1); T.chi.riposo = 'conserte'; T.da([0, 1.15, 0], 2.3, 0.2, 0.35); let n = 0; F.striscia = await T.striscia(24, 0.25, 6, () => { n++; if (n === 8) T.tu.x = 3; if (n === 15) T.tu.x = -2; if (n === 20) T.chi.riposo = null; return null }) ; T.tu.x = 0; T.chi.riposo = 'conserte' }
    const Q = T.passa; void frasi; T.passa = () => { T.chi.dice === undefined || (T.chi.detto = null); Q() }; await T.va(5); F.davanti = await g(0); F.trequarti = await g(0.75); F.altro = await g(-0.75); F.vicino = await g(0.35, 0.8, 0.08, 1.22); return F
  },
  async lavagna(passo, h, k) {
    await T.paese(h); const J = T.V.giornata, F = {}; J.prossima = 1e9; const o = T.g.gente.find((p) => p.d.ruolo === 'oste'), L = J.lavagna; T.eroe.set(L.mx + 6, 0, L.mz - 9); T.camera.position.set(L.mx + 4, T.V.oy + 4, L.mz - 7); if (!await T.va(200, () => !(o.rif.stato === 'festa' && o.m.piano?.[o.m.n]?.k === k))) throw new Error('mai ' + k)
    T.vista([L.x, o.corpo.y + 0.95, L.z], [o], 4.2, 0.7, Math.PI + 0.5); await T.scalda([o]); F.striscia = await T.striscia(16, passo); let urti = 0, min = 9; await T.va(60, () => { for (const p of T.g.gente) if (p.rif.stato === 'festa') { const d = Math.hypot(p.corpo.x - L.x, p.corpo.z - L.z); min = Math.min(min, d); if (L.fuori && d < 0.35 && p !== o) urti++ } }); F.vicini = `quadri dentro la lavagna in un minuto: ${urti}, il più vicino a ${min.toFixed(2)} m`; return F
  },
}
const LISTA = { toniconserte: ['conserte', 'toni', 1], seppconserte: ['conserte', 'sepp'], quadriconserte: ['conserte', 'p3'], gretaconserte: ['conserte', 'greta', 1], ilseconserte: ['conserte', 'ilse'], martaconserte: ['conserte', 'p1'], mezzo: ['mezzo', 'Saxnerhütte'], sci: ['sci', 16.6], serve: ['serve', 'Kalcheralm'], saxner: ['serve', 'Saxnerhütte'], stubn: ['serve', "Ratschingser Stub'n"], ritrovo: ['storia', 'ritrovo', 0.75], lite: ['storia', 'lite', 1.75], guanto: ['storia', 'guanto', 0.9], lavagna: ['lavagna', 0.5, 10, 'mettiLavagna'], bomba: ['dialogo', 'bomba', Math.PI - 0.5], toni: ['dialogo', 'toni', 0.45], invita: ['lavagna', 0.6, 12.3, 'invita'] }
let rotte = 0
try {
  for (const n of voglio.length ? voglio : Object.keys(LISTA)) {
    const p = await b.newPage(), t0 = Date.now(); await p.setViewport({ width: 960, height: 640 }); let e = 0; p.on('pageerror', (x) => { if (e++ < 4) console.log('ERRORE', x.stack?.slice(0, 400)) }); p.on('console', (m) => { if (m.type() === 'error' && e++ < 6) console.log('errore', m.text().slice(0, 300)) })
    try { await p.goto(`http://127.0.0.1:${porta}/prove/giornata-studio.html`); await p.waitForFunction('window.pronto', { timeout: 60000 }); const [f, ...a] = LISTA[n], F = await p.evaluate(`(${SCENE[f].toString().replace(/^async \w+/, 'async function')})(...${JSON.stringify(a)})`); for (const k in F) if (k === 'vicini') console.log('  ', n, F[k]); else writeFileSync(`${dir}/${n}-${k}.jpg`, Buffer.from(F[k], 'base64')); console.log('✓', n, Object.keys(F).join(' '), ((Date.now() - t0) / 1000).toFixed(0) + ' s') } catch (x) { rotte++; console.log('✗', n, String(x.stack ?? x).slice(0, 600)) } await p.close()
  }
} finally { await b.close().catch(() => {}); if (srv) try { process.platform === 'win32' ? execFileSync('taskkill', ['/PID', String(srv.pid), '/T', '/F'], { stdio: 'ignore' }) : srv.kill() } catch { } }
process.exit(rotte ? 1 : 0)
