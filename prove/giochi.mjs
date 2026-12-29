// Pedane, cubi, lanci e percorsi segreti: passo fisso, uguale su ogni computer. node prove/giochi.mjs (server acceso); VIE=lume,aurora per provare solo quelle vie
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); p.setDefaultNavigationTimeout(150000); await p.setViewport({ width: 412, height: 915, deviceScaleFactor: 0.5 })
let rotti = 0; p.on('pageerror', (e) => { if (rotti++ < 4) console.log('ERR', e.stack.split('\n').slice(0, 4).join(' | ')) })
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("document.body.dataset.vivo", { timeout: 120000 })
await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.gente?.pronti", { timeout: 300000 })
const esito = await p.evaluate(async (SOLE) => {
  const { incontri } = await import('/src/avventura.js'), { protetto } = await import('/src/armi.js'), S = __s.S, G = S.R.extra.giochi, P = G.percorsi, d = S.d, dt = 1 / 60, righe = [], errori = []
  S.fase = 'prova'; S.demo = false; d.cade = true // il gioco sta fermo: i passi li fa la prova
  const detti = [], muto = { c: null, nota() {}, botta() {}, bene() {}, correggi() {} }
  const A = { moneta: (n) => { A.n += n }, n: 0, avviso: (t) => detti.push(t), voce: { di() {} }, suono: muto, riquadro: document.getElementById('garaBox'), record: {}, salva() {}, stelle() {}, mano: () => null }
  const BR = { sopraS: [-0.2, -0.8, 0.5], sopraD: [0.2, -0.8, 0.5], sottoS: [0, -0.2, 0.95], sottoD: [0, -0.2, 0.95] }
  let ora = 1000
  const corpo = (gambe = 0, piega = 48) => { const s = Math.sign(gambe); return { t: (ora += 1000 / 60), piegaS: piega, piegaD: piega, gambe, busto: -s * 4, angolazione: gambe + s * 4, spalle: 0, bustoAvanti: 30, caricoD: 0.5 - s * 0.22, giroSpalle: 0, base: 0.85, asseGinocchia: 1, manoS: { alta: 0.4, v: 1, larga: 0.1 }, manoD: { alta: 0.4, v: 1, larga: 0.1 }, spostato: 0, visto: 1, polsiSu: false, braccia: BR } }
  const passo = (m) => { S.m = m; S.giro.passo(m, dt); incontri(S, dt, A); d.eventi.length = 0 }
  const metti = (x, z, r, v = 8) => { S.giro.vai(x, z, r); d.v = v; d.immune = 0; d.turbo = 0; G.pedane.tempo = 0; P.lascia(); P.tregua = 0; S.R.extra.gare.lascia(); S.R.extra.gare.tregua = 99 }
  const ok = (nome, si, note = '') => { righe.push(`${si ? 'ok ' : 'NO '} ${nome}${note ? ' · ' + note : ''}`); if (!si) errori.push(nome) }
  const folla = S.gente.lista, senza = () => { for (const n of folla) { n.vivo = false; n.g.visible = false } }, semina = S.gente.semina; S.gente.semina = () => false; senza()

  // ── pedane
  { let prese = 0, max = 0, cadute = 0, guad = []
    for (const o of G.pedane.lista) { metti(o.x - o.tx * 9, o.z - o.tz * 9, Math.atan2(o.tx, -o.tz), 9); let v0 = null, vm = 0; for (let i = 0; i < 260; i++) { const m = corpo(); passo(m); if (d.turbo > 0 && v0 === null) v0 = d.v; vm = Math.max(vm, d.v); if (d.caduta) { cadute++; break } } if (v0 !== null) { prese++; guad.push(vm - 9) } max = Math.max(max, vm) }
    ok('pedane: si prendono tutte stando in posizione', prese === G.pedane.lista.length, `${prese}/${G.pedane.lista.length}, punta ${(max * 3.6).toFixed(0)} km/h, cadute ${cadute}`)
    ok('pedane: mai oltre la velocità massima', max <= 27.01); ok('pedane: non fanno cadere', cadute === 0)
    const o = G.pedane.lista[0]; metti(o.x - o.tx * 6, o.z - o.tz * 6, Math.atan2(o.tx, -o.tz), 26); vm2(); function vm2() { let m = 0; for (let i = 0; i < 200; i++) { passo(corpo()); m = Math.max(m, d.v) } ok('pedane: a 94 km/h restano dentro il massimo', m <= 27.01, `${(m * 3.6).toFixed(0)} km/h`) } }

  // ── cubi
  { const C = G.cubi, az = S.R.extra.azione, premio = () => C.ho || az.armi.arma || az.granate.ho; let presi = 0, prova = 0 // un oggetto da usare, oppure un'arma o qualcosa da lanciare
    for (let i = 0; i < C.lista.length; i += 5) { const q = C.lista[i]; C.posa(); az.armi.via(); az.granate.via(); q.rotto = 0; metti(q.x - q.tx * 7, q.z - q.tz * 7, Math.atan2(q.tx, -q.tz)); d.rotta = Math.atan2(q.tx, -q.tz); prova++; for (let k = 0; k < 90 && !premio(); k++) { d.rotta = Math.atan2(q.x - d.x, d.z - q.z); passo(corpo()) } if (premio()) presi++ } az.azzera()
    ok('cubi: ogni cubo dà un oggetto', presi === prova, `${presi}/${prova}`)
    const q = C.lista[0]; C.posa(); q.rotto = 0; metti(q.x - q.tx * 4, q.z - q.tz * 4, Math.atan2(q.tx, -q.tz)); for (let k = 0; k < 60 && !q.rotto; k++) { d.rotta = Math.atan2(q.x - d.x, d.z - q.z); passo(corpo()) } const rotto = !!q.rotto; metti(q.x + 60, q.z, 0); for (let k = 0; k < 60 * 16; k++) { d.x = q.x + 60; d.z = q.z; passo(corpo()) } ok('cubi: ricompaiono dopo un po’', rotto && !q.rotto); C.posa() }

  // ── lancio: un gesto vero (caricata sopra la spalla e scatto) colpisce chi scia e chi sta fermo
  const lancia = (l) => { const altra = l === 'S' ? 'D' : 'S', x = l === 'S' ? -1 : 1, K = [[0, [x * 0.2, -0.8, 0.5], [0, -0.2, 0.95], 0.4], [260, [x * 0.8, 0.35, -0.3], [x * 0.1, 0.98, -0.2], 1.75], [430, [x * 0.8, 0.35, -0.3], [x * 0.1, 0.98, -0.2], 1.75], [560, [x * 0.4, 0.1, 0.9], [0, 0.05, 1], 1.02], [700, [x * 0.1, -0.6, 0.8], [0, -0.6, 0.8], 0.45], [900, [x * 0.2, -0.8, 0.5], [0, -0.2, 0.95], 0.4]], t0 = ora
    return () => { const m = corpo(), t = ora - t0; let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const u = Math.min(1, Math.max(0, (t - K[i][0]) / (K[i + 1][0] - K[i][0]))), mix = (a, b) => a.map((v, k) => v + (b[k] - v) * u); m.braccia = { ...BR, ['sopra' + l]: mix(K[i][1], K[i + 1][1]), ['sotto' + l]: mix(K[i][2], K[i + 1][2]) }; m['mano' + l] = { v: 1, larga: 0.1, alta: K[i][3] + (K[i + 1][3] - K[i][3]) * u }; m['mano' + altra] = { alta: 0.4, v: 1, larga: 0.1 }; return m } }
  { const C = G.cubi, Q = S.gente.percorsi.filter((q) => q.lunga > 500), scia = folla.filter((n) => n.ruolo === 'scia' && !protetto(n)); let cade = 0, sporco = 0; const N = 8, soste = S.gente.soste; S.gente.soste = false // qui nessuno decide di fermarsi a bordo pista mentre la palla vola
    for (let k = 0; k < N * 2; k++) {
      const q = Q[k % Q.length], n = scia[k % scia.length], s = 160 + 20 * (k % 5), [x, z] = q.p(s), [x2, z2] = q.p(s + 3); senza(); S.gente.libera(n); metti(x, z, Math.atan2(x2 - x, z - z2), 8)
      const [xn, zn] = q.p(s + 17); Object.assign(n, { vivo: true, stato: 'scia', q, s: s + 17, x: xn, z: zn, v: 10, vc: 10, amp: 1.2, onda: 34, fase: k, scarto: 0, giu: 0, protesta: 0, tregua: 0 }); const fermo = k >= N; if (fermo) { n.v = 0; n.fermo = true } else n.fermo = false
      for (let i = 0; i < 4; i++) passo(corpo()); C.dai('palla'); C.ho.t = 1; const f = lancia(k % 2 ? 'S' : 'D'); let come = null, i0 = detti.length
      for (let i = 0; i < 150 && !come; i++) { passo(f()); if (detti.slice(i0).some((t) => /pieno/.test(t))) come = 'cade'; else if (detti.slice(i0).some((t) => /Splat/.test(t))) come = 'sporco' }
      if (come !== (fermo ? 'sporco' : 'cade')) righe.push(`   mancato ${k}: ${come} · tu ${d.caduta?.causa ?? 'in piedi'} · ${n.stato} a ${Math.hypot(n.x - d.x, n.z - d.z).toFixed(1)} m · in mano ${C.ho?.id ?? '-'} · lui ${[n.x, n.z, n.s, n.v].map((v) => +(+v).toFixed(1))} · tu ${[d.x, d.z, d.v].map((v) => +(+v).toFixed(1))}`); if (!fermo && come === 'cade' && (n.giu > 0 || n.azione?.terra)) cade++; if (fermo && come === 'sporco') { const reagito = () => !!(n.fum || n.addosso?.tiro || n.addosso?.C.ride > 0 || C.corpo.caccia?.has(n)); for (let i = 0; i < 120 && !reagito(); i++) passo(corpo()); if (reagito() && !(n.giu > 0) && !n.azione?.terra) sporco++ } /* la prende un attimo dopo, ognuno a modo suo: protesta, ride, la ritira o ti viene dietro */ C.posa(); n.fermo = false; n.v = 6
    }
    ok('palla di neve: chi scia cade', cade >= N - 1, `${cade}/${N}`); ok('palla di neve: chi è fermo si sporca, resta in piedi e reagisce', sporco >= N - 1, `${sporco}/${N}`); S.gente.soste = soste; senza() }

  // ── percorsi, dalla pista alla fine: chi sta solo in posizione, e chi curva
  const pilota = (V) => { const e = P.dove(d.x, d.z); if (!e || e.V !== V || e.s < 2) return corpo()
    let l = 0; const O = V.ostacoli.map(([x, z, r]) => { const q = P.dove(x, z); return q?.V === V ? [q.s, q.l, r] : null }).filter((o) => o && o[0] > e.s - 2 && o[0] < e.s + 26 && Math.abs(o[1]) < 5).sort((a, b) => a[0] - b[0])[0]
    if (O) l = O[1] > 0 ? O[1] - O[2] - 2.3 : O[1] + O[2] + 2.3
    const a = V.posto(e.s + 7 + d.v * 0.5, Math.max(-7, Math.min(7, l))), r = Math.atan2(a.x - d.x, d.z - a.z) - d.rotta, er = Math.atan2(Math.sin(r), Math.cos(r)); const m = corpo(Math.max(-26, Math.min(26, er * 60)), V.tipo === 'slavina' ? 72 : 48); if (V.tronco && Math.abs(e.s - V.tronco + 4) < 14) m.piegaS = m.piegaD = 70; return m }
  const buio = P.buio
  for (const V of P.lista.filter((v) => !SOLE || SOLE.includes(v.id))) for (const chi of ['in posizione', 'curvando']) {
    if (V.quando === 'notte') { // di giorno non c'è: ci passi sopra e non succede niente. Poi si prova col buio
      P.buio = () => 0; metti(...P.davanti(V, 22)); let entrata = false; for (let i = 0; i < 60 * 8; i++) { passo(corpo()); entrata ||= P.attiva?.V === V } ok(`${V.nome}, di giorno non si apre`, !entrata && V.chiusa, ''); P.buio = () => 1; P.lascia() } else P.buio = buio
    metti(...P.davanti(V, 22)); let entra = 0, fine = null, fermo = 0, cadute = 0, giu = false, fuori = 0, via = false; const i0 = detti.length, n0 = A.n
    for (let i = 0; i < 60 * 150 && fine === null; i++) { const da = [d.x, d.z]; passo(chi === 'curvando' ? pilota(V) : corpo()); if (P.attiva?.V === V && !entra) entra = i / 60; if (entra && !P.attiva) { fine = i / 60; via = detti.slice(i0).some((t) => /lasciato/.test(t)) } if (d.caduta && !giu) cadute++; giu = !!d.caduta; if (P.attiva) fuori = Math.max(fuori, Math.abs(P.attiva.l ?? 0)); if (!d.caduta && Math.hypot(d.x - da[0], d.z - da[1]) < 0.01) fermo += dt }
    const ti = detti.slice(i0).filter((t) => /sentiero/.test(t)).length, m = P.M.piste.vicina(d.x, d.z).margine; let i = 0; for (; i < 60 * 12 && P.M.piste.vicina(d.x, d.z).margine < 0; i++) passo(corpo())
    ok(`${V.nome}, ${chi}`, entra > 0 && fine !== null && !via, `${(fine - entra).toFixed(1)} s, cadute ${cadute}, rimesso ${ti}, scostamento ${fuori.toFixed(1)} m, monete ${A.n - n0}, di nuovo in pista dopo ${(i / 60).toFixed(1)} s`)
  }
  P.buio = buio
  if (!SOLE || SOLE.includes('slavina')) { // la valanga prende chi si attarda, e poi si riparte e si arriva lo stesso
    const V = P.lista.find((v) => v.id === 'slavina'); metti(...P.davanti(V, 22)); let preso = 0, cadute = 0, giu = false, fine = false; const i0 = detti.length
    for (let i = 0; i < 60 * 120 && !fine; i++) { if (P.attiva?.s > 90 && !cadute) d.v = Math.min(d.v, 6); passo(corpo()); if (d.caduta?.causa === 'valanga') preso = 1; if (d.caduta && !giu) cadute++; giu = !!d.caduta; fine = detti.slice(i0).some((t) => /La Slavina:|\+\d+$/.test(t) && !P.attiva) }
    ok('valanga: chi va piano viene travolto una volta, si rialza e arriva', preso && cadute === 1 && fine, `cadute ${cadute}`) }
  S.gente.semina = semina
  return { righe, errori }
}, process.env.VIE?.split(','))
console.log(esito.righe.join('\n')); console.log(esito.errori.length || rotti ? `DA SISTEMARE: ${esito.errori.join('; ')}` : 'TUTTO BENE'); await b.close(); process.exit(esito.errori.length || rotti ? 1 : 0)
