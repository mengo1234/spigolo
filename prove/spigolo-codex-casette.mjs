// Le tre casette nel ceppo, sole sul banco con la luce del gioco: PORTA=5410 USCITE=cartella node prove/spigolo-codex-casette.mjs prima|dopo
// Per ognuna: 10 m, 2 m, 50 cm sull'orlo del cappello, il sotto, il piede, e la facciata all'imbrunire.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const E = process.env, versione = process.argv[2] ?? 'dopo', DOVE = join(E.USCITE ?? 'prove/uscite', 'codex-casette'); mkdirSync(DOVE, { recursive: true })
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 280000, args: ['--enable-gpu', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] }), errori = []
try {
  const p = await b.newPage(); await p.setViewport({ width: 1000, height: 700 }); p.setDefaultTimeout(240000); p.on('pageerror', (e) => errori.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && errori.push(m.text().slice(0, 900)))
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/prove/alberi-banco.html?livello=ultra`); await p.waitForFunction('window.pronto')
  await p.evaluate(async () => {
    const { creaBosco } = await import('/src/bosco-segreto.js'), { metti } = await import('/src/qualita.js'), { passoLumi } = await import('/src/lumi.js'), { LUCE } = await import('/src/luce.js'), s = B.scena, Gruppo = s.constructor; metti('ultra'); pianta([])
    const luci = []; s.traverse((o) => { if (o.isLight) luci.push([o, o.intensity]); if (o.isDirectionalLight && o.shadow) Object.assign(o.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 }) }); const cubo = LUCE.uCubo.value.map((v) => v.clone()), rimb = LUCE.uRimbalzo.value.clone()
    const suolo = (x, z) => .10 * x + .05 * Math.sin(z * 1.3) // un pendio, come nel bosco
    let terra; s.traverse((o) => { if (!terra && o.isMesh && o.material?.isMeshStandardMaterial) terra = o }); const g = terra.geometry.clone(), P = [], I = [], n = 60; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const x = (i / n - .5) * 24, z = (j / n - .5) * 24; P.push(x, suolo(x, z), z) } for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j; I.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1) }
    const Attr = g.attributes.position.constructor, q = new g.constructor(); q.setAttribute('position', new Attr(new Float32Array(P), 3)); q.setIndex(I); q.computeVertexNormals(); const piano = new terra.constructor(q, new terra.material.constructor({ color: 0xe6ebf3, roughness: .93 })); piano.receiveShadow = true; s.add(piano); terra.visible = false
    window.casa = (progressiva, k) => { if (window.G_) s.remove(window.G_); const G = window.G_ = new Gruppo(); G.isScene = false
      const V = { id: 'gnomi', tipo: 'bosco', P: { mezza: 4 }, lunga: 440, centro: [330, 0], raggio: 180, ostacoli: [], monete: [], posto(t, l) { const lato = Math.sign(l) || 1, m = Math.hypot(1, .7), qui = t === progressiva && Math.abs(Math.abs(l) - 7.6) < .001; return { x: qui ? 0 : 330 + l, z: qui ? 0 : t, tx: lato / m, tz: -.7 / m } } }
      creaBosco({ V, G, altezza: suolo }); s.add(G); G.traverse((o) => { if (o.name?.startsWith('Ceppo') && Math.hypot(o.position.x, o.position.z) < .01) window.CASA = o }) }
    window.sera = (w) => { const f = 1 - .93 * w; for (const [l, i] of luci) l.intensity = i * (w ? (l.isDirectionalLight ? .02 : f) : 1); LUCE.uCubo.value.forEach((v, i) => v.copy(cubo[i]).multiplyScalar(w ? f * .5 : 1)); LUCE.uRimbalzo.value.copy(rimb).multiplyScalar(w ? f * .3 : 1); LUCE.uGiorno.value.w = w; window.W = w }
    window.scatta = (o, m, fov) => { const O = CASA.position, k = CASA.scale.x, g = CASA.rotation.y, t = ([u, h, v]) => [O.x + k * (Math.cos(g) * u + Math.sin(g) * v), O.y + k * h, O.z + k * (Math.cos(g) * v - Math.sin(g) * u)], a = t(o), z = t(m); guarda(...a, ...z, fov); let cam; const r0 = CASA.update; CASA.update = function (c) { cam = c; r0.call(this, c) }; guarda(...a, ...z, fov); CASA.update = r0; for (let i = 0; i < 30; i++) passoLumi(.05, cam); guarda(...a, ...z, fov); return document.getElementById('c').toDataURL('image/jpeg', .93).split(',')[1] }
  })
  for (const [nome, s, k] of [['Stella', 106, 1], ['Luna', 182, 1.15], ['Abete', 310, .95]]) {
    await p.evaluate((s, k) => { casa(s, k); sera(0) }, s, k)
    for (const [n, o, m, fov, w = 0] of [['10m', [-3, 1.7, 9.5], [0, 1.5, 0], 30], ['2m', [.5, 1.6, 3.7], [0, 1.35, 0], 62], ['orlo-50cm', [1.0, 2.35, 2.25], [.45, 1.95, 1.4], 58], ['sotto', [1.5, .75, 2.4], [.2, 1.65, .6], 58], ['tetto', [2.4, 3.7, 4], [0, 2.3, 0], 46], ['piede', [1.5, 1.2, 2.7], [.35, .05, 1.1], 50], ['imbrunire', [.5, 1.6, 3.7], [0, 1.2, 0], 62, .15], ['notte', [.5, 1.6, 3.7], [0, 1.2, 0], 62, .9]])
      writeFileSync(join(DOVE, `${versione}-${nome}-${n}.jpg`), Buffer.from(await p.evaluate((o, m, fov, w) => { sera(w); return scatta(o, m, fov) }, o, m, fov, w), 'base64'))
  }
  console.log(versione, 'casette fatte')
} finally { await b.close(); console.log(errori.length, 'errori', errori.slice(0, 3)) }
if (errori.length) process.exit(1)
