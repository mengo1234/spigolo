// Ogni oggetto di gare e piste fotografato nel mondo vero a 2, 8 e 40 metri, e i fogli prima/dopo.
// node prove/oggetti.mjs foto cartella [nomi separati da virgola]   (server acceso; PORTA per cambiare porta) ; DIST=2,8,40 le distanze, GIRO=0.6 per spostarsi di lato
// node prove/oggetti.mjs foglio prima dopo uscita.jpg nomi            (accosta due cartelle di foto)
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs'

const [, , cosa = 'foto', ...arg] = process.argv, PORTA = process.env.PORTA ?? 5410
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); const L = +(process.env.L ?? 880), A = +(process.env.A ?? 660); await p.setViewport({ width: L, height: A }); p.setDefaultTimeout(600000)
p.on('pageerror', (e) => console.log('ERR', e.stack?.slice(0, 600))); p.on('console', (m) => ['error', 'warn'].includes(m.type()) && !/404/.test(m.text()) && console.log('·', m.text().slice(0, 900)))

if (cosa === 'foglio') {
  const [prima, dopo, uscita, nomi] = arg, url = (f) => (existsSync(f) ? 'data:image/jpeg;base64,' + readFileSync(f).toString('base64') : null)
  const righe = nomi.split(',').map((n) => ({ n, a: ['2', '8', '40'].map((d) => url(`${prima}/${n}_${d}.jpg`)), b: ['2', '8', '40'].map((d) => url(`${dopo}/${n}_${d}.jpg`)) }))
  await p.setContent(`<style>body{margin:0;background:#10151d;color:#fff;font:600 22px sans-serif}.r{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;margin-bottom:10px}img,i{width:100%;aspect-ratio:4/3;display:block;background:#223}h2{margin:0;padding:8px 10px;font-size:24px}span{padding:4px 10px;font-size:17px;color:#9fb4d0}</style><div class=r><span>PRIMA 2 m</span><span>8 m</span><span>40 m</span><span>DOPO 2 m</span><span>8 m</span><span>40 m</span></div>${righe.map((r) => `<h2>${r.n.replace(/_/g, ' ')}</h2><div class=r>${[...r.a, ...r.b].map((u) => (u ? `<img src="${u}">` : '<i></i>')).join('')}</div>`).join('')}`)
  await p.setViewport({ width: +(process.env.LARGO ?? 2700), height: 800 }); await p.screenshot({ path: uscita, type: 'jpeg', quality: 82, fullPage: true }); await b.close(); process.exit()
}

// banco: un pezzo solo sulla neve. node prove/oggetti.mjs banco uscita.jpg modulo:nome[:arg,arg] "az,dist,y,alzo[,fov,x,z] | …" [grado]
if (cosa === 'banco') {
  const [uscita, pezzo, viste, grado = '2'] = arg, [modulo, nome, a = ''] = pezzo.split(':'); await p.goto(`http://127.0.0.1:${PORTA}/prove/oggetti.html`); await p.waitForFunction('window.pronto')
  console.log(nome, JSON.stringify(await p.evaluate((m, n, g, a) => (m === 'vetrina' ? window.vetrina(n, ...a) : window.mostra(m, n, g, ...a)), modulo, nome, +grado, a.split(',').filter(Boolean).map((v) => (isNaN(v) ? v : +v)))))
  const f = []; for (const v of viste.split('|')) f.push(await p.evaluate((v) => window.scatta(...v), v.split(',').map(Number)))
  await p.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${Math.min(+(process.env.COL ?? 2), f.length)},max-content);gap:4px;background:#000}</style>${f.map((u) => `<img src="data:image/jpeg;base64,${u}">`).join('')}`); await new Promise((r) => setTimeout(r, 200)); await p.setViewport({ width: Math.min(+(process.env.COL ?? 2), f.length) * (L + 4), height: 100 }); await p.screenshot({ path: uscita, type: 'jpeg', quality: 88, fullPage: true }); await b.close(); process.exit()
}

