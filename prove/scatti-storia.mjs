// Le foto di incontri, liti e missioni, alle tre misure. node prove/scatti-storia.mjs cartella [scene,...|tutte] [misure: t,d,g] (server acceso)
// DPR=2 per foto da guardare. LEVA=1: con le levette sullo schermo; TAVOLA=1: con lo snowboard ai piedi. Il gioco vero, a passo fisso: scia il pilota di pilota.mjs, si disegna solo quando serve.
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'
const [cartella = 'storia', quali = 'tutte', misure = 't,d,g'] = process.argv.slice(2), DOVE = new URL(`uscite/${cartella}/`, import.meta.url); mkdirSync(DOVE, { recursive: true })
const MISURE = { t: [412, 915], d: [915, 412], g: [1280, 800] }
// scena: missione, tappa, per quanti metri (o secondi) si scia prima della foto
const SCENE = {
  lama: { m: 'lama', i: 1, s: 105 }, brodo: { m: 'brodo', i: 0, s: 60 }, smarrito: { m: 'smarrito', i: 0, s: 60 }, gatta: { m: 'gatta', i: 0, s: 90 }, festa: { m: 'festa', i: 0, s: 60 }, ombra: { m: 'ombra', i: 0, s: 110 },
  camoscio: { m: 'camoscio', i: 0, vicino: 24, gira: 1 }, soccorso: { m: 'soccorso', i: 0, s: 60 }, stampa: { m: 'camoscio', i: 0, scatto: 1 }, sciolina: { m: 'sciolina', i: 0, vicino: 12, gira: 1 }, trucchi: { m: 'trucchi', i: 0, t: 4 }, ladro: { m: 'ladro', i: 0, s: 150 }, valanga: { m: 'ladro', tipo: 'valanga', s: 110 }, valanga0: { m: 'ladro', tipo: 'valanga', t: 1 }, finale: { m: 'finale', tipo: 'gara', s: 170 }, partenza: { m: 'finale', tipo: 'gara', t: 1.2 },
  proposta: { d: 'lama', righe: 0 }, scelta: { d: 'lama', scelta: 1 }, scelta2: { d: 'ombra', scelta: 1 }, greta: { d: 'brodo', righe: 1 }, sepp: { d: 'gatta', righe: 0 }, cardamone: { d: 'ombra', righe: 1 },
  consiglio: { q: 'consiglio', righe: 1 }, perso: { q: 'smarrito', righe: 0 }, ferito: { q: 'ferito', righe: 0 }, lite: { q: 'lite', lite: 1, righe: 0 }, lite2: { q: 'lite', lite: 2, righe: 0 }, lite3: { q: 'lite', lite: 3, righe: 0 }, palle: { q: 'lite', lite: 3, tiri: 1, righe: 1 }, pugno: { q: 'lite', lite: 1, scelta: 1 }, tedesco: { q: 'tedesco', righe: 1 }, sorpasso: { q: 'sfotto', righe: 0 }, ubriaco: { q: 'ubriaco', righe: 0 }, tavola: { q: 'tavola', righe: 1 },
  finali: { f: 1 }, lontano: { faro: 1 }, cartina: { mappa: 1 }, persa: { m: 'lama', i: 1, s: 30, persa: 1 }, premio: { premio: 1 },
}
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); p.setDefaultNavigationTimeout(150000); await p.setViewport({ width: 412, height: 915, deviceScaleFactor: 1 })
let rotti = 0; p.on('pageerror', (e) => { if (rotti++ < 6) console.log('ERR', e.stack.split('\n').slice(0, 5).join(' | ')) }); p.on('console', (m) => { if (m.type() === 'error' && rotti++ < 6) console.log('ERR', m.text().slice(0, 400)) })
p.on('response', (r) => { if (/\.json/.test(r.url()) && !/json/.test(r.headers()['content-type'] ?? '')) console.log('MANCA', r.url()) })
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("document.body.dataset.vivo && document.body.dataset.schermo==='casa'", { timeout: 200000 })
await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.gente?.pronti", { timeout: 400000 })
await p.evaluate(async ([leva, tavola]) => {
  const { incontri } = await import('/src/avventura.js'), { posaIdeale } = await import('/src/sciatore.js'), { sciatore } = await import('/prove/pilota.mjs'), { MISSIONI } = await import('/src/trama.js'), { vivo } = await import('/src/vivo.js')
  const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => (f.name === 'ciclo' ? 0 : raf(f)); await new Promise((r) => setTimeout(r, 1500))
  const S = __s.S, sc = __s.scena, vivi = S.R.extra.vivi, H = vivi.H, d = S.d, dt = 1 / 60, disegna = sc.disegna.bind(sc); S.fase = 'prova'; S.demo = false; sc.bloccaQualita = true; __s.posa.ferma?.(); vivi.voce.accesa = false; d.senzaCaduta = false; document.body.classList.remove('demo')
  if (leva) { S.leva = true; __s.comandi.accendi(true); __s.comandi.tipo = 'tocco'; __s.comandi.segna(); document.getElementById('leve').classList.add('mondo', 'parole') }
  if (tavola) { __s.io.attrezzo = d.attrezzo = 'tavola'; d.guardia = 'regular'; sc.inPiedi = __s.io }
  let k = 0; const scrivi = () => { for (const [id, v] of [['vel', Math.round(d.v * 3.6)], ['spigoloN', Math.abs(Math.round(d.spigolo))], ['pendenza', Math.round(d.gradi)], ['piegaN', Math.round(S.fluida?.piega ?? 45)]]) { const e = document.getElementById(id); if (e && !e.children.length) e.textContent = v } }; sc.disegna = () => {}; const salva = vivi.H.salva; H.salva = () => {}; void salva
  const passo = (m, ogni = 6) => { S.m = S.fluida = m; S.giro.passo(m, dt); incontri(S, dt, __s.incontri); d.eventi.length = 0; if (++k % ogni === 0) sc.passo(dt * ogni, vivi.inPiedi(posa(), dt * ogni)) }
  const posa = () => ({ ...posaIdeale(d.spigolo), piega: S.fluida?.piega ?? 45, base: Math.min(1.4, S.fluida?.largo ?? 1) }), fermo = () => ({ gambe: 0, busto: 0, angolazione: 0, bustoLato: 0, piegaS: 40, piegaD: 40, piega: 40, caricoD: 0.5, lato: 70, largo: 1, t: H.t * 1000 })
  const manda = (che) => { vivo.manda('comando', { che, giu: true }); vivo.manda('comando', { che, giu: false }) }
  const libera = () => { H.interrompi(); vivo.azzera?.(); H.incontri.smetti?.(); d.caduta = null; d.v = 0; H.storia.no.clear(); document.getElementById('avviso').className = ''; document.querySelectorAll('.cartello,.stampa').forEach((e) => e.remove()) }
  const fatte = (id) => { H.storia.T.fatte = Object.fromEntries(MISSIONI.filter((m) => m.id !== id && (id || true)).map((m) => [m.id, 3])); H.storia.aggiorna(); const g = H.storia.datori.find((q) => q.M.id === id); return g }
  const vai = (g, r = 5) => { S.giro.vai(g.x - g.tx * r, g.z - g.tz * r, Math.atan2(g.tx, -g.tz)); d.v = 0; sc.salta = true; sc.trAp?.azzera(); sc.ap.prepara(d.x, d.z) }
  const righe = (n, C) => { let v = 0, prima = null; for (let i = 0; i < 6000 && H.dialogo; i++) { const D = H.dialogo; if (D.riga && D.riga !== prima) { prima = D.riga; v++ } if (v > n && D.riga?.t > Math.min(0.9, D.riga.dura * 0.6)) break; if (D.scelta && D.scelta.t > 0.7) { if (C.scelta) break; manda(C.no ? 'no' : 'si') } passo(fermo()) } }
  const fx = vivi.fx.bind(vivi); vivi.fx = (n, q) => { if (n === 'scatto') window.__scattata = true; fx(n, q) }
  window.__scena = async (C) => {
    const diario = []; window.__scattata = false; libera(); sc.salta = true
    if (C.m) {
      const M = MISSIONI.find((m) => m.id === C.m), g = fatte(C.m), i = C.tipo ? M.tappe.findIndex((t) => t.tipo === C.tipo) : M.tappe.findIndex((t) => t.tipo) + (C.i ?? 0); vai(g); passo(fermo()); H.storia.T.ora = { id: C.m, tappa: i, s: 300, arrivo: null }; H.storia.parte(g, i); let T = 0
      const t0 = () => H.storia.ora?.t; const da = t0()?.s ?? 0, inizio = t0()?.q.da ?? 0
      for (let n = 0; n < 60 * 150 && t0(); n++) { T += dt; const t = t0(); if (C.t && T > C.t && !d.aria) break; if (C.scatto && window.__scattata) break; if (C.s && t.s - inizio > C.s) break; if (C.vicino && Math.hypot((t.b ?? t.R).x - d.x, (t.b ?? t.R).z - d.z) < C.vicino) break; if (n % 60 === 0) diario.push([t.s | 0, +d.v.toFixed(1), t.b && Math.hypot(t.b.x - d.x, t.b.z - d.z) | 0, t.b?.fa, +(t.allarme ?? 0).toFixed(2), d.caduta?.causa].join(' ')); passo(sciatore(H, S, true)) } if (C.gira) { const R = t0().R ?? t0().b; d.v = 0; for (let n = 0; n < 60; n++) { passo(fermo()); d.rotta = Math.atan2(R.x - d.x, -(R.z - d.z)) } sc.salta = true } if (C.persa) { H.storia.persa('Troppe porte saltate'); for (let n = 0; n < 400 && !(H.dialogo?.scelta?.t > 0.4); n++) passo(fermo()) } void da
    } else if (C.d) { const g = fatte(C.d); vai(g); for (let n = 0; n < 400 && !H.dialogo; n++) passo(fermo()); righe(C.righe ?? 99, C) }
    else if (C.q) { fatte('finale'); const v = H.vie['Saxner I'], P = v.p(500), Q = v.p(503); S.giro.vai(P[0], P[1], Math.atan2(Q[0] - P[0], -(Q[1] - P[1]))); d.v = 0; passo(fermo()); for (let n = 0; n < 40 && !H.incontri.prepara(C.lite ? 'consiglio' : C.q); n++); const N = H.incontri.C; vai({ x: N.x, z: N.z, tx: -Math.sin(N.rotta), tz: Math.cos(N.rotta) }, 6); H.incontri.q.tipo = C.q; if (C.q === 'consiglio') Object.assign(H.tu, { spigolo: 19, curve: 12 }); if (C.lite) H.incontri.parla('lite', N, { r: C.lite }); for (let n = 0; n < 900 && !H.dialogo; n++) passo(fermo()); righe(C.righe, C) }
    else if (C.faro) { const g = fatte('lama'); vai(g, 70); for (let n = 0; n < 30; n++) passo(fermo()) }
    else if (C.mappa) { fatte('camoscio'); S.fase = 'scia'; document.getElementById('minimappa').click() }
    else if (C.premio) { const g = fatte('lama'); vai(g, 40); for (let n = 0; n < 20; n++) passo(fermo()); vivi.fatta({ titolo: 'Lama', stelle: 2, monete: 60, capi: ['tuta'], primo: true, atto: 1 }) }
    else if (C.f) { const g = fatte('finale'); vai(g); passo(fermo()); H.storia.parte(g, 0); H.storia.finale('oro'); righe(1, C) }
    return (C.scatto ? diario.join(' | ') : '') + JSON.stringify({ v: +d.v.toFixed(1), riga: H.dialogo?.riga?.testo, tappa: H.storia.ora?.t?.q.tipo, s: H.storia.ora?.t?.s | 0, compito: H.storia.ora?.t?.compito?.()?.testo, fuoco: 0, cam: sc.c.position.toArray().map((v) => v.toFixed(1)).join(), io: [d.x, sc.ap.altezza(d.x, d.z), d.z].map((v) => v.toFixed(1)).join(), chi: H.comparse.map((c) => [c.chi.id, c.x.toFixed(1), c.z.toFixed(1), c.fa, vivi.compagnia.attori.get(c.chi.id)?.pronto].join(' ')).join('; ') })
  }
  window.__foto = async () => { sc.dimensiona(); if (window.__scattata) { vivi.foto(); await new Promise((r) => setTimeout(r, 500)) } S.R.extra.guida.spento = !!H.dialogo; S.R.extra.segnali.zitti = !!(H.dialogo || H.storia.ora); const T0 = performance.now(), A = vivi.compagnia; sc.passo(0.016, vivi.inPiedi(posa(), H.dialogo ? 1 : 0.016)); while (performance.now() - T0 < 25000 && [...A.attori.values()].some((a) => !a.pronto)) await new Promise((r) => setTimeout(r, 100)); for (let i = 0; i < 10; i++) vivi.fotogramma(sc.c, (vivi.tPrima ?? 0) + 0.05); const T1 = performance.now(); sc.passo(0.033, posa()); disegna(0.016); scrivi(); sc.r.getContext().finish(); window.__tempi = [T1 - T0, performance.now() - T1].map(Math.round); await new Promise((r) => setTimeout(r, 250)); sc.passo(0.016, vivi.inPiedi(posa(), H.dialogo ? 1 : 0.016)); disegna(0.016) }
  window.__esci = () => { if (document.body.classList.contains('cartina')) { document.querySelector('#telefono .tasca').click(); S.fase = 'prova' } }
}, [!!process.env.LEVA, !!process.env.TAVOLA])
for (const n of quali === 'tutte' ? Object.keys(SCENE) : quali.split(',')) {
  const t0 = Date.now(); try {
    await p.setViewport({ width: 412, height: 915, deviceScaleFactor: 1 }); const r = await p.evaluate((C) => window.__scena(C), SCENE[n])
    for (const m of misure.split(',')) { const [w, h] = MISURE[m]; await p.setViewport({ width: w, height: h, deviceScaleFactor: +(process.env.DPR ?? 1) }); await new Promise((q) => setTimeout(q, 150)); await p.evaluate(() => window.__foto()); if (process.env.VEDI) console.log(await p.evaluate(() => JSON.stringify({ tempi: window.__tempi, cam: __s.scena.c.position.toArray(), fov: __s.scena.c.fov, att: [...__s.S.R.extra.vivi.compagnia.attori].map(([k, a]) => [k, a.pronto, a.s.gruppo.visible, ...a.s.gruppo.position.toArray()]) }))); await p.screenshot({ path: new URL(`${n}-${m}.jpg`, DOVE).pathname, type: 'jpeg', quality: 86 }) }
    await p.evaluate(() => window.__esci()); console.log(n, r, `${((Date.now() - t0) / 1000).toFixed(0)} s`)
  } catch (e) { console.log('NO', n, e.message.slice(0, 300)) }
}
await b.close(); process.exit(0)
