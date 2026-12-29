// La spinta coi bastoncini a passo pattinato, fotogramma per fotogramma, nel gioco vero e a passo fisso: pista piana e fuoripista.
// CHROME=… ANGOLO=swiftshader PORTA=5412 node prove/spinta-passo.mjs cartella [pista-dietro,fuori-lato,…]   LIVELLO=ultra  NEVE=0.6 (neve caduta)
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const cartella = process.argv[2] ?? 'prove/uscite/spinta-passo', solo = process.argv[3]?.split(','), e = process.env; mkdirSync(cartella, { recursive: true })
const b = await puppeteer.launch({ executablePath: e.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--no-sandbox', '--enable-gpu', `--use-angle=${e.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); await p.setViewport({ width: 720, height: 560 }); p.setDefaultTimeout(900000); p.on('console', (m) => { if (m.text().startsWith('spinta')) console.log(m.text()) }); p.on('pageerror', (g) => console.log('ERR', g.stack?.slice(0, 500)))
await p.goto(`http://127.0.0.1:${e.PORTA ?? 5410}/`); await p.waitForFunction('document.body.dataset.vivo'); await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("document.body.dataset.schermo === 'sci'"); await new Promise((r) => setTimeout(r, 1500))
const luoghi = await p.evaluate(async (liv) => {
  const s = window.__s, S = s.S, sc = s.scena, M = sc.ap, d = S.d; if (liv) sc.scegli(liv)
  S.fase = 'pausa'; await new Promise((r) => setTimeout(r, 300)); sc.disegna_ = sc.disegna.bind(sc); sc.disegna = () => {}
  const G = (x, z) => Math.hypot(M.altezza(x + 3, z) - M.altezza(x - 3, z), M.altezza(x, z + 3) - M.altezza(x, z - 3)) / 6
  let pista = null, meglio = 9
  for (const q of M.M.piste) for (let i = 4; i + 14 < q.p.length; i += 3) { const [x, z] = q.p[i], [u, v] = q.p[i + 5], L = Math.hypot(u - x, v - z); if (L < 12) continue; const giu = (M.altezza(x, z) - M.altezza(x + (u - x) / L * 40, z + (v - z) / L * 40)) / 40, k = Math.abs(giu - 0.03) + G(x, z) * 0.3; if (k < meglio) { meglio = k; pista = { x, z, r: Math.atan2(u - x, -(v - z)), giu } } }
  let fuori = null; meglio = 9; const w = {}
  for (let x = M.min[0] + 200; x < M.max[0] - 200; x += 31) for (let z = M.min[1] + 200; z < M.max[1] - 200; z += 31) { const m = M.piste.vicina(x, z, w).margine; if (m > -25 || m < -160) continue; const g = G(x, z); if (g > 0.09) continue; const r = Math.atan2(-(M.altezza(x + 4, z) - M.altezza(x - 4, z)), M.altezza(x, z + 4) - M.altezza(x, z - 4)); let k = Math.abs(g - 0.04) + 0.002 * Math.abs(m + 40); for (let a = 5; a < 45; a += 5) { const X = x + Math.sin(r) * a, Z = z - Math.cos(r) * a; if (M.urto(X, Z)) k += 1; k += Math.max(0, G(X, Z) - 0.09) } if (k < meglio) { meglio = k; fuori = { x, z, r } } }
  const cerca = (da, a, giu) => { let b = null, m9 = 9; for (let x = M.min[0] + 200; x < M.max[0] - 200; x += 37) for (let z = M.min[1] + 200; z < M.max[1] - 200; z += 37) { const m = M.piste.vicina(x, z, w).margine; if (m > a || m < da) continue; const g = G(x, z), r = Math.atan2(-(M.altezza(x + 4, z) - M.altezza(x - 4, z)), M.altezza(x, z + 4) - M.altezza(x, z - 4)); let k = Math.abs(g - giu); if (m < 0) for (let q = -10; q < 90; q += 5) for (const l of [-7, 0, 7]) { const X = x + Math.sin(r) * q + Math.cos(r) * l, Z = z - Math.cos(r) * q + Math.sin(r) * l; k += 0.6 * Math.max(0, M.bosco(X, Z, M.altezza(X, Z), -40)) } /* niente alberi: si guarda la neve */ for (let q = 6; q < 55; q += 6) { const X = x + Math.sin(r) * q, Z = z - Math.cos(r) * q; if (M.urto(X, Z)) k += 1; k += 0.4 * Math.abs(G(X, Z) - giu); if (M.piste.vicina(X, Z, w).margine > a + 8) k += 0.2; if (M.piste.vicina(X, Z, w).margine < da - 8) k += 0.4 } if (k < m9) { m9 = k; b = { x, z, r } } } return b }
  const fitto = () => { let b = null, m9 = -9; for (let x = M.min[0] + 200; x < M.max[0] - 200; x += 37) for (let z = M.min[1] + 200; z < M.max[1] - 200; z += 37) { const m = M.piste.vicina(x, z, w).margine; if (m > -20 || m < -120) continue; const g = G(x, z), r = Math.atan2(-(M.altezza(x + 4, z) - M.altezza(x - 4, z)), M.altezza(x, z + 4) - M.altezza(x, z - 4)); let k = -2 * Math.abs(g - 0.22); for (let q = 0; q < 50; q += 6) { const X = x + Math.sin(r) * q, Z = z - Math.cos(r) * q; k += Math.min(0.8, M.bosco(X, Z, M.altezza(X, Z), -40)) / 9 } if (k > m9) { m9 = k; b = { x, z, r, giu: g } } } return b }
  window.LU = { pista, fuori, curva: cerca(9, 40, 0.3), polvere: cerca(-160, -25, 0.38), bosco: fitto() }; return window.LU
}, e.LIVELLO)
console.log(JSON.stringify(luoghi))
const VISTE = { dietro: [0.25, 4.6, 1.95, 0.8, 50], tre: [1.7, -2.5, 1.0, 0.5, 50], lato: [3.1, 0.1, 0.8, 0.6, 46], sci: [1.0, 1.5, 0.75, 0.1, 50], gioco: null } // di fianco, dietro, alto, mira, campo
for (const dove of ['pista', 'fuori', 'curva', 'polvere', 'bosco']) { // pista e fuori: si spinge sul piano · curva e polvere: si scia, da una lamina all'altra
  const viste = Object.fromEntries(Object.entries(VISTE).filter(([v]) => !solo || solo.includes(`${dove}-${v}`))); if (!Object.keys(viste).length) continue
  const r = await p.evaluate(async (dove, viste, neve, N, OGNI) => {
    const { BRACCIA } = await import('/src/sciatore.js'), s = window.__s, S = s.S, sc = s.scena, M = sc.ap, d = S.d, L = LU[dove], c = s.comandi, out = []
    M.cielo.auto = false; M.cielo.ora?.(11, 0); S.giro.vai(L.x, L.z, L.r); const scia = dove === 'curva' || dove === 'polvere' || dove === 'bosco'; d.v = dove === 'bosco' ? 6 : scia ? 13 : 0.6; d.immune = 99; sc.salta = true; console.log('spinta: si prepara'); M.prepara(L.x, L.z); await M.pronto; console.log('spinta: pronto'); if (neve !== undefined) M.nevicata?.imposta?.({ posata: neve, pista: neve, fuori: neve })
    const vero = (sc.mondoPasso ??= M.aggiorna.bind(M)); M.aggiorna = () => {} // il mondo si aggiorna solo per lo scatto
    const t0 = performance.now(), e_ = true, dt = 1 / 60, righe = []; if (!scia) c.giu.add('racchetta'); let k = scia ? 60 : 0
    for (; out.length < N; k++) {
      if (scia) { c.L.x = 0.85 * Math.sin((k - 60) / 60 * 2.6); c.L.y = 0 } const m = c.leggi(d, dt); S.giro.passo(m, dt)
      sc.passo(dt, { leva: m.leva, spigolo: scia ? d.spigolo : 0, piega: m.piegaPosa ?? (m.piegaS + m.piegaD) / 2, angolazione: m.angolazione, bustoAvanti: m.bustoAvanti, giroSpalle: m.giroSpalle, avanti: 0, base: Math.min(1.4, Math.max(0.6, m.base / 0.85)), braccia: m.braccia ?? BRACCIA, testaG: m.testaGiro, testaS: m.testaSu, testaL: m.testaLato, alzaS: m.alzaS, alzaD: m.alzaD })
      if (k === 0 || k === 100) for (let j = 0; j < 3; j++) vero(sc.c, sc.tu.gruppo.position, sc.t)
      if (k >= 110 && (k - 110) % OGNI === 0) {
        const C = sc.c, P = C.position.clone(), Q = C.quaternion.clone(), F = C.fov, foto = {}, u = Math.sin(d.rotta), w = -Math.cos(d.rotta), y = (d.y ?? M.altezza(d.x, d.z)) - (d.affondo ?? 0) * 0.6; vero(C, sc.tu.gruppo.position, sc.t)
        for (const [n, V] of Object.entries(viste)) { if (V) C.position.set(d.x - w * V[0] - u * V[1], y + V[2], d.z + u * V[0] - w * V[1]); if (V) { C.position.y = Math.max(C.position.y, M.altezza(C.position.x, C.position.z) + 0.3); C.lookAt(d.x, y + V[3], d.z); C.fov = V[4] } C.updateProjectionMatrix(); C.updateMatrixWorld(); (sc.ritrae ? sc.ritrae() : sc.r.render(M.scena, C)); foto[n] = sc.r.domElement.toDataURL('image/jpeg', 0.9) }
        C.position.copy(P); C.quaternion.copy(Q); C.fov = F; C.updateProjectionMatrix(); out.push(foto)
      }
      if (e_ && k % 20 === 0) console.log('spinta', k, Math.round(performance.now() - t0), d.v.toFixed(2)); if (k % 10 === 0) righe.push([d.v.toFixed(1), (d.racchette.rema || 0).toFixed(2), ...sc.tu.piedi.map((q) => (q.position.y * 100).toFixed(0)), (d.fresca ?? 0).toFixed(2), (d.affondo ?? 0).toFixed(2), 'lamina' + (d.spigolo ?? 0).toFixed(0), ...((sp) => { const n = [0, 0, 0]; for (let i = 0; i < sp.vivi; i++) if (sp.s[i * 13 + 6] > 0) n[sp.s[i * 13 + 9]]++; return ['grani' + n[0], 'nuvole' + n[1], 'schermo' + sp.pieno.toFixed(2)] })(sc.fxAp?.sp ?? sc.fx.sp)].join('/'))
    }
    c.giu.delete('racchetta'); c.L.x = 0; M.aggiorna = vero; return { out, righe }
  }, dove, viste, e.NEVE === undefined ? undefined : +e.NEVE, +(e.QUANTE ?? 8), +(e.OGNI ?? 9))
  r.out.forEach((f, i) => { for (const [n, u] of Object.entries(f)) writeFileSync(`${cartella}/${dove}-${n}-${String(i).padStart(2, '0')}.jpg`, Buffer.from(u.split(',')[1], 'base64')) }); console.log(dove, r.out.length, r.righe.join(' '))
}
await b.close()
