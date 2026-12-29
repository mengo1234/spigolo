// Foto degli edifici con un browser che resta acceso: la prima volta si aspetta il gioco, poi ogni foto costa pochi secondi.
// node prove/scatta.mjs cartella 'nome:cosa;…'   (server acceso; PORTA, CHROME, ANGOLO, LIVELLO, LATO=900x675; R=1 ricarica la pagina; JS=codice da eseguire prima, DOPO=dopo le foto)
//   GRAFICA=ultra seleziona anche la qualità del mondo e le passate finali. LIVELLO da solo regola soltanto gli edifici.
//   ISOLATA=1 usa una pagina temporanea di un browser già aperto (VETRO). La chiude anche in caso di errore.
//   casa=x,z,lato,dist[,spostato[,alto[,mira[,gira]]]]   la casa del paese più vicina a x,z (metri della mappa), lato F D R S, da dist metri
//   rif=nome,vista,dist   un rifugio: vista f (fronte), s (spigolo), e (entrata), come in rifugi.mjs
//   st=impianto,0 valle|1 monte,x,y,z,tx,ty,tz   nelle coordinate della stazione (z negativa verso la linea)
//   loc=nome,x,y,z,tx,ty,tz[,fov]   nelle coordinate del rifugio (y dal pavimento 0)     mondo=x,y,z,tx,ty,tz[,fov]   y sopra il terreno
//   staz=n,capo,dist,giro,alto   l'annesso di un impianto: indice, 0 valle o 1 monte, metri, gradi attorno
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
const [, , cartella, elenco] = process.argv, E = process.env, porta = E.VETRO ?? 9333, [L, A] = (E.LATO ?? '900x675').split('x').map(Number); mkdirSync(cartella, { recursive: true })
let b; try { b = await puppeteer.connect({ browserURL: `http://127.0.0.1:${porta}`, protocolTimeout: 900000, defaultViewport: null }) } catch (errore) {
  if (E.ISOLATA) throw errore
  const { spawn } = await import('node:child_process'); spawn(E.CHROME, ['--headless=new', `--remote-debugging-port=${porta}`, '--no-sandbox', '--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio', `--user-data-dir=${E.PROFILO ?? '/tmp/scatta-profilo'}`, 'about:blank'], { detached: true, stdio: 'ignore' }).unref()
  for (let k = 0; k < 40 && !b; k++) { await new Promise((r) => setTimeout(r, 500)); b = await puppeteer.connect({ browserURL: `http://127.0.0.1:${porta}`, protocolTimeout: 900000, defaultViewport: null }).catch(() => null) }
}
const contesto = E.ISOLATA ? await b.createBrowserContext() : null
const chiudi = async () => { try { await contesto?.close() } finally { await b.disconnect() } }
const limite = setTimeout(async () => { console.log('FERMO: troppo tempo'); try { await chiudi() } finally { process.exit(1) } }, (E.TEMPO ?? 100) * 1000).unref()
try { await scatta() } finally { clearTimeout(limite); await chiudi() }

