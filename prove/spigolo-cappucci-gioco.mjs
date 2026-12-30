// I cappucci della gente nel gioco vero, a passo fisso: gente del paese col sereno (cappuccio giù), poi nevica e uno se lo tira su, poi il gruppo.
// PORTA=5433 USCITE=cartella node prove/spigolo-cappucci-gioco.mjs      (server acceso; CHROME, ANGOLO, LIVELLO facoltativi). Accende il server da sé con SERVER=1.
import { mkdirSync, writeFileSync } from 'node:fs'
import { spawn, execFileSync } from 'node:child_process'
import { resolve, join } from 'node:path'
import { existsSync } from 'node:fs'
import puppeteer from 'puppeteer-core'
const E = process.env, dir = E.USCITE ?? 'prove/uscite/cappucci-gioco', PORTA = E.PORTA ?? 5433; mkdirSync(dir, { recursive: true }); let male = 0, server = null
const ferma = () => { if (server) { if (process.platform === 'win32') try { execFileSync('taskkill', ['/PID', String(server.pid), '/T', '/F'], { stdio: 'ignore' }) } catch {} else server.kill(); server = null } }; process.on('exit', ferma)
if (E.SERVER) { const comune = resolve(execFileSync('git', ['rev-parse', '--git-common-dir'], { encoding: 'utf8' }).trim()), v = [resolve('node_modules/vite'), join(comune, '../node_modules/vite')].find(existsSync); server = spawn(process.execPath, [join(v, 'bin/vite.js'), '--port', String(PORTA), '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore' }); for (let i = 0; i < 120; i++) { try { if ((await fetch(`http://127.0.0.1:${PORTA}/`)).ok) break } catch {} await new Promise((r) => setTimeout(r, 1000)) } }
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox', '--mute-audio', '--autoplay-policy=no-user-gesture-required'] })
try {
  const p = await b.newPage(); await p.evaluateOnNewDocument((l) => { window.__gente = l; let s = 20261230; Math.random = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296 }, E.LIVELLO ?? 'ultra')
  await p.setViewport({ width: +(E.L ?? 960), height: +(E.A ?? 600) }); p.on('pageerror', (e) => { male++; console.log('ERR', (e.stack ?? e.message).split('\n').slice(0, 4).join(' | ')) }); p.on('console', (m) => { if (/shader error|not valid|ERROR:/i.test(m.text())) { male++; console.log('SHADER', m.text().slice(0, 700)) } })
  await p.goto(`http://127.0.0.1:${PORTA}/`, { timeout: 400000 }); await p.waitForFunction('window.__s?.scena && document.body.dataset.vivo', { timeout: 400000 })
  await p.evaluate(() => { __s.scena.bloccaQualita = true; document.getElementById('giretto').click() }); await p.waitForFunction("document.body.dataset.schermo === 'sci' && !document.body.classList.contains('sipario') && __s.scena.modo === 'libero'", { timeout: 400000 }); console.log('in pista')
  const info = await p.evaluate(async (livello) => {
    const S = __s.S, sc = __s.scena, M = sc.ap, P = M.persone, dormi = (ms) => new Promise((r) => setTimeout(r, ms)), C = [256, -1346]; S.fase = 'foto'; sc.passo = () => {}; const disegna = sc.disegna.bind(sc); sc.disegna = () => {}
    const { qualita } = await import('/src/qualita.js'); sc.scegli(livello); sc.bloccaQualita = true; qualita.ora.paese = 34; P.fretta = true; M.cielo.auto = false; M.cielo.ora?.(11.5); M.cielo.meteo('sereno')
    const y = M.altezza(...C), via = { x: C[0], y, z: C[1] + 30 }, k = sc.c; k.position.set(C[0] + 6, y + 3, C[1] + 8); k.lookAt(C[0], y + 1, C[1]); k.updateMatrixWorld(); M.prepara(...C); await M.pronto
    const passo = (n = 1) => { for (; n-- > 0;) M.aggiorna(k, via, sc.t += 1 / 30) }; let g = null; for (let i = 0; i < 4000; i++) { passo(); g = P.gruppi.find((g) => g.nome === 'paese'); if (g?.pronto) break; await dormi(i % 5 ? 0 : 15) } if (!g?.pronto) return { errore: 'la gente non arriva' }
    for (let i = 0; i < 260; i++) { passo(); if (i % 20 === 0) { disegna(1 / 60); await dormi(5) } }
    const T = window.T = { g, passo, disegna, k, V: k.position.constructor }
    T.punto = (q, osso, a, b, c) => { const o = new T.V(); q.corpo.posa.punto(o, osso, a, b, c); return o.applyMatrix4(q.gruppo.G.matrixWorld) }
    T.guarda = (q, giro, lontano, alto = .1, fov = 36) => { const h = T.punto(q, 'Head', 0, .02, 0), s = T.punto(q, 'Spine2', 0, 0, 0), f = T.punto(q, 'Spine2', 0, 0, 1).sub(s); f.y = 0; f.normalize(); const a = Math.atan2(f.x, f.z) + giro; k.position.set(h.x + Math.sin(a) * lontano, Math.max(h.y + alto, M.altezza(h.x + Math.sin(a) * lontano, h.z + Math.cos(a) * lontano) + .5), h.z + Math.cos(a) * lontano); k.up.set(0, 1, 0); k.fov = fov; k.updateProjectionMatrix(); k.lookAt(h.x, h.y - .16, h.z); k.updateMatrixWorld() }
    T.scatta = (n = 1) => { for (let i = 0; i < n; i++) disegna(1 / 60); return sc.r.domElement.toDataURL('image/jpeg', .9) }
    T.con = g.gente.filter((q) => q.cop?.alza && !q.spec.bambino && q.rif.stato === 'festa')
    return { persone: g.gente.length, conCappuccio: g.gente.filter((q) => q.cop?.haC).length, alzabili: T.con.length, livello: qualita.livello }
  }, E.LIVELLO ?? 'ultra'); console.log(JSON.stringify(info)); if (info.errore || !info.alzabili) throw Error('niente da vedere')
  const salva = (n, u) => writeFileSync(`${dir}/${n}.jpg`, Buffer.from(u.split(',')[1], 'base64'))
  // giù, col sole: i primi tre, da dietro e di tre quarti
  for (const i of E.SOLO === 'neve' ? [] : [0, 1, 2]) { if (i >= info.alzabili) break; for (const [n, giro] of [['dietro', 2.7], ['trequarti', 2.0], ['davanti', .5]]) salva(`giu-${i}-${n}`, await p.evaluate(async (i, giro) => { const q = T.con[i]; for (let n = 0; n < (giro > 2.5 ? 6 : 1); n++) { T.guarda(q, giro, 2.1); T.passo(3); T.scatta(1); await new Promise((r) => setTimeout(r, 60)) } T.guarda(q, giro, 2.1); return T.scatta(3) }, i, giro)) }
  // nevica: il primo che può se lo tira su, un fotogramma ogni decimo e mezzo
  const chi = await p.evaluate(async () => { const M = __s.scena.ap; M.cielo.meteo('nevicata'); M.cielo.subito?.(); M.nevicata.imposta({ addosso: .3 }); const C0 = T.con.find((q) => q.rif.stato === 'festa' && !q.m.storia && !q.cose.some((o) => 'LRX'.includes(o.lato))) ?? T.con[0]; T.guarda(C0, .6, 2.4, .12); for (let i = 0; i < 1500; i++) { T.passo(); const q = T.con.find((q) => q.cop.fa === 'cappuccio'); if (q) { T.q = q; return { dopo: (i / 30).toFixed(1), tipo: q.spec.tipo ?? q.d.tipo, fa: q.d.fa } } if (i % 60 === 0) { const v = T.con.find((q) => q.cop.vuole === 'copre' && !q.cop.fa) ?? C0; T.guarda(v, .6, 2.4, .12) } } return { nevica: M.persone.riparo.nevica, cade: M.nevicata.cade, vogliono: T.con.filter((q) => q.cop.vuole).length, stati: T.con.map((q) => [q.rif.stato, q.cop.vuole, q.m.storia?.nome, q.corpo.haPosa, q.cose.length, q.liv, Math.round(q.dist)].join('/')) } }); console.log('se lo tira su:', JSON.stringify(chi))
  if (!chi.dopo) male++; else if (E.SOLO !== 'neve') for (let k = 0; k < 16; k++) salva(`tira-${String(k).padStart(2, '0')}`, await p.evaluate((k) => { T.guarda(T.q, .75, 2.3, .12); if (k) T.passo(k % 2 ? 4 : 5); T.guarda(T.q, .75, 2.3, .12); return T.scatta(k ? 1 : 3) }, k))
  // dopo un minuto di neve: chi l'ha su, da vicino, e il gruppo
  const su = await p.evaluate(() => { for (let i = 0; i < 1500; i++) T.passo(); T.su = T.g.gente.filter((q) => q.cop?.su >= 1 && q.rif.stato === 'festa'); return { su: T.su.length, bambiniSu: T.su.filter((q) => q.spec.bambino).length } }); console.log(JSON.stringify(su)); if (su.bambiniSu) male++
  for (const i of [0, 1, 2]) { if (i >= su.su) break; for (const [n, giro] of [['davanti', .45], ['lato', 1.5], ['dietro', 2.8]]) salva(`su-${i}-${n}`, await p.evaluate((i, giro) => { const q = T.su[i]; T.guarda(q, giro, 2.1); T.passo(8); T.guarda(q, giro, 2.1); return T.scatta(3) }, i, giro)) }
  if (su.su) salva('gruppo', await p.evaluate(() => { T.guarda(T.su[0], .5, 6.5, .5, 42); T.passo(8); return T.scatta(3) }))
} catch (e) { male++; console.log('ERR', e.stack.split('\n').slice(0, 4).join(' | ')) } finally { await b.close(); ferma() }
console.log(male ? `ROSSA ${male}` : 'verde'); process.exit(male ? 1 : 0)
