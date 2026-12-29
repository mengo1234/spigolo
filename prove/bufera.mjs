// La bufera (src/bufera.js): spinge chi scia e chi cammina, sposta e fa volare le cose.
//   node prove/bufera.mjs                          i conti
//   node prove/bufera.mjs foto cartella [viste]    una raffica vera su una terrazza e in pista (PORTA, CHROME, ANGOLO, LIVELLO come prove/amalgama.mjs)
const [, , che, cartella = 'prove/uscite/bufera', scelte = ''] = process.argv
if (che !== 'foto') {
  const { DiscesaLibera } = await import('../src/libero.js'), { Nevicata } = await import('../src/nevicata.js'), { VENTO } = await import('../src/vento.js'), { LUCE } = await import('../src/luce.js')
  let male = 0; const attesa = (ok, cosa, dato = '') => { console.log(ok ? 'ok ' : 'NO ', cosa, dato); if (!ok) male++ }, dt = 1 / 60, T = { neve: 1, vento: 2.6, foschia: 240 }, sereno = { neve: 0, vento: 0.8, foschia: 9e4 }
  const base = { piegaS: 45, piegaD: 45, gambe: 0, busto: 0, angolazione: 0, bustoAvanti: 28, caricoD: 0.5, visto: 1, lato: 0, largo: 1 }, contro = Math.atan2(-VENTO.x, VENTO.z) // la rotta che va incontro al vento
  // giri: di quanto la discesa è girata rispetto al vento contrario
  const corsa = (attrezzo, tempo, giri, { sec = 10, v = 9, gradi = 14, raffica = 1, aria = false } = {}) => {
    const k = Math.tan(gradi * Math.PI / 180), rot = contro + giri, ux = Math.sin(rot), uz = -Math.cos(rot), M = { altezza: (x, z) => -(x * ux + z * uz) * k, urto: () => null, gelo: () => 0, min: [-1e6, -1e6], max: [1e6, 1e6], case: [], piste: { vicina: (x, z, o) => Object.assign(o, { margine: 5, tx: ux, tz: uz, lat: 0, w: 60, i: 0, s: 0, l: 1e5 }) } }
    const N = M.nevicata = new Nevicata(M), d = new DiscesaLibera(M); d.metti(0, 0, rot); d.attrezzo = attrezzo; d.guardia = 'regular'; d.cade = false; d.y = 0; d.v = v; d.vy = -v * k; VENTO.qui = raffica; let lato = 0, colpo = 0
    for (let t = 0; t < sec; t += dt) { N.bufera.passo(dt, tempo); d.passo(base, dt); N.bufera.scia(d, dt); colpo = Math.max(colpo, d.raffica ?? 0); if (d.caduta) break } lato = -(d.x * uz) + d.z * ux; return { d, lato, colpo, N }
  }
  for (const a of ['sci', 'tavola']) {
    const s = corsa(a, sereno, 0), c = corsa(a, T, 0), f = corsa(a, T, Math.PI), km = (q) => (q.d.v * 3.6).toFixed(0)
    attesa(c.d.v < s.d.v - 1 && f.d.v > s.d.v + 0.7, `${a}: contro frena, alle spalle spinge`, `${km(c)} · ${km(s)} · ${km(f)} km/h`); attesa(c.d.v > 4 && f.d.v < 28, `${a}: si scia comunque`); attesa(!s.colpo && c.colpo > 0.3, `${a}: la raffica si sente, col sereno no`, c.colpo.toFixed(2))
    const p = corsa(a, T, 0, { gradi: 5, v: 1.5 }); attesa(p.d.v > 1.4, `${a}: sul facile, controvento, non ci si pianta`, `${km(p)} km/h`)
    const l0 = corsa(a, sereno, Math.PI / 2, { sec: 5 }), l1 = corsa(a, T, Math.PI / 2, { sec: 5 }), l2 = corsa(a, T, -Math.PI / 2, { sec: 5 }), x1 = l1.lato - l0.lato, x2 = l2.lato - l0.lato; attesa(x1 * x2 < 0 && Math.abs(x1) > 0.4 && Math.abs(x1) < 9, `${a}: di fianco porta via, dalla parte del vento`, `${x1.toFixed(1)} e ${x2.toFixed(1)} m in 5 s`)
  }
  { const { N } = corsa('sci', T, 0, { sec: 0.1 }), B = N.bufera; N.ap.case = [{ p: [0, 0], rot: 0 }]; B.t = 0; const fuori = B.in(-20 * VENTO.x, -20 * VENTO.z)[2], dietro = B.in(8 * VENTO.x, 8 * VENTO.z)[2]; attesa(fuori > 15 && dietro < fuori * 0.45, 'dietro una casa ci si ripara', `${fuori.toFixed(0)} → ${dietro.toFixed(0)} m/s`)
    LUCE.uAria.value.x = 1 / T.foschia; for (let k = 0; k < 200; k++) B.passo(dt, T); const v1 = 1 / LUCE.uAria.value.x; for (let k = 0; k < 2; k++) B.passo(dt, { ...T, vento: 0.8 }); attesa(v1 < 160 && v1 > 70 && Math.abs(1 / LUCE.uAria.value.x - 240) < 1 && B.in(0, 0)[2] === 0, 'nella raffica si vede meno, e poi l\'aria torna come prima', `${v1.toFixed(0)} m`) }
  { // le cose: ogni raffica ne porta via un po', mai tutte insieme, e niente di pesante vicino ai bambini
    const { PORTA } = await import('../src/bufera.js'), via = [], mossi = [], posate = Array.from({ length: 60 }, (_, i) => ({ x: i % 8, z: 3, y: 1, h: 1, tipo: 'boccale' })), sfuse = { svegli: new Set(), tutte: [], posate: () => posate.filter((q) => q.h).map((q) => [{}, q]), smuovi: (g, q, v) => { q.h = null; via.push(v); return {} } }
    const sedia = (x, z, tipo) => ({ x, z, y: 0, alto: 0.9, raggio: 0.5, o: { tipo, massa: 7 }, T: {} }), mobili = { L: [sedia(6, 6, 'sdraio'), sedia(-6, 6, 'lavagna'), sedia(0, 20, 'sdraio'), sedia(5, 9, 'tavolo')], vicini() { return this.L }, stacca(q, o) { mossi.push([q, o]); return [1] } }
    const gruppi = [{ pronto: true, gente: [{ rif: { bambino: true, x: 1, z: 21 } }], G: {} }], ap = { altezza: () => 0, case: [], persone: { sfuse, gruppi, vicine: () => [] }, mobili }, N = new Nevicata(ap), B = N.bufera; B.d = { x: 0, z: 0 }
    const giro = (tempo) => { VENTO.qui = 0; for (let k = 0; k < 60; k++) B.passo(dt, tempo); VENTO.qui = 1; for (let k = 0; k < 600; k++) B.passo(dt, tempo); VENTO.qui = 0 }
    giro(sereno); attesa(!via.length && !mossi.length, 'col sereno non si muove niente'); giro(T); const n1 = via.length; attesa(n1 > 2 && n1 <= PORTA.cose, 'una raffica porta via qualcosa dai tavoli', n1); attesa(via.every((v) => v[0] * VENTO.x + v[2] * VENTO.z > 1), 'e lo porta sottovento'); giro(T); giro(T)
    attesa(mossi.length === 2 && mossi.every(([q]) => q.o.tipo !== 'tavolo' && q.z < 15), 'sdraio e lavagna si rovesciano; i tavoli grossi e quello vicino al bambino no', mossi.map(([q]) => q.o.tipo).join(' ')) }
  console.log(male ? `${male} controlli falliti` : 'tutto ok'); process.exit(male ? 1 : 0)
}
const { default: puppeteer } = await import('puppeteer-core'), { mkdirSync, writeFileSync } = await import('node:fs'); mkdirSync(cartella, { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 400000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--no-sandbox', '--mute-audio'] })
const p = await b.newPage(); await p.setViewport({ width: 1280, height: 800 }); let errori = 0
p.on('pageerror', (e) => { errori++; console.log('ERR', e.message) }); p.on('console', (m) => /shader error|not valid|too many/i.test(m.text()) && (errori++, console.log('·', m.text().slice(0, 900))))
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 200000 })
await p.evaluate((n) => { const sc = window.__s.scena; if (n) sc.scegli(n); sc.bloccaQualita = true; sc.disegna = () => {}; document.getElementById('giretto').click() }, process.env.LIVELLO)
await p.waitForFunction("document.body.dataset.schermo === 'sci'", { timeout: 300000 })
// nome: [dove, secondi di raffica prima di ogni foto]
const VISTE = { terrazza: ['Saxnerhütte', [0, 0.4, 2.5]], mobili: ['mobili', [0, 0.5, 2.5]], pista: ['*', [0, 0.1]] }
for (const [nome, V] of Object.entries(VISTE)) {
  if (scelte && !scelte.split(',').includes(nome)) continue
  const [foto, dato, ok] = await p.evaluate(async ([dove, QUANDO]) => {
    const { S, scena: sc } = window.__s, M = sc.ap, d = sc.d, c = sc.c, N = M.nevicata, B = N.bufera, { VENTO } = await import('/src/vento.js'), { posaIdeale } = await import('/src/sciatore.js'); S.fase = 'foto'; const passo = (sc.passoVero ??= sc.passo.bind(sc)); sc.passo = () => {}
    M.cielo.auto = false; M.cielo.ora(11, 0); M.cielo.meteo('bufera', 0); const nevica = () => N.imposta({ posata: 0.8, addosso: 0.8, pista: 0.8, fuori: 0.8 }), vai = async (x, z) => { M.prepara(x, z); await M.pronto; M.prepara(x, z) }; let mira, occhio; const storia = []
    if (dove === '*') { const q = M.M.piste.reduce((a, e) => (e.p.length > a.p.length ? e : a)).p, k = q.length >> 1, [x, z] = q[k]; await vai(x, z); d.metti(x, z, Math.atan2(q[k + 1][0] - x, z - q[k + 1][1])); d.v = 9; mira = null }
    else if (dove === 'mobili') { // il rifugio con più roba che il vento può rovesciare
      const leggeri = (c) => (c.terra?.mobili ?? []).filter((q) => /sedia|sdraio|lavagna|slitta|tondo/.test(q.tipo)); let meglio = null; for (const c of M.case) { if (M.festa.posti.some((f) => Math.hypot(f.x - c.p[0], f.z - c.p[1]) < 60)) continue // dove c'è festa ci sono bambini, e vicino a loro non si muove niente
        await vai(c.p[0], c.p[1] + 12); M.mobili.aggiungi(c.o.children[0]); const n = [...M.mobili.vicini(c.p[0], c.p[1], 40)].filter((q) => /sedia|sdraio|lavagna|slitta|tondo/.test(q.o.tipo) && B.riparo(q.x, q.z) < 0.3).length; storia.push(`${c.n}: ${n} su ${leggeri(c).length}`); if (n > (meglio?.[1] ?? 0)) meglio = [c, n]; if (n > 3) break }
      const c = meglio[0]; await vai(c.p[0], c.p[1] + 12); M.mobili.aggiungi(c.o.children[0]); const casa = M.mobili.gruppi.find((g) => Math.hypot(g.x - c.p[0], g.z - c.p[1]) < 1).R
      for (let n = 0; n < 900 && casa.children.some((o) => o.userData.tipo === 'muratura' && !o.geometry.index); n++) { M.aggiornaRifugi(c.p[0], c.p[1] + 12); await new Promise((r) => setTimeout(r, 30)) } // prima il modello di fretta, poi quello vero: solo dal vero si staccano i mobili
      const L = [...M.mobili.vicini(c.p[0], c.p[1], 40)].filter((q) => /sedia|sdraio|lavagna|slitta|tondo/.test(q.o.tipo) && B.riparo(q.x, q.z) < 0.3), vic = (a) => L.filter((b) => Math.hypot(a.x - b.x, a.z - b.z) < 4).length, q = L.reduce((a, e) => (vic(e) > vic(a) ? e : a)); storia.push(L.map((q) => q.o.tipo).join(' '))
      const vx = q.x - c.p[0], vz = q.z - c.p[1], l = Math.hypot(vx, vz) || 1; mira = [q.x, q.y + 0.5, q.z]; occhio = [q.x + vx / l * 5.5, q.y + 2.4, q.z + vz / l * 5.5]; d.metti(q.x + vx / l * 9, q.z + vz / l * 9, 0) }
    else { const q = M.festa.posti.find((f) => f.nome === dove); await vai(q.x, q.z + 5); d.x = q.x; d.z = q.z + 9; c.position.set(q.x, q.y + 3, q.z + 9); c.updateMatrixWorld(); for (let n = 0; n < 500 && !(q.scena?.gruppo ?? q.scena)?.pronto && n < 260; n++) { M.festa.passo(c, d); await new Promise((r) => setTimeout(r, 30)) } mira = [q.x, q.y + 0.9, q.z]; occhio = [q.x - 5.5 * VENTO.z, q.y + 2.6, q.z + 5.5 * VENTO.x]; d.metti(q.x - 9 * VENTO.z, q.z + 9 * VENTO.x, 0) }
    d.caduta = null; const ombre = M.ombre?.aggiorna?.bind(M.ombre); const mossa = M.mossa.passo.bind(M.mossa); M.mossa.passo = () => {}; if (ombre) M.ombre.aggiorna = () => {} // durante la simulazione non si disegna niente
    const inizio = performance.now(), dt = 1 / 24, posa = posaIdeale(0), fuori = [], metti = () => { if (mira) { c.position.set(...occhio); c.lookAt(...mira) } else { const X = sc.tu.gruppo.position, g = d.rotta + 2.7; c.position.set(X.x + Math.sin(g) * 6, X.y + 2.2, X.z - Math.cos(g) * 6); c.lookAt(X.x, X.y + 1.2, X.z) } c.fov = 58; c.updateProjectionMatrix(); c.updateMatrixWorld() }
    const F = M.persone.sfuse, avanti = (s, folata) => { const vento = sc.meteoAp.vento; for (let t = 0; t < s; t += dt) { if (folata !== undefined && !folata) { vento.f = null; vento.attesa = 9 } if (!mira) { d.v = Math.max(d.v, 8); d.passo({ piegaS: 45, piegaD: 45, gambe: 0, busto: 0, angolazione: 0, bustoAvanti: 28, caricoD: 0.5, visto: 1, lato: 0, largo: 1 }, dt) } B.scia(d, dt); passo(dt, posa); metti(); if (mira) { sc.fxAp.sp.aggiorna(0, c.position); M.festa.passo(c, d) } nevica() } }
    avanti(1.5, false); let prima = 0, alto = 0
    for (const s of QUANDO) { if (s && !fuori.raffica) { fuori.raffica = true; sc.meteoAp.vento.folata(1.25); const p = c.position, v = sc.meteoAp.vento; v.f.c = p.x * 0.8 - p.z * 0.6 - (mira ? 22 : 5) } if (s) for (let k = 0; k < 25 && !alto; k++) { avanti(0.2); if (VENTO.qui > 0.6) alto = VENTO.qui }
      avanti(Math.max(0, s - prima)); prima = s
      metti(); nevica(); const X = mira ? { x: mira[0], y: mira[1], z: mira[2] } : sc.tu.gruppo.position; M.suolo.aggiorna(X.x, X.z, true); ombre?.(c, X.x, X.y, X.z, true); sc.ritrae(); sc.ritrae(); fuori.push([s, sc.r.domElement.toDataURL('image/jpeg', 0.92)]) }
    if (ombre) M.ombre.aggiorna = ombre; M.mossa.passo = mossa; return [[...fuori], `${((performance.now() - inizio) / 1000).toFixed(0)} s, raffica ${alto.toFixed(2)}, sentita ${(d.raffica ?? 0).toFixed(2)}, dai tavoli ${B.conti.cose}, mobili ${B.conti.mobili}, berretti ${B.conti.berretti}, svegli ${F.svegli.size}, posate vicine ${F.posate(d.x, d.z, 32).length} ${storia.join(' · ')}`, alto > 0.3 && (!mira || (dove === 'mobili' ? B.conti.mobili : B.conti.cose) > 0)]
  }, V)
  for (const [s, url] of foto) writeFileSync(`${cartella}/${nome}-${s}.jpg`, Buffer.from(url.split(',')[1], 'base64')); if (!ok) errori++; console.log(ok ? 'ok ' : 'NO ', nome, dato)
}
await b.close(); console.log(errori ? `${errori} errori` : 'tutto ok'); process.exit(errori ? 1 : 0)
