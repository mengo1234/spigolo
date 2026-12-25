// Visita il mondo aperto: cime degli impianti (o:Nome), rifugi (r:Nome), stazioni (s:Nome:valle|monte), seggiovia (g:Nome).
// node prove/giro.mjs o:Saxner r:Kalcheralm ...   (con il server acceso)
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'
mkdirSync('prove/uscite', { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 120000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); await p.setViewport({ width: 500, height: 800 })
p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => /error/i.test(m.type()) && !/404/.test(m.text()) && console.log('·', m.text().slice(0, 700)))
await p.goto('http://127.0.0.1:5410/'); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 90000 })
await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("document.body.dataset.schermo === 'sci'", { timeout: 120000 })
await new Promise((r) => setTimeout(r, 2500)); await p.addStyleTag({ content: '.schermo { visibility: hidden }' })
let n = 0
for (const v of process.argv.slice(2)) {
  const [tipo, nome, capo] = v.split(':')
  const esito = await p.evaluate(([tipo, nome, capo]) => {
    const S = window.__s.S, sc = window.__s.scena, M = sc.ap, imp = M.impianti.find((i) => i.nome === nome)
    S.fase = 'foto'
    const passo = sc.vero ??= sc.passo.bind(sc); sc.passo = () => {}   // la scena si ferma: la foto resta dove punto io
    const punta = (pos, mira) => { M.prepara(pos[0], pos[2]); sc.c.position.set(...pos); sc.c.up.set(0, 1, 0); sc.c.lookAt(...mira); sc.c.fov = 55; sc.c.updateProjectionMatrix()
      M.aggiorna(sc.c, { x: mira[0], y: mira[1], z: mira[2] }, 3); sc.r.render(M.scena, sc.c) }
    if (tipo === 'o' || tipo === 'g') {
      if (tipo === 'o') S.giro.parti(imp); else S.giro.salita = { imp, s: imp.L * 0.45, velocita: 0 }
      const d = S.d; if (tipo === 'o') { const piega = { piegaS: 45, piegaD: 45, gambe: 0, angolazione: 0, caricoD: 0.5, bustoAvanti: 30, giroSpalle: 0, base: 0.85 }; d.passo(piega, 0.016) }
      sc.salta = true; M.prepara(d.x, d.z); for (let k = 0; k < 3; k++) passo(0.016, { piega: 45, angolazione: 0, bustoAvanti: 30, giroSpalle: 0, avanti: 0, base: 1, braccia: window.__s.S.m?.braccia ?? { sopraS: [-0.3, -0.9, 0.3], sottoS: [0, -0.2, 1], sopraD: [0.3, -0.9, 0.3], sottoD: [0, -0.2, 1] } })
      if (tipo === 'g') S.giro.salita = null
      return 'ok'
    }
    if (tipo === 's') {
      const q = imp[capo], k = capo === 'valle' ? -1 : 1, x = q[0] + imp.ux * k * 17 + imp.uz * 20, z = q[1] + imp.uz * k * 17 - imp.ux * 20
      punta([x, M.altezza(x, z) + 7, z], [q[0], M.altezza(...q) + 3, q[1]]); return 'ok'
    }
    if (tipo === 'p') { // una seggiola piena, vista da davanti
      const x = (imp.valle[0] + imp.monte[0]) / 2, z = (imp.valle[1] + imp.monte[1]) / 2; M.prepara(x, z); M.muoviImpianti(x, z, 3)
      const o = imp.veicoli[0], m = o.matrixWorld.clone(); o.getMatrixAt(Math.min(8, o.count - 1), m)
      const P = (a, b, c) => { const v = sc.c.position.clone().set(a, b, c).applyMatrix4(m); return [v.x, v.y, v.z] }
      punta(P(1.2, -2.3, -4.6), P(0, -2.75, 0)); return 'ok'
    }
    if (tipo === 'a') { // un edificio accanto a una stazione: visto da davanti, di tre quarti
      const D = { Enzian: { valle: [17, 0, 40] }, 'Racines-Giovo': { monte: [-18, 0, 42], valle: [0, 26, 46] }, Saxner: { valle: [-12.5, 2, 36] } }[nome][capo]
      const [cx, cz] = M.accanto(imp, capo, D[0], D[1]), [x, z] = M.accanto(imp, capo, D[0] + (D[0] ? Math.sign(D[0]) * D[2] * 0.7 : D[2] * 0.4), D[1] + D[2] * 0.75)
      punta([x, Math.max(M.altezza(x, z) + 3, M.altezza(cx, cz) + 11), z], [cx, M.altezza(cx, cz) + 3, cz]); return 'ok'
    }
    if (tipo === 'l') { // punto di vista scelto nelle coordinate del rifugio: dx,dz,alto,tx,tz
      const c = M.case.find((c) => c.n === nome), [dx, dz, h, tx, tz] = capo.split(',').map(Number), s = Math.sin(c.rot), k = Math.cos(c.rot), P = (a, b) => [c.p[0] + a * k + b * s, c.p[1] - a * s + b * k], [x, z] = P(dx, dz), [u, v] = P(tx, tz)
      punta([x, M.altezza(...c.p) + h, z], [u, M.altezza(...c.p) + 3, v]); return 'ok'
    }
    const c = M.case.find((c) => c.n === nome); if (!c) return 'manca'
    const L = capo === 'da vicino' ? 14 : 30, x = c.p[0] + Math.sin(c.rot + 0.35) * L, z = c.p[1] + Math.cos(c.rot + 0.35) * L
    punta([x, Math.max(M.altezza(x, z) + 2, M.altezza(...c.p) + (L < 20 ? 3.4 : 7)), z], [c.p[0] + Math.sin(c.rot) * (L < 20 ? 6 : 0), M.altezza(...c.p) + (L < 20 ? 1.4 : 3), c.p[1] + Math.cos(c.rot) * (L < 20 ? 6 : 0)]); return 'ok'
  }, [tipo, nome, capo])
  if (esito !== 'ok') console.log(v, esito)
  await p.screenshot({ path: `prove/uscite/v${++n}.jpg`, quality: 88 })
  await p.evaluate(() => { window.__s.S.fase = 'foto' })
}
await b.close()
