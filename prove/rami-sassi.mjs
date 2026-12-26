// Rami che si spezzano e sassi che schizzano, sul banco degli alberi con gli urti veri: conti e foto. PORTA=5410 [LIVELLO=alta] [SOLO=conti|abete|altri|ghiaia] node prove/rami-sassi.mjs [cartella]   (server acceso, circa un minuto)
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const [, , cartella = 'prove/uscite/rami-sassi'] = process.argv; mkdirSync(cartella, { recursive: true }); let male = 0; const fa = (q) => !process.env.SOLO || process.env.SOLO.split(',').includes(q)
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 100000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] })
const p = await b.newPage(), W = +(process.env.L ?? 760); await p.setViewport({ width: W, height: W * 0.7 | 0 }); p.on('pageerror', (e) => { male++; console.log('ERR', e.stack?.slice(0, 600)) }); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && (male++, console.log('·', m.text().slice(0, 900))))
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/prove/alberi-banco.html?livello=${process.env.LIVELLO ?? 'alta'}`); await p.waitForFunction('window.pronto', { timeout: 60000 })
await p.evaluate(async () => {
  const { Urti } = await import('/src/urti.js'), { roccione, materialePietra } = await import('/src/pietra.js'), P = await import('/src/paesaggio-trame.js'), T = await import('/node_modules/three/build/three.module.js').catch(() => null)
  const B = window.B, M = B.M; let pend = 0; M.altezza = (x, z) => pend * z; M.piste = { vicina: (x, z, q = {}) => { q.margine = -40; return q } }; M.urto = () => null; M.battuto = () => 0; const vuoto = 512; M.paesaggio = { massiPer: new Map(), x0: -vuoto, z0: -vuoto, p: 2, w: vuoto, h: vuoto, pietrisco: new Float32Array(vuoto * vuoto), roc: new Uint8Array(vuoto * vuoto), U: { uRumore: { value: P.tramaRumore() } } }
  const U = window.U = new Urti(M); window.pendio = (k) => { pend = k }
  window.scia = (x, z, rotta, v, extra = {}) => ({ x, z, rotta, v, eventi: [], ...extra })
  window.vai = (d, sec, dt = 1 / 60, ogni = null) => { for (let t = 0; t < sec; t += dt) { const x0 = d.x, z0 = d.z; if (!d.fermo) { d.x += Math.sin(d.rotta) * d.v * dt; d.z -= Math.cos(d.rotta) * d.v * dt } window.ora = (window.ora ?? 100) + dt; B.tocca(d.x, M.altezza(d.x, d.z), d.z, window.ora); if (!d.fermo) U.sciatore(d, x0, z0); U.passo(dt, d, null); B.carico.passo(window.ora); ogni?.(d, t) } return d }
  window.sassi = (q) => { M.paesaggio.pietrisco.fill(q); U.sassi.celle.clear(); U.sassi.centro[0] = 1e9 }
  window.foto = () => document.getElementById('c').toDataURL('image/jpeg', 0.92)
  window.pulito = () => { B.carico.stati.clear(); U.schegge.togli(); U.minuzie.togli(); for (const k in U.rami.conti) U.rami.conti[k] = 0; for (const k in U.sassi.conti) U.sassi.conti[k] = 0 }
})
const vero = (c, t) => { if (!c) { male++; console.log('  NO', t) } }
// ───────── i conti: chi passa accanto agli alberi, a quattro velocità
if (fa('conti')) {
await p.setViewport({ width: 90, height: 60 }) // per i conti l'immagine non serve
const R = await p.evaluate(() => { const out = {}; for (const [nome, tipo] of [['abete', 0], ['larice', 3], ['cirmolo', 4]]) for (const kmh of [6, 15, 30, 60]) { pulito(); const L = []; for (let i = 0; i < 12; i++) L.push([4 + (i % 2 ? 1 : -1) * (0.75 + 0.13 * i), -20 - i * 9, tipo === 4 ? 9 : 13, tipo]); pianta(L); guarda(4, 2, -10, 4, 2, -80, 60); const d = scia(4, -14, 0, kmh / 3.6); let persa = 0; vai(d, 0.01); const v0 = kmh / 3.6; for (let z = 0; z < 12; z++) { guarda(4, 2, -14 - z * 9, 4, 2, -120, 60); const V = d.v; vai(d, 9 / Math.max(1, d.v)); persa += V - d.v; if (d.caduta) { d.caduta = null } d.v = v0; d.rotta = 0; d.x = 4; d.torce = 0 } out[nome + ' ' + kmh] = [U.rami.conti.secchi, U.rami.conti.verdi, +(persa / 12).toFixed(2)] } return out })
console.log('12 alberi sfiorati: [rametti secchi, rami verdi, m/s persi per albero]'); for (const k in R) console.log(' ', k.padEnd(12), R[k].join('  '))
for (const n of ['abete', 'larice']) { vero(R[n + ' 6'][1] === 0, n + ': a 6 km/h nessun ramo verde si spezza'); vero(R[n + ' 60'][1] > R[n + ' 15'][1], n + ': più forte, più rami'); vero(R[n + ' 60'][1] > 3, n + ': a 60 se ne spezzano') } vero(R['abete 15'][0] + R['larice 15'][0] > 0, 'i secchi cedono subito')
const Q = await p.evaluate(() => {
  pulito(); pianta([]); const o = {}; pendio(0.3); sassi(200); const M = U.M, d = scia(4, -40, 0, 11); d.z = 60; const S = U.sassi; S.aggiorna(4, 40, true); o.seminati = [...S.celle.values()].reduce((n, f) => n + f.length / 6, 0) | 0
  let c = 0; for (const z of [60, 40, 20, 0]) { d.x = 4 + c++; d.z = z; d.v = 11; d.rotta = 0; d.caduta = null; vai(d, 1.6) } o.conti = { ...S.conti }
  const g = Object.entries(U.minuzie.tipi).filter(([n]) => /ghiaia|sasso/.test(n)), stato = () => g.flatMap(([n, T]) => Array.from({ length: T.usati }, (_, i) => T.s.slice(i * 14, i * 14 + 14))); const prima = stato().map((s) => [s[0], s[2], s[12]]); d.fermo = true; d.x = 200; const T0 = performance.now(); vai(d, 9); const dopo = stato(); o.fermi = dopo.every((s) => s[12] === 1); o.sotto = Math.max(...dopo.map((s) => M.altezza(s[0], s[2]) - s[1])); o.quanti = dopo.length
  // giù per il pendio (z che cala): un sasso medio lasciato lì con poca spinta rotola a valle
  pulito(); pendio(0.55); for (let i = 0; i < 20; i++) U.minuzie.lancia('sasso', 0, M.altezza(0, 0) + 0.3, 0, 1, 0, -0.5, 0.18); U.neve = () => 0.1; vai(d, 8); const T = U.minuzie.tipi.sasso; o.aValle = [...Array(20).keys()].reduce((s, i) => s - T.s[i * 14 + 2], 0) / 20; pendio(0)
  // macigni e sassi grossi
  sassi(0); for (const [n, s, v] of [['macigno', 1.2, 8], ['scoglio', 0.6, 8]]) { M.paesaggio.massiPer.clear(); M.paesaggio.massiPer.set(-1 * 4096 + 0, new Float32Array([4, -0.3, -30, s, 0, 0, 0])); const e = scia(4.1, -24, 0, v); U.giaPreso.clear(); let min = 99; vai(e, 1.5, 1 / 60, (q) => { min = Math.min(min, q.v) }); o[n] = { z: +e.z.toFixed(1), v: +min.toFixed(1), giu: !!e.caduta, torce: +(e.torce ?? 0).toFixed(2) } } M.paesaggio.massiPer.clear(); return o })
console.log('sassi:', JSON.stringify(Q)); vero(Q.conti.schizzati > 20, 'i sassi schizzano'); vero(Q.fermi && Q.sotto < 0.05, 'si fermano tutti e nessuno sprofonda'); vero(Q.aValle > 0.8, 'sul ripido rotolano a valle'); vero(Q.macigno.z > -30, 'il macigno ferma'); vero(Q.scoglio.z < -31 && Q.scoglio.v < 8, 'lo scoglio basso si passa, perdendo velocità')
await p.setViewport({ width: W, height: W * 0.7 | 0 })
}
// ───────── le foto
{
  const salva = async (nome, f, ...a) => { const u = await p.evaluate(f, ...a); writeFileSync(`${cartella}/${nome}.jpg`, Buffer.from(u.split(',')[1], 'base64')) }
  const albero = (tipo, h, dopo, prima) => { pulito(); pianta([[13.7, -90, h, tipo], [-2, -120, 15, 0], [27, -124, 14, 1]]); const C = [13.7 + 3.1, 1.6, -90 + 3.4]; const f = () => guarda(...C, 13.7, 1.35, -90, 66); f(); if (prima) return foto(); const d = scia(13.7 + 0.72, -84, 0, 15); vai(d, 6.6 / 15); d.fermo = true; d.x = 40; vai(d, dopo); f(); return foto() }
  if (fa('abete')) { await salva('abete-prima', albero, 0, 13, 0, true); for (const t of [0.12, 0.45, 4]) await salva('abete-' + t, albero, 0, 13, t, false) }
  if (fa('altri')) { await salva('larice-4', albero, 3, 13, 4, false); await salva('cirmolo-0.2', albero, 4, 8, 0.2, false) }
  const ghiaia = (dopo) => { pulito(); pianta([]); sassi(220); U.sassi.aggiorna(13.7, -90, true); const S = U.sassi; let m = [0, 0, -1]; for (const f of S.celle.values()) for (let k = 0; k < f.length; k += 6) if (Math.hypot(f[k] - 13.7, f[k + 2] + 90) < 14) { let n = 0; for (let q = 0; q < f.length; q += 6) if (Math.abs(f[q] - f[k]) < 0.5 && Math.abs(f[q + 2] - f[k + 2]) < 1.5) n += f[q + 3] > 0.09 ? 5 : 1; if (n > m[2]) m = [f[k], f[k + 2], n] } const [x, z] = m, f = () => guarda(x + 1.5, 0.75, z - 1.9, x, 0.08, z, 55); f(); if (dopo < 0) return foto(); const d = scia(x, z + 3, 0, 13); vai(d, 3.4 / 13); d.fermo = true; d.x = x + 60; vai(d, dopo); U.sassi.aggiorna(x, z, true); f(); return foto() }
  if (fa('ghiaia')) { await salva('ghiaia-prima', ghiaia, -1); await salva('ghiaia-0.08', ghiaia, 0.08); await salva('ghiaia-3', ghiaia, 3) }
}
await b.close(); console.log(male ? `${male} NO` : 'tutto bene'); process.exit(male ? 1 : 0)