const [cartella = 'prove/uscite/oggetti', scelti = ''] = arg; mkdirSync(cartella, { recursive: true })
await p.goto(`http://127.0.0.1:${PORTA}/`); await p.waitForFunction("document.body.dataset.vivo")
await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("document.body.dataset.schermo === 'sci'"); await new Promise((r) => setTimeout(r, 1500))
await p.addStyleTag({ content: 'body > *:not(canvas):not(:has(canvas)) { visibility: hidden !important } .schermo, .schermo * { visibility: hidden !important }' })
/** I soggetti: { x, z, su (quota del centro sopra la neve), da: [x, z] verso chi guarda, alto: camera sopra la neve } */
const nomi = await p.evaluate(async () => {
  const S = window.__s.S, sc = window.__s.scena, M = sc.ap, X = S.R.extra, G = X.gare, h = (x, z) => M.altezza(x, z), T = {}
  S.fase = 'foto'; sc.passo = () => {}; sc.tu.gruppo.visible = false; sc.r.shadowMap.enabled = true
  sc.c.up.set(0, 1, 0); sc.c.fov = 46; sc.c.near = 0.2; sc.c.far = 32000; sc.c.aspect = innerWidth / innerHeight; sc.c.updateProjectionMatrix()
  const lungo = (nome, q0, fuori = 1.1) => { // il punto a q metri dall'inizio, sul bordo destro (come in bordi.js)
    const p = M.M.piste.find((p) => p.n === nome || p.r === nome); let P = p.p; if (h(...P.at(-1)) > h(...P[0])) P = [...P].reverse()
    let i = 0, L = 0, q = q0; for (; i + 1 < P.length; i++) { L = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (q <= L) break; q -= L }
    const [ax, az] = P[i], [bx, bz] = P[i + 1], tx = (bx - ax) / L, tz = (bz - az) / L, d = p.w / 2 + fuori; return { x: ax + tx * q - tz * d, z: az + tz * q + tx * d, da: [-tx, -tz], tx, tz } }
  const g = G.lista[0], a0 = G.posto(g, 0), a1 = G.posto(g, g.lunga), m0 = Math.min(6.2, Math.max(4.4, g.w * 0.3))
  T.partenza = { x: a0.x, z: a0.z, su: 2.6, da: [-a0.tx, -a0.tz], corto: 9, prima: () => { G.lascia(); G.tregua = 1e9 } }
  T.partenza_piede = { x: a0.x + a0.tz * m0, z: a0.z - a0.tx * m0, su: 1.2, da: [-a0.tx - a0.tz * 0.5, -a0.tz + a0.tx * 0.5] }
  T.arrivo = { x: a1.x, z: a1.z, su: 2.6, da: [-a1.tx, -a1.tz], corto: 9, prima: () => { G.lascia(); G.parti(g, { v: 0 }); G.segnaTempo('48,7') } }
  T.arrivo_tempi = { prima: T.arrivo.prima, corto: 4.5, x: a1.x - a1.tz * (m0 + 3.6) + a1.tx * 3.2, z: a1.z + a1.tx * (m0 + 3.6) + a1.tz * 3.2, su: 2.2, da: [-a1.tx + a1.tz * 0.4, -a1.tz - a1.tx * 0.4] }
  T.porta = () => { G.lascia(); G.parti(g, { v: 0 }); const q = G.attiva.porte.lista[1].o; q.visible = true; const P = G.posto(g, G.attiva.porte.lista[1].s); return { x: q.position.x, z: q.position.z, su: 1.1, da: [-P.tx, -P.tz] } }
  const mucchi = M.segni.mucchi, primo = (d) => { const m = mucchi.filter((m) => m.d === d)[2] ?? mucchi.find((m) => m.d === d); return m && { x: m.x, z: m.z } }
  const verso = (q) => { const v = M.piste.vicina(q.x, q.z), s = -Math.sign(v.lat); return { ...q, da: [v.tz * s - v.tx * 0.5, -v.tx * s - v.tz * 0.5] } } // dalla pista
  if (primo('reti')) T.rete = { ...verso(primo('reti')), su: 0.8 }; if (primo('corde')) T.corda = { ...verso(primo('corde')), su: 0.6 }
  const pal = M.segni.pali[40]; T.palina = { ...verso(pal), su: 1.0 }
  T.bollo = { ...(X.foto?.bollo ?? lungo('11', 370)), su: 1.9 }
  // i cartelli e l'attrezzatura dicono da soli dove stanno
  const Q = M.segni.quadri?.posti ?? {}, su = { bollo: 1.9, cartellone: 2.2, avviso: 1.7, bivio: 2.6, rifugio: 2.2, striscione: 1.1, cartina: 1.9, led: 2.6, motoslitta: 0.6, akja: 0.4, slittino: 0.2, rastrelliera: 0.8, cestino: 0.7, panchina: 0.6, webcam: 2.6 }, corto = { cartellone: 4, cartina: 3.2, led: 3, striscione: 3, motoslitta: 2.8, bivio: 2.6, rifugio: 2.6, webcam: 3 }
  for (const [n, l] of [...Object.entries(Q), ...Object.entries(X.pista?.posti ?? {})]) { const q = l[+(new URLSearchParams(location.hash.slice(1)).get(n) ?? 0)] ?? l[0]; if (q) T[n] = { x: q.x, z: q.z, da: q.da, su: su[n] ?? 1, corto: corto[n], alto: ['slittino', 'akja'].includes(n) ? 1.5 : 0 } }
  const coin = X.segnali.monete.find((m) => !m.volo); T.moneta = { x: coin.x, z: coin.z, su: 0.9, da: [-1, 0.3] }
  const cu = X.giochi.cubi.lista.find((q) => q.o?.visible !== false) ?? X.giochi.cubi.lista[1]; T.cubo = { x: cu.x, z: cu.z, su: 1.1, da: [-cu.tx, -cu.tz] }
  const pe = X.giochi.pedane.lista[0]; T.pedana = { x: pe.x, z: pe.z, su: 0.5, da: [-pe.tx, -pe.tz], corto: 5, alto: 2 }
  const R = X.sorprese, r = R.parco[1] ?? R.rampe[0]; T.salto = { x: r.x, z: r.z, su: 0.6, da: [-r.tx + r.tz * 0.6, -r.tz - r.tx * 0.6], corto: 6, alto: 2 }; T.salto_fianco = { x: r.x, z: r.z, su: 0.6, da: [r.tx * 0.5 + r.tz, r.tz * 0.5 - r.tx], corto: 5 }
  const bx = R.box[0], tb = R.box[1]; if (bx) T.box = { x: bx.x, z: bx.z, su: 0.3, da: [-bx.tx + bx.tz * 0.5, -bx.tz - bx.tx * 0.5], corto: 6, alto: 1.8 }; if (tb) T.tubo = { x: tb.x, z: tb.z, su: 0.3, da: [-tb.tx + tb.tz * 0.5, -tb.tz - tb.tx * 0.5], corto: 6, alto: 1.8 }
  const ins = R.parco[0]; T.snowpark = { x: ins.x - ins.tx * 16, z: ins.z - ins.tz * 16, su: 2.6, da: [-ins.tx, -ins.tz], corto: 9 }
  const s0 = R.stelle.find((s) => s.o.visible); if (s0) T.stella = { x: s0.x, z: s0.z, su: 1.1, da: [-s0.tx, -s0.tz] }
  for (const [k, g] of M.gatti.entries()) { T['gatto' + k] = { x: g[0], z: g[1], su: 1.4, da: [0.8, 0.6], corto: 9, alto: 2.5 }; T['gatto_scia' + k] = { x: g[0], z: g[1], su: 0.6, da: [-0.9, 0.4], corto: 17, alto: 7 } }
  for (const n of ['sportiva0', 'montagna0', 'sportiva1', 'montagna1', 'motoslitta']) { const q = X.pista?.posti?.[n]?.[0]; if (q) { T[n] = { x: q.x, z: q.z, da: q.da, su: 0.6, corto: 3.6, alto: 1.3 }; T[n + '_scia'] = { x: q.x, z: q.z, da: [-q.da[0], -q.da[1]], su: 0.3, corto: 7, alto: 3.4 } } }
  const gt = M.gatti[0]; T.gatto = { x: gt[0], z: gt[1], su: 1.3, da: [0.8, 0.6], corto: 5 }
  for (const [n, i] of [['lancia', 0], ['ventola', 1]]) { const c = M.cannoni[i].lista[1]; if (c) { T[n] = { x: c.x, z: c.z, su: i ? 2.2 : 1.8, da: [Math.sin(c.verso + 0.6), Math.cos(c.verso + 0.6)], corto: i ? 4.2 : 4 } } }
  for (const n of ['ventola', 'lancia', 'cartellone', 'bivio', 'bollo', 'avviso', 'porta']) { const q = T[n]; if (q) T[`${n}_terra`] = typeof q === 'function' ? () => ({ ...q(), su: 0.2 }) : { ...q, su: 0.2, corto: 2 } } // il piede, dove tocca la neve
  Object.assign(T, X.pista?.foto?.() ?? {}) // le cose nuove dicono da sole dove stanno
  window.SOGG = T; return Object.keys(T)
})
const via = scelti.split(',').filter(Boolean), DIST = (process.env.DIST ?? '2,8,40').split(',').map(Number)
for (const n of nomi) {
  if (via.length && !via.some((q) => q.endsWith('*') ? n.startsWith(q.slice(0, -1)) : n === q)) continue
  for (const d of DIST) {
    const r = await p.evaluate(async (n, d, giroVista) => {
      const T0 = window.SOGG[n], T = typeof T0 === 'function' ? T0() : T0, sc = window.__s.scena, M = sc.ap, X = window.__s.S.R.extra; T.prima?.()
      if (!window.AR) { window.AR = await import('/src/sostanze.js').catch(() => ({})); window.AR.regolaArredo?.({ fetta: 1e6 }) }
      const l = Math.hypot(...T.da), dist = d === 2 ? T.corto ?? 2 : d, A0 = Math.atan2(T.da[0], T.da[1]) + giroVista
      // si guarda da dove non c'è niente in mezzo: né terreno, né bosco, né case
      const prova = (a) => { const X = T.x + Math.sin(a) * dist, Z = T.z + Math.cos(a) * dist, ya = M.altezza(X, Z) + 1.65, yb = M.altezza(T.x, T.z) + T.su; let male = M.coperto(X, Z) > 0.2 ? 6 : 0; for (let t = 0.1; t < 0.95; t += 0.05) { const e = X + (T.x - X) * t, f = Z + (T.z - Z) * t, y = ya + (yb - ya) * t - M.altezza(e, f); if (y < 0.5) male += 2; if (y < 9 && M.coperto(e, f) > 0.2) male += 1; if ((1 - t) * dist > 3 && M.urto(e, f)) male += 1 } return male }
      let A1 = A0, m = prova(A0); if (d >= 8) for (const k of [0.25, -0.25, 0.5, -0.5, 0.8, -0.8, 1.15, -1.15, 1.6, -1.6, 2.4, -2.4, 3.1]) { if (m < 1) break; const q = prova(A0 + k) + Math.abs(k) * 0.4; if (q < m) { m = q; A1 = A0 + k } }
      const x = T.x + Math.sin(A1) * dist, z = T.z + Math.cos(A1) * dist, y0 = M.altezza(T.x, T.z), y = Math.max(M.altezza(x, z) + (T.alto && d < 9 ? T.alto : 1.65), y0 + (d < 9 ? T.su * 0.6 : 0.6))
      if (window.ULT !== n) { M.prepara(T.x, T.z); await M.pronto; M.prepara(T.x, T.z); window.ULT = n; await new Promise((r) => setTimeout(r, 60)) }
      for (const b of [...X.segnali.partenze, ...X.segnali.stelle, X.segnali.parco, X.segnali.porta, X.segnali.arrivo, ...X.giochi.segni]) if (b) b.visible = false
      // Il dettaglio di gettoni, cubi e pedane dipende dalla distanza di chi scia. Nella foto si trova alla camera.
      X.segnali.passo(0.4, { x, z, y: 1e5, v: 0, rotta: 0 }); { const Q = X.giochi.cubi, o = Q.o; let k = 0; for (const f of Q.finezze) f.k = 0; for (const q of Q.lista) { if (Math.hypot(T.x - q.x, T.z - q.z) > 200) continue; o.position.set(q.x, q.y + 1.06, q.z); o.rotation.set(0.16, q.fase, 0.12); o.scale.setScalar(1); o.updateMatrix(); const f = Q.finezze[Math.hypot(x - q.x, z - q.z) < 24 ? 0 : 1]; f.neve.setMatrixAt(f.k, o.matrix); f.ghiaccio.setMatrixAt(f.k++, o.matrix); Q.alone.setMatrixAt(k++, q.piatto) } for (const f of Q.finezze) for (const m of [f.neve, f.ghiaccio]) { m.count = f.k; m.visible = f.k > 0; m.instanceMatrix.needsUpdate = true } Q.alone.count = k; Q.alone.instanceMatrix.needsUpdate = true } X.giochi.pedane?.vedi?.({ x, z }); X.pista?.vedi?.(x, z)
      for (const b of [...X.segnali.partenze, ...X.segnali.stelle, X.segnali.parco, X.segnali.porta, X.segnali.arrivo, ...X.giochi.segni]) if (b) b.visible = false
      sc.c.position.set(x, y, z); sc.c.lookAt(T.x, y0 + T.su, T.z); const C = { x: T.x, y: y0, z: T.z }; for (const V of [M.scena]) V.updateMatrixWorld()
      for (let k = 0; k < 4 || ((M.boschi?.coda?.length || M.segni.scorta?.coda) && k < 200); k++) M.aggiorna(sc.c, C, 3 + k * 0.016)
      M.contatti.aggiorna(T.x, T.z, true); sc.r.shadowMap.needsUpdate = true; sc.r.render(M.scena, sc.c)
      const i = sc.r.info.render; return [Math.round(i.triangles / 1000), i.calls]
    }, n, d, +(process.env.GIRO ?? 0))
    writeFileSync(`${cartella}/${n}_${d}.jpg`, Buffer.from(await p.evaluate(() => { const sc = window.__s.scena; sc.r.render(sc.ap.scena, sc.c); return sc.r.domElement.toDataURL('image/jpeg', 0.9).split(',')[1] }), 'base64')); console.log(n, d, 'm', r[0] + 'k triangoli', r[1], 'chiamate')
  }
}
await b.close()
