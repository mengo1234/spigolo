// Sequenze: PORTA=5410 node prove/persone-film.mjs cartella scene.json [filtro]
// scene.json: { nome: [rifugio, x, z, su, az, dist, alzo, fov, salta, ogni, n, prima] } — coordinate della pedana, angoli in gradi; salta e ogni in
// secondi di festa; prima = codice eseguito una volta, con g (gruppo), P (motore), q (festa), vivo. Un fotogramma per file: nome-00.jpg…
import { mkdirSync, readFileSync } from 'node:fs'
import puppeteer from 'puppeteer-core'
const cartella = process.argv[2], S0 = JSON.parse(readFileSync(process.argv[3], 'utf8')), filtro = new RegExp(process.argv[4] ?? '.'); mkdirSync(cartella, { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 300000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox'] })
try {
  const p = await b.newPage(); if (process.env.LIVELLO) await p.evaluateOnNewDocument((l) => { window.__gente = l }, process.env.LIVELLO); await p.setViewport({ width: +(process.env.L ?? 420), height: +(process.env.A ?? 420) }); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.text().startsWith('DIAG') && console.log(m.text()))
  await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 90000 })
  await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("document.body.dataset.schermo === 'sci'", { timeout: 120000 })
  await p.addStyleTag({ content: 'body > *:not(canvas):not(:has(canvas)) { visibility: hidden !important } .schermo, .schermo * { visibility: hidden !important }' })
  for (const [nome, v] of Object.entries(S0)) {
    if (!filtro.test(nome)) continue
    await p.evaluate(async ([n, x, z, su, az, dist, alzo, fov, salta]) => {
      const S = __s.S, sc = __s.scena, M = sc.ap, festa = S.R.extra.festa, P = M.persone, dormi = (ms) => new Promise((r) => setTimeout(r, ms)), q = festa.posti.find((f) => f.nome.startsWith(n)); S.fase = 'foto'; sc.passo = () => {}; P.fretta = true
      sc.c.position.set(q.x, q.y + 3, q.z + 9); if (window.__dove !== n) { window.__dove = n; M.prepara(q.x, q.z); await M.pronto; M.prepara(q.x, q.z) } const lontano = { x: q.x, y: q.y, z: q.z + 60 }
      for (let k = 0; k < 400 && !q.scena?.gruppo.pronto; k++) { M.aggiorna(sc.c, lontano, sc.t += .03); await dormi(60) }
      const g = q.scena.gruppo, c = Math.cos(q.rot), s = Math.sin(q.rot), X = q.x + x * c + z * s, Z = q.z - x * s + z * c, a = q.rot + az * Math.PI / 180, cx = X + Math.sin(a) * dist, cz = Z + Math.cos(a) * dist
      sc.c.fov = fov; sc.c.near = .1; sc.c.far = 32000; sc.c.updateProjectionMatrix(); sc.c.position.set(cx, Math.max(q.y + su + alzo * dist, M.altezza(cx, cz) + .5), cz); sc.c.lookAt(X, q.y + su, Z); sc.c.updateMatrixWorld()
      const { vivo } = await import('/src/vivo.js'), chi = (f) => g.gente.find((p) => p.d.fa === f || p.cose.some((k) => k.tipo === f)); window.__qui = { g, P, q, vivo, chi, salta }
    }, v)
    if (v[11]) await p.evaluate(`{ const { g, P, q, vivo, chi } = window.__qui; ${v[11]} }`)
    await p.evaluate(async () => {
      const sc = __s.scena, M = sc.ap, { P, q, salta } = window.__qui, dormi = (ms) => new Promise((r) => setTimeout(r, ms)), lontano = { x: q.x, y: q.y, z: q.z + 60 }
      for (let k = 0; k < salta * 20; k++) { P.passo(1 / 20, sc.c, lontano); if (k % 80 === 0) await dormi(0) }
      for (let k = 0; k < 24; k++) { M.aggiorna(sc.c, lontano, sc.t += .001); P.passo(.001, sc.c, lontano); await dormi(12) } window.__film = { sc, M, P, lontano }
    })
    for (let i = 0; i < (v[10] ?? 8); i++) {
      await p.evaluate((dt) => { const { sc, M, P, lontano } = window.__film; const n = Math.max(1, Math.round(dt * 30)); for (let k = 0; k < n; k++) P.passo(dt / n, sc.c, lontano); sc.r.render(M.scena, sc.c) }, i ? v[9] ?? .25 : .001)
      if (v[12]) await p.evaluate(`{ const { g, P, q, vivo, chi } = window.__qui, { sc, M } = window.__film; ${v[12]}; sc.r.render(M.scena, sc.c) }`) // la camera che segue
      await p.screenshot({ path: `${cartella}/${nome}-${String(i).padStart(2, '0')}.jpg`, quality: 88, type: 'jpeg' })
    }
    console.log(nome)
  }
} finally { await b.close() }