async function scatta() {
const p = contesto ? await contesto.newPage() : (await b.pages())[0] ?? await b.newPage(); await p.setViewport({ width: L, height: A })
p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => /error|warn/i.test(m.type()) && !/404|GL Driver|KHR_|toNonIndexed/.test(m.text()) && console.log('·', m.text().slice(0, 900)))
const url = `http://127.0.0.1:${E.PORTA ?? 5410}/?edifici=${E.LIVELLO ?? E.GRAFICA ?? 'alta'}${E.GRAFICA ? '&foto=' + encodeURIComponent(E.GRAFICA) : ''}`, t0 = Date.now()
if (E.R || !(await p.evaluate(() => !!window.__foto).catch(() => false)) || p.url() !== url) {
  await p.goto(url); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 300000 })
  await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("document.body.dataset.schermo === 'sci'", { timeout: 600000 })
  await p.addStyleTag({ content: 'body > *:not(canvas):not(:has(canvas)) { visibility: hidden !important } .schermo, .schermo * { visibility: hidden !important }' })
  await p.evaluate(() => { const S = window.__s.S, sc = window.__s.scena; S.fase = 'foto'; sc.passo = () => {}; sc.disegna = () => {}; sc.scorri = () => {}; sc.tu.gruppo.visible = false; window.__foto = 1 }); console.log('pagina pronta', ((Date.now() - t0) / 1000).toFixed(0), 's')
}
if (E.GRAFICA) {
  const livelli = await p.evaluate(async (nome) => {
    const sc = window.__s.scena
    const { LIVELLI, qualita } = await import('/src/qualita.js')
    const { ADESSO } = await import('/src/edifici-livelli.js')
    if (!Object.hasOwn(LIVELLI, nome) || sc.modo !== 'libero') throw Error('Controllare qualità e modo di gioco')
    sc.bloccaQualita = true
    sc.scegli(nome)
    if (nome === 'ultra' || nome === 'alta') await sc.finitura.prepara()
    return { mondo: qualita.nome, edifici: ADESSO.nome, trame: ADESSO.trame, corpo: sc.tu.fine, passatePronte: sc.finitura.pronta, pixel: [sc.r.domElement.width, sc.r.domElement.height] }
  }, E.GRAFICA)
  if (livelli.mondo !== E.GRAFICA || livelli.edifici !== (E.LIVELLO ?? E.GRAFICA)) throw Error(JSON.stringify(livelli))
  console.log(livelli)
}
if (E.JS) console.log(JSON.stringify(await p.evaluate(E.JS)))
const RIF = eval('(' + readFileSync(new URL('./rifugi.mjs', import.meta.url), 'utf8').match(/export const RIFUGI = (\{[\s\S]*?\n\})/)[1] + ')')
for (const v of (elenco ?? '').split(';').filter(Boolean)) {
  const [nome, resto] = v.split(':'), [che, q] = resto.split('='), t = Date.now()
  const r = await p.evaluate(async (che, q, RIF, completa) => {
    const sc = window.__s.scena, M = sc.ap, a = q.split(','), n = a.map(Number), c = sc.c, aspetta = () => window.__fabbrica?.finito() ?? new Promise((r) => setTimeout(r, 2500))
    let P, T, fov = 55
    const cerca = async (s) => { const k = M.case.find((o) => o.n.toLowerCase().includes(s.toLowerCase())); M.prepara(...k.p); await M.pronto; M.prepara(...k.p); for (const o of M.case) for (const e of o.o?.children[0].children ?? []) if (e.isSprite) e.visible = false; await aspetta(); const s_ = Math.sin(k.rot), c_ = Math.cos(k.rot); return { k, y0: k.o.children[0].position.y, w: (x, z) => [k.p[0] + x * c_ + z * s_, k.p[1] - x * s_ + z * c_] } }
    if (che === 'casa') {
      let k = null; for (const g of M.paese.quartiere.lista) for (const o of g.case) if (o.che === 'casa') { const d = Math.hypot(o.c.x0 - n[0], o.c.z0 - n[1]); if (!k || d < k.d) k = { d, c: o.c } } const o = k.c, l = a[2], d = n[3], sp = n[4] || 0, p0 = o.parti[0], G = o.giro + p0.g + { F: 0, D: Math.PI / 2, R: Math.PI, S: -Math.PI / 2 }[l], m = l === 'F' || l === 'R' ? p0.d / 2 : p0.w / 2, S = Math.sin(G), C = Math.cos(G), co = Math.cos(o.giro), so = Math.sin(o.giro), X0 = o.x + p0.u * co + p0.v * so, Z0 = o.z - p0.u * so + p0.v * co
      const at = (x, z) => [X0 + x * C + z * S, Z0 - x * S + z * C], g = (n[7] || 0) * Math.PI / 180, [X, Z] = at(sp + Math.sin(g) * d, m + Math.cos(g) * d), [TX, TZ] = at(sp, m); P = [X, Math.max(M.altezza(X, Z), o.y - 1) + (n[5] || 1.65), Z]; T = [TX, o.y + (n[6] || (d < 4 ? 1.6 : d < 11 ? 3 : 4)), TZ]
    } else if (che === 'rif') { const { k, y0, w } = await cerca(a[0]), R = Object.entries(RIF).find(([e]) => e === k.n)[1], [x, z, g] = R[a[1]], d = n[2], [X, Z] = w(x + Math.sin(g) * d, z + Math.cos(g) * d), [TX, TZ] = w(x, z); P = [X, Math.max(y0 + R.y, M.altezza(X, Z)) + 1.65, Z]; T = [TX, y0 + R.y + (d < 4 ? 1.5 : 2.4), TZ]; if (d < 6) fov = 60
    } else if (che === 'loc') { const { y0, w } = await cerca(a[0]), [X, Z] = w(n[1], n[3]), [TX, TZ] = w(n[4], n[6]); P = [X, y0 + n[2], Z]; T = [TX, y0 + n[5], TZ]; fov = n[7] || fov
    } else if (che === 'staz') { const i = M.impianti[n[0]], e = i.annessi[n[1]], g = Math.atan2(i.ux, i.uz) + n[3] * Math.PI / 180, d = n[2], X = e.x + Math.sin(g) * d, Z = e.z + Math.cos(g) * d; P = [X, Math.max(M.altezza(X, Z), M.altezza(e.x, e.z)) + (n[4] || 1.7), Z]; T = [e.x, M.altezza(e.x, e.z) + (n[5] || 2.4), e.z]
    } else if (che === 'st') { const i = M.impianti[n[0]], valle = !n[1], [px, pz] = i.punto(valle ? 0 : i.L), g = i.giro(valle ? 0 : i.L) + (valle ? Math.PI : 0), S = Math.sin(g), C = Math.cos(g), y = i.suolo(px, pz), w = (x, q, z) => [px + x * C + z * S, y + q, pz - x * S + z * C]; P = w(n[2], n[3], n[4]); T = w(n[5], n[6], n[7]); P[1] = Math.max(P[1], M.altezza(P[0], P[2]) + 0.6)
    } else { P = [n[0], M.altezza(n[0], n[2]) + n[1], n[2]]; T = [n[3], M.altezza(n[3], n[5]) + n[4], n[5]]; fov = n[6] || fov }
    const giro = async () => { M.paese?.quartiere?.aggiorna(P[0], P[2], true); await M.paese?.macchine?.aggiorna(P[0], P[2]); for (const o of M.case) o.distanza?.(Math.hypot(o.p[0] - P[0], o.p[1] - P[2]), P[0], P[2]); await aspetta() }
    M.prepara(P[0], P[2]); await M.pronto; M.prepara(P[0], P[2]); M.paesaggio.filari?.aggiorna(P[0], P[2], true)
    c.position.set(...P); c.up.set(0, 1, 0); c.fov = fov; c.near = 0.1; c.far = 60000; c.updateProjectionMatrix(); c.lookAt(...T); for (let i = 0; i < 3 || (M.boschi?.coda?.length && i < 600); i++) M.aggiorna(c, { x: P[0], y: P[1], z: P[2] }, 3)
    await giro(); await giro(); sc.r.info.autoReset = false; sc.r.info.reset(); sc.r.shadowMap.needsUpdate = true; if (completa) sc.ritrae(); else sc.r.render(M.scena, c); const o = { tri: sc.r.info.render.triangles, chiamate: sc.r.info.render.calls, u: sc.r.domElement.toDataURL('image/jpeg', 0.92) }; sc.r.info.autoReset = true; return o
  }, che, q, RIF, !!E.GRAFICA)
  writeFileSync(`${cartella}/${nome}.jpg`, Buffer.from(r.u.split(',')[1], 'base64')); console.log(nome, `${Math.round(r.tri / 1e3)}k/${r.chiamate}`, ((Date.now() - t) / 1000).toFixed(1), 's')
}
if (E.DOPO) console.log(JSON.stringify(await p.evaluate(E.DOPO)))
}
