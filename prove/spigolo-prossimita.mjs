// Una persona adulta del paese, alla stazione, e tu che le vai vicino: nel gioco vero, a passo fisso, stessa persona, stesso posto, stessa camera e stessa luce prima e dopo.
// PORTA=5410 USCITE=cartella node prove/spigolo-prossimita.mjs prima|dopo [filtro delle scene]      (server acceso; CHROME, ANGOLO, LIVELLO come le altre)
// Lascia prossimita-<versione>-<scena>-NN.jpg (uno ogni mezzo secondo) e prossimita-<versione>.json con le misure. Sulla versione vecchia annota ciò che manca e va avanti.
// Se persone.js non ha ancora l'aggancio, «dopo» lo mette da qui, solo in questa pagina, e lo scrive nel registro: così si vede la scena prima di toccare il file altrui.
import { mkdirSync, writeFileSync } from 'node:fs'
import puppeteer from 'puppeteer-core'
const E = process.env, versione = process.argv[2] === 'prima' ? 'prima' : 'dopo', filtro = new RegExp(process.argv[3] ?? '.'), dir = E.USCITE ?? 'prove/uscite/spigolo'; mkdirSync(dir, { recursive: true })
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox', '--autoplay-policy=no-user-gesture-required'] })
let male = 0; const dico = (si, che, d = '') => { if (!si) male++; console.log(`${si ? 'ok ' : 'NO '} ${che}${d ? ' · ' + d : ''}`) }, nota = (...a) => console.log('   ', ...a), tutto = { versione, scene: {} }
try {
  const p = await b.newPage(); await p.evaluateOnNewDocument((l) => { if (l) window.__gente = l; let s = 20261228; window.__semina = (n) => { s = n >>> 0 }; Math.random = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296 }, E.LIVELLO ?? '')
  await p.setViewport({ width: +(E.L ?? 960), height: +(E.A ?? 600) }); p.on('pageerror', (e) => { male++; console.log('ERR', (e.stack ?? e.message).split('\n').slice(0, 4).join(' | ')) })
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`); await p.waitForFunction('window.__s?.scena && document.body.dataset.vivo', { timeout: 180000 })
  await p.evaluate(() => { __s.scena.bloccaQualita = true; document.getElementById('giretto').click() }); await p.waitForFunction("document.body.dataset.schermo === 'sci'", { timeout: 240000 })
  await p.addStyleTag({ content: 'body > *:not(canvas):not(:has(canvas)) { visibility: hidden !important } .schermo, .schermo * { visibility: hidden !important }' })

  const info = await p.evaluate(async (versione) => {
    const S = __s.S, sc = __s.scena, M = sc.ap, dormi = (ms) => new Promise((r) => setTimeout(r, ms)), C = [256, -1346]; S.fase = 'foto'; sc.passo = () => {}; const P = M.persone, out = { note: [] }
    P.fretta = true; if (M.cielo) { M.cielo.auto = false; M.cielo.ora?.(11.5); M.cielo.meteo?.('sereno') }
    const y = M.altezza(...C), via = { x: C[0], y, z: C[1] + 30 }; sc.c.position.set(C[0] + 6, y + 3, C[1] + 8); sc.c.lookAt(C[0], y + 1, C[1]); sc.c.updateMatrixWorld(); M.prepara(...C); await M.pronto; M.prepara(...C)
    let g = null; for (let k = 0; k < 4000; k++) { M.aggiorna(sc.c, via, sc.t += 1 / 30); g = P.gruppi.find((g) => g.nome === 'paese'); if (g?.pronto) break; await dormi(k % 5 ? 0 : 15) }
    if (!g?.pronto) return { ...out, errore: 'la gente del paese non arriva' }
    const V = M.paese.gente; for (let k = 0; k < 400; k++) { M.aggiorna(sc.c, via, sc.t += 1 / 30); if (k % 20 === 0) await dormi(5) }
    let Pr = null; const sorgente = await fetch('/src/persone.js').then((r) => r.text()), dentro = /\.recita\(this, p, dt\)/.test(sorgente); if (versione === 'dopo') { try { Pr = await import('/src/prossimita.js') } catch (e) { out.note.push('manca src/prossimita.js: ' + e.message) } }
    out.aggancio = dentro ? 'già in persone.js' : Pr ? 'messo dalla prova' : 'assente'
    if (Pr && !dentro) { const N = Object.getPrototypeOf(P), era = N.vive; N.vive = function (p, dt) { if (!p.d.recita || p.allarme || p.rientra > 0 || p.rif.stato !== 'festa') return era.call(this, p, dt); p.saluta = 0; Pr.recita(this, p, dt) } }
    if (Pr) Pr.TRACCIA.attiva = true
    // il posto: piano, sgombro per sei metri attorno, il più vicino alla piazza; la strada di chi cammina va lungo x
    const tipo = (x, z) => V.P.tipo(x, z), buono = (x, z) => { for (let u = -7; u <= 7; u++) for (let w = -2; w <= 7; w++) { const t = tipo(x + u, z + w); if (t === 0 || t === 2 || t === 3 || Math.abs(M.altezza(x + u, z + w) - M.altezza(x, z)) > 0.9 || M.paese.macchine?.urto?.(x + u, z + w)) return false } return true }
    let Q = null, voto = 1e9; for (let u = -40; u <= 60; u++) for (let w = -24; w <= 24; w++) { const d = Math.hypot(u, w); if (d < voto && buono(C[0] + u, C[1] + w)) { voto = d; Q = [C[0] + u, C[1] + w] } } if (!Q) { Q = C; out.note.push('nessuno spiazzo del tutto libero: si usa la piazza') }
    const p = g.gente.find((p) => p.d.ruolo === 'attesa' && !p.rif.bambino && !/^nonn/.test(p.d.tipo) && !g.gente.some((q) => q.d.capo === g.gente.indexOf(p))) ?? g.gente.find((p) => !p.rif.bambino && p.d.capo === undefined)
    for (const q of g.gente) if (q !== p) { q.rif.stato = 'via'; q.d.assente = () => true } // sola, per confrontare
    p.d.assente = () => true; if (M.pedone) M.pedone.attivo = true; out.posto = Q; out.chi = `${p.d.tipo} seme ${p.seme}`; out.persone = g.gente.length; out.livello = P.livello
    window.__q = { S, sc, M, P, V, g, p, Pr, Q, dormi, t: 0 }; return out
  }, versione)
  if (info.errore) throw new Error(info.errore); console.log(versione, JSON.stringify(info)); Object.assign(tutto, info); for (const n of info.note) nota(n)

  // ogni scena: chi è lei (ferma o in cammino) e dove sei tu a ogni istante, in metri attorno al posto. a: verso dove guarda lei (0 = +z)
  const SCENE = { passo: ['sta', 9], sosta: ['sta', 9], davanti: ['sta', 13], lato: ['sta', 13], spalle: ['sta', 13], blocco: ['vai', 13], insistenza: ['sta', 20], ritorno: ['resta', 9] }
  for (const [nome, [come, secondi]] of Object.entries(SCENE)) {
    if (!filtro.test(nome)) continue
    await p.evaluate(async (nome, come) => {
      const q = window.__q, { p, V, Q, M, P, sc, Pr, g } = q, c = p.corpo, m = p.m; window.__semina(4242); q.nome = nome; q.t = 0; q.L = []; q.f = {
        passo: (t) => [1.1, 6 - 1.4 * t], sosta: (t) => [0, Math.max(1.5, 6 - 1.35 * t)], davanti: (t) => [0, t < 8 ? Math.max(0.6, 6 - 1.35 * t) : 0.6 + (t - 8) * 1.35], lato: (t) => [t < 8 ? Math.max(0.6, 6 - 1.35 * t) : 0.6 + (t - 8) * 1.35, 0], spalle: (t) => [0, -(t < 8 ? Math.max(0.6, 6 - 1.35 * t) : 0.6 + (t - 8) * 1.35)],
        blocco: (t, X, Z) => (t < 9 ? [Math.max(-1.5, X + 0.85), Z] : [q.u[0], Math.min(6, q.u[1] + 1.4 / 60)]), insistenza: (t, X, Z) => (t < 4 ? [0, Math.max(0.65, 6 - 1.35 * t)] : t < 12 ? [X, Z + 0.62] : [q.u[0], q.u[1] + 1.4 / 60]), ritorno: (t) => [0, Math.max(2.2, 9 - 1.35 * t)] }[nome]
      if (come !== 'resta') { c.x = Q[0] - V.ox + (come === 'vai' ? -4.5 : 0); c.z = Q[1] - V.oz; c.y = c.suolo(c.x, c.z); c.giro = come === 'vai' ? Math.PI / 2 : 0; c.vx = c.vz = 0; c.nuovo = true; p.allarme = null; g.calma = 1e9; p.rif.stato = 'festa'; Object.assign(m, { entrato: true, attende: false, fuori: undefined, riparo: null, v: 0, f: 0, n: 0, k: 0, fermoDa: 0, sp: undefined, vuole: null, piano: [{ k: come === 'vai' ? 'vai' : 'sta', t: 1e9 }, { k: 'sta', t: 1e9 }], via: come === 'vai' ? [[Q[0] - 4.5, Q[1]], [Q[0] + 6, Q[1]]] : null }); if (Pr) { Pr.mondoDi(P).memoria.L.clear(); const s = Pr.statoDi(p); if (s) s.tensione = 0 } }
      const x = Q[0], z = Q[1], y = M.altezza(x, z); sc.c.fov = 34; sc.c.near = 0.1; sc.c.updateProjectionMatrix(); const [cx, cz] = nome === 'blocco' ? [x + 0.4, z + 7.2] : [x + 5, z + 4]; sc.c.position.set(cx, Math.max(y + 1.75, M.altezza(cx, cz) + 1.2), cz); sc.c.lookAt(x, y + 1, z); sc.c.updateMatrixWorld()
      q.passo = (n) => { for (let k = 0; k < n; k++) { q.t += 1 / 60; const [a, b] = q.f(q.t, c.x + V.ox - x, c.z + V.oz - z); q.u = [a, b]; const X = x + a, Z = z + b; q.e = { x: X, y: M.altezza(X, Z), z: Z }; P.passo(1 / 60, sc.c, q.e); const B = c.X, dx = X - V.ox - c.x, dz = Z - V.oz - c.z, te = Math.atan2(dx, dz) - c.giro, dir = Math.atan2(Math.sin(te), Math.cos(te)) * 57.29578; q.L.push([+q.t.toFixed(3), +Math.hypot(dx, dz).toFixed(3), +(c.x + V.ox - x).toFixed(3), +(c.z + V.oz - z).toFixed(3), +(c.giro * 57.29578).toFixed(1), +(B[10] + B[7]).toFixed(1), +(B[10] + B[7] + B[47]).toFixed(1), +dir.toFixed(1), Pr?.statoDi(p)?.modo ?? '', +(Pr?.statoDi(p)?.tensione ?? 0).toFixed(3)]) } }
      q.quadro = () => { const e = q.e, r = Math.atan2(c.x + V.ox - e.x, -(c.z + V.oz - e.z)); try { sc.tu.colloca(e.x, e.z, M, r, e.y) } catch { sc.tu.gruppo.position.set(e.x, e.y, e.z) } sc.tu.gruppo.updateMatrixWorld(true); sc.r.render(M.scena, sc.c) }
      if (Pr) Pr.TRACCIA.righe.length = 0; q.passo(2); if (come !== 'resta') { q.t = 0; q.L.length = 0 } for (let k = 0; k < 40 && !p.maglie[0]; k++) { P.passo(1e-4, sc.c, q.e); await q.dormi(25) } if (come !== 'resta') c.nuovo = true
      for (let k = 0; k < 4; k++) { M.aggiorna(sc.c, q.e, sc.t += 0.001); await q.dormi(10) }
    }, nome, come)
    const N = Math.round(secondi * 2); for (let i = 0; i <= N; i++) { await p.evaluate((n) => { window.__q.passo(n); window.__q.quadro() }, i ? 30 : 1); await p.screenshot({ path: `${dir}/prossimita-${versione}-${nome}-${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 86 }) }
    const R = await p.evaluate(() => { const q = window.__q; return { L: q.L, righe: q.Pr ? q.Pr.TRACCIA.righe.map((r) => ({ ...r })) : [] } }), L = R.L, vicino = L.filter((r) => r[1] < 2.2), err = (r) => Math.abs(Math.atan2(Math.sin((r[7] - r[6]) / 57.29578), Math.cos((r[7] - r[6]) / 57.29578)) * 57.29578)
    const O = { min: Math.min(...L.map((r) => r[1])), sguardo: vicino.length ? Math.min(...vicino.map(err)) : null, guarda: vicino.length ? +(vicino.filter((r) => err(r) < 15).length / vicino.length).toFixed(2) : 0, spostata: Math.max(...L.map((r) => Math.hypot(r[2] - L[0][2], r[3] - L[0][3]))), casa: Math.hypot(L.at(-1)[2] - L[0][2], L.at(-1)[3] - L[0][3]), giro: L.at(-1)[4] - L[0][4], tensione: Math.max(...L.map((r) => r[9])), scelte: R.righe.map((r) => `${r.t} ${r.scelta}: ${r.perche}`) }
    tutto.scene[nome] = { ...O, L: L.filter((_, i) => i % 6 === 0) }; nota(nome, JSON.stringify({ ...O, scelte: undefined })); for (const s of O.scelte) nota('   ', s)
    if (versione === 'dopo') {
      dico(L.every((r) => r.slice(0, 8).every(Number.isFinite)), `${nome}: corpo sano`); dico(O.min > 0.45, `${nome}: non vi compenetrate`, `mai sotto ${O.min.toFixed(2)} m`); if (nome !== 'ritorno') dico(O.guarda > 0.12, `${nome}: ti guarda`, `${(O.guarda * 100).toFixed(0)}% del tempo vicino`)
      if (/davanti|lato|spalle/.test(nome)) { dico(O.spostata > 0.25, `${nome}: si scosta`, `${O.spostata.toFixed(2)} m`) } if (nome === 'blocco') dico(['aspetta', 'chiede', 'aggira'].every((k) => O.scelte.some((s) => s.includes(` ${k}:`))), 'blocco: si ferma, chiede il passo, gira'); if (nome === 'insistenza') dico(O.tensione > 0.5, 'insistenza: si infastidisce', O.tensione.toFixed(2)); if (nome === 'ritorno') dico(O.scelte.some((s) => /riconosce/.test(s)) || !filtro.test('insistenza'), 'ritorno: ti riconosce')
    }
  }
  const costo = await p.evaluate(() => { const q = window.__q, { P, sc, e } = q, T = []; for (let k = 0; k < 300; k++) { const t = performance.now(); P.passo(1 / 60, sc.c, e); T.push(performance.now() - t) } T.sort((a, b) => a - b); return [T[150], T[285]] }); tutto.costo = costo; nota(`persone.passo: ${costo[0].toFixed(2)} ms, 95% sotto ${costo[1].toFixed(2)}`)
} catch (e) { male++; console.log('FERMO', e.stack?.split('\n').slice(0, 3).join(' | ')) } finally { writeFileSync(`${dir}/prossimita-${versione}.json`, JSON.stringify(tutto)); await b.close() }
console.log(male ? `${male} da guardare` : 'tutto a posto'); process.exit(male && versione === 'dopo' ? 1 : 0)
