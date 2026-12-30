// Quello che dice la gente in giro, nel gioco vero: sole sulla neve, bosco, notte, rifugio; a 2, 8 e 20 metri; frase corta e lunga; due insieme; dietro un muro.
// PORTA=5410 USCITE=… node prove/spigolo-scritte-gente.mjs prima|dopo   VISTE=pc,piedi   «dopo» fa tutti e due i vestiti (a, b) nello stesso posto e istante.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const E = process.env, quando = process.argv[2] ?? 'dopo', dir = E.USCITE ?? 'prove/uscite/scritte-gente', t0 = Date.now(), errori = [], dati = {}; mkdirSync(dir, { recursive: true })
const VISTE = { pc: [1280, 720, false], piedi: [412, 915, true] }, VESTITI = quando === 'dopo' ? ['a', 'b'] : [''], ore = () => ((Date.now() - t0) / 1000).toFixed(0) + ' s'
const CORTA = 'Bel salto!', LUNGA = 'Hanno chiuso mezza montagna per la valanga e nessuno dice niente a chi arriva.', RISPOSTA = 'Guarda dove vai!'
const SCENE = [ // posto, ora, [metri, di lato, frase, peso, nome]
  ['neve-2-corta', 'neve', 11, [[2.2, 0, CORTA, 2]]], ['neve-2-lunga', 'neve', 11, [[2.2, 0, LUNGA, 2]]], ['neve-8-lunga', 'neve', 11, [[8, 0, LUNGA, 2, 'Ilse']]], ['neve-20-corta', 'neve', 11, [[20, 0, CORTA, 2]]], ['neve-due', 'neve', 11, [[4.6, -0.8, LUNGA, 2], [5.4, 1, RISPOSTA, 3]]],
  ['bosco-2-corta', 'bosco', 11, [[2.2, 0, CORTA, 2]]], ['bosco-8-lunga', 'bosco', 11, [[8, 0, LUNGA, 3]]], ['bosco-20-lunga', 'bosco', 11, [[20, 0, LUNGA, 2]]],
  ['rifugio-8-lunga', 'rifugio', 14, [[8, 0, LUNGA, 2]]], ['rifugio-due', 'rifugio', 14, [[4.6, -0.8, 'Alt! Carabinieri!', 4], [5.6, 1, LUNGA, 2]]],
  ['notte-2-lunga', 'neve', 21, [[2.2, 0, LUNGA, 2]]], ['notte-8-corta', 'neve', 21, [[8, 0, CORTA, 3]]], ['notte-20-lunga', 'neve', 21, [[20, 0, LUNGA, 2]]],
]
async function vista(v) {
  const [w, h, tel] = VISTE[v], b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 300000, args: ['--no-sandbox', '--enable-gpu', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist', '--mute-audio'] })
  try {
    const p = await b.newPage(); p.setDefaultTimeout(240000); p.setDefaultNavigationTimeout(240000); await p.setViewport({ width: w, height: h, hasTouch: tel, isMobile: tel, deviceScaleFactor: tel ? 2 : 1 }); p.on('console', (m) => { if (/^bosco /.test(m.text())) console.log(v, m.text()) }); p.on('pageerror', (e) => errori.push(v + ' ' + String(e.stack ?? e).slice(0, 300)))
    await p.evaluateOnNewDocument(() => localStorage.setItem('spigolo', JSON.stringify({ pratico: true, scelto: true, modo: 'joystick', attrezzo: 'sci', monete: 400 })))
    await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`); await p.waitForFunction("document.body.dataset.vivo && window.__s?.scena && document.body.dataset.schermo === 'casa'"); await p.evaluate((l) => { __s.scena.scegli(l); __s.scena.bloccaQualita = true; document.querySelector('#aperta').click() }, E.QUALITA ?? 'media')
    await p.waitForFunction("__s.S?.fase === 'scia' && __s.S.gente?.pronti && !document.body.classList.contains('sipario') && __s.S.R.extra.vivi?.H"); console.log(v, 'in pista', ore())
    console.log(v, 'posti', JSON.stringify(await p.evaluate(async () => {
      const u = (n) => performance.getEntriesByType('resource').map((r) => r.name).filter((q) => q.includes(n)).pop() ?? n, { dice } = await import(u('/src/gente-pista.js')), { parlata } = await import(u('/src/parlata.js'))
      const S = __s.S, sc = __s.scena, M = sc.ap, d = S.d, G = window.G = { S, sc, M, dice, parlata, chi: [], posa: null }, h = (x, z) => M.altezza(x, z), pieno = (x, z) => { try { return !!M.urto(x, z) } catch { return false } }
      const disegna = sc.disegna; sc.disegna = function (...a) { const P = G.posa; if (P) { const [x, z, r] = P, fx = Math.sin(r), fz = -Math.cos(r); for (const q of G.chi) { const n = q.n; n.x = x + fx * q.m - fz * q.l; n.z = z + fz * q.m + fx * q.l; n.v = 0; n.g.visible = true; n.g.position.set(n.x, h(n.x, n.z), n.z); n.g.rotation.set(0, Math.atan2(x - n.x, z - n.z), 0); n.g.scale.setScalar(1); n.g.updateMatrixWorld(true) } const y = h(x, z) + 1.75, m = G.chi[0]?.m ?? 8, o = G.chi[0]?.n; sc.c.position.set(x, y, z); sc.c.up.set(0, 1, 0); if (o) sc.c.lookAt(x + fx * m, h(o.x, o.z) + (m < 4 ? 1.35 : 1.5), z + fz * m); sc.c.fov = innerHeight > innerWidth ? 66 : 52; sc.c.aspect = innerWidth / innerHeight; sc.c.updateProjectionMatrix(); sc.c.updateMatrixWorld(true); if (sc.tu?.gruppo) sc.tu.gruppo.visible = false } return disegna.apply(this, a) }
      const libera = (x, z, r, m) => { let n = 0; for (let i = 1; i < m; i += 0.9) if (pieno(x + Math.sin(r) * i, z - Math.cos(r) * i)) n++; return n }, piano = (x, z, r) => { let k = 0; const y = h(x, z); for (const i of [2, 8, 14, 20]) k = Math.max(k, Math.abs(h(x + Math.sin(r) * i, z - Math.cos(r) * i) - y) / i); return k }
      const cerca = (cx, cz, giro, voto) => { let B = null; for (let k = 0; k <= giro; k += 14) for (let a = 0; a < 8; a++) { const x = cx + Math.cos(a * 0.785) * k, z = cz + Math.sin(a * 0.785) * k; if (pieno(x, z)) continue; for (let r = 0; r < 6.28; r += 0.39) { if (libera(x, z, r, 23)) continue; const s = voto(x, z, r) - piano(x, z, r) * 30; if (!B || s > B.s) B = { s, p: [x, z, r] } } } return B?.p }
      G.pieno = pieno
      const fitto = (x, z, r) => { let n = 0; for (let m = 6; m < 34; m += 2.2) for (const l of [-9, -6.5, -4, 4, 6.5, 9]) if (pieno(x + Math.sin(r) * m - Math.cos(r) * l, z - Math.cos(r) * m - Math.sin(r) * l)) n++; return n }, stazione = (x, z) => (M.impianti ?? []).some((i) => (i.annessi ?? []).some((a) => Math.hypot(a.x - x, a.z - z) < 55))
      const tra = () => { // un bosco vero: tanti tronchi alti ai lati e la vista libera in mezzo
        const T = []; for (const f of M.foreste.values()) for (let k = 0; k < f.length; k += 5) if (f[k + 3] > 7) T.push([f[k], f[k + 2]]); const C = new Map(), q = (x, z) => Math.floor(x / 12) + ',' + Math.floor(z / 12); for (const a of T) { const k = q(...a); C.has(k) ? C.get(k).push(a) : C.set(k, [a]) }
        const vicini = (x, z) => { let L = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) L = L.concat(C.get(q(x + i * 12, z + j * 12)) ?? []); return L }; let B = null; const ogni = Math.max(1, Math.floor(T.length / 700))
        for (let i = 0; i < T.length; i += ogni) for (const u of [5, -5]) { const x = T[i][0] + u, z = T[i][1]; if (vicini(x, z).length < 6 || pieno(x, z) || stazione(x, z)) continue; for (let r = 0; r < 6.28; r += 0.52) { if (libera(x, z, r, 23)) continue; const sr = Math.sin(r), cr = Math.cos(r); let n = 0; for (const [a, b] of new Set([...vicini(x + sr * 9, z - cr * 9), ...vicini(x + sr * 24, z - cr * 24)])) { const av = (a - x) * sr - (b - z) * cr, la = Math.abs((a - x) * cr + (b - z) * sr); if (av > 4 && la < 3 + av * 0.45) n++ } const s = Math.min(26, n) - piano(x, z, r) * 25; if (!B || s > B.s) B = { s, n, p: [x, z, r] } } }
        console.log('bosco', T.length, JSON.stringify(B)); return B?.p }
      const R = (S.R.extra.festa?.posti ?? [])[0]; G.posti = { neve: cerca(d.x, d.z, 252, (x, z, r) => -libera(x, z, r, 60) - fitto(x, z, r) * 0.6 - (stazione(x, z) ? 40 : 0)), bosco: tra() }
      if (R) { let B = null; for (let a = 0; a < 6.28; a += 0.26) for (const m of [16, 22, 28]) { const x = R.x + Math.cos(a) * m, z = R.z + Math.sin(a) * m, r = Math.atan2(R.x - x, -(R.z - z)); if (pieno(x, z)) continue; const s = -libera(x, z, r, 10) * 5 - piano(x, z, r) * 20; if (!B || s > B.s) B = { s, p: [x, z, r] } } G.posti.rifugio = B?.p }
      return G.posti
    })))
    let ora = 0
    for (const [nome, dove, alle, chi] of SCENE) {
      const posto = await p.evaluate((q) => G.posti[q], dove); if (!posto) { errori.push(`${v} ${nome}: posto non trovato`); continue }
      await p.evaluate(async ({ posto: [x, z, r], alle, cambia, dove }) => { const { S, M } = G; if (cambia) { M.cielo.ora(alle, 0); M.cielo.meteo('sereno', 0) } S.d.caduta = null; if (G.qui !== dove) { G.qui = dove; S.giro.vai(x, z, r); G.sc.salta = true; await new Promise((q) => setTimeout(q, 2200)) } S.d.v = 0; S.d.x = x; S.d.z = z }, { posto, alle, cambia: ora !== alle, dove }); ora = alle
      for (const s of VESTITI) {
        const R = await p.evaluate(async ({ posto, chi, s, primo }) => {
          const { S, parlata } = G, pausa = (ms) => new Promise((q) => setTimeout(q, ms)); if (s) document.documentElement.dataset.detti = s; for (const q of G.chi) if (q.n.fum) q.n.fum.visible = false; parlata.attivi = []; parlata.dette.clear()
          const L = (S.gente.lista ?? []).filter((n) => !n.bimbo && !n.giu && n.g); G.chi = chi.map(([m, l, testo, peso, noto], i) => ({ m, l, testo, peso, noto, n: L[i] })); G.posa = posto; S.d.v = 0; S.d.x = posto[0]; S.d.z = posto[1]; await pausa(primo ? 900 : 350)
          const lui = (q) => Math.hypot(q.n.x - posto[0], q.n.z - posto[1]); for (let i = 0; i < 60 && G.chi.some((q) => Math.abs(lui(q) - Math.hypot(q.m, q.l)) > 1.5); i++) await pausa(100); parlata.passo?.(0, S.d); const no = []; parlata.zitti = parlata.allarme = parlata.chiacchiera = 0; for (const q of G.chi) { q.n.noto = q.noto; q.n.vivo = true; if (!G.dice(q.n, q.testo, 30, 2.35, q.peso, 'prova')) no.push(q.testo) } parlata.zitti = 99; await pausa(2300); return { no, scritte: G.chi.map((q) => ({ lato: q.n.fum?.userData.lato, lettera: +(q.n.fum?.userData.lettera ?? 0).toFixed?.(1), parole: q.n.fum?.userData.scritta?.uscite, su: q.n.fum?.userData.scritta?.su ?? q.n.fum?.userData.scritta?.e?.classList.contains('su') })) }
        }, { posto, chi, s, primo: s === VESTITI[0] })
        writeFileSync(`${dir}/${quando}${s ? '-' + s : ''}-${v}-${nome}.jpg`, await p.screenshot({ type: 'jpeg', quality: 90 })); dati[`${v} ${nome} ${s}`] = R; if (R.no.length) errori.push(`${v} ${nome} ${s}: non parla ${R.no}`)
      }
    }
    console.log(v, 'foto fatte', ore())
    const conto = await p.evaluate(async (dopo) => {
      const { S, sc, M, parlata } = G, pausa = (ms) => new Promise((q) => setTimeout(q, ms)), t0 = sc.r.info.memory.textures, n = G.chi[0].n; let ms = 0, volte = 0
      for (let i = 0; i < 90; i++) { parlata.attivi = []; parlata.zitti = parlata.allarme = parlata.chiacchiera = 0; G.dice(n, `Frase di prova numero ${i}, detta passando`, 3, 2.35, 4, 'prova'); if (n.fum && !n.fum.conta) { const f = n.fum.onBeforeRender; n.fum.conta = true; n.fum.onBeforeRender = function (...a) { const t = performance.now(); f.apply(this, a); ms += performance.now() - t; volte++ } } await pausa(45) }
      const r = { trame: sc.r.info.memory.textures - t0, scritteVive: document.querySelectorAll('.detto').length, msPerFotogramma: +(ms / Math.max(1, volte)).toFixed(3) }; await pausa(700); r.dopoUnPo = document.querySelectorAll('.detto').length
      if (dopo && G.posti.rifugio) { // dietro la casa non si legge, davanti sì
        const c = M.case.reduce((a, b) => (Math.hypot(a.p[0] - G.posti.rifugio[0], a.p[1] - G.posti.rifugio[1]) < Math.hypot(b.p[0] - G.posti.rifugio[0], b.p[1] - G.posti.rifugio[1]) ? a : b)); r.muro = []; let giro = 0; for (let a = 0; a < 6.28; a += 0.39) if (!G.pieno(c.p[0] - Math.sin(a) * 14, c.p[1] + Math.cos(a) * 14)) { giro = a; break } const x = c.p[0] - Math.sin(giro) * 14, z = c.p[1] + Math.cos(giro) * 14; S.giro.vai(x, z, giro); await pausa(1500)
        for (const [come, dir, m] of [['davanti', giro + Math.PI, 8], ['dietro la casa', giro, 27]]) { G.chi = [{ n, m, l: 0 }]; G.posa = [x, z, dir]; S.d.x = x; S.d.z = z; n.vivo = true; for (let i = 0; i < 60 && Math.abs(Math.hypot(n.x - x, n.z - z) - m) > 1.5; i++) await pausa(100); parlata.attivi = []; parlata.dette.clear(); parlata.zitti = parlata.allarme = 0; const si = G.dice(n, `Mi vedi ${come}?`, 9, 2.35, 4, 'prova'); await pausa(1500); r.muro.push([come, si, n.fum.userData.scritta?.muro ?? null, !!n.fum.userData.scritta?.e.classList.contains('su')]) } }
      return r
    }, quando === 'dopo'); dati[`${v} conto`] = conto; if (quando === 'dopo') { const [f, d] = conto.muro ?? []; if (!f?.[3]) errori.push(v + ': davanti non si legge'); if (!d?.[1] || d[3]) errori.push(v + ': dietro la casa si legge') } console.log(v, JSON.stringify(conto))
  } catch (e) { errori.push(v + ' ' + String(e.stack ?? e).slice(0, 500)) } finally { await b.close().catch(() => {}) }
}
for (const v of (E.VISTE ?? 'pc,piedi').split(',')) await vista(v)
writeFileSync(`${dir}/${quando}.json`, JSON.stringify({ dati, errori }, null, 1)); for (const e of [...new Set(errori)].slice(0, 12)) console.log('ERR', e); console.log('fatto', ore()); process.exit(quando === 'dopo' && errori.length ? 1 : 0)
