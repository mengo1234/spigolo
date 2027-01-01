// Chi guida, dentro il gioco vero: PORTA=5410 USCITE=… node prove/ferma-partita.mjs [auto gatto slitta costo]
// Auto in marcia in paese, gatto e motoslitta col loro autista, da 2, 5 e 15 metri; costo: con e senza conducenti, a coppie alternate nello stesso istante, e i ms di processore delle pose.
// L'avvio e gli aiuti sono quelli di prove/spigolo-furto-auto.mjs.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
const E = process.env, parti = process.argv.slice(2).length ? process.argv.slice(2) : ['auto', 'gatto', 'slitta'], cartella = `${E.USCITE ?? 'prove/uscite/spigolo'}/ferma-partita`, t0 = Date.now(), errori = [], T_ = {}; mkdirSync(cartella, { recursive: true })
if (parti.length > 1) { const male = parti.map((n) => { let e = 1; for (const liv of n === 'senza' ? ['ultra', 'ultra'] : [E.LIVELLO ?? 'ultra', 'ultra', 'alta']) if (e) { console.log('—', n, liv); e = spawnSync(process.execPath, [process.argv[1], n], { stdio: 'inherit', env: { ...E, LIVELLO: liv }, timeout: 15 * 60e3 }).status ?? 1 } return e }); console.log('partita:', parti.map((n, i) => n + ' ' + (male[i] ? 'ROSSA' : 'bene')).join(', ')); process.exit(male.some((m, i) => m && parti[i] !== 'senza') ? 1 : 0) } // senza: la stessa scena senza conducenti veri, per sapere se la scheda cade lo stesso; un browser per parte: se una perde la scheda le altre no
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 800000, args: ['--no-sandbox', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); p.setDefaultTimeout(240000); p.setDefaultNavigationTimeout(240000); await p.setViewport({ width: +(E.L ?? 1280), height: +(E.A ?? 800) })
  p.on('pageerror', (e) => errori.push(String(e.stack ?? e.message).slice(0, 500))); p.on('console', (m) => { if (/GL_INVALID|shader error|VALIDATE_STATUS|\[(macchine|auto|persone)\]|^CICLO/i.test(m.text())) errori.push(m.text().slice(0, 500)) })
  await p.evaluateOnNewDocument(() => { let s = 127; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => { if (f.name === 'ciclo') { window.__ciclo = f; if (window.__fermo) return 0 } return raf(f) } })
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`); await p.waitForFunction('document.body.dataset.vivo')
  await p.evaluate((livello) => { try { __s.io.attrezzo = 'sci' } catch { /* versione vecchia */ } __s.scena.scegli(livello); __s.scena.bloccaQualita = true; document.querySelector('#aperta').click() }, E.LIVELLO ?? 'ultra')
  await p.waitForFunction("document.body.dataset.schermo === 'scelta'"); await p.evaluate(() => { [...document.querySelectorAll('.pezzo')][1].click(); setTimeout(() => document.querySelector('.via-s').click(), 300) })
  await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.gente?.pronti && !document.body.classList.contains('sipario')"); console.log(`avvio ${((Date.now() - t0) / 1000).toFixed(0)} s`)
  await p.evaluate(async () => {
    const S = __s.S, sc = __s.scena, M = sc.ap, d = S.d, X = S.R.extra; S.passi = null; window.__fermo = true; await new Promise((r) => setTimeout(r, 150)); try { X.gare.tregua = X.giochi.percorsi.tregua = 1e9; if (X.vivi) X.vivi.tregua = 1e9 } catch { /* non c'è */ }
    M.cielo.ora(11, 0); M.cielo.meteo('sereno', 0); document.body.classList.add('fotografia'); const Z = M.mezzi, V3 = sc.c.position.constructor, T = window.T = { S, sc, M, d, Z, X, c: { gas: 0, sterzo: 0, freno: false }, fissa: null, avvisi: [] }; let ora = performance.now() + 100
    const pilota = Z.passo.bind(Z); Z.passo = (dt, m) => { Object.assign(Z.c, T.c); Z.letto = true; return pilota(dt, m) }
    const guarda = sc.c.lookAt.bind(sc.c); sc.c.lookAt = (...a) => { if (!T.fissa) return guarda(...a); sc.c.position.set(...T.fissa.da); sc.c.up.set(0, 1, 0); if (sc.c.fov !== T.fissa.fov) { sc.c.fov = T.fissa.fov; sc.c.updateProjectionMatrix() } guarda(...T.fissa.a) }
    T.passo = () => { ora += 1000 / 30; try { __ciclo(ora) } catch (e) { if (!T.rotto) { T.rotto = 1; console.error('CICLO ' + e.stack) } } }
    T.muto = async (n, basta, attesa = 0, ogni = 0) => { const q = sc.disegna, vero = q.bind(sc); let i = 0; sc.disegna = (...a) => { if (ogni && i % ogni === 0) vero(...a) } /* ogni tanto si disegna davvero: i materiali nuovi si preparano solo così */; try { for (; i < n; i++) { T.passo(); if (attesa || i % 3 === 0) await new Promise((r) => setTimeout(r, attesa)); if (basta?.(i)) return i } } finally { sc.disegna = q } return n }
    T.metti = (x, z, r) => { d.caduta = null; S.giro.vai(x, z, r); d.v = 0; sc.salta = true; sc.trAp?.azzera(); M.prepara(x, z) }
    T.usa = () => Z.tasti({ x: 0, y: 0 }, new Set(['usa']), new Set(), new Set()); T.lascia = () => Z.tasti({ x: 0, y: 0 }, new Set(), new Set(), new Set())
    // i fogli: nove fotogrammi ciascuno
    const CW = 640, CH = 400; T.fogli = {}; T.foglio = (nome, testo) => { let f = T.fogli[nome]; if (!f || f.n === 9) { const k = document.createElement('canvas'); k.width = CW * 3; k.height = CH * 3; f = T.fogli[nome] = { k, c: k.getContext('2d'), n: 0, tutti: [...(f?.tutti ?? [])] }; f.tutti.push(k) } const x = f.n % 3 * CW, y = Math.floor(f.n / 3) * CH; f.c.drawImage(sc.r.domElement, x, y, CW, CH); f.c.fillStyle = '#000a'; f.c.fillRect(x, y, 210, 26); f.c.fillStyle = '#fff'; f.c.font = '600 17px sans-serif'; f.c.fillText(testo, x + 8, y + 19); f.n++ }
    T.nera = () => { const k = document.createElement('canvas'); k.width = 32; k.height = 18; const x = k.getContext('2d'); x.drawImage(sc.r.domElement, 0, 0, 32, 18); const v = x.getImageData(0, 0, 32, 18).data; let luce = 0; for (let i = 0; i < v.length; i += 4) luce = Math.max(luce, v[i], v[i + 1], v[i + 2]); return luce < 24 || sc.r.getContext().isContextLost() }
    T.jpg = () => sc.r.domElement.toDataURL('image/jpeg', 0.92)
    T.camera = (m, da, a, fov) => { if (!da) { T.fissa = null; return } const w = (q) => new V3(...q).applyMatrix4(m).toArray(), A = w(da); A[1] = Math.max(A[1], M.altezza(A[0], A[2]) + 0.5); T.fissa = { da: A, a: w(a), fov }; sc.c.lookAt(...T.fissa.a); sc.c.updateMatrixWorld() }
    /** Una foto da una camera fissa senza far passare il tempo. */
    T.scatta = (m, da, a, fov) => { const c = sc.c, P = c.position.clone(), Q = c.quaternion.clone(), f = c.fov; T.camera(m, da, a, fov); sc.disegna(0); T.fissa = null; c.position.copy(P); c.quaternion.copy(Q); c.fov = f; c.updateProjectionMatrix(); c.updateMatrixWorld() }
  })
  const salva = (n, j) => writeFileSync(`${cartella}/${n}.jpg`, Buffer.from(j.split(',')[1], 'base64'))
  await p.evaluate(async () => {
    const { M, sc, d, Z } = T, V3 = sc.c.position.constructor; T.persone = () => M.paese.conducenti?.gruppo?.gente.filter((q) => q.auto) ?? []; T.inPaese = async () => { T.metti(256, -1340, 0); await T.muto(400, () => M.paese.macchine.modelli && M.paese.traffico.tratti.length, 20) }
    /** La camera segue il mezzo per qualche quadro, così livelli e trame si assestano, poi scatta. da: verso di chi guarda. */
    T.segue = async (mat, occhi, da, D, fov, passi = 50) => { const l = Math.hypot(...da); for (let i = 0; i < passi; i++) { const m = mat(); if (!m) return null; T.camera(m, occhi.map((v, k) => v + da[k] / l * D), occhi, fov); d.v = 0; T.passo(); if (i % 2 === 0) await new Promise((r) => setTimeout(r, 12)) } const m = mat(); if (!m) return null; T.camera(m, occhi.map((v, k) => v + da[k] / l * D), occhi, fov); sc.disegna(0); const j = T.nera() ? null : T.jpg(); return j }
    /** Sei auto piene di gente vera su un pezzo di strada del paese, sempre le stesse; altro traffico niente. */
    T.sei = () => { const tr = M.paese.traffico, mac = M.paese.macchine; tr.nasci = () => {}; tr.auto.length = 0; let meglio = null
      tr.tratti.forEach((t, i) => { if (!t.viva || t.stretta) return; for (let k = 30; k < t.P.length - 40; k += 3) { const q = tr.corsia(i, k, 1), l = Math.hypot(q.x - 256, q.z + 1346); if (l < 250 && (!meglio || l < meglio.l)) meglio = { i, k, l } } }); if (!meglio) return 'nessuna strada'
      for (let n = 0; n < 6; n++) { const verso = n % 2 ? -1 : 1, seme = 5005 + n * 13, posa = Object.assign(mac.nuova(seme, { k: n % 5, tinta: 0x35506e }), { s: 0.62, chi: [1, 4], neve: 0 }), c = { i: meglio.i, k: meglio.k + ((n >> 1) - 1) * 9, verso, F: [], s: 8, v: 0, giro: 0, sterzo: 0, seme, posa, brio: 0, fermo: 0 }; tr.punto(c, tr.corsia(c.i, c.k, verso)); tr.allunga(c); tr.metti(c, 0); tr.auto.push(c) }
      { const q = tr.corsia(meglio.i, meglio.k, 1); T.metti(q.x - q.tz * 6, q.z + q.tx * 6, 0) } return null }
    /** Aspetta, disegnando davvero ogni quadro, che la guardia abbia pronte le carrozzerie delle sei auto; dice quanti quadri e che cosa restava in fila. */
    T.pronte = async (max = 1500) => { const mac = M.paese.macchine, G = sc.guardia, L = M.paese.traffico.auto, si = () => L.map((c) => mac.carrozza(mac.maglie[c.posa.k][0])), conta = () => [G.fila.length, G.corso.length, G.dopo.length], prima = conta(), t = performance.now(), n = await T.muto(max, () => L.length && si().every(Boolean), 4, 1); return { quadri: n, s: Math.round((performance.now() - t) / 1000), auto: L.length, carrozzerie: si(), fila: [prima, conta()], persa: !!G.persa, caduta: sc.r.getContext().isContextLost() } }
    T.libera = () => { T.fissa = null }; void V3; void Z
    /** Conta i quadri in cui un'auto in marcia vicina non ha ancora la carrozzeria, e quelli in cui nonostante questo restano seduti dei pupazzi, dei vetri o delle ruote. */
    T.spia = () => { const mac = M.paese.macchine, vero = mac.muovi.bind(mac), C = (T.conta = { quadri: 0, senzaCarrozzeria: 0, resti: 0 }); mac.muovi = (L, x, z) => { vero(L, x, z); const V = L.filter((p) => Math.hypot(p.x - x, p.z - z) < 22); if (!V.length || !mac.maglie) return; C.quadri++; const no = V.filter((p) => !mac.carrozza(mac.maglie[p.k][mac.livello(Math.hypot(p.x - x, p.z - z))])); if (!no.length) return; C.senzaCarrozzeria++
      const seduti = mac.gente.reduce((n, o) => n + (o?.isMesh && o.visible ? o.count : 0), 0), posti = L.filter((p) => !no.includes(p)).reduce((n, p) => n + 1 + (p.chi[1] > 0), 0); const vetri = no.some((p) => { const o = mac.maglie[p.k][mac.livello(Math.hypot(p.x - x, p.z - z))]; return o.visible && o.geometry.groups[1]?.count > 0 }); if (seduti > posti || vetri || no.some((p) => p.vere)) C.resti++ } }
  })
  for (const n of parti) {
    const r = await p.evaluate(async (n) => {
      const { M, S, sc, d, Z } = T, foto = {}, ESCE = { foto }
      if (n === 'senza') { // le stesse auto e le stesse camere, coi pupazzi di prima
        await T.inPaese(); const C = M.paese.conducenti; C.passo = () => {}; { const e = T.sei(); if (e) return { errore: e } } ESCE.attesa = await T.pronte(); await T.muto(110, null, 12, 5); const L = M.paese.traffico.auto
        for (const giro of [0, 1, 2]) for (const D of [2, 5, 15]) { const c = L[giro % L.length], S_ = C.mis(M.paese.macchine.modelli[c.posa.k]).siede; d.x = c.posa.x + 7; d.z = c.posa.z + 7; foto[`senza-${giro}-${D}`] = await T.segue(() => c.posa.m, [S_.o, S_.y + 0.45, S_.z], [0.75, 0.16, 0.66], D, D > 9 ? 22 : 40) } T.libera(); return ESCE
      }
      if (n === 'auto') {
        await T.inPaese(); const C = () => M.paese.conducenti, pronte = () => T.persone().filter((q) => q.posto === 's' && q.liv < 4)
        { const e = T.sei(); if (e) return { errore: e } } T.spia(); ESCE.attesa = await T.pronte(); ESCE.passi = await T.muto(700, () => pronte().length >= 3 && T.persone().every((q) => q.liv > 1 || q.maglie[q.liv]), 12, 5); ESCE.persone = T.persone().length; ESCE.carrozzerie = [...C().viste?.values() ?? []]
        for (const giro of [0, 1, 2]) for (const D of [2, 5, 15]) { await T.muto(300, () => pronte().length >= 3, 12, 2); const L = pronte().filter((q) => Math.abs(q.auto.v ?? 0) > 0.5).sort((a, b) => a.dist - b.dist), q = L[giro % Math.max(1, L.length)] ?? pronte()[0]; if (!q) { ESCE.manca = 'nessuno al volante'; continue } const c = q.auto, S_ = q.S.M.siede; d.x = c.posa.x + 7; d.z = c.posa.z + 7
          foto[`auto-${giro}-${D}`] = await T.segue(() => c.posa.m, [S_.o, S_.y + 0.45, S_.z], [0.75, 0.16, 0.66], D, D > 9 ? 22 : 40); (ESCE.visti ??= []).push([giro, D, q.d.tipo + q.seme, q.auto === c ? 'liv ' + q.liv : 'sceso', 'carrozzeria ' + C().viste?.get(M.paese.macchine.maglie[c.posa.k][M.paese.macchine.livello(Math.hypot(c.posa.x - d.x, c.posa.z - d.z))]), +(c.v ?? 0).toFixed(1)]) }
        ESCE.conti = { ...C().conti }; ESCE.carrozzerieInRitardo = T.conta; T.libera(); return ESCE
      }
      if (n === 'gatto' || n === 'slitta') {
        await T.muto(30); const q = Z.lista.find((q) => q.T.di === n && !q.preso && q.guidato) ?? Z.lista.find((q) => q.T.di === n && !q.preso); if (!q) return { errore: 'nessun mezzo ' + n, c: Z.lista.map((q) => q.T.di) }
        Z.sveglia(q); if (!q.guidato) { const o = S.gente.percorsi.filter((o) => o.lunga > 500)[0], [x, z] = o.p(200), [u, w] = o.p(206); q.f.metti(x, z, Math.atan2(u - x, z - w), 0) } q.guidato = true
        const x = q.f?.x ?? q.x, z = q.f?.z ?? q.z; T.metti(x + 9, z + 9, 0); await T.muto(700, () => q.chi?.p && q.chi.gruppo.pronto && q.chi.p.maglie[1], 12, 6); const A = q.chi; if (!A?.p) return { errore: 'autista mai arrivato ' + JSON.stringify({ nome: q.nome, guidato: q.guidato, preso: !!q.preso, telaio: !!q.visto?.telaio, chi: !!A, gruppo: A && { pronto: A.gruppo.pronto, monta: !!A.gruppo.monta }, lista: Z.autisti.lista.map((o) => o.di), da: Math.round(Math.hypot(d.x - (q.f?.x ?? q.x), d.z - (q.f?.z ?? q.z))) }) }
        const g = q.visto.telaio, P = A.p.corpo.posa, testa = [0, n === 'gatto' ? 2.25 : 1.35, n === 'gatto' ? 0.45 : -0.05]; void P
        for (const D of [2, 5, 15]) { foto[`${n}-${D}`] = await T.segue(() => { g.updateWorldMatrix(true, false); return g.matrixWorld }, testa, n === 'gatto' ? [0.35, -0.06, 1] : [0.8, 0.2, 0.75], D === 2 && n === 'gatto' ? 1.15 : D, D > 9 ? 22 : 45); (ESCE.visti ??= []).push([D, 'liv ' + A.p.liv]) }
        T.libera(); return ESCE
      }
      // costo: il momento di traffico più pieno, poi lo stesso istante con e senza
      await T.inPaese(); { const e = T.sei(); if (e) return { errore: e } } ESCE.attesa = await T.pronte(600); await T.muto(900, () => T.persone().length >= 9 && T.persone().every((q) => q.liv > 1 || q.maglie[q.liv]), 12, 6); const C = M.paese.conducenti, g = C.gruppo; if (!g) return { errore: 'nessun conducente' }; const P = M.persone, gl = sc.r.getContext(), px = new Uint8Array(4), leggi = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px), ora = () => performance.now(), I = sc.r.info, ordina = (L) => [...L].sort((a, b) => a - b), quarti = (L) => { const l = ordina(L); return [l.length >> 2, l.length >> 1, (l.length * 3) >> 2].map((i) => +l[i].toFixed(2)) }, casi = {}
      const caso = async (nome) => {
        const L = T.persone(), cint = C.cinture.o.visible, metti = (si) => { C.palco.visible = si; C.cinture.o.visible = si && cint }, tempo = (si) => { metti(si); sc.disegna(0); leggi(); const a = ora(); for (let k = 0; k < 3; k++) sc.disegna(0); leggi(); return (ora() - a) / 3 }, conta = (si) => { metti(si); I.autoReset = false; I.reset(); sc.disegna(0); I.autoReset = true; return [I.render.calls, I.render.triangles] }
        const c1 = conta(true); foto['costo-' + nome] = T.jpg(); const c0 = conta(false), D = [], F = []; for (let k = 0; k < 60; k++) { const a = k & 1, x = tempo(!a), y = tempo(!!a); D.push(a ? y - x : x - y); F.push(a ? y : x); if (k % 5 === 0) await new Promise((r) => setTimeout(r, 1)) } metti(true)
        casi[nome] = { persone: L.length, livelli: [0, 1, 2, 3].map((l) => L.filter((q) => q.liv === l).length), distanze: ordina(L.map((q) => q.dist)).map((v) => +v.toFixed(0)), 'ms in più': quarti(D), 'ms del quadro': quarti(F)[1], chiamate: c1[0] - c0[0], triangoli: c1[1] - c0[1] }
      }
      const muovi = P.muovi.bind(P), passo = C.passo.bind(C); let cpu = 0; const CPU = []; P.muovi = (p, ...a) => { if (p.gruppo !== g) return muovi(p, ...a); const t = ora(); muovi(p, ...a); cpu += ora() - t }; C.passo = (...a) => { const t = ora(); passo(...a); cpu += ora() - t }
      await caso('dove-capita'); for (let i = 0; i < 90; i++) { cpu = 0; T.passo(); CPU.push(cpu); if (i % 10 === 0) await new Promise((r) => setTimeout(r, 0)) } ESCE.processore = quarti(CPU)
      const piu = T.persone().filter((q) => q.posto === 's').sort((a, b) => a.dist - b.dist)[0]; if (piu) for (const D of [3, 8, 18]) { const c = piu.auto, s = piu.S.M.siede; if (!await T.segue(() => (piu.auto === c ? c.posa.m : null), [s.o, s.y + 0.45, s.z], [0.75, 0.16, 0.66], D, 46)) break; await caso('a-' + D + '-metri') }
      T.libera(); return { ...ESCE, casi }
    }, n).catch((e) => ({ errore: String(e.stack ?? e).slice(0, 500) }))
    for (const [k, j] of Object.entries(r.foto ?? {})) if (j) salva(k, j); else errori.push('foto mancata: ' + k); delete r.foto; T_[n] = r; if (r.errore || r.manca) errori.push(`${n}: ${r.errore ?? r.manca}`); console.log(n, JSON.stringify(r), `${((Date.now() - t0) / 1000).toFixed(0)} s`)
  }
} catch (e) { errori.push(String(e.stack ?? e).slice(0, 600)) } finally { await b.close() }
writeFileSync(`${cartella}/misure.json`, JSON.stringify({ ...T_, errori }, null, 1)); if (errori.length) { console.error('ERRORI\n' + [...new Set(errori)].slice(0, 12).join('\n')); process.exit(1) } console.log('zero errori')
