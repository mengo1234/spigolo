// I luoghi del caricamento: foto di Racines dal gioco, senza scritte né gente, con la luce della sera. Le ridisegna strumenti/caricamento-disegni.py. Serve il gioco acceso su PORTA.
// PORTA=5463 USCITE=cartella node prove/spigolo-luoghi.mjs dopo [nome,nome]      LUOGHI=file.json per provarne altri: { nome: { rif | x,z , occhio: [x,y,z], mira: [x,y,z], campo, ora } } nelle coordinate del rifugio, o del mondo se manca rif
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
const E = process.env, dove = join(E.USCITE ?? 'prove/uscite/luoghi', process.argv[2] ?? 'dopo'), solo = process.argv[3]?.split(','), L = JSON.parse(readFileSync(E.LUOGHI ?? 'prove/caricamento-luoghi.json', 'utf8')), t0 = Date.now(); mkdirSync(dove, { recursive: true })
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 280000, args: ['--no-sandbox', '--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--mute-audio'] }); let no = 0
try {
  const p = await b.newPage(); await p.setViewport({ width: +(E.W ?? 1920), height: +(E.H ?? 1080) }); p.on('pageerror', (e) => console.log('ERR', e.message))
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/?edifici=alta`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 200000 }); await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("document.body.dataset.schermo === 'sci'", { timeout: 200000 })
  await p.waitForFunction("!document.body.classList.contains('sipario')", { timeout: 60000 }).catch(() => {}); console.log('gioco pronto', Math.round((Date.now() - t0) / 1000), 's')
  await p.evaluate(() => {
    const sc = window.__s.scena, M = sc.ap; window.__s.S.fase = 'foto'; sc.passo = sc.disegna = sc.scorri = () => {}; sc.tu.gruppo.visible = false; sc.bloccaQualita = true; const finito = () => Promise.race([window.__fabbrica?.finito() ?? new Promise((r) => setTimeout(r, 1500)), new Promise((r) => setTimeout(r, 6000))])
    window.luogo = async (Q) => {
      const k = Q.rif && M.case.find((o) => o.n === Q.rif); if (Q.rif && !k) return 'NO manca ' + Q.rif; let P = Q.occhio, T = Q.mira
      if (k && !k.o) for (let i = 0; i < 3 && !k.o; i++) { M.prepara(...k.p); await M.pronto; M.prepara(...k.p); await finito() } // la casa lontana non è ancora costruita
      if (k && !k.o) return 'NO la casa non nasce: ' + Q.rif
      if (k) { const s = Math.sin(k.rot), c = Math.cos(k.rot), y0 = k.o.children[0].position.y, w = ([x, y, z]) => [k.p[0] + x * c + z * s, y0 + y, k.p[1] - x * s + z * c]; P = w(P); T = w(T) } else { P = [P[0], M.altezza(P[0], P[2]) + P[1], P[2]]; T = [T[0], M.altezza(T[0], T[2]) + T[1], T[2]] }
      M.prepara(P[0], P[2]); await M.pronto; M.prepara(P[0], P[2]); M.paesaggio.filari?.aggiorna(P[0], P[2], true); await finito(); P[1] = Math.max(P[1], M.altezza(P[0], P[2]) + 1.2); M.cielo?.ora?.(Q.ora ?? 16.2); const c = sc.c
      c.position.set(...P); c.up.set(0, 1, 0); c.fov = Q.campo ?? 45; c.near = 0.1; c.far = 60000; c.updateProjectionMatrix(); c.lookAt(...T); c.updateMatrixWorld(true)
      for (let i = 0; i < 6 || (M.boschi?.coda?.length && i < 300); i++) M.aggiorna(c, { x: P[0], y: P[1], z: P[2] }, 1)
      M.paese?.quartiere?.aggiorna(P[0], P[2], true); await M.paese?.macchine?.aggiorna(P[0], P[2]); for (const o of M.case) { o.distanza?.(Math.hypot(o.p[0] - P[0], o.p[1] - P[2]), P[0], P[2]); for (const q of o.o?.children[0]?.children ?? []) if (q.isSprite) q.visible = false } await finito()
      if (M.persone?.gruppo) M.persone.gruppo.visible = false; for (let i = 0; i < 4; i++) { sc.r.shadowMap.needsUpdate = true; sc.ritrae(); await new Promise((r) => setTimeout(r, 30)) } sc.ritrae(); return sc.r.domElement.toDataURL('image/jpeg', 0.94)
    }
  })
  for (const [n, Q] of Object.entries(L)) { if (solo && !solo.some((q) => n.startsWith(q))) continue; const u = await p.evaluate((Q) => window.luogo(Q).catch((e) => 'NO ' + e.stack), Q); if (u.startsWith('NO')) { no++; console.log(n, u.slice(0, 400)) } else { writeFileSync(join(dove, n + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); console.log(n, Math.round((Date.now() - t0) / 1000), 's') } }
} catch (e) { no++; console.log('ERR', String(e.stack ?? e).slice(0, 500)) } finally { await b.close().catch(() => {}) }
process.exit(no ? 1 : 0)
