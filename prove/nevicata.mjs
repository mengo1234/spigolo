// La nevicata, dai conti alle foto.
//   node prove/nevicata.mjs              i conti: si accumula, si scioglie, in pista si affonda e si frena, il ghiaccio sparisce, ma ci si muove sempre
//   node prove/nevicata.mjs foto cartella [viste]   le stesse viste pulite, a mezza nevicata e alla fine (server acceso; PORTA, CHROME, ANGOLO, LIVELLO come prove/amalgama.mjs)
const [, , che, cartella = 'prove/uscite/nevicata', scelte = ''] = process.argv

if (che !== 'foto') {
  const { DiscesaLibera } = await import('../src/libero.js')
  let male = 0; const attesa = (ok, cosa, dato = '') => { console.log(ok ? 'ok ' : 'NO ', cosa, dato); if (!ok) male++ }, dt = 1 / 60
  const base = { piegaS: 45, piegaD: 45, gambe: 0, busto: 0, angolazione: 0, bustoAvanti: 28, caricoD: 0.5, visto: 1, lato: 0, largo: 1 }
  const nuova = (attrezzo, pendio, neve, { v = 8, gelo = 0 } = {}) => {
    const k = Math.tan(pendio * Math.PI / 180), M = { altezza: (x, z) => z * k, urto: () => null, gelo: () => gelo, nevicata: { sotto: () => neve }, min: [-1e6, -1e6], max: [1e6, 1e6], piste: { vicina: (x, z, o) => Object.assign(o, { margine: 5, tx: 0, tz: -1, lat: 0, w: 60 }) } }
    const d = new DiscesaLibera(M); d.metti(0, 0, 0); d.attrezzo = attrezzo; d.guardia = 'regular'; d.cade = false; d.y = 0; d.v = v; d.vy = -v * k; return d
  }
  const vai = (d, sec, m = {}) => { for (let t = 0; t < sec; t += dt) d.passo({ ...base, ...m }, dt); return d }
  for (const a of ['sci', 'tavola']) {
    const [p, m, f] = [0, 0.06, 0.17].map((n) => vai(nuova(a, 14, n), 12))
    attesa(p.fresca === 0 && p.affondo < 0.01, `${a}: senza neve nuova la pista è quella di prima`)
    attesa(p.v > m.v && m.v > f.v && f.v > p.v * 0.6, `${a}: più ne cade più frena, senza piantarsi`, [p, m, f].map((d) => Math.round(d.v * 3.6)).join(' → ') + ' km/h')
    attesa(f.affondo > 0.03 && f.affondo < 0.17, `${a}: in pista si affonda qualche centimetro`, `${(f.affondo * 100).toFixed(0)} cm`)
    const lento = vai(nuova(a, 7, 0.17, { v: 1.5 }), 15); attesa(lento.v > 1.5, `${a}: su una blu si riparte anche con tutta la fresca`, `${(lento.v * 3.6).toFixed(0)} km/h`)
    const g = nuova(a, 14, 0.12, { gelo: 1 }); vai(g, 1); attesa(g.gelo < 0.05, `${a}: la fresca copre il ghiaccio`)
  }
  { // la neve ricorda, si riempie, e col sole diventa pesante
    const { Nevicata } = await import('../src/nevicata.js'), T = { neve: 0.7 }, fermo = { neve: 0 }, N = new Nevicata({}); for (let t = 0; t < 420; t += 0.5) N.passo(0.5, T)
    attesa(N.pista > 0.95 && N.sotto(0, 0, 5) > 0.1, 'in sette minuti di nevicata la pista è piena', `${(N.sotto(0, 0, 5) * 100).toFixed(0)} cm`)
    const giro = () => { const d = nuova('sci', 12, 0); d.mondo.nevicata = N; vai(d, 6); d.meta = d.affondo; vai(d, 3); return d }
    const a = giro(), b = giro(); attesa(b.v > a.v + 0.3 && b.meta < a.meta * 0.75, 'sulla propria traccia si scorre meglio', `${(a.v * 3.6).toFixed(0)} → ${(b.v * 3.6).toFixed(0)} km/h, sotto ${(a.meta * 100).toFixed(1)} → ${(b.meta * 100).toFixed(1)} cm`)
    for (let t = 0; t < 200; t += 0.5) N.passo(0.5, T); const c = giro(); attesa(c.v < b.v - 0.15, 'se nevica ancora la traccia si riempie', `${(c.v * 3.6).toFixed(0)} km/h`)
    N.orme.clear(); for (let t = 0; t < 150; t += 0.5) N.passo(0.5, fermo, 0.8); attesa(N.umida > 0.3, 'col sole la fresca si bagna', N.umida.toFixed(2)); N.imposta({ pista: 1, fuori: 1 }); N.umida = 1; const e = giro(); N.orme.clear(); N.umida = 0; const f = giro(); attesa(e.v < f.v, 'quella pesante frena di più', `${(e.v * 3.6).toFixed(0)} contro ${(f.v * 3.6).toFixed(0)} km/h`)
    for (let t = 0; t < 1500; t += 0.5) N.passo(0.5, fermo, 0.8); attesa(N.pista < 0.02 && N.addosso < 0.01, 'poi la pista torna battuta', N.pista.toFixed(3))
    const g1 = nuova('sci', 12, 0.17), g2 = nuova('sci', 12, 0.17); vai(g1, 9); vai(g2, 9, { bustoAvanti: 70 }); attesa(g2.affondo > g1.affondo, 'buttarsi avanti manda sotto le punte', `${(g1.affondo * 100).toFixed(1)} → ${(g2.affondo * 100).toFixed(1)} cm`)
  }
  { // i solchi scavati si riempiono da soli, senza toccare quello che si sta scavando
    globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {}, data: [] }), set: () => true }) }) }
    const { Solchi } = await import('../src/solchi.js'), T3 = await import('three'), S = new Solchi(new T3.Scene(), new T3.MeshBasicMaterial(), () => 0, () => 5, 200), C = 18, o = (z) => ({ x: 0, z, dx: 0, dz: -1, prof: 0.12, mezzo: 0.1, largo: 0.06, orlo: 0.05, fuori: 0, rotta: 0, mucchio: 0, davanti: 0.9 })
    for (let k = 0; k <= 60; k++) S.segui(o(-k * 0.3)); const fondo = (da, a) => { let m = 0; for (let k = da; k < a; k++) for (let i = 0; i < C; i++) { const y = S.P.array[(k * C + i) * 3 + 1]; if (y > -1) m = Math.min(m, y) } return m }, vivo = S.testa
    const prima = fondo(12, 40), testa = fondo(vivo - 4, vivo); for (let k = 0; k < 900; k++) S.riempi(k / 900); const poi = fondo(12, 40)
    attesa(prima < -0.1 && poi > -0.01 && Math.abs(fondo(vivo - 4, vivo) - testa) < 1e-6 && S.N.array.every(Number.isFinite), 'nevicando i solchi vecchi si riempiono, quello vivo no', `${(prima * 100).toFixed(0)} → ${(poi * 100).toFixed(1)} cm`)
  }
  { // sbatti contro una cosa: la neve cade, lì resta spoglio, e nevicando torna
    const { Nevicata } = await import('../src/nevicata.js'), conta = { sp: 0, z: 0 }, ap = { altezza: () => 100, fx: { sp: { lancia: () => conta.sp++ }, zolle: { lancia: () => conta.z++ } } }, N = new Nevicata(ap), S = N.scrollata, T = { neve: 0 }
    N.imposta({ posata: 0 }); attesa(N.scuoti(0, 0, { forza: 1 }) === 0 && conta.sp === 0, 'col sereno, senza neve addosso, non cade niente')
    N.imposta({ posata: 1 }); const n = N.scuoti(0, 0, { alto: 2, largo: 0.4, forza: 0.8 }), subito = conta.sp; for (let k = 0; k < 90; k++) N.passo(1 / 60, T); const dopo = conta.sp
    attesa(n > 0.5 && subito > 5 && conta.z > 0 && dopo > subito, 'un colpo: zolle e grani subito, poi ne scende ancora', `${subito} poi ${dopo - subito}, zolle ${conta.z}`)
    attesa(S.spoglio(0, 101.2, 0) > 0.9 && S.spoglio(4, 101.2, 0) === 0, 'resta spoglio lì e non a quattro metri'); attesa(N.scuoti(0, 0, { alto: 2, largo: 0.4, forza: 0.8 }) < 0.1, 'un secondo colpo non fa cadere neve che non c\'è')
    { const { LUCE } = await import('../src/luce.js'), V = LUCE.uSpoglie.value, N2 = new Nevicata({ altezza: () => 0 }); N2.imposta({ posata: 1 }); N2.scrollata.calore(7, 0, 7, 1); const acceso = V[0].x === 7 && V[0].w === 1; for (let k = 0; k < 50; k++) N2.passo(0.05, T); attesa(acceso && V[0].w === 0, 'attorno a un fuoco acceso la neve non si posa; spento, torna') }
    for (let k = 0; k < 40; k++) N.scuoti(k * 5, 0, { forza: 0.5 }); attesa(S.scosse.length <= 6 && S.cadono.length <= 6, 'tanti urti insieme: il conto resta piccolo'); for (let k = 0; k < 200; k++) N.passo(1, { neve: 1 }); attesa(S.scosse.length === 0, 'nevicando si rifà')
  }
  console.log(male ? `${male} controlli falliti` : 'tutto ok'); process.exit(male ? 1 : 0)
}

