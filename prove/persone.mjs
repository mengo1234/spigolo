// node prove/persone.mjs cartella [filtro]   (server acceso; PORTA, CHROME, ANGOLO come le altre prove)
// Fotografa la gente dei rifugi e delle feste nel mondo aperto, alle distanze di un volto, di una figura, di un gruppo e del rifugio intero.
// p:rifugio, n = la persona numero n della festa, ritratta da davanti (n può essere quello che fa: 'canta', 0 = il primo che canta)
// VISTE=file.json aggiunge o cambia i punti: { nome: [rifugio, x, z (nel sistema della festa o del rifugio), quota, azimut, distanza, alzo, campo] }
import puppeteer from 'puppeteer-core'
import { mkdirSync, readFileSync } from 'node:fs'
const [, , cartella = 'prove/uscite/persone', filtro = ''] = process.argv, PORTA = process.env.PORTA ?? 5410
mkdirSync(cartella, { recursive: true })
export const VISTE = {
  // le feste: f: = coordinate della pedana
  'stubn-1.5': ["f:Ratschingser Stub'n", -1.6, 4.2, 1.45, 30, 1.5, 0.08, 40], 'stubn-4': ["f:Ratschingser Stub'n", 0, -1, 1.1, 15, 4, 0.12, 45], 'stubn-12': ["f:Ratschingser Stub'n", 0, 0, 1.2, 25, 12, 0.22, 45], 'stubn-40': ["f:Ratschingser Stub'n", 0, 0, 2, 35, 40, 0.25, 30],
  'saxner-1.5': ['f:Saxnerhütte', -2.2, 2.4, 1.45, 30, 1.5, 0.08, 40], 'saxner-4': ['f:Saxnerhütte', 3.1, 1.7, 0.9, 20, 4, 0.2, 45], 'saxner-12': ['f:Saxnerhütte', 0, 0, 1.2, 20, 12, 0.22, 45], 'saxner-40': ['f:Saxnerhütte', 0, 0, 2, 30, 40, 0.25, 30],
  'kalcher-1.5': ['f:Kalcheralm', 3.1, 1.0, 1.1, 0, 1.5, 0.15, 40], 'kalcher-4': ['f:Kalcheralm', 0, 0, 1.1, 10, 4, 0.12, 45], 'kalcher-12': ['f:Kalcheralm', 0, 0, 1.2, 20, 12, 0.22, 45], 'kalcher-40': ['f:Kalcheralm', 0, 0, 2, 30, 40, 0.25, 30],
  // le terrazze degli altri rifugi: r: = la persona numero n della terrazza (x), guardata da davanti
  ...Object.fromEntries(['Waldhütte', 'Wasserfaller Alm', 'Midls Kostn', 'Enzianhütte', 'Bergrestaurant Rinneralm', 'Jaufenalm', 'Panorama-Hütte', 'Edelweisshütte', 'Flecknerhütte'].flatMap((n) => [[`${n.split(' ').pop().toLowerCase().slice(0, 7)}-3`, [`r:${n}`, 0, 0, 1, 25, 3, 0.25, 45]], [`${n.split(' ').pop().toLowerCase().slice(0, 7)}-14`, [`r:${n}`, 0, 0, 1.2, 25, 14, 0.3, 45]]])),
}
if (process.env.SOLO) for (const k of Object.keys(VISTE)) delete VISTE[k]
if (process.env.VISTE) Object.assign(VISTE, JSON.parse(readFileSync(process.env.VISTE, 'utf8')))
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox', '--autoplay-policy=no-user-gesture-required'] })
try {
  const p = await b.newPage(); if (process.env.LIVELLO) await p.evaluateOnNewDocument((l) => { window.__gente = l }, process.env.LIVELLO); await p.setViewport({ width: +(process.env.L ?? 1000), height: +(process.env.A ?? 750) })
  p.on('pageerror', (e) => console.log('ERR', e.stack?.split('\n').slice(0, 4).join(' | '))); p.on('console', (m) => /error|warn/i.test(m.type()) && !/404|GPU stall/.test(m.text()) && console.log('·', m.text().slice(0, 600)))
  p.setDefaultTimeout(400000); await p.goto(`http://127.0.0.1:${PORTA}/`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'")
  await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("document.body.dataset.schermo === 'sci'")
  await p.addStyleTag({ content: 'body > *:not(canvas):not(:has(canvas)) { visibility: hidden !important } .schermo, .schermo * { visibility: hidden !important }' })
  await p.evaluate(() => { const S = __s.S, sc = __s.scena; S.fase = 'foto'; sc.passo = () => {}; sc.tu.gruppo.visible = false; sc.bloccaQualita = true; sc.scala = 1; sc.dimensiona() })
  if (process.env.SERA) await p.evaluate((k) => { __s.S.R.extra.festa.sera = k; const sc = __s.scena; sc.r.toneMappingExposure *= 1 - .72 * k; sc.ap.sole.intensity *= 1 - .8 * k }, +process.env.SERA) // SERA=1: la stessa vista all'imbrunire, con le lanterne
  for (const [nome, v] of Object.entries(VISTE)) {
    if (filtro && !nome.match(new RegExp(filtro))) continue
    const u = await p.evaluate(async ([chi, x, z, su, az, dist, alzo, fov, tempo = 3]) => {
      const S = __s.S, sc = __s.scena, M = sc.ap, festa = S.R.extra.festa, tipo = chi[0], n = chi.slice(2), c = M.case.find((q) => q.n === n), dormi = (ms) => new Promise((r) => setTimeout(r, ms))
      let q = tipo !== 'r' ? festa.posti.find((f) => f.nome === n) : c && { x: c.p[0], z: c.p[1], rot: c.rot }
      if (!q) return null
      const eroe = (X, Z, y) => ({ x: X, y, z: Z, position: null })
      const giro = async (X, Y, Z, volte) => { for (let k = 0; k < volte; k++) { M.aggiorna(sc.c, { x: X, y: Y, z: Z }, sc.t += 1 / 30) } }
      M.prepara(q.x, q.z); await M.pronto; M.prepara(q.x, q.z)
      sc.c.position.set(q.x, M.altezza(q.x, q.z) + 5, q.z + 10); await giro(q.x, q.y ?? 0, q.z, 3)
      for (let k = 0; k < 60 && (festa.pronta === false || (tipo !== 'r' && !q.scena)); k++) { await dormi(500); await giro(q.x, q.y ?? 0, q.z, 1) }
      const P = M.persone; if (P) { P.fretta = true; const vicino = () => P.gruppi.filter((g) => Math.hypot(g.G.matrixWorld.elements[12] - q.x, g.G.matrixWorld.elements[14] - q.z) < 26); for (let k = 0; k < 120 && !(vicino().length && vicino().every((g) => g.pronto)); k++) { await dormi(120); await giro(q.x, q.y ?? 0, q.z, 1) } }
      let X, Z, Y, rot = q.rot ?? 0
      if (tipo === 'p') { const g = q.scena.gruppo.gente, c = (typeof x === 'string' ? g.filter((w) => w.d.fa === x || w.d.fa2 === x)[z] ?? g[0] : g[x % g.length]).corpo; for (let k = 0; k < tempo * 20; k++) P.passo(1 / 20, sc.c, { x: q.x, y: q.y, z: q.z + 60 }); X = q.x + c.x * Math.cos(rot) + c.z * Math.sin(rot); Z = q.z - c.x * Math.sin(rot) + c.z * Math.cos(rot); Y = q.y + c.y; rot += c.giro; tempo = .1 } else if (tipo === 'f') { X = q.x + x * Math.cos(rot) + z * Math.sin(rot); Z = q.z - x * Math.sin(rot) + z * Math.cos(rot); Y = q.y } else {
        let T = S.R.extra.festa.terrazze?.get(n) // le persone del rifugio, nel suo sistema
        if (!T) { M.scena.traverse((o) => { if (!T && o.isLOD && o.levels[0]?.object.children[0]?.userData.condivisa) { const e = o.matrixWorld.elements; if (Math.hypot(e[12] - q.x, e[14] - q.z) < 25) T = o.levels[0].object.children.map((m) => ({ x: m.position.x, z: m.position.z, giro: m.rotation.y, quota: e[13] + m.position.y })) } }) }
        T ??= []; const g = T[x || Math.floor(T.length / 2)]
        const loc = g ?? { x: 0, z: 8, y: 0.6, giro: 0 }
        X = q.x + loc.x * Math.cos(rot) + loc.z * Math.sin(rot); Z = q.z - loc.x * Math.sin(rot) + loc.z * Math.cos(rot); Y = g ? (g.quota ?? M.altezza(X, Z) + 0.1) : M.altezza(X, Z) + 0.3; if (g) rot += g.giro
      }
      const a = rot + az * Math.PI / 180, cx = X + Math.sin(a) * dist, cz = Z + Math.cos(a) * dist
      sc.c.fov = fov; sc.c.near = 0.1; sc.c.far = 32000; sc.c.up.set(0, 1, 0); sc.c.updateProjectionMatrix()
      sc.c.position.set(cx, Math.max(Y + su + alzo * dist, M.altezza(cx, cz) + 0.5), cz); sc.c.lookAt(X, Y + su, Z); sc.c.updateMatrixWorld()
      for (let k = 0; k < tempo * 14; k++) { M.aggiorna(sc.c, { x: cx, y: Y, z: cz }, sc.t += 1 / 30); if (k % 10 === 0) await dormi(30) }
      for (let k = 0; k < 400 && M.boschi?.coda?.length; k++) M.aggiorna(sc.c, { x: cx, y: Y, z: cz }, sc.t)
      sc.r.render(M.scena, sc.c); sc.r.info.autoReset = true
      return { tri: sc.r.info.render.triangles, ch: sc.r.info.render.calls }
    }, v)
    if (!u) { console.log(nome, 'non trovato'); continue }
    await p.evaluate(() => __s.scena.r.render(__s.scena.ap.scena, __s.scena.c)); await p.screenshot({ path: `${cartella}/${nome}.jpg`, quality: 90, type: 'jpeg' }); console.log(nome, `${(u.tri / 1e6).toFixed(2)} M triangoli, ${u.ch} chiamate`)
  }
} finally { await b.close() }
