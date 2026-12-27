// Ogni rifugio da 2, 5, 12 e 40 m: di fronte, sullo spigolo e all'entrata, dentro al mondo vero, coi triangoli e le chiamate.
// node prove/rifugi.mjs cartella [nomi o prefissi, virgola] [viste, virgola]   (server acceso; PORTA, CHROME, ANGOLO; LATO=900x675; PARTI=1 dice chi costa; JS=codice da eseguire prima; LIVELLO=leggera|media|alta|ultra)
// LIBERE='nome:x,y,z,x2,y2,z2,fov;…' fotografa da dove si vuole, in metri del mondo: l'altezza è sul terreno, il secondo punto è dove si guarda
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'

// l'entrata in coordinate del rifugio [x, z della facciata, verso], lo spigolo che si vede arrivando [x, z, verso da cui si guarda] e il pavimento
export const RIFUGI = {
  Kalcheralm: { f: [0.8, 3.2, 0], s: [8.1, 3.2, 0.7], e: [0.8, 3.2, 0], y: 0.57 },
  Saxnerhütte: { f: [-10.1, 4.4, 0], s: [-6.8, 4.4, 0.7], e: [-2.6, -0.6, 0], y: 0.57 },
  Waldhütte: { f: [-4.8, 6.4, -0.38], s: [0.8, 8.4, 0.25], e: [2.9, -0.7, 0.1], y: 0.57 },
  'Midls Kostn': { f: [0.6, 8.5, 0], s: [5.7, 8.5, 0.7], e: [3.6, 8.5, 0], y: 0.8 },
  'Wasserfaller Alm': { f: [-3.5, 8.1, -0.06], s: [-10.9, 8.5, -0.8], e: [-3.5, 8.1, -0.06], y: 0.57 },
  Edelweisshütte: { f: [-4.5, -4.7, 2.84], s: [11.2, 0.4, 2.2], e: [12.6, 4.6, 2.84], y: 0.57 },
  'Panorama-Hütte': { f: [-0.4, 3.3, -0.33], s: [2.9, 3.9, 0.4], e: [-1.9, -2.4, -1.9], y: 0.3 },
  Jaufenalm: { f: [0, 5.3, 0], s: [4.6, 5.3, 0.7], e: [1.6, 5.3, 0], y: 0.57 },
  Enzianhütte: { f: [-8.3, 0.3, -1.283], s: [-6.75, 3.2, -0.6], e: [-8.14, -0.3, -1.283], y: 0.57 },
  'Bergrestaurant Rinneralm': { f: [3, 2.6, 0], s: [18.6, 2.5, 0.7], e: [-1.4, -4.6, 0], y: 0.57 },
  Flecknerhütte: { f: [-1.2, 11.8, 0], s: [-5.6, 11.8, -0.8], e: [-5.6, 8.9, -1.57], y: 0.57 },
  "Ratschingser Stub'n": { f: [0, 1.7, 0], s: [8, 1.7, 0.7], e: [-4.35, -3.1, 0], y: 0.57 },
  'Pizzeria zum Sepp': { f: [-3.4, 7.3, 0], s: [7.7, 7.3, 0.7], e: [1.8, 7.3, 0], y: 0.1 },
  'Tenne Lodges': { f: [-6.6, 1.4, 0], s: [17.2, 0.8, 0.6], e: [-13.4, -2, 0], y: 0.1 },
}
const DIST = [2, 5, 12, 40]
const [, , cartella = 'prove/uscite', scelti = '', viste = ''] = process.argv, PORTA = process.env.PORTA ?? 5410, [L, A] = (process.env.LATO ?? '900x675').split('x').map(Number)
mkdirSync(cartella, { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--no-sandbox', '--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); await p.setViewport({ width: L, height: A })
p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => /error|warn/i.test(m.type()) && !/404/.test(m.text()) && console.log('·', m.text().slice(0, 1500)))
await p.goto(`http://127.0.0.1:${PORTA}/?edifici=${process.env.LIVELLO ?? 'media'}`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 300000 })
await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("document.body.dataset.schermo === 'sci'", { timeout: 600000 })
await p.addStyleTag({ content: 'body > *:not(canvas):not(:has(canvas)) { visibility: hidden !important } .schermo, .schermo * { visibility: hidden !important }' })
await p.evaluate(() => { const S = window.__s.S, sc = window.__s.scena; S.fase = 'foto'; sc.passo = () => {}; sc.disegna = () => {}; sc.tu.gruppo.visible = false })
if (process.env.JS) await p.evaluate(process.env.JS)
const pre = scelti.split(',').filter(Boolean), vv = viste.split(',').filter(Boolean), esiti = {}
for (const [nome, R] of Object.entries(RIFUGI)) {
  if ((process.env.LIBERE && !pre.length) || pre.length && !pre.some((q) => nome.toLowerCase().includes(q.toLowerCase()))) continue
  const t0 = Date.now()
  const m = await p.evaluate(async (nome) => {
    const M = window.__s.scena.ap, c = M.case.find((q) => q.n === nome); window.__c = c
    M.prepara(c.p[0], c.p[1]); await M.pronto; M.prepara(c.p[0], c.p[1]); M.paesaggio.filari?.aggiorna(c.p[0], c.p[1], true)
    for (const q of M.case) for (const s of q.o?.children[0].children ?? []) if (s.isSprite) s.visible = false // niente cartellini col nome
    // l'ombra negli angoli si calcola a fettine: si aspetta
    await (window.__fabbrica?.finito() ?? new Promise((r) => setTimeout(r, 2500)))
    return true
  }, nome); void m
  for (const [k, che] of [['f', 'fronte'], ['s', 'spigolo'], ['e', 'entrata']]) for (const d of DIST) {
    const v = `${che}-${d}`; if (vv.length && !vv.some((q) => v.startsWith(q))) continue
    const r = await p.evaluate(async ([P, y0, d, tutto]) => {
      const sc = window.__s.scena, M = sc.ap, c = window.__c, s = Math.sin(c.rot), k = Math.cos(c.rot), w = (x, z) => [c.p[0] + x * k + z * s, c.p[1] - x * s + z * k], q = c.o.children[0].position.y
      const [x, z, g] = P, [X, Z] = w(x + Math.sin(g) * d, z + Math.cos(g) * d), [TX, TZ] = w(x, z), suolo = M.altezza(X, Z), y = Math.max(q + y0, suolo) + 1.65 + (d > 30 ? 1.5 : 0)
      const ty = q + y0 + (d < 3 ? 1.35 : d < 8 ? 1.9 : d < 20 ? 3 : 4)
      sc.c.position.set(X, y, Z); sc.c.up.set(0, 1, 0); sc.c.fov = d > 30 ? 34 : d > 8 ? 55 : 60; sc.c.near = 0.1; sc.c.far = 60000; sc.c.updateProjectionMatrix(); sc.c.lookAt(TX, ty, TZ)
      for (let i = 0; i < 3 || (M.boschi?.coda?.length && i < 600); i++) M.aggiorna(sc.c, { x: X, y, z: Z }, 3)
      for (let i = 0; i < 2; i++) { M.paese?.quartiere?.aggiorna(X, Z, true); for (const q of M.case) q.distanza?.(Math.hypot(q.p[0] - X, q.p[1] - Z), X, Z); await (window.__fabbrica?.finito() ?? new Promise((r) => setTimeout(r, 2500))) } M.paese?.quartiere?.aggiorna(X, Z, true); for (const q of M.case) q.distanza?.(Math.hypot(q.p[0] - X, q.p[1] - Z), X, Z)
      sc.r.info.autoReset = false; sc.r.info.reset(); sc.r.shadowMap.needsUpdate = true; sc.r.render(M.scena, sc.c); const o = { tri: sc.r.info.render.triangles, chiamate: sc.r.info.render.calls }
      if (tutto) { // PARTI=1: chi disegna quanti triangoli (la vista e l'ombra insieme)
        const conta = (f) => { const spente = []; M.scena.traverse((o) => { if ((o.isMesh || o.isSprite) && o.visible && f(o)) { o.visible = false; spente.push(o) } }); sc.r.info.reset(); sc.r.shadowMap.needsUpdate = true; sc.r.render(M.scena, sc.c); for (const q of spente) q.visible = true; return [Math.round((o.tri - sc.r.info.render.triangles) / 1e3), o.chiamate - sc.r.info.render.calls] }
        const di = new Set(M.case.flatMap((q) => (q.o ? [q.o] : []))), sotto = (o) => { for (let q = o; q; q = q.parent) if (di.has(q)) return true; return false }
        o.parti = { pezzi: conta((q) => q.userData.fino), base: conta((q) => q.userData.gruppo !== undefined && !q.userData.fino && sotto(q)), paese: conta((q) => q.userData.gruppo !== undefined && !q.userData.fino && !sotto(q)), stampi: conta((q) => q.isInstancedMesh) }
      }
      const u = sc.r.domElement.toDataURL('image/jpeg', 0.9); sc.r.info.autoReset = true; return { ...o, u }
    }, [R[k], R.y, d, !!process.env.PARTI])
    if (r.parti) console.log(' ', v, JSON.stringify(r.parti))
    const f = `${nome.replace(/[^a-zA-Zäüö-]/g, '')}-${v}`; writeFileSync(`${cartella}/${f}.jpg`, Buffer.from(r.u.split(',')[1], 'base64')); esiti[f] = [r.tri, r.chiamate]
  }
  console.log(nome, ((Date.now() - t0) / 1000).toFixed(0) + ' s', Object.entries(esiti).filter(([f]) => f.startsWith(nome.replace(/[^a-zA-Zäüö-]/g, ''))).map(([f, [t, c]]) => `${f.split('-').slice(-2).join('-')}: ${(t / 1e3).toFixed(0)}k/${c}`).join('  '))
}
for (const v of (process.env.LIBERE ?? '').split(';').filter(Boolean)) {
  const [nome, n] = v.split(':'), r = await p.evaluate(async ([x, y, z, tx, ty, tz, fov = 55]) => {
    const sc = window.__s.scena, M = sc.ap, giro = async () => { M.paese?.quartiere?.aggiorna(x, z, true); for (const q of M.case) q.distanza?.(Math.hypot(q.p[0] - x, q.p[1] - z), x, z); await (window.__fabbrica?.finito() ?? new Promise((r) => setTimeout(r, 2500))) }
    M.prepara(x, z); await M.pronto; M.prepara(x, z); M.paesaggio.filari?.aggiorna(x, z, true); sc.c.position.set(x, M.altezza(x, z) + y, z); sc.c.up.set(0, 1, 0); sc.c.fov = fov; sc.c.near = 0.1; sc.c.far = 60000; sc.c.updateProjectionMatrix(); sc.c.lookAt(tx, M.altezza(tx, tz) + ty, tz)
    for (let i = 0; i < 3 || (M.boschi?.coda?.length && i < 600); i++) M.aggiorna(sc.c, { x, y: sc.c.position.y, z }, 3)
    await giro(); await giro(); sc.r.info.autoReset = false; sc.r.info.reset(); sc.r.shadowMap.needsUpdate = true; sc.r.render(M.scena, sc.c); const o = { tri: sc.r.info.render.triangles, chiamate: sc.r.info.render.calls, u: sc.r.domElement.toDataURL('image/jpeg', 0.9) }; sc.r.info.autoReset = true; return o
  }, n.split(',').map(Number)); writeFileSync(`${cartella}/${nome}.jpg`, Buffer.from(r.u.split(',')[1], 'base64')); console.log('libera', nome, `${Math.round(r.tri / 1e3)}k/${r.chiamate}`)
}
let vecchi = {}; try { vecchi = JSON.parse(readFileSync(`${cartella}/costi.json`)) } catch {}; writeFileSync(`${cartella}/costi.json`, JSON.stringify({ ...vecchi, ...esiti })); await b.close()
