// L'insieme: venticinque viste sempre uguali di Racines aperta, per giudicare se le cose stanno insieme come in una foto.
// node prove/amalgama.mjs cartella [nomi o prefissi separati da virgola]   (server acceso)
// LIVELLO=ultra usa i numeri di quel livello (src/qualita.js) · ORA=17.5 e METEO=nevicata cambiano il cielo · MISURA=1 dice i tempi · PARTE=0/2 fa solo una vista su due (per dividersi il lavoro) · LATO=960x600 · FAI=/prove/amalgama-chi.js chiama quel modulo (M, scena, camera) subito prima dello scatto
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'

// Ogni vista: [che cosa, …]. «p»: punto della mappa e direzione della bussola. «a»: attorno a un oggetto, da vicino, alla sua base.
export const VISTE = {
  // dalla cima dei sette impianti, appena scesi, guardando giù per la pista: i monti da 100 m a 3 km
  'c1-cima-saxner': ['c', 'Saxner', 'Saxner II'], 'c2-cima-rinneralm': ['c', 'Rinneralm'], 'c3-cima-enzian': ['c', 'Enzian'], 'c4-cima-racines': ['c', 'Racines-Giovo', '', 75], 'c5-cima-wasserfaller': ['c', 'Wasserfalleralm'], 'c6-cima-calice': ['c', 'Malga Calice'], 'c7-cima-blosegg': ['c', 'Blosegg'],
  '01-pista-saxner': ['p', -1105, 1010, 2.2, 30, -4, 62], '02-pista-valle': ['p', -420, -330, 2.2, 20, -6, 62], '03-pista-alta': ['p', 632, 1033, 2.2, 320, -6, 62], '04-pista-nera': ['p', 198, 770, 2.2, 335, -8, 62],
  'v-mughi': ['p', 800, 770, 1.9, 285, -6, 58, 1.5], '05-bosco': ['p', -545, -500, 1.8, 60, 2, 62, 1.2], '06-bosco-controsole': ['p', -555, -470, 1.8, 215, 6, 62, 1.2], '07-margine-bosco': ['p', -300, -250, 1.9, 285, 0, 55, 1.5],
  '08-rifugio-kalcher': ['r', 'Kalcheralm', 26, 8, 2.2, 55], '09-rifugio-saxner': ['r', 'Saxnerhütte', 28, -30, 2.2, 55], '10-rifugio-rinner': ['r', 'Bergrestaurant Rinneralm', 34, 25, 3, 55], '11-muro-rifugio': ['r', 'Waldhütte', 13, 40, 1.6, 50],
  '12-stazione-valle': ['s', 'Racines-Giovo', 'valle', 38, 150, 3, 58], '13-stazione-monte': ['s', 'Saxner', 'monte', 24, 60, 2.4, 58],
  '14-paese': ['p', 150, -1500, 9, 165, -4, 60], '15-strada-paese': ['p', 330, -1405, 1.8, 285, 2, 60], '16-lago': ['p', 545, 540, 6, 285, -8, 62], '17-passo': ['p', 1330, 1500, 2.4, 325, -1, 70],
  '31-stazione-vicina': ['s', 'Racines-Giovo', 'valle', 17, 130, 2.6, 60], '32-stazione-saxner': ['s', 'Saxner', 'monte', 15, 100, 2.6, 60], '30-in-su': ['p', 545, 540, 2, 20, 38, 78], '18-cresta': ['p', -1500, 1290, 2.5, 292, 0, 70], '19-panorama-nord': ['p', 860, 1325, 6, 350, -2, 75], '20-panorama-est': ['p', 860, 1325, 6, 75, 0, 75], '21-dall-alto': ['p', 19, 514, 60, 345, -14, 75],
  // i monti lontani: otto punti (fondovalle, rifugi, cime degli impianti) e quattro direzioni ciascuno
  ...Object.fromEntries([['valle', 150, -1500, 9], ['saxner', -1555, 1259, 7], ['enzian', 'Enzian'], ['rinner', 'Rinneralm'], ['giovo', 'Racines-Giovo'], ['calice', 'Malga Calice'], ['wasser', 'Wasserfalleralm'], ['flecknerhuette', 'Flecknerhütte']]
    .flatMap(([n, ...q]) => [['n', 0], ['e', 90], ['s', 180], ['o', 270]].map(([v, dir]) => [`m-${n}-${v}`, ['m', q, dir]]))),
  // la linea dell'orizzonte col teleobiettivo
  't1-orizzonte-n': ['m', ['Enzian'], 5, 11], 't2-orizzonte-no': ['m', ['Rinneralm'], 318, 11], 't3-orizzonte-o': ['m', ['Enzian'], 296, 11], 't4-orizzonte-ne': ['m', ['Enzian'], 28, 11], 't5-orizzonte-so': ['m', ['Enzian'], 246, 13], 't6-orizzonte-s': ['m', ['Rinneralm'], 200, 13],
  '22-base-pilone': ['a', 'pilone', 5.2, 200, 1.7, 46], '23-base-cannone': ['a', 'cannone', 4.4, 30, 1.6, 46], '26-ceppo': ['a', 'ceppo', 2.2, 60, 1.3, 46], '27-tronco': ['a', 'tronco', 5, 200, 2, 50], '27b-tronco': ['a', 'tronco', 4, 330, 2.2, 55], '28-albero-5m': ['a', 'albero', 6, 100, 1.8, 60], '29-albero-12m': ['a', 'albero', 12, 100, 1.8, 60], '24b-massi': ['a', 'masso', 13, 150, 2.2, 52], '24-base-masso': ['a', 'masso', 4.6, 60, 1.6, 46], '25-base-albero': ['a', 'albero', 4.6, 160, 1.5, 50],
}
const [, , cartella = 'prove/uscite/amalgama', scelti = ''] = process.argv, PORTA = process.env.PORTA ?? 5410, [W, H] = (process.env.LATO ?? '960x600').split('x').map(Number)
mkdirSync(cartella, { recursive: true })
// QUI="x,z,distanza,giro,altezza,campo;…" fotografa un punto qualsiasi
VISTE['m-steccato'] = ['st', 0, .3, 4.5, 40, 1.6, 50]; VISTE['m-steccato2'] = ['st', 0, .7, 4, 150, 1.6, 50]; VISTE['m-palina'] = ['st', 3, .75, 3.4, 30, 1.6, 50]; VISTE['m-palina2'] = ['st', 3, .15, 3.4, 210, 1.6, 50]
VISTE['m-nazioni'] = ['p', 288, -1288, 1.8, 14, 11, 60] // le otto bandiere sulla terrazza della stazione
VISTE['c-lampione'] = ['la', 0.45, 19, 200, 1.8, 62]; VISTE['c-via'] = ['p', 262, -1366, 1.8, 98, 2, 62]; VISTE['c-maso'] = ['ca', 799.3, -1487.8, 12, -8, 1.9, 66]; VISTE['c-pensione'] = ['ca', 786.2, -1507.8, 15, -12, 2, 68]; VISTE['c-seeber'] = ['ca', 298.8, -1434.3, 27, 24, 2.2, 58]; VISTE['c-circolo'] = ['ca', 445.4, -1460.9, 20, -28, 1.9, 56] // case del paese da vicino
for (const [k, n, d = 17, g = 14, su = 2] of [['sport', 'Sporthotel Ratschings', 20], ['berg', 'Berghotel'], ['scholz', 'Hotel Schölzhorn', 24], ['rosen', 'Hotel Rosenheim'], ['brunner', 'Pension Brunner', 11, -24, 3], ['alpen', 'Hotel Alpenspitz', 34, 14, 12], ['seeber', 'Hotel Seeber', 20]]) VISTE['i-' + k] = ['in', n, d, g, su, 50] // le insegne degli alberghi
for (const [k, n, d = 24, g = 20, su = 2] of [['saxner', 'Saxner', 24, -25], ['fleckner', 'Fleckner'], ['jaufen', 'Jaufenalm'], ['edel', 'Edelweiss', 30, 20, 9], ['panorama', 'Panorama'], ['rinner', 'Bergrestaurant', 30], ['stubn', 'Ratsch', 30], ['sepp', 'Pizzeria'], ['tenne', 'Tenne', 28], ['midls', 'Midls'], ['wasser', 'Wasserfaller', 26, -28], ['wald', 'Waldh'], ['enzian', 'Enzian', 26, 20, 10], ['kalcher', 'Kalcher', 20, 8]]) VISTE['f-' + k] = ['r', n, d, g, su, 60] // i rifugi, tutti
VISTE['m-noleggio'] = ['p', 285, -1351, 2, 166, 3, 62]; VISTE['m-gnomi'] = ['p', -588.8, -91.9, 1.9, -22, -5, 62] // di notte (ORA=21): il negozio della stazione dalla strada e le lanterne del sentiero
VISTE['m-festa'] = ['fe', 'Ratsch', 1, 8, 1.8, 46]; VISTE['m-festa2'] = ['fe', 'Ratsch', -3, 2.4, 1.9, 60] // lo striscione della festa, dentro il gioco
for (const [k, n] of [['giovo', 'Racines-Giovo'], ['wasser', 'Wasserfalleralm'], ['saxner', 'Saxner'], ['calice', 'Malga Calice'], ['rinner', 'Rinneralm'], ['enzian', 'Enzian'], ['blosegg', 'Blosegg']]) for (const capo of ['valle', 'monte']) for (const [lato, a, b] of [['a', 14, 25], ['b', -15, 17]]) VISTE[`z${lato}-${k}-${capo}`] = ['sl', n, capo, a, b, 2.2, 62] // le stazioni dalla parte della gente: «a» da destra, «b» da vicino a sinistra
;(process.env.QUI ?? '').split(';').filter(Boolean).forEach((q, k) => { VISTE[`qui${k}`] = ['q', ...q.split(',').map(Number)] })
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 400000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); await p.setViewport({ width: W, height: H })
p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => /error|warn/i.test(m.type()) && !/404|toNonIndexed|GPU stall/.test(m.text()) && console.log('·', m.text().slice(0, 1500)))
await p.goto(`http://127.0.0.1:${PORTA}/`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 200000 })
// LIVELLO=leggera|media|alta|ultra: i numeri di quel livello, messi prima che il mondo si costruisca
if (process.env.LIVELLO) await p.evaluate((n) => window.__s.scena.scegli(n), process.env.LIVELLO)
await p.evaluate(() => { window.__s.scena.bloccaQualita = true; window.__s.scena.disegna = () => {}; document.getElementById('giretto').click() }) // si disegna solo quando serve la foto
await p.waitForFunction("document.body.dataset.schermo === 'sci'", { timeout: 300000 })
await p.addStyleTag({ content: 'body > *:not(canvas):not(:has(canvas)) { visibility: hidden !important } .schermo, .schermo * { visibility: hidden !important }' })
const prefissi = scelti.split(',').filter(Boolean), [quale, su] = (process.env.PARTE ?? '0/1').split('/').map(Number); let k = 0
for (const [nome, V] of Object.entries(VISTE)) {
  if (!prefissi.length && /^[mif]-|^z[ab]-|^t\d/.test(nome)) continue // solo a richiesta: sono tante
  if (prefissi.length && !prefissi.some((q) => nome.startsWith(q))) continue
  if (k++ % su !== quale) continue
  const via = Date.now()
  const r = await p.evaluate(async ([V, ORA, METEO, MISURA, FAI]) => {
    const S = window.__s.S, sc = window.__s.scena, M = sc.ap, rad = Math.PI / 180, c = sc.c; S.fase = 'foto'; sc.passo = () => {}; sc.tu.gruppo.visible = false
    if (ORA) M.cielo?.ora?.(+ORA, 0); if (METEO) M.cielo?.meteo?.(METEO, 0)
    let x, z, y, tx, ty, tz, fov
    const guarda = (ox, oz, dist, giro, su, f, alto = 0.6) => { x = ox + Math.sin(giro * rad) * dist; z = oz - Math.cos(giro * rad) * dist; y = M.altezza(x, z) + su; tx = ox; tz = oz; ty = M.altezza(ox, oz) + alto; fov = f }
    if (V[0] === 'p') { const [, a, b2, su, dir, tilt, f] = V; x = a; z = b2; y = M.altezza(x, z) + su; tx = x + Math.sin(dir * rad) * Math.cos(tilt * rad) * 100; ty = y + Math.sin(tilt * rad) * 100; tz = z - Math.cos(dir * rad) * Math.cos(tilt * rad) * 100; fov = f }
    if (V[7]) { for (const _ of [0]) M.prepara(x, z); await M.pronto; let d = 0; const vicino = (a, b) => { let m = 99; for (const f of M.foreste.values()) for (let k = 0; k < f.length; k += 5) m = Math.min(m, Math.hypot(f[k] - a, f[k + 2] - b) - f[k + 3] * 0.2); return m }; const [x0, z0] = [x, z]; while (vicino(x, z) < V[7] && d < 400) { d++; x = x0 + Math.cos(d * 2.4) * Math.sqrt(d); z = z0 + Math.sin(d * 2.4) * Math.sqrt(d) } y = M.altezza(x, z) + V[3]; const q = V[4] * rad; tx = x + Math.sin(q) * 100; tz = z - Math.cos(q) * 100; ty = y + Math.tan(V[5] * rad) * 100 } // un posto libero fra gli alberi
    if (V[0] === 'm') { // in alto quanto basta a vedere sopra il ciglio vicino
      let [a, b2, su] = V[1]; if (typeof a === 'string') { const i = M.impianti.find((o) => o.nome.startsWith(a)), r = M.case.find((o) => o.n === a); [a, b2] = i ? i.monte : r.p; su = 14 }
      x = a; z = b2; y = M.altezza(x, z) + su; tx = x + Math.sin(V[2] * rad) * 100; tz = z - Math.cos(V[2] * rad) * 100; ty = y + 1; fov = V[3] ?? 38
    }
    if (V[0] === 'q') guarda(V[1], V[2], V[3] || 7, V[4] || 0, V[5] || 1.8, V[6] || 50)
    if (V[0] === 'st') { const L = M.paese.steccati.serie[V[1]].L, q = L[Math.floor(V[2] * L.length)]; guarda(q.x, q.z, V[3], V[4], V[5], V[6]) } // steccati (0) e paline (3) del paese
    if (V[0] === 'fe') { const q = S.R.extra.festa.posti.find((o) => o.nome.startsWith(V[1])), s = Math.sin(q.rot), k = Math.cos(q.rot), P = (u, v) => [q.x + u * k + v * s, q.z - u * s + v * k]; [x, z] = P(V[2], V[3]); y = Math.max(q.y, M.altezza(x, z)) + V[4]; [tx, tz] = P(0, -q.d / 2); ty = q.y + 3.4; fov = V[5] }
    if (V[0] === 'r') { const q = M.case.find((o) => o.n.startsWith(V[1])); guarda(q.p[0], q.p[1], V[2], 180 - q.rot / rad + V[3], V[4], V[5], 2.4) } // dal davanti, girando di V[3] gradi
    if (V[0] === 'la') { const L = M.paese.lampioni, q = L[Math.floor(V[1] * L.length)]; console.warn('lampioni nuovi:', L.length); guarda(q.x, q.z, V[2], V[3], V[4], V[5], 3) } // un lampione delle vie del paese
    if (V[0] === 'ca') { let q; for (const i of M.paese.quartiere.lista) for (const { c: e, che } of i.case) if (che === 'casa' && (!q || Math.hypot(e.x - V[1], e.z - V[2]) < Math.hypot(q.x - V[1], q.z - V[2]))) q = e; guarda(q.x, q.z, V[3], 180 - q.giro / rad + V[4], V[5], V[6], 3.4); M.paese.aggiorna(x, z, true) } // una casa del paese dal davanti
    if (V[0] === 'in') { // la scritta di un albergo, di fronte, girando di V[3] gradi
      const { LATI } = await import('/src/casa.js'); let e; for (const i of M.paese.quartiere.lista) for (const { c, che } of i.case) if (che === 'casa' && c.nome === V[1]) e = c
      const p = e.parti.find((q) => q.scritta), [, l, k] = p.scritta, [, cx, cz, g] = LATI(p)[l], gira = (u, v, a) => [u * Math.cos(a) + v * Math.sin(a), v * Math.cos(a) - u * Math.sin(a)], [a, b] = gira(cx, cz, p.g), [u, v] = gira(a + p.u, b + p.v, e.giro)
      guarda(e.x + u, e.z + v, V[2], 180 - (e.giro + p.g + g) / rad + V[3], V[4], V[5]); ty = e.y + (k + e.sotto) * p.hp - 1.6; M.paese.aggiorna(x, z, true)
    }
    if (V[0] === 'sl') { // nelle misure della stazione: z negativa verso la linea
      const i = M.impianti.find((o) => o.nome === V[1]), v = V[2] === 'valle', s0 = v ? 0 : i.L, [px, pz] = i.punto(s0), g = i.giro(s0) + (v ? Math.PI : 0), C = Math.cos(g), s = Math.sin(g)
      x = px + V[3] * C + V[4] * s; z = pz - V[3] * s + V[4] * C; y = M.altezza(x, z) + V[5]; tx = px; tz = pz; ty = Math.max(M.altezza(px, pz) + 2.8, y - 2); fov = V[6]
    }
    if (V[0] === 's') { const i = M.impianti.find((o) => o.nome === V[1]), q = i[V[2]]; guarda(q[0], q[1], V[3], V[4], V[5], V[6], 2.6) }
    if (V[0] === 'c') { // dietro a chi è appena sceso dalla seggiovia, verso la partenza della pista
      const i = M.impianti.find((o) => o.nome.startsWith(V[1])) ?? M.impianti[0], m = i.monte, d = (q) => Math.min(...q.p.slice(0, 40).map((a) => Math.hypot(a[0] - m[0], a[1] - m[1]))), P = [...M.M.piste].sort((a, b) => d(a) - d(b)), q = P.find((o) => V[2] && (o.nome ?? o.n ?? '').includes(V[2])) ?? P[0]
      let k = 0; q.p.forEach((a, j) => { if (j < 40 && Math.hypot(a[0] - m[0], a[1] - m[1]) < Math.hypot(q.p[k][0] - m[0], q.p[k][1] - m[1])) k = j })
      let e = k, L = 0; while (e + 1 < q.p.length && L < 90) { L += Math.hypot(q.p[e + 1][0] - q.p[e][0], q.p[e + 1][1] - q.p[e][1]); e++ }
      const [ax, az] = q.p[k], [bx, bz] = q.p[e], D = Math.hypot(bx - ax, bz - az); x = ax + (bx - ax) / D * (V[3] ?? 8); z = az + (bz - az) / D * (V[3] ?? 8); y = M.altezza(x, z) + 2.6; tx = bx; tz = bz; ty = Math.max(M.altezza(bx, bz) + 2.6, y - D * 0.10); fov = 62
    }
    if (V[0] === 'a') {
      M.prepara(-470, -430); await M.pronto
      const i = M.impianti.find((o) => o.nome === 'Saxner'); let q
      if (V[1] === 'pilone') { const o = i.piloni[3]; q = [o.x, o.z] }
      if (V[1] === 'cannone') { const o = M.cannoni[1].lista[4]; q = [o.x, o.z] }
      if (V[1] === 'masso') { M.prepara(-1330, 900); let m = 0; for (const f of M.paesaggio.massiPer.values()) for (let k = 0; k < f.length; k += 7) if (f[k + 3] > 0.7 && f[k + 3] < 1.5 && Math.hypot(f[k] + 1330, f[k + 2] - 900) < 300 && f[k + 3] > m) { m = f[k + 3]; q = [f[k], f[k + 2]] } q ??= [-1330, 900] }
      if (V[1] === 'albero') { let m = 1e9; for (const f of M.foreste.values()) for (let k = 0; k < f.length; k += 5) { const d = Math.hypot(f[k] + 470, f[k + 2] + 430); if (d < m && f[k + 3] > 11) { m = d; q = [f[k], f[k + 2]] } } }
      if (V[1] === 'ceppo' || V[1] === 'tronco') { let m = 1e9; for (const f of M.boschi.piante.values()) for (let k = 0; k < f.legna.length; k += 8) { const d = Math.hypot(f.legna[k] + 470, f.legna[k + 2] + 430); if (f.legna[k + 5] === (V[1] === 'ceppo' ? 7 : 8) && d < m) { m = d; q = [f.legna[k], f.legna[k + 2]] } } q ??= [-470, -430] }
      guarda(q[0], q[1], V[2], V[3], V[4], V[5])
    }
    M.prepara(x, z); await M.pronto; M.prepara(x, z); M.paesaggio.filari?.aggiorna(x, z, true); c.position.set(x, y, z); c.up.set(0, 1, 0); c.fov = fov; c.near = 0.3; c.far = 70000; c.updateProjectionMatrix(); c.lookAt(tx, ty, tz); c.updateMatrixWorld()
    const L = Math.hypot(tx - x, ty - y, tz - z), f = Math.min(9, L), qui = { x: x + (tx - x) / L * f, y: y + (ty - y) / L * f, z: z + (tz - z) / L * f }
    for (let k = 0; k < 6 || (M.boschi?.coda?.length && k < 900); k++) M.aggiorna(c, qui, 40 + k * 0.016)
    for (const V of S.R.extra?.giochi?.percorsi?.lista ?? []) { let m = 1e9; for (let i = 0; i <= V.n; i += 5) m = Math.min(m, Math.hypot(x - V.X[i], z - V.Z[i])); if (m < 330 && V.gruppo) V.gruppo.visible = true } // i percorsi segreti compaiono con lo sciatore: qui si muove solo la camera
    { const { passoLumi } = await import('/src/lumi.js'); for (let k = 0; k < 30; k++) passoLumi(0.05, c) } // i lumi della notte finiscono la dissolvenza prima dello scatto
    M.ombre?.aggiorna(c, qui.x, qui.y, qui.z, true); M.suolo?.aggiorna(qui.x, qui.z, true)
    const scatta = () => (sc.ritrae ? sc.ritrae() : sc.r.render(M.scena, c)), gl = sc.r.getContext(), px = new Uint8Array(4)
    scatta(); scatta()
    for (let k = 0; k < 260; k++) M.contatti.aggiorna(qui.x, qui.z); M.contatti.aggiorna(qui.x, qui.z, true); scatta() // i segni di contatto si trovano da soli, un pezzetto per volta
    const out = { x: Math.round(x), z: Math.round(z), tri: sc.r.info.render.triangles, chiamate: sc.r.info.render.calls }
    if (MISURA) { const giri = []; for (let k = 0; k < 7; k++) { const t = performance.now(); scatta(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); giri.push(performance.now() - t) } giri.sort((a, b2) => a - b2); out.ms = Math.round(giri[2]) }
    if (FAI) await (await import(FAI)).default(M, sc, c) // un modulo servito dal progetto: la pagina non accetta codice al volo
    scatta(); out.foto = window.FOGLIO ?? sc.r.domElement.toDataURL('image/jpeg', 0.92); return out
  }, [V, process.env.ORA, process.env.METEO, process.env.MISURA, process.env.FAI])
  ;(await import('node:fs')).writeFileSync(`${cartella}/${nome}.jpg`, Buffer.from(r.foto.split(',')[1], 'base64'))
  console.log(`${nome} (${r.x}, ${r.z}) ${(r.tri / 1e6).toFixed(2)} M triangoli, ${r.chiamate} chiamate${r.ms ? `, ${r.ms} ms` : ''} · ${((Date.now() - via) / 1000).toFixed(0)} s`)
}
await b.close()
