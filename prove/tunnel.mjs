// I tunnel di ghiaccio sul terreno vero, senza grafica: node prove/tunnel.mjs
import { mondoVero } from './mondo-vero.mjs'
import * as THREE from 'three'
import { strade } from './strade-sci.mjs'
let ko = 0; const ok = (c, t) => { if (!c) ko++; console.log(c ? '  ok ' : '  NO ', t) }, { hypot, sin, cos, atan2, abs, max, min, PI } = Math
const M = await mondoVero(), nuda = M.altezza.bind(M), { Tunnel, TUNNEL } = await import('../src/tunnel-ghiaccio.js'); M.materialeNeve = null
const A = { record: {}, soldi: 0, detti: [], salvati: 0, avviso(t) { this.detti.push(t) }, moneta(n) { this.soldi += n }, salva() { this.salvati++ }, suono: { n: 0, nota() { this.n++ } } }
const V = strade(M), R = { M, scena: new THREE.Scene(), A, G: null }, U = new Tunnel(R), d = { x: 0, z: 0, v: 9, rotta: 0, y: null }, k = { d, puoToccare: true, interagisce: true }
for (const T of U.lista) {
  const G = T.G; console.log(`\n${G.nome}: ${(G.a - G.da)} m al coperto, quota ${G.fondo(G.da).toFixed(0)} → ${G.fondo(G.a).toFixed(0)}`)
  // il posto
  { const a = G.posto(0), b = G.posto(G.n), i = V.arriva([a.x, a.z]), o = V.torna([b.x, b.z]); ok(i && o, `ci si arriva sciando da ${i?.dove} (${i?.metri} m) e si torna in ${o?.dove} (${o?.metri} m)`) }
  let pista = -99, bosco = 0, urti = 0, sotto = 9, sopra = 0, pmin = 9, pmax = -9; const u0 = M.urto
  for (let s = 0; s <= G.n; s++) for (const l of [-8, -4, -2, 0, 2, 4, 8]) { const p = G.posto(s, l); pista = max(pista, M.piste.vicina(p.x, p.z, {}).margine); bosco = max(bosco, M.coperto(p.x, p.z)); if (abs(l) <= 2 && u0(p.x, p.z)) urti++; if (abs(l) <= 4 && s > G.da && s < G.a) { const h = M.altezza(p.x, p.z) - nuda(p.x, p.z); sotto = min(sotto, h); sopra = max(sopra, h) } }
  for (let s = 4; s < G.n - 4; s++) { const a = G.posto(s), b = G.posto(s + 1), q = M.altezza(a.x, a.z) - M.altezza(b.x, b.z); pmin = min(pmin, q); pmax = max(pmax, q) }
  ok(pista < -14 && bosco < 0.1, `fuori pista e senza bosco: pista a ${(-pista).toFixed(0)} m, bosco ${bosco.toFixed(2)}`); ok(urti === 0, `linea libera: ${urti} ostacoli`); ok(sotto > 0, `il terreno non buca il fondo: resta sotto di ${sotto.toFixed(2)}–${sopra.toFixed(2)} m`); ok(pmin > 0.08 && pmax < 0.6, `si scende sempre e senza gradini: ${pmin.toFixed(2)}–${pmax.toFixed(2)} m per metro`)
  let largo = 9, alto = 9; for (let s = G.da; s <= G.a; s++) { largo = min(largo, 2 * G.mezza(s)); alto = min(alto, G.volta(s)) } ok(2 * G.mezza(G.da) >= 5 && 2 * G.mezza(G.a) >= 5 && largo > 5 && alto > 3.8, `bocche ${(2 * G.mezza(G.da)).toFixed(1)} e ${(2 * G.mezza(G.a)).toFixed(1)} m, mai meno di ${largo.toFixed(1)} × ${alto.toFixed(1)} m`)
  // nasce a fette
  const c = G.posto(0); d.x = c.x; d.z = c.z; let n = 0, lunga = 0, fuoriTempo = 0; while (T.stato !== 'pronto' && n < 9000) { const t = performance.now(); U.passo(1 / 60, k); const q = performance.now() - t; lunga = max(lunga, q); if (q > 30) fuoriTempo++; n++ } let tri = 0; T.S.g.traverse((o) => { const g = o.geometry; if (g) tri += (g.index?.count ?? g.attributes.position.count) / 3 * (o.count ?? 1) }); ok(T.stato === 'pronto' && tri < 260000, `nasce in ${n} fotogrammi, il più lungo ${lunga.toFixed(0)} ms, ${(tri / 1000).toFixed(0)} mila triangoli`)
  let rotti = 0; T.S.g.traverse((o) => { for (const a of Object.values(o.geometry?.attributes ?? {})) for (let i = 0; i < a.array.length; i++) if (!Number.isFinite(a.array[i])) { rotti++; break } }); ok(!rotti, `forme senza numeri rotti: ${rotti}`)
  // la duna copre la volta e non entra dentro
  { const D = T.S.g.userData.duna, H = new THREE.Raycaster(); D.material = new THREE.MeshBasicMaterial({ side: 2 }); let buchi = 0, basso = 9; for (let s = G.da + 1.5; s < G.a - 1.5; s += 1.7) for (const t of [0.12, 0.25, 0.4, 0.5, 0.6, 0.75, 0.88]) { const [x, y, z] = G.parete(s, t); H.set(new THREE.Vector3(x, y - 0.4, z), new THREE.Vector3(0, 1, 0)); const q = H.intersectObject(D)[0]; if (!q) buchi++; else basso = min(basso, q.distance - 0.4) } ok(!buchi && basso > 0.05, `la duna sta sopra la volta: ${buchi} buchi, almeno ${basso.toFixed(2)} m`) }
  // si passa sciando, di proposito anche storti: dentro si resta, e la telecamera con noi
  for (const storto of [0, 0.5, -0.6]) { const p = G.posto(2, storto * 3); Object.assign(d, { x: p.x, z: p.z, rotta: atan2(p.tx, -p.tz), v: 10, y: null, caduta: null }); let t = 0, fuori = 0, cam = 0, urto = 0; const o = {}; A.soldi = 0
    while (t < 25) { const q = G.dove(d.x, d.z, o); if (!q || q.s > G.n - 2) break; const s = q.s, a = G.posto(min(G.n, s + 7), storto * 6 * sin(s / 6)), g = atan2(a.x - d.x, d.z - a.z); d.rotta += atan2(sin(g - d.rotta), cos(g - d.rotta)) * 0.08; d.x += sin(d.rotta) * d.v / 60; d.z -= cos(d.rotta) * d.v / 60; if (M.urto(d.x, d.z)) urto++; U.passo(1 / 60, k); const w = G.dove(d.x, d.z, o); if (w && w.s > G.da + 1 && w.s < G.a - 1) { if (abs(w.l) > G.mezza(w.s) - 0.7) fuori++
      const P = new THREE.Vector3(d.x - sin(d.rotta) * 5, M.altezza(d.x, d.z) + 3.2, d.z + cos(d.rotta) * 5), Q = new THREE.Vector3(d.x + sin(d.rotta) * 5, M.altezza(d.x, d.z), d.z - cos(d.rotta) * 5); U.sguardo(P, Q); const e = G.dove(P.x, P.z, o); if (e && e.s > G.da + 0.5 && (abs(e.l) > G.mezza(e.s) - 0.9 || P.y > G.fondo(e.s) + G.volta(e.s) * Math.sqrt(max(0, 1 - (e.l / G.mezza(e.s)) ** 2)) - 0.5 || P.y < M.altezza(P.x, P.z) + 0.4)) cam++ } t += 1 / 60 }
    ok(t < 24 && !fuori && !cam && (storto || !urto), `sciato ${storto ? 'storto ' + storto : 'dritto'}: ${t.toFixed(1)} s, fuori parete ${fuori}, telecamera fuori ${cam}, colonna ${urto}, monete ${A.soldi}`) }
  // premi: il baule e la rara una volta sola
  const vai = (q) => { d.x = q.x; d.z = q.z; d.v = 1; U.passo(1 / 60, k); U.passo(1 / 60, k) }, B = T.S.baule, p = G.posto(B.s, B.l + 1.6); A.record = {}; vai(p); const uno = A.record.tunnel?.[G.id]?.baule; A.soldi = 0; const s0 = T.S.baule.preso; vai(G.posto(G.da - 5)); vai(p); ok(uno === 1 && s0 && A.soldi < 30, 'il baule si apre una volta sola')
  vai(T.S.rara); ok(A.record.tunnel[G.id].rara === 1, 'la moneta nascosta si prende e resta presa'); A.soldi = 0; vai(G.posto(G.da - 5)); vai(T.S.rara); ok(A.soldi < 15, 'e non torna')
  // di fianco si sbatte, e le canne hanno suonato
  { const q = G.posto(G.sala, G.mezza(G.sala) + 2), w = G.posto(G.sala, 1), z = G.posto(G.da - 4, 0); ok(M.urto(q.x, q.z) && !M.urto(w.x, w.z) && !M.urto(z.x, z.z), 'la duna si urta di fianco; dentro e davanti alla bocca no') } ok(A.suono.n > 20, `le canne suonano: ${A.suono.n} note`)
  // quanto pesa per chi è lontano
  { d.x = -1500; d.z = 400; const t = performance.now(); for (let i = 0; i < 20000; i++) M.altezza(-1500 + i % 50, 400); const con = performance.now() - t, t1 = performance.now(); for (let i = 0; i < 20000; i++) nuda(-1500 + i % 50, 400); const senza = performance.now() - t1, t2 = performance.now(); for (let i = 0; i < 2000; i++) U.passo(1 / 60, k); ok(con < senza * 1.6 + 5 && (performance.now() - t2) / 2000 < 0.05, `da lontano non pesa: altezza ${con.toFixed(0)} contro ${senza.toFixed(0)} ms, passo ${((performance.now() - t2) / 2).toFixed(1)} µs`) }
}
console.log(ko ? `\n${ko} NO` : '\ntutto bene'); process.exit(ko ? 1 : 0)
