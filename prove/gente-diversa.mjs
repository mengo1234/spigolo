// Otto persone fianco a fianco sullo stesso pendio, coi corpi veri: si muovono tutte in modo diverso? Filmato e numeri (server acceso; PORTA, CHROME, ANGOLO).
// node prove/gente-diversa.mjs cartella [scia fermi] → prove/uscite/<cartella>/<scena>-NNN.jpg, .mp4 e numeri.json. SECONDI=8, FPS=8, W, H · FAI=foto,cartina,… (otto: quello che fanno i fermi) · MISURA=36 secondi misurati prima del filmato
// Numeri: durata delle curve, larghezza del passo, ginocchio, inclinazione (persona per persona e quanto cambiano fra loro), e quanto si somigliano due a due nel tempo.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
const E = process.env, [cartella = 'diversa', ...voglio] = process.argv.slice(2), dir = `prove/uscite/${cartella}`, FPS = +(E.FPS ?? 8), SEC = +(E.SECONDI ?? 8); mkdirSync(dir, { recursive: true })
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
const media = (L) => L.reduce((a, q) => a + q, 0) / (L.length || 1), scarto = (L) => { const m = media(L); return Math.sqrt(media(L.map((q) => (q - m) ** 2))) }
const simili = (a, b) => { const x = media(a), y = media(b), s = scarto(a) * scarto(b); return s < 1e-6 ? 0 : media(a.map((q, i) => (q - x) * (b[i] - y))) / s }
try {
  const p = await b.newPage(); await p.setViewport({ width: +(E.W ?? 1280), height: +(E.H ?? 540) }); p.setDefaultTimeout(400000); p.setDefaultNavigationTimeout(400000)
  let n = 0; p.on('pageerror', (e) => { if (n++ < 6) console.log('ERR', e.stack?.split('\n').slice(0, 5).join(' | ')) })
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`); await p.waitForFunction("document.body.dataset.vivo && document.body.dataset.schermo==='casa'")
  await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.gente?.pronti && __s.S.gente?.fermiPronti")
  await p.evaluate(async (E_) => {
    let s0 = 11; Math.random = () => { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647 }
    const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => (f.name === 'ciclo' ? 0 : raf(f)); await new Promise((r) => setTimeout(r, 1500))
    const S = __s.S, sc = __s.scena, G = S.gente, d = S.d, posa = (await import('/src/sciatore.js')).posaIdeale(0), disegna = sc.disegna.bind(sc); S.fase = 'prova'; S.demo = false; sc.bloccaQualita = true; sc.scegli('media'); sc.disegna = () => {}
    document.querySelectorAll('body > *:not(canvas)').forEach((e) => { if (!e.querySelector('canvas')) e.style.visibility = 'hidden' })
    G.corpi.qualita({ quanti: 9, tieni: 12, entra: 70, fine: +(E_.FINE ?? 3.5), caschi: [0, 1], ms: 8 })
    // la pista: larga, dritta, col pendio giusto
    const Q = G.percorsi, h = sc.ap.altezza.bind(sc.ap); let via, da, voto = -1e9
    for (const q of Q) for (let s = 40; s < q.lunga - 380; s += 25) { let storta = 0, giu = (h(...q.p(s)) - h(...q.p(s + 300))) / 300; const a = q.p(s), b = q.p(s + 300), l = Math.hypot(b[0] - a[0], b[1] - a[1]); storta = 300 - l; const v = Math.min(34, q.w) - storta * 0.35 - Math.abs(giu - 0.27) * 60; if (v > voto) { voto = v; via = q; da = s } }
    const L = G.lista.filter((n) => n.ruolo === 'scia' || n.ruolo === 'gruppo'), sci = L.filter((n) => !n.tavola && !n.bimbo), tav = L.filter((n) => n.tavola), otto = [sci[0], sci[1], tav[0], sci[2], sci[3], tav[1] ?? sci[6], sci[4], sci[5]], LIV = [0, 1, 1, 2, 1, 0, 2, 1]
    for (const o of ['quanta', 'scuole', 'compagnie']) if (G[o]) G[o].passo = () => {}; G.semina = () => false; G.gruppi = Array.isArray(G.gruppi) ? [] : G.gruppi; G.scuola = () => {}; G.manca = () => false; const spegni = () => { for (const n of G.lista) { G.spegni(n); n.gruppo = null; n.classe = null } }
    const vista = (o) => { const q = o.P.P, k = 3, A = 'L', c = window.__ossa, d3 = (a, b) => [q[a * k] - q[b * k], q[a * k + 1] - q[b * k + 1], q[a * k + 2] - q[b * k + 2]], ang = (s) => { const u = d3(c[s + '_Thigh'], c[s + '_Calf']), v = d3(c[s + '_Foot'], c[s + '_Calf']), l = Math.hypot(...u) * Math.hypot(...v) || 1; return Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / l))) * 57.3 }; const X = o.X
      return { passo: X[82] ? Math.hypot(X[45] - X[48], X[47] - X[50]) / o.k : null, ginocchio: (ang('L') + ang('R')) / 2, pende: Math.atan2(X[3], X[4]) * 57.3, bacino: X[1] / o.k, mani: (X[10] + X[13]) / 2 / o.k, testa: Math.atan2(2 * (X[44] * X[42]), 1 - 2 * X[42] * X[42]) * 57.3 } }
    window.__ossa = (await import('/src/persone-corpo.js')).INDICE; const dt = 1 / 60; let tela = 0, che = 'scia'
    const meta = () => { const V = otto.filter((n) => n.vivo); return V.reduce((a, n) => a + n.s, 0) / V.length }
    const passo = () => {
      const s = che === 'scia' ? meta() + 9 : da + 40, [x, z] = via.p(s), [X, Z] = via.p(s + 4); Object.assign(d, { x, z, y: h(x, z), rotta: Math.atan2(X - x, z - Z), v: 0, a: true, aria: 0, caduta: null })
      if (che === 'scia') { const m = meta(); for (const n of otto) { n.di = n.v = Math.max(3.4, 6.2 + (m - n.s) * 0.35); n.calma = 5; n.turno = 0; n.davanti = null } } // vicini abbastanza da guardarli insieme
      G.passo(dt, d); if (++tela % 6 === 0) { sc.passo(0.1, { ...posa, piega: 45, base: 1 }); sc.tu.gruppo.visible = false }
    }
    window.__via = async (c, misura) => {
      che = c; spegni(); s0 = 77; const passoLargo = Math.min(2.7, (via.w - 5) / 7)
      otto.forEach((n, k) => { G.parte(n, Q.indexOf(via), da + 6, LIV[k]); [n.x, n.z] = via.p(da + 6); Object.assign(n, { blend: 0, vc: n.v, vs: 0, as: 0 }); const l = (k - 3.5) * passoLargo; n.amp = Math.min(n.amp, 1.5); n.onda = Math.min(n.onda, 24); n.linea = l; n.scarto = l
        if (c === 'fermi') { const [x, z, tx, tz] = via.qui ? via.qui(da + 40, []) : [...via.p(da + 40), 0, 0], r = d3v(via, da + 40); const o = (k - 3.5) * 1.7; G.fermati(n, x + r[1] * o + r[0] * 6, z - r[0] * o + r[1] * 6, Math.atan2(-r[0], -r[1]), (E_.FAI?.split(',') ?? ['guarda', 'riposa', 'guarda', 'chiacchiera', 'riposa', 'guarda', 'allaccia', 'chiacchiera'])[k]); n.quanto = 1e9; n.verso = null } })
      for (let k = 0; k < 90; k++) { passo(); if (k % 6 === 0) await new Promise((r) => setTimeout(r, 160)) } const da0 = performance.now(); while (otto.some((n) => !n.corpoVero) && performance.now() - da0 < 240000) { passo(); disegna(1 / 60); await new Promise((r) => setTimeout(r, 250)) } const attesa = Math.round((performance.now() - da0) / 1000), vestiti = otto.filter((n) => n.corpoVero).length // si disegna anche qui: senza un quadro la guardia non chiude mai i programmi e i corpi non arrivano
      const R = otto.map(() => []); for (let k = 0; k < misura * 60; k++) { passo(); if (k % 6 === 0) otto.forEach((n, i) => { const o = n.corpoVero; if (o && !n.giu) R[i].push({ t: k / 60, curva: n.curva, yaw: n.yaw, s: n.s, w: Array.from(n.pesi), ...vista(o) }) }); if (k % 600 === 0) await new Promise((r) => setTimeout(r, 5)) }
      return { via: via.nome, w: via.w, attesa, vestiti, corpi: otto.filter((n) => n.corpoVero).length, chi: otto.map((n, k) => ({ i: n.i, liv: LIV[k], tipo: n.tipo, tavola: n.tavola, tecnica: n.tec?.nome, piede: n.tec?.goffo })), R }
    }
    const d3v = (v, s) => { const a = v.p(s), b = v.p(s + 3), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }
    window.__foto = (n) => {
      for (let i = 0; i < n; i++) passo(); sc.passo(0.001, { ...posa, piega: 45, base: 1 }); sc.tu.gruppo.visible = false
      const V = otto, x = V.reduce((a, q) => a + q.x, 0) / 8, z = V.reduce((a, q) => a + q.z, 0) / 8, r = d3v(via, che === 'scia' ? meta() : da + 40), D = che === 'scia' ? 19 : -10, c = sc.c, cx = x + r[0] * D, cz = z + r[1] * D
      c.position.set(cx, Math.max(h(cx, cz) + 1.6, h(x, z) + (che === 'scia' ? 1.2 : 1.7)), cz); c.up.set(0, 1, 0); c.lookAt(x, h(x, z) + 0.95, z); c.fov = che === 'scia' ? 40 : 36; c.updateProjectionMatrix(); c.updateMatrixWorld(); disegna(1 / 60); return sc.r.domElement.toDataURL('image/jpeg', 0.92)
    }
  }, { FINE: E.FINE, FAI: E.FAI })
  const fuori = {}
  for (const che of voglio.length ? voglio : ['scia', 'fermi']) {
    const t = Date.now(), { R, chi, ...dove } = await p.evaluate((c, m) => window.__via(c, m), che, +(E.MISURA ?? 36)); if (dove.vestiti < 8) { process.exitCode = 1; console.log(`✗ ${che}: solo ${dove.vestiti} corpi veri su 8 dopo ${dove.attesa} s, i numeri non valgono`) }
    const N = R.map((r, i) => {
      const o = { ...chi[i] }; for (const k of ['passo', 'ginocchio', 'pende', 'bacino', 'mani']) { const L = r.map((q) => q[k]).filter((q) => q != null); if (L.length) { o[k] = +media(L).toFixed(3); o[`${k}±`] = +scarto(L).toFixed(3) } }
      if (che === 'scia') { const T = []; let v = 0, da = null; for (const q of r) { const s = q.curva > 0.06 ? 1 : q.curva < -0.06 ? -1 : 0; if (s && s !== v) { if (da != null) T.push([q.t - da, v]); da = q.t; v = s } } const D = T.filter((q) => q[1] > 0).map((q) => q[0]), S = T.filter((q) => q[1] < 0).map((q) => q[0]); Object.assign(o, { curve: T.length, periodo: +media(T.map((q) => q[0])).toFixed(2), 'periodo±': +scarto(T.map((q) => q[0])).toFixed(2), destraSinistra: +(media(D) / media(S)).toFixed(2) }) }
      return o })
    // due a due: la stessa cosa nello stesso momento? (1 = identici) · e ognuno contro se stesso più tardi: si vede un giro che ricomincia?
    const segno = (r) => (che === 'scia' ? r.map((q) => q.curva) : r.map((q) => q.bacino * 4 + q.pende * 0.1 + q.mani * 2)), C = [], m = Math.min(...R.map((r) => r.length)); for (let a = 0; a < 8; a++) for (let c = a + 1; c < 8; c++) C.push(+simili(segno(R[a]).slice(0, m), segno(R[c]).slice(0, m)).toFixed(2))
    const giro = R.map((r) => { const q = segno(r); let v = 0; for (let k = 30; k < q.length * 0.6; k++) v = Math.max(v, simili(q.slice(0, -k), q.slice(k))); return +v.toFixed(2) })
    const fra = (k) => { const L = N.map((q) => q[k]).filter((q) => Number.isFinite(q)); return L.length ? { media: +media(L).toFixed(3), scarto: +scarto(L).toFixed(3), min: Math.min(...L), max: Math.max(...L) } : null }
    fuori[che] = { dove, fraLoro: Object.fromEntries(['periodo', 'periodo±', 'destraSinistra', 'passo', 'ginocchio', 'bacino', 'mani'].map((k) => [k, fra(k)]).filter(([, v]) => v)), insieme: { massimo: Math.max(...C), medio: +media(C.map(Math.abs)).toFixed(2) }, siRipete: { massimo: Math.max(...giro), medio: +media(giro).toFixed(2) }, persone: N }
    console.log(che, JSON.stringify({ ...fuori[che], persone: undefined })); for (const q of N) console.log('  ', JSON.stringify(q))
    await p.evaluate((c) => window.__via(c, 2), che) // per il filmato si riparte tutti in riga
    for (let k = 0; k < 90 && (await p.evaluate(() => { window.__foto(0); return !__s.scena.guardia?.libera })) | (k < 3); k++); // i materiali nuovi compaiono qualche fotogramma dopo (guardia.js)
    for (let k = 0; k < SEC * FPS; k++) writeFileSync(`${dir}/${che}-${String(k).padStart(3, '0')}.jpg`, Buffer.from((await p.evaluate((n) => window.__foto(n), Math.round(60 / FPS))).split(',')[1], 'base64'))
    spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', FPS, '-i', `${dir}/${che}-%03d.jpg`, '-pix_fmt', 'yuv420p', '-crf', '27', `${dir}/${che}.mp4`]); console.log(`  ${((Date.now() - t) / 1000).toFixed(0)} s`)
  }
  writeFileSync(`${dir}/numeri.json`, JSON.stringify(fuori, null, 1))
} finally { await b.close() }
