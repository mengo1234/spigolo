// Primi piani per controllare il dettaglio: sciatore (lato, fronte, scarponi, curva), seggiovia, stazione, bosco.
// node prove/primo.mjs [viste] [pista] [metri]   (con il server acceso)
import puppeteer from 'puppeteer-core'
import { writeFileSync, mkdirSync } from 'node:fs'
mkdirSync('prove/uscite', { recursive: true })
const viste = (process.argv[2] ?? 'lato,fronte,scarpone,curva').split(','), pista = process.argv[3] ?? 'r-saxner2', s = process.argv[4] ?? '300'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
const p = await b.newPage(); await p.setViewport({ width: 800, height: 800 })
p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => /error/i.test(m.type()) && !/404/.test(m.text()) && console.log('·', m.text().slice(0, 600)))
await p.goto(`http://127.0.0.1:5410/prove/scena.html?modo=gara&l=${pista}&s=${s}`); await p.waitForFunction('window.pronto', { timeout: 60000, polling: 200 }).catch(() => console.log('lento'))
await p.addScriptTag({ type: 'module', content: "import { posaIdeale } from '/src/sciatore.js'; window.ideale = posaIdeale" }); await p.waitForFunction('window.ideale')
for (const v of viste) {
  await p.evaluate((v) => {
    const T = S.tu, M = S.mondo, c = S.c, V = T.gruppo.position.constructor
    const dove = (x, y, z) => T.gruppo.localToWorld(new V(x, y, z))
    const sp = /curva/.test(v) ? 42 : 0
    if (/^gioco|uovo/.test(v)) { S.anima.gioco = true; const uovo = /uovo/.test(v); const q = { ...ideale(sp), piega: uovo ? 90 : 45, bustoAvanti: 8, braccia: { sopraS: [-0.2, -0.98, 0], sottoS: [0, -1, 0.1], sopraD: [0.2, -0.98, 0], sottoD: [0, -1, 0.1] } }; T.applica(S.anima.passo(q, { spigolo: sp, v: 14, raccolto: uovo ? 1 : 0, vy: 0, aria: false }, 0.016)) }
    else T.applica(ideale(sp)); if (S.maestro) S.maestro.gruppo.visible = false
    const metti = (pos, mira, fov) => { c.position.copy(pos); c.up.set(0, 1, 0); c.lookAt(mira); c.fov = fov; c.updateProjectionMatrix() }
    if (/lato$/.test(v) && !v.startsWith('testa')) metti(dove(3.1, 1.2, 0), dove(0, 0.85, 0), 40)
    else if (/fronte$/.test(v) || v === 'curva') metti(dove(0.5, 1.3, -3.1), dove(0, 0.85, 0), 40)
    else if (v === 'dietro') metti(dove(-0.6, 1.8, 3), dove(0, 0.8, 0), 40)
    else if (v.startsWith('testa')) { const h = T.testa.getWorldPosition(new V()), q = T.gruppo.quaternion, o = { testa: [0.05, 0.04, -0.72], testa34: [0.55, 0.08, -0.5], testalato: [0.74, 0.02, 0], testadietro: [-0.3, 0.14, 0.66] }[v]; metti(h.clone().add(new V(...o).applyQuaternion(q)), h.clone().add(new V(0, -0.035, 0)), 32) }
    else if (v === 'spalle') metti(dove(-0.55, 1.75, 1.35), dove(0, 1.22, 0), 36)
    else if (v === 'giocospalle') metti(dove(-0.3, 1.85, 1.5), dove(0, 1.05, 0), 36)
    else if (v === 'spalle34') metti(dove(0.85, 1.55, -1.25), dove(0, 1.22, 0), 36)
    else if (v === 'scarpone') metti(dove(1.05, 0.55, -0.75), dove(0.1, 0.17, 0), 40)
    else {
      const d = +location.search.match(/s=(\d+)/)[1]
      const I = M.impianti, imp = I.lista.slice().sort((a, b) => Math.abs(Math.max(a.da, Math.min(a.a, d + 30)) - d) - Math.abs(Math.max(b.da, Math.min(b.a, d + 30)) - d))[0]
      if (v === 'seggiovia') { I.muovi(d, 1); const q = Math.ceil((d + 6) / 19) * 19 + 2.3 * -1 + 19, x = I.x(imp, q) + 2.5, y = I.y(imp, q); metti(new V(x - 6, y - 1, -q - 7), new V(x, y - 2.4, -q), 46) }
      if (v === 'seggiola') { I.muovi(d, 1); const o = imp.veicoli[0], m = new o.matrixWorld.constructor(); o.getMatrixAt(Math.min(4, o.count - 1), m); const x = m.elements[12], y = m.elements[13], z = m.elements[14], v2 = m.elements[0] > 0 ? 1 : -1; metti(new V(x + 2.6 * v2, y - 1.9, z - 3.6 * v2), new V(x, y - 2.4, z), 46) }
      if (v === 'rulliera') { I.muovi(d, 1); const [q, y] = imp.piloni.find(([s]) => s > d + 5) ?? imp.piloni.at(-2), x = I.x(imp, q); metti(new V(x - 6.5, y - 0.6, -q + 6), new V(x + 0.3, y - 0.3, -q), 45) }
      if (v === 'pilone') { const [q, y] = imp.piloni.find(([s]) => s > d + 5) ?? imp.piloni.at(-2), x = I.x(imp, q); metti(new V(x - 15, y - 3, -q + 17), new V(x, y - 5, -q), 55) }
      if (v.startsWith('st:')) { const [, nome, capo] = v.split(':'); const L2 = I.lista.filter((q) => q.nome === nome); const im = L2.find((q) => q[capo]); if (im) { const q = capo === 'valle' ? im.a : im.da, x = I.x(im, q), yy = M.altezza(x, -q), k = capo === 'valle' ? 1 : -1, lato = I.l(im, q) > 0 ? -1 : 1; I.muovi(q - 20, 1); metti(new V(x + 19 * lato, yy + 8, -q + 24 * k), new V(x, yy + 3.6, -q), 50) } }
      if (v === 'rifugio' || v === 'rifugiovicino') { const R = M.rifugio, v2 = new V(), su = new V(0, 1, 0), a = R.rotation.y, k = v === 'rifugio' ? 1 : 0.55; v2.set(5 * k, 6 * k + 1, 27 * k).applyAxisAngle(su, a); metti(new V().copy(R.position).add(v2), new V().copy(R.position).add(new V(0, 2.2, 2).applyAxisAngle(su, a)), 46) }
      if (v === 'cabina') { I.muovi(d, 1); const o = imp.veicoli[1], m = new o.matrixWorld.constructor(); o.getMatrixAt(Math.min(3, o.count - 1), m); const x = m.elements[12], y = m.elements[13], z = m.elements[14]; metti(new V(x - 4.5, y - 2, z - 7), new V(x, y - 2.6, z), 42) }
      if (v === 'bosco') { const x = T.gruppo.position.x - 14, y = T.gruppo.position.y; metti(new V(x + 3, y + 3, -d + 4), new V(x - 14, y + 7, -d - 12), 55) }
    }
    M.volta.position.copy(c.position); S.r.render(S.s, c)
  }, v)
  writeFileSync(`prove/uscite/p_${v.replace(/[^\w.-]/g, "_")}.jpg`, await p.screenshot({ type: 'jpeg', quality: 92 }))
}
await b.close()