const { default: puppeteer } = await import('puppeteer-core'), { mkdirSync, writeFileSync } = await import('node:fs'); mkdirSync(cartella, { recursive: true })
const PORTA = process.env.PORTA ?? 5410, [W, H] = (process.env.LATO ?? '1280x800').split('x').map(Number)
// nome: [x, z, giro della macchina attorno a chi scia (gradi), distanza, altezza, campo, velocità] · chi scia è sempre in scena
const VISTE = { sciatore: ['Saxner', 200, 3.0, 1.5, 40, 0], spalle: ['Saxner', 20, 2.1, 1.9, 36, 0], pista: ['Saxner', 185, 7, 2.6, 62, 9], rifugio: ['Saxnerhütte', 0, 9, 2.4, 60, 0], stazione: ['Racines-Giovo', 0, 10, 3, 62, 0], malga: ['Kalcheralm', 150, 16, 4, 62, 0] }
const FASI = (process.env.FASI ?? '0,0.45,1').split(',').map(Number)
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 400000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
const p = await b.newPage(); await p.setViewport({ width: W, height: H }); let errori = 0
p.on('pageerror', (e) => { errori++; console.log('ERR', e.message) }); p.on('console', (m) => /error|warn/i.test(m.type()) && !/404|toNonIndexed|GPU stall|KHR|GL Driver/.test(m.text()) && (errori++, console.log('·', m.text().slice(0, 1500))))
await p.goto(`http://127.0.0.1:${PORTA}/`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 200000 })
if (process.env.LIVELLO) await p.evaluate((n) => window.__s.scena.scegli(n), process.env.LIVELLO)
await p.evaluate(() => { const sc = window.__s.scena; sc.bloccaQualita = true; sc.vero = sc.disegna.bind(sc); sc.disegna = () => {}; document.getElementById('giretto').click() })
await p.waitForFunction("document.body.dataset.schermo === 'sci'", { timeout: 300000 })
for (const [nome, V] of Object.entries(VISTE)) {
  if (scelte && !scelte.split(',').includes(nome)) continue
  const foto = await p.evaluate(async ([V, FASI, ORA, TEMPO]) => {
    const { S, scena: sc } = window.__s, M = sc.ap, d = sc.d, [dove, giro, dist, su, fov, v] = V, c = sc.c, passo = (sc.passoVero ??= sc.passo.bind(sc)); S.fase = 'foto'; sc.passo = () => {}; M.cielo.auto = false; M.cielo.ora(+ORA || 11, 0)
    const i = M.impianti.find((o) => o.nome === dove), r = M.case.find((o) => o.n === dove); let x, z, rot
    if (r) { const a = Math.PI - r.rot; x = r.p[0] + Math.sin(a) * 17; z = r.p[1] - Math.cos(a) * 17; rot = a + Math.PI * 0.8 }
    else { const m = dist > 9 ? i.valle : i.monte, P = M.M.piste.flatMap((q) => q.p.map((a, k) => [a, q.p[k + 1]])).filter((q) => q[1]), D = ([a]) => Math.abs(Math.hypot(a[0] - m[0], a[1] - m[1]) - (dist > 9 ? 26 : 70)); const q = P.reduce((a, e) => (D(e) < D(a) ? e : a)); [x, z] = q[0]; rot = Math.atan2(q[1][0] - x, -(q[1][1] - z)) }
    M.prepara(x, z); await M.pronto; M.prepara(x, z); d.metti(x, z, rot); d.v = v; d.caduta = null
    const posa = { piegaS: 45, piegaD: 45, gambe: 0, busto: 0, angolazione: 0, bustoAvanti: 28, caricoD: 0.5, visto: 1, lato: 0, largo: 1 }, fuori = [], { posaIdeale } = await import('/src/sciatore.js'), vera = (e) => posaIdeale(e)
    for (const k of FASI) {
      M.cielo.meteo(k ? TEMPO : 'sereno', 0); M.nevicata.imposta({ posata: k, addosso: k, pista: k, fuori: k }); if (sc.tu.posata !== undefined) sc.tu.posata = k; sc.tu.miei = null
      for (let n = 0; n < (v ? 70 : 24); n++) { if (v) { d.v = v; d.passo({ ...posa, gambe: 12 * Math.sin(n / 9) }, 1 / 30) } passo(1 / 30, vera(v ? 10 * Math.sin(n / 9) : 0)); if (k) M.nevicata.imposta({ posata: k, addosso: k, pista: k, fuori: k }) }
      const g = d.rotta + giro * Math.PI / 180, X = sc.tu.gruppo.position; c.position.set(X.x + Math.sin(g) * dist, X.y + su, X.z - Math.cos(g) * dist); c.position.y = Math.max(c.position.y, M.altezza(c.position.x, c.position.z) + 0.8); c.fov = fov; c.updateProjectionMatrix(); c.lookAt(X.x, X.y + (dist < 4 ? 1.15 : 1.4), X.z); c.updateMatrixWorld()
      for (let n = 0; n < 40; n++) M.aggiorna(c, X, sc.t + n * 0.001); if (k) M.nevicata.imposta({ posata: k, addosso: k, pista: k, fuori: k }); M.suolo.aggiorna(X.x, X.z, true); sc.meteoAp.vel.set(0, 0, 0); sc.meteoAp.prima = null; sc.meteoAp.aggiorna(0.001, c, sc.t); M.ombre?.aggiorna(c, X.x, X.y, X.z, true)
      const gl = sc.r.getContext(), px = new Uint8Array(4), una = () => { const t = performance.now(); sc.ritrae(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t }; una(); una(); const F = sc.finitura?.foto; let rotti = 0; if (F && F.texture.type === 1016) { const B = new Uint16Array(F.width * F.height * 4); sc.r.readRenderTargetPixels(F, 0, 0, F.width, F.height, B); for (let k = 0; k < B.length; k++) if ((B[k] & 0x7c00) === 0x7c00) rotti++ } window.__rotti = (window.__rotti ?? 0) + rotti // punti senza valore: si vedrebbero come quadrati neri
      const ms = una(); sc.ritrae()
      fuori.push([k, sc.r.domElement.toDataURL('image/jpeg', 0.92), `${Math.round(ms)} ms, affondo ${((d.affondo ?? 0) * 100).toFixed(0)} cm, fresca ${(d.fresca ?? 0).toFixed(2)}, punti rotti ${rotti}`])
    }
    return fuori
  }, [V, FASI, process.env.ORA, process.env.METEO ?? 'nevicata'])
  for (const [k, url, dato] of foto) { writeFileSync(`${cartella}/${nome}-${k}.jpg`, Buffer.from(url.split(',')[1], 'base64')); console.log(nome, k, dato) }
}
const rotti = await p.evaluate(() => window.__rotti); if (rotti > 30) { errori++; console.log(`NO  ${rotti} punti senza valore`) }
await b.close(); console.log(errori ? `${errori} errori` : 'nessun errore'); process.exit(errori ? 1 : 0)
