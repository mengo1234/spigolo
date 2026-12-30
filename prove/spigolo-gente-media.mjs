// La gente fra 8 e 60 metri, nel gioco vero e con la sua finitura (Ultra, 1920×1080): quanta ce n'è per fascia e con quale figura, e com'è.
// PORTA=5410 USCITE=cartella node prove/spigolo-gente-media.mjs prima|dopo [conta file impianti cambio costo]     (server acceso; CHROME, ANGOLO, LIVELLO come le altre)
//   conta  pista affollata, fila della seggiovia, terrazza, paese: persone nell'inquadratura per fascia di distanza e figura, più una foto → distanza-<versione>-<posto>.jpg
//   file   le stesse quattro persone (sciatore, sciatrice, tavola, bambino) a 8, 15, 25, 40 e 60 metri, con ogni figura che il gioco può dare loro → distanza-<versione>-file.jpg (ritagli ingranditi)
//   impianti la fila, chi è seduto in linea, chi scende in cima, chi entra in cabina e l'addetto, a 6, 15 e 30 metri → distanza-<versione>-impianti-<nome>.jpg
//   cambio uno sciatore della pista che scende davvero verso chi guarda: un secondo prima e uno dopo ogni cambio di figura, anche col cannocchiale e col mirino → distanza-<versione>-cambio-<nome>.jpg
//   costo  50, 100 e 150 persone in vista: chiamate, triangoli, millesimi del processore (quelli della scheda qui valgono solo come confronto)
// I numeri stanno in distanza-<versione>.json.
import { mkdirSync, writeFileSync } from 'node:fs'
import puppeteer from 'puppeteer-core'
const E = process.env, versione = process.argv[2] === 'prima' ? 'prima' : 'dopo', parti = process.argv.slice(3), dir = E.USCITE ?? 'prove/uscite/spigolo'; mkdirSync(dir, { recursive: true })
const vuole = (n) => !parti.length || parti.includes(n), W = +(E.L ?? 1920), H = +(E.A ?? 1080)
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 2200000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox', '--autoplay-policy=no-user-gesture-required'] })
let male = 0; const tutto = { versione }
try {
  const p = await b.newPage(); await p.evaluateOnNewDocument((l) => { window.__gente = l; let s = 20261229; Math.random = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296 }, E.LIVELLO ?? 'ultra')
  await p.setViewport({ width: W, height: H }); let n = 0; p.on('pageerror', (e) => { male++; if (n++ < 8) console.log('ERR', (e.stack ?? e.message).split('\n').slice(0, 4).join(' | ')) }); p.on('console', (m) => { if (/^\[prova\]|corpi in pista|media/.test(m.text())) console.log(m.text().slice(0, 600)) })
  await p.exposeFunction('salva', (nome, foto) => { writeFileSync(`${dir}/distanza-${versione}-${nome}.jpg`, Buffer.from(foto.split(',')[1], 'base64')); console.log('foto', nome) })
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`); await p.waitForFunction('window.__s?.scena && document.body.dataset.vivo', { timeout: 600000 })
  await p.evaluate(() => { __s.scena.bloccaQualita = true; document.getElementById('giretto').click() }); await p.waitForFunction("document.body.dataset.schermo === 'sci' && !document.body.classList.contains('sipario') && __s.scena.modo === 'libero' && __s.S.gente?.pronti && __s.S.gente?.fermiPronti", { timeout: 900000 })
  await p.addStyleTag({ content: 'body > *:not(canvas):not(:has(canvas)) { visibility: hidden !important } .schermo, .schermo * { visibility: hidden !important }' })
  await p.evaluate(async (livello) => {
    const S = __s.S, sc = __s.scena, M = sc.ap, G = S.gente, dormi = (ms) => new Promise((r) => setTimeout(r, ms)), disegna = sc.disegna.bind(sc); S.fase = 'foto'; sc.passo = () => {}; sc.disegna = () => {}
    sc.scegli(livello); sc.bloccaQualita = true; const { qualita } = await import('/src/qualita.js'), { LUCE } = await import('/src/aspetto.js').catch(() => ({}))
    M.cielo.auto = false; M.cielo.ora?.(11.5); M.cielo.meteo?.('sereno'); sc.tu.gruppo.visible = false; if (sc.maestro) sc.maestro.gruppo.visible = false
    const d = S.d, P = M.persone, FASCE = [10, 15, 25, 40, 60, 100, 200], occhio = (da, a, fov = 46) => { const c = sc.c; c.position.set(...da); c.up.set(0, 1, 0); c.lookAt(...a); c.fov = fov; c.updateProjectionMatrix(); c.updateMatrixWorld() }
    const sposta = async (x, z, rotta, secondi, guarda) => { // si arriva lì, e il posto si popola come in partita
      Object.assign(d, { x, z, rotta, v: 0, y: M.altezza(x, z), caduta: null, aria: 0 }); M.prepara(x, z); await M.pronto; M.prepara(x, z); G.nati = false; const tu = { x, y: d.y, z }
      for (let k = 0; k < secondi * 30; k++) { guarda(); M.aggiorna(sc.c, tu, sc.t += 1 / 30); G.passo(1 / 30, d); if (k % 15 === 0) { disegna(1 / 60); await dormi(4) } } for (let k = 0; k < 160; k++) { M.aggiorna(sc.c, tu, sc.t += 1 / 60); G.passo(1 / 60, d); if (k % 4 === 0) disegna(1 / 60); await dormi(12) } }
    let tutti = null // quando c'è, segna() raccoglie i posti di tutti invece di contare
    const conta = () => { // chi si vede davvero nell'inquadratura, e con che figura
      const c = sc.c, v = c.position.clone(), out = {}, segna = (x, y, z, fig) => { if (tutti) return tutti.push([x, y, z]); v.set(x, y, z); const l = v.distanceTo(c.position); v.project(c); if (Math.abs(v.x) > 1.02 || Math.abs(v.y) > 1.05 || v.z > 1 || l > 200) return; const f = `${[0, ...FASCE][FASCE.findIndex((q) => l <= q)]}-${FASCE.find((q) => l <= q)} m`; (out[f] ??= {})[fig] = (out[f][fig] ?? 0) + 1 }
      for (const n of G.lista) if (n.vivo && n.g.visible) { const l = Math.hypot(n.x - c.position.x, n.z - c.position.z), o = n.corpoVero; segna(n.x, n.y + 1, n.z, !o && n.media?.cop ? 'media ' + 'ABC'[n.media.liv] : o ? (o.L ? 'corpo medio' : 'corpo intero') : 'leggera ' + (l < 16 ? 0 : l < 60 ? 1 : 2)) }
      for (const g of P.gruppi) if (g.pronto) for (const q of g.gente) if (q.liv < 4) { v.set(q.corpo.x, q.corpo.y + 1, q.corpo.z).applyMatrix4(g.G.matrixWorld); segna(v.x, v.y, v.z, 'festa ' + q.liv) }
      M.scena.traverseVisible((o) => { if (!o.isMesh || !o.material?.vertexColors || !o.geometry.attributes?.lucido || o.isInstancedMesh) return; const B = o.geometry.boundingSphere ?? (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere); if (B.radius < 2.2) { v.copy(B.center).applyMatrix4(o.matrixWorld); segna(v.x, v.y, v.z, 'folla da ferma') } })
      M.scena.traverseVisible((o) => { if (o.isInstancedMesh && o.geometry.attributes?.lucido && o.count) { const m = o.matrixWorld.clone(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); v.setFromMatrixPosition(m).applyMatrix4(o.matrixWorld); if (m.elements[0] || m.elements[2]) segna(v.x, v.y, v.z, 'folla a istanze') } } })
      return out }
    // il gruppo più fitto entro `raggio`, e da dove si guarda senza niente davanti
    const { Raycaster, Vector3 } = await import('/prove/tre.js'), ritratto = (x, z, raggio, dist, h, solo) => {
      tutti = []; if (solo) for (const n of G.lista) { if (n.vivo && n.g.visible) tutti.push([n.x, n.y + 1, n.z]) } else conta(); const L = tutti.filter((q) => Math.hypot(q[0] - x, q[2] - z) < raggio); tutti = null; if (!L.length) return null; let C = null, m = -1; for (const q of L) { const n = L.filter((p) => Math.hypot(p[0] - q[0], p[2] - q[2]) < 22).length; if (n > m) { m = n; C = q } }
      const V = L.filter((p) => Math.hypot(p[0] - C[0], p[2] - C[2]) < 22).slice(0, 12), ray = new Raycaster(); let meglio = -1, da = null; for (let a = 0; a < 16; a++) { const t = a * Math.PI / 8, X = C[0] + Math.sin(t) * dist, Z = C[2] + Math.cos(t) * dist, o = new Vector3(X, M.altezza(X, Z) + h, Z); let voto = 0; for (const p of V) { const v = new Vector3(...p).sub(o), l = v.length(); ray.set(o, v.normalize()); ray.camera = sc.c; ray.far = l - 0.8; let libero = true; try { libero = !ray.intersectObject(M.scena, true).some((q) => q.object.visible && q.object.material?.visible !== false) } catch { } voto += libero ? 1 : 0 } if (voto > meglio) { meglio = voto; da = [X, Z] } }
      return { da, a: C, gente: m, libere: meglio } }
    window.__q = { ritratto, S, sc, M, G, P, d, dormi, disegna, occhio, sposta, conta, qualita, livello: qualita.livello, F: G.F, foto: (q = 0.92) => sc.r.domElement.toDataURL('image/jpeg', q), info: () => { const r = sc.r.info; r.autoReset = false; r.reset(); disegna(1 / 60); const o = { ...r.render }; r.autoReset = true; return { chiamate: o.calls, triangoli: o.triangles } } }
  }, E.LIVELLO ?? 'ultra')
  console.log('livello', await p.evaluate(() => __q.livello))

  if (vuole('conta')) for (const posto of E.POSTI?.split(',') ?? ['pista', 'fila', 'terrazza', 'paese']) {
    const r = await p.evaluate(async (posto) => {
      const { sc, M, G, P, d, occhio, sposta, conta, foto, info } = __q, alto = (x, z, h) => [x, M.altezza(x, z) + h, z]; let x, z, X, Z, h = 2.2
      if (posto === 'pista') { const Q = G.percorsi, L = G.quanta.punti, voto = (p) => L.reduce((a, q) => a + (Math.hypot(q.x - p.x, q.z - p.z) < 110 ? q.peso : 0), 0), m = L.filter((p) => p.s > 60 && p.s < Q[p.q].lunga - 300).map((p) => [voto(p), p]).sort((a, b) => b[0] - a[0])[0][1], v = Q[m.q]; [x, z] = v.p(m.s); [X, Z] = v.p(m.s + 30) }
      else if (posto === 'fila') { const i = M.impianti.filter((i) => i.tipo !== 'cabinovia').sort((a, b) => (b.posti ?? 0) - (a.posti ?? 0))[0]; X = i.valle[0]; Z = i.valle[1]; x = X - i.ux * 26 + i.uz * 7; z = Z - i.uz * 26 - i.ux * 7 }
      else if (posto === 'terrazza') { const r = P.gruppi.filter((g) => !/paese|sentiero|lago|dentro|banco/.test(g.nome)).map((g) => { g.G.updateWorldMatrix(true, false); const e = g.G.matrixWorld.elements; return { n: g.dati.length, x: e[12], z: e[14], nome: g.nome } }).sort((a, b) => b.n - a.n)[0] ?? { x: M.M.rifugi[0].p[0], z: M.M.rifugi[0].p[1] }; X = r.x; Z = r.z; x = X + 14; z = Z + 20 }
      else { X = 256; Z = -1346; x = X + 12; z = Z + 24 }
      const guarda = () => { const h2 = posto === 'terrazza' ? 5 : h; occhio(alto(x, z, h2), alto(X, Z, 0.8), 46) }; guarda(); await sposta(x, z, Math.atan2(X - x, z - Z), posto === 'pista' ? 40 : 14, guarda)
      const R = __q.ritratto(X, Z, posto === 'pista' ? 260 : posto === 'fila' ? 22 : 90, posto === 'pista' ? 18 : 13, h, posto === 'pista'); if (R && posto !== 'terrazza') { [x, z] = R.da; const g2 = () => occhio(alto(x, z, h), [R.a[0], R.a[1], R.a[2]], 46); const tu = { x, y: M.altezza(x, z), z }; for (let k = 0; k < 90; k++) { g2(); M.aggiorna(sc.c, tu, sc.t += 1 / 60); G.corpi.conMedie?.(G.scena, G.lista, 1 / 60); if (k % 3 === 0) __q.disegna(1 / 60); await __q.dormi(12) } }
      __q.disegna(1 / 60); const c = conta(); await window.salva(posto, foto()); return { posto, gente: R && [R.gente, R.libere], fasce: c, medie: G.corpi.medie && { cucite: G.corpi.medie.di.size, ...G.corpi.medie.conto }, ...info() }
    }, posto).catch((e) => { male++; return { posto, errore: e.message } })
    console.log(JSON.stringify(r)); (tutto.conta ??= []).push(r)
  }

  if (vuole('impianti')) for (const [nome, tipo, capo, da, a] of [['coda-15', 0, 'valle', [4, 2, 20], [-2, 1, 9]], ['coda-6', 0, 'valle', [1.8, 1.7, 13], [-2.4, 1.1, 9]], ['coda-30', 0, 'valle', [10, 3, 36], [-2, 1, 9]], ['sedile', 0, 'valle', [5, 5, -20], [-2.5, 5, -24]], ['addetto', 0, 'valle', [-1, 1.7, 5], [-4.9, 1, .5]], ['cima', 0, 'monte', [6, 2, 14], [-1, 1, 5]], ['cabina-valle', 1, 'valle', [-9, 1.8, 6], [-4, 1.2, 1.5]], ['cabina-linea', 1, 'valle', [3, 6, -24], [-2.5, 6, -33]], ['cabina-monte', 1, 'monte', [10, 1.8, 7], [4, 1.2, 1.5]]]) {
    const r = await p.evaluate(async (nome, tipo, capo, da, a) => {
      const { sc, M, G, d, occhio, sposta, disegna, dormi, foto } = __q, { ALTRI } = await import('/src/gente-media.js'), i = M.impianti.filter((i) => (i.tipo === 'cabinovia') === !!tipo && i.vivi).sort((a, b) => (b.posti ?? 0) - (a.posti ?? 0))[0]; if (!i) return { nome, errore: 'manca impianto' }
      i.sempre = true; const W = i.vivi.base(capo), P = W(...[da[0], da[2]], da[1]), Q = W(...[a[0], a[2]], a[1]), guarda = () => occhio(P.slice(0, 3), Q.slice(0, 3), 46); guarda(); await sposta(P[0], P[2], Math.atan2(Q[0] - P[0], P[2] - Q[2]), 6, guarda)
      const serve = nome === 'sedile' || nome === 'cima' || tipo, tu = { x: P[0], y: M.altezza(P[0], P[2]), z: P[2] }, C = sc.c; let meglio = -1, f = null, chi = null // il momento in cui se ne vedono di più
      for (let k = 0; k < (serve ? 900 : 240); k++) { guarda(); M.aggiorna(sc.c, tu, sc.t += 1 / 30); G.passo(1 / 30, d); if (k % 3 === 0) { disegna(1 / 60); let n = 0; const v = C.position.clone(); for (const q of ALTRI) if (q.vivo && !q.maglie[0].parent.visible) { v.set(q.x, q.y + 1, q.z).project(C); if (Math.abs(v.x) < .85 && Math.abs(v.y) < .8 && v.z < 1) n++ } if (n > meglio) { meglio = n; f = foto(); chi = [...ALTRI].filter((q) => q.vivo).map((q) => q.corpoVero ? 'vero' : q.media?.cop ? 'media' : 'vecchia') } } if (k % 30 === 0) await dormi(8) }
      await window.salva('impianti-' + nome, f); i.sempre = false; const conto = {}; for (const c of chi) conto[c] = (conto[c] ?? 0) + 1; return { nome, impianto: i.nome, visti: meglio, conto, cucite: G.corpi.medie?.di.size }
    }, nome, tipo, capo, da, a).catch((e) => { male++; return { nome, errore: e.message } })
    console.log(JSON.stringify(r)); (tutto.impianti ??= []).push(r)
  }

  // carabinieri (sugli sci e in motoslitta) e chi guida gatto e motoslitta del soccorso: le loro mosse, con la figura di tutti
  if (vuole('impianti')) { const r = await p.evaluate(async () => {
    const { sc, M, G, d, occhio, sposta, disegna, dormi, foto } = __q, Z = __s.S.R.extra.azione, B = Z.carabinieri, Q = G.percorsi.reduce((a, b) => (b.lunga > a.lunga ? b : a)), [x, z] = Q.p(200), [x1, z1] = Q.p(225), l = Math.hypot(x1 - x, z1 - z), ux = (x1 - x) / l, uz = (z1 - z) / l, h = M.altezza(x1, z1), out = {}
    const guarda = () => occhio([x, M.altezza(x, z) + 1.9, z], [x1, h + 1, z1], 30); guarda(); await sposta(x, z, Math.atan2(ux, -uz), 1, guarda); for (const n of G.lista) if (n.vivo) G.spegni(n); B.prepara(); for (let k = 0; k < 600 && !B.pronti; k++) await dormi(100); if (!B.pronti) return { errore: 'forme non pronte' }
    const L = [['sci', 0, 0], ['sci', 5, 0], ['sci', 0, 1], ['moto', 0, 0], ['sci', 9, 0]].map(([tipo, v, e], k) => ({ tipo, v, esercito: !!e, x: x1 - uz * (k - 2) * 2, z: z1 + ux * (k - 2) * 2, yaw: Math.atan2(-ux, -uz) + .5, curva: k === 1 ? .6 : 0, mira: 0, pend: .2 }))
    for (const [nome, spento] of [['prima', true], ['dopo', false]]) { const { MEDIA } = await import('/src/gente-media.js'); void MEDIA; for (let k = 0; k < 200; k++) { guarda(); for (const u of L) { u.vivo = true; B.veste(u, 1 / 30, d) } if (spento) for (const u of L) if (u.f) u.f.nascosta = true; G.passo(1 / 30, d); if (k % 4 === 0) disegna(1 / 60); await dormi(4) } await window.salva('servizio-' + nome, foto()); out[nome] = L.map((u) => u.f?.ossuto ? 'vero' : u.f?.media?.cop ? 'media' : 'vecchia') }
    for (const u of L) B.lascia(u); return out }).catch((e) => { male++; return { errore: e.message } }); console.log(JSON.stringify({ servizio: r })); tutto.servizio = r }

  if (vuole('file')) {
    const r = await p.evaluate(async () => {
      const { sc, M, G, d, F, occhio, sposta, disegna, dormi } = __q, C = G.corpi, di = (n) => F.corporatura(n.i, n.taglia), sc2 = (f) => G.lista.find((n) => !n.panni?.divisa && f(di(n)))
      const chi = [sc2((c) => !c.donna && !c.tavola && !c.bimbo && c.casco), sc2((c) => c.donna && !c.tavola && !c.bimbo), sc2((c) => c.tavola && !c.bimbo), sc2((c) => c.bimbo)].filter(Boolean)
      // un tratto largo e dolce, con settanta metri davanti: in cima alla pista più larga
      const Q = G.percorsi; let v = null, s0 = 0, voto = 1e9; for (const q of Q) for (let s = 30; s < q.lunga - 110; s += 20) { const h = (t) => M.altezza(...q.p(t)), g = [0, 20, 40, 60].map((k) => (h(s + k) - h(s + k + 15)) / 15), [ax, az] = q.p(s), [bx, bz] = q.p(s + 35), [cx, cz] = q.p(s + 70), storta = Math.abs((bx - ax) * (cz - az) - (bz - az) * (cx - ax)) / 70, w = Math.abs(Math.max(...g) - Math.min(...g)) * 60 + storta + Math.max(...g.map(Math.abs)) * 20 - Math.min(8, q.w) * 0.4; if (w < voto) { voto = w; v = q; s0 = s } }
      const [x0, z0] = v.p(s0), [x1, z1] = v.p(s0 + 65), l = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l, guarda = () => occhio([x0, M.altezza(x0, z0) + 1.9, z0], [x1, M.altezza(x1, z1) + 1, z1], 46)
      guarda(); await sposta(x0, z0, Math.atan2(ux, -uz), 1, guarda); for (const n of G.lista) if (n.vivo) G.spegni(n)
      const L = [8, 15, 25, 40, 60], CELLA = [620, 400], FIG = ['vero', 'leggera', ...(C.medie ? ['media'] : [])], tela = document.createElement('canvas'), g = tela.getContext('2d'); tela.width = CELLA[0] * FIG.length; tela.height = CELLA[1] * L.length; g.imageSmoothingQuality = 'high'; const punti = {}
      const posa = (n, k, D) => { const b = (k - (chi.length - 1) / 2) * 1.25, x = x0 + ux * D - uz * b, z = z0 + uz * D + ux * b; G.parte(n, 0, 10, G.livello(n)); Object.assign(n, { vivo: true, giu: 0, fai: 'riposa', vc: 8, v: 8, alto: 0, curva: 0, spinta: 0, plow: 0, frenata: 0, stato: 'scia' }); G.posa(n, x, z, Math.atan2(-ux, -uz) + (k - 1.5) * 0.35); n.g.visible = true; n.g.scale.setScalar(1); n.corpo.scale.x = 1; n.maglie[0].morphTargetInfluences.fill(0); G.muovi(n, [0.55, -0.4, 0.5, 0][k], 0, 0, k === 3 ? 0.4 : 0); n.stoffa = di(n) }
      C.Q.quanti = 14; C.Q.tieni = 20; for (const [k, n] of chi.entries()) { posa(n, k, 8); if (!C.pronti.has(n)) await C.cuci(n); await C.pronti.get(n)?.rifinisci() }
      for (const [r, D] of L.entries()) for (const [c, fig] of FIG.entries()) {
        for (const [k, n] of chi.entries()) { posa(n, k, D); C.medie?.togli(n); if (fig === 'vero') for (let j = 0; j < 40; j++) { C.veste(n, n.stoffa, Math.min(D, C.Q.entra - 1), 1 / 60); C.fine(); if (!n.corpoVero) await dormi(20) } else { C.svesti(n); n.maglie[0].parent.visible = true; if (fig === 'media') { await C.medie.lavoro; await C.medie.cuoci(n) } } }
        const tu = { x: x0, y: d.y, z: z0 }; for (let j = 0; j < 14; j++) { guarda(); M.aggiorna(sc.c, tu, sc.t += 1 / 60); if (fig === 'media') C.conMedie(G.scena, chi, 1 / 30); disegna(1 / 60); await dormi(6) }
        const q = sc.c.position.clone(), a = [x0 + ux * D, z0 + uz * D]; q.set(a[0], M.altezza(...a) + 0.9, a[1]).project(sc.c); const R = sc.r.domElement, px = (q.x * 0.5 + 0.5) * R.width, py = (0.5 - q.y * 0.5) * R.height, m = R.height / (2 * Math.tan(sc.c.fov * Math.PI / 360) * D); punti[D] = +(m * 1.75 * innerHeight / R.height).toFixed(0)
        const w = 4.9 * m, h = w * CELLA[1] / CELLA[0]; disegna(1 / 60); g.drawImage(R, px - w / 2, py - h * 0.52, w, h, c * CELLA[0], r * CELLA[1], ...CELLA); g.fillStyle = '#000a'; g.fillRect(c * CELLA[0], r * CELLA[1], 330, 26); g.fillStyle = '#fff'; g.font = '600 17px sans-serif'; g.fillText(`${D} m · ${fig}${fig === 'vero' ? (chi[0].corpoVero ? (chi[0].corpoVero.L ? ' (medio)' : ' (intero)') : ' MANCA') : ''} · alta ${punti[D]} punti`, c * CELLA[0] + 8, r * CELLA[1] + 19)
      }
      await window.salva('file', tela.toDataURL('image/jpeg', 0.94)); const tri = (g) => ((g.drawRange.count < 1e9 ? g.drawRange.count : g.index.count) / 3) | 0
      return { chi: chi.map((n) => n.i), pista: v.nome, s: s0, punti, tri: chi.map((n) => ({ leggera: n.maglie.map((m) => tri(m.geometry)), corpo: C.pronti.get(n)?.maglie.map((m) => m && tri(m.geometry)) })) }
    }).catch((e) => { male++; return { errore: e.message } }); console.log(JSON.stringify(r)); tutto.file = r
  }
  if (vuole('cambio')) for (const [nome, lontano, apre, quale] of [['occhio', 62, 46, 1], ['tavola', 62, 46, 2], ['cannocchiale', 135, 17, 1], ['mirino', 85, 30, 3]]) {
    const r = await p.evaluate(async (nome, lontano, apre, quale) => {
      const { sc, M, G, d, F, occhio, sposta, disegna, dormi } = __q, C = G.corpi, Q = G.percorsi; let v = null, qi = 0, s1 = 0, voto = 1e9
      for (const [i, q] of Q.entries()) for (let s = lontano + 30; s < q.lunga - 60; s += 20) { const [ax, az] = q.p(s), [bx, bz] = q.p(s - lontano / 2), [cx, cz] = q.p(s - lontano), o = M.altezza(ax, az) + 2, c = M.altezza(cx, cz), copre = Math.max(0, ...[.1, .2, .3, .4, .5, .6, .7, .8, .9, .96].map((k) => M.altezza(ax + (cx - ax) * k, az + (cz - az) * k) + .4 - (o + (c - o) * k))) * 60, storta = Math.abs((bx - ax) * (cz - az) - (bz - az) * (cx - ax)) / lontano, w = copre + storta * 2 + Math.max(0, (c - o) / lontano - .3) * 60 - Math.min(8, q.w) * .3; if (w < voto) { voto = w; v = q; qi = i; s1 = s } }
      const [x0, z0] = v.p(s1), [x1, z1] = v.p(s1 - lontano), l = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l; let n = null; const guarda = () => occhio([x0, M.altezza(x0, z0) + 2, z0], n ? [n.x, n.y + .9, n.z] : [x1, M.altezza(x1, z1) + 1, z1], apre)
      guarda(); await sposta(x0, z0, Math.atan2(ux, -uz), 1, guarda); for (const m of G.lista) if (m.vivo) G.spegni(m)
      const di = (m) => F.corporatura(m.i, m.taglia), adatta = [(c) => !c.tavola && !c.bimbo, (c) => !c.tavola && !c.donna && !c.bimbo, (c) => c.tavola && !c.bimbo, (c) => !c.tavola && c.donna && !c.bimbo][quale]; n = G.lista.find((m) => !m.panni?.divisa && adatta(di(m))); G.parte(n, qi, s1 - lontano, G.livello(n)); n.vivo = true; if (C.medie) C.medie.togli(n); n.stoffa = di(n); if (!C.pronti.has(n)) { while (C.lavoro) await dormi(20); await C.cuci(n) }
      const foto = [], passi = []; const tu = { x: x0, y: d.y, z: z0 }; let prima = ''
      for (let f = 0; f < 330; f++) { G.passo(1 / 30, d); for (const m of G.lista) if (m !== n && m.vivo) G.spegni(m); if (!n.vivo) break; guarda(); M.aggiorna(sc.c, tu, sc.t += 1 / 30); disegna(1 / 30); const o = n.corpoVero, D = Math.hypot(n.x - x0, n.z - z0), fig = o ? o.copre >= 1 ? 'vero' : `${n.media?.cop ? 'media' : 'leggera'}+vero` : n.maglie[0].parent.visible ? n.media?.cop ? 'leggera+media' : 'leggera' : 'media'
        if (fig.includes('+') && !prima.includes('+')) passi.push([f, fig, +D.toFixed(1)]); prima = fig // il ritaglio prima di ogni pausa: dopo, il disegno non c'è più
        if (f % 3 === 0) { const R = sc.r.domElement, m = R.height / (2 * Math.tan(apre * Math.PI / 360) * Math.max(3, D)), w = 1.9 * m, h = w * 330 / 230, t = document.createElement('canvas'); t.width = 230; t.height = 330; const g = t.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(R, R.width / 2 - w / 2, R.height / 2 - h / 2, w, h, 0, 0, 230, 330); g.fillStyle = '#000a'; g.fillRect(0, 0, 150, 20); g.fillStyle = '#fff'; g.font = '600 12px sans-serif'; g.fillText(`${D.toFixed(0)} m ${fig}`, 5, 14); foto.push([f, t]) } await dormi(4)
        if (D < 14 || passi.length > 1 && f > passi.at(-1)[0] + 40 && fig === 'vero') break }
      for (const [k, [da, fig]] of passi.entries()) { const X = foto.filter(([f]) => f >= da - 31 && f <= da + 32).slice(0, 22), t = document.createElement('canvas'); t.width = 230 * 11; t.height = 660; const g = t.getContext('2d'); X.forEach(([, q], j) => g.drawImage(q, j % 11 * 230, (j / 11 | 0) * 330)); await window.salva(`cambio-${nome}-${k}`, t.toDataURL('image/jpeg', .94)) }
      return { nome, pista: v.nome, chi: n.i, passi, fotogrammi: foto.length }
    }, nome, lontano, apre, quale).catch((e) => { male++; return { nome, errore: e.stack.slice(0, 500) } }); console.log(JSON.stringify(r)); (tutto.cambio ??= []).push(r)
  }

  if (vuole('costo')) {
    const r = await p.evaluate(async () => {
      const { sc, M, G, d, F, occhio, sposta, disegna, dormi, info } = __q, C = G.corpi, gl = sc.r.getContext(), uno = new Uint8Array(4), med = (L) => +[...L].sort((a, b) => a - b)[L.length >> 1].toFixed(2), out = []
      const Q = G.percorsi, v = [...Q].sort((a, b) => b.w - a.w)[0], s0 = Math.min(200, v.lunga * .3), [x0, z0] = v.p(s0), [x1, z1] = v.p(s0 + 60), l = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l, guarda = () => occhio([x0, M.altezza(x0, z0) + 4, z0], [x1, M.altezza(x1, z1) + 1, z1], 46)
      guarda(); await sposta(x0, z0, Math.atan2(ux, -uz), 1, guarda); for (const n of G.lista) if (n.vivo) G.spegni(n); while (G.lista.length < 150) G.aggiungi('solo')
      const L = G.lista.slice(0, 150); for (const [k, n] of L.entries()) { const D = 9 + 100 * (k * .618 % 1), b = D * .36 * ((k * .7548 % 1) * 2 - 1), x = x0 + ux * D - uz * b, z = z0 + uz * D + ux * b; G.parte(n, 0, 10, G.livello(n)); Object.assign(n, { vivo: true, giu: 0, vc: 8, v: 8, alto: 0, stato: 'scia', stoffa: F.corporatura(n.i, n.taglia) }); G.posa(n, x, z, k); n.g.visible = true; n.g.scale.setScalar(1); n.maglie[0].morphTargetInfluences.fill(0) }
      let cuci = 0; if (C.medie) for (const n of L) if (!n.media) { const t = performance.now(); await C.medie.lavoro; if (!n.media) await C.medie.cuoci(n); cuci += performance.now() - t }
      for (const quanti of [0, 50, 100, 150]) for (const fig of ['leggera', ...(C.medie ? ['media'] : [])]) {
        const X = L.slice(0, quanti); for (const [k, n] of L.entries()) { n.vivo = n.g.visible = k < quanti; n.maglie[0].parent.visible = true; for (const m of n.maglie) m.castShadow = Math.hypot(n.x - x0, n.z - z0) < 45; if (n.media) { n.media.cop = 0; n.media.mix = 1; n.media.quando = -1 } }
        const conti = [], cpu = [], tot = []; for (let f = 0; f < 90; f++) { guarda(); M.aggiorna(sc.c, { x: x0, y: d.y, z: z0 }, sc.t += 1 / 60); for (const [k, n] of X.entries()) G.muovi(n, Math.sin(f * .05 + k), 0, 0, 0); const t0 = performance.now(); if (fig === 'media') C.conMedie(G.scena, X, 1 / 60); const t1 = performance.now(); disegna(1 / 60); const t2 = performance.now(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, uno); if (f > 25) { conti.push(t1 - t0); cpu.push(t2 - t0); tot.push(performance.now() - t0) } if (f % 8 === 0) await dormi(1) }
        const i = info(); out.push({ quanti, fig, conti: med(conti), processore: med(cpu), totale: med(tot), chiamate: i.chiamate, triangoli: i.triangoli, ...(fig === 'media' && { medie: { ...C.medie.conto } }) }); if (quanti === 150) await window.salva('costo-' + fig, __q.foto()) }
      // la partita intera: cento persone, coi corpi veri che entrano a 26 o a 40 metri, due volte ciascuno
      if (C.medie) { const X = L.slice(0, 100), prima = C.Q.entra; for (const [k, n] of L.entries()) { n.vivo = n.g.visible = k < 100; if (n.media) { n.media.mix = 1; n.media.quando = -1 } }
        const giro = (f) => { guarda(); M.aggiorna(sc.c, { x: x0, y: d.y, z: z0 }, sc.t += 1 / 60); const t0 = performance.now(); for (const [k, n] of X.entries()) { G.muovi(n, Math.sin(f * .05 + k), 0, 0, 0); C.veste(n, n.stoffa, Math.hypot(n.x - x0, n.z - z0), 1 / 60) } C.conMedie(G.scena, X, 1 / 60); C.fine(); const t1 = performance.now(); disegna(1 / 60); const t2 = performance.now(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, uno); return [t1 - t0, t2 - t0, performance.now() - t0] }
        for (const entra of [40, 26, 40, 26]) { C.Q.entra = entra; let pari = 0, usati = -1; for (let f = 0; f < 900 && pari < 60; f++) { giro(f); await dormi(4); if (C.usati === usati && !C.lavoro) pari++; else pari = 0; usati = C.usati } const T = []; for (let f = 0; f < 90; f++) { T.push(giro(f)); if (f % 8 === 0) await dormi(1) } const i = info(); out.push({ quanti: 100, entra, corpi: C.usati, conti: med(T.map((t) => t[0])), processore: med(T.map((t) => t[1])), totale: med(T.map((t) => t[2])), chiamate: i.chiamate, triangoli: i.triangoli }) } C.Q.entra = prima }
      return { mb: C.medie?.mb, cuciUna: cuci / 150, prove: out }
    }).catch((e) => { male++; return { errore: e.stack } }); console.log(JSON.stringify(r)); tutto.costo = r
  }
  writeFileSync(`${dir}/distanza-${versione}.json`, JSON.stringify(tutto, null, 1))
} catch (e) { male++; console.error(e) } finally { await b.close() }
process.exit(male ? 1 : 0)
