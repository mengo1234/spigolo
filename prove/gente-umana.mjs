// La gente in pista sembra gente? Senza grafica, sul rilievo vero (il banco è quello di gente-scende.mjs): circa mezzo minuto.
// node prove/gente-umana.mjs [minuti per pista] · SRC=cartella src di un'altra versione, per il confronto · SEME · DATI=1 stampa anche le soste una per una
//   ritmo     quanto si va più forte sulla massima pendenza che di traverso (sotto 1 è al contrario del vero)
//   intrecci  sci, tavole e corpi che si passano attraverso: volte e secondi, fra chi (deve essere zero o quasi)
//   strappi   salti dell'accelerazione, m/s² da un quadro all'altro: il 99° centesimo (più è basso, più è fluido)
//   bordi     quanta parte del tempo si scia lontano dalla mezzeria (oltre metà della mezza pista) · linee: quanto sono sparse le linee medie, in metri
//   cambia    quanto cambia la lunghezza delle curve della stessa persona · simili: quanto due persone si somigliano in media nel modo di scendere
//   soste     quante, dove (perche), che cosa si fa, quanto distano dal bordo e quanto sono girati in modo diverso
import * as THREE from 'three'
import { banco, gelo } from './gente-scende.mjs'
import { via } from '../src/affollamento.js'
const { AltriSciatori, altezza, percorsi, M, vicina, libero, senzaForme } = banco, minuti = +(process.argv[2] ?? 2.5)
let s0 = +(process.env.SEME ?? 11); Math.random = () => { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647 }
const media = (L) => L.reduce((a, q) => a + q, 0) / (L.length || 1), scarto = (L) => { const m = media(L); return Math.sqrt(media(L.map((q) => (q - m) ** 2))) }, pezzo = (L, k) => { const S = [...L].sort((a, b) => a - b); return S[Math.floor((S.length - 1) * k)] ?? 0 }, conta = (L) => L.reduce((c, k) => ((c[k] = (c[k] ?? 0) + 1), c), {})
const A = new AltriSciatori({ scena: new THREE.Scene(), altezza, percorsi, quanti: 14, affolla: true, gelo, impianti: M.impianti.map((i) => ({ ...i })), rifugi: M.rifugi, soste: { vicina, libero, evita: [] } }); A.corpi.Q.quanti = 0
for (let k = 0; k < 40 && !A.fermiPronti; k++) await new Promise((ok) => setTimeout(ok, 5)); await senzaForme(A)
const VERE = percorsi.map((q) => via(q, altezza)), mezza = (n) => VERE[n.qi].mezza(n.s) // la larghezza vera, anche per le versioni che non la conoscevano
const dt = 1 / 60, chi = new Map(), soste = [], strappi = [], dritti = [], traversi = [], lati = [], gesti = []; let ms = 0, N = 0
// chi passa attraverso chi: gli sci (o la tavola) come segmenti lunghi quanto quelli veri, larghi 35 cm in due, e il corpo come un cerchio. Conta le volte e i secondi, per coppia di ruoli
const TOCCA = new Map(), INCROCI = [], mezzoSci = (n) => (n.bimbo ? 0.6 : n.tavola ? 0.76 : 0.84), via_ = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - ax - dx * t, z - az - dz * t) }
function intreccia(A, d) {
  const L = A.lista.filter((n) => n.vivo && !n.va && !n.azione && Math.hypot(n.x - d.x, n.z - d.z) < 70); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const a = L[i], b = L[j], X = b.x - a.x, Z = b.z - a.z; if (X * X + Z * Z > 4 || (a.recita && a.recita === b.recita) || a.giu || b.giu || a.serve || b.serve) continue
    const P = (n) => { const m = mezzoSci(n), s = Math.sin(n.yaw) * m, c = Math.cos(n.yaw) * m; return [n.x - s, n.z - c, n.x + s, n.z + c] }, p = P(a), q = P(b), l = (u, v, w) => (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0]), a0 = [p[0], p[1]], a1 = [p[2], p[3]], b0 = [q[0], q[1]], b1 = [q[2], q[3]]
    const croce = l(a0, a1, b0) * l(a0, a1, b1) < 0 && l(b0, b1, a0) * l(b0, b1, a1) < 0, r = croce ? 0 : Math.min(via_(...a0, ...q), via_(...a1, ...q), via_(...b0, ...p), via_(...b1, ...p)); if (r > 0.3 && Math.hypot(X, Z) > 0.55) continue
    const k = a.i + '-' + b.i, T = TOCCA.get(k), che = a.classe && a.classe === b.classe ? 'classe' : a.gruppo && a.gruppo === b.gruppo ? 'gruppo' : 'estranei', st = [a.stato, b.stato].map((x) => (x === 'scia' ? 'scia' : 'fermo')).sort().join('+'); if (T && N - T.N < 40) { T.N = N; T.o.sec += 0.05; T.o.r = Math.min(T.o.r, r) } else { const o = { che, st, sec: 0.05, r, chi: `${a.stato}/${b.stato} ${a.ruolo}/${b.ruolo} v${a.vc.toFixed(0)}/${b.vc.toFixed(0)} dv${Math.abs(a.yaw - b.yaw).toFixed(1)}` }; INCROCI.push(o); TOCCA.set(k, { N, o }) }
  }
}
const vie = ['Saxner II', 'Kalcher Alm III', 'Enzian I', 'Rinneralm II', 'Blosegg'].map((n) => A.percorsi[percorsi.findIndex((q) => q.nome === n)]).filter(Boolean)
for (const strada of vie) { const d = { a: false, caduta: false }; let s = 30; const prima = new Map()
  for (let t = 0; t < minuti * 60; t += dt, N++) { // chi gioca scende piano e ogni tanto si ferma a guardare
    d.v = t % 50 < 32 ? 6 : 0; s += d.v * dt; if (s > strada.lunga - 60) break; const [x, z] = strada.p(s), [x1, z1] = strada.p(s + 6), tx = (x1 - x) / 6, tz = (z1 - z) / 6, l = Math.sin(s / 13) * 4; Object.assign(d, { x: x + tz * l, z: z - tx * l, rotta: Math.atan2(x1 - x, -(z1 - z)) }); d.y = altezza(d.x, d.z)
    const p0 = performance.now(), c = A.passo(dt, d); ms += performance.now() - p0; if (c) A.butta(c, 1, d.x, d.z)
    for (const n of A.lista) {
      const q = prima.get(n), g = n.g.position, dist = Math.hypot(n.x - d.x, n.z - d.z)
      if (n.vivo && n.stato === 'fermo' && q?.st !== 'fermo' && q?.vivo && !n.classe && !n.recita && !n.serve && !n.finito) soste.push({ i: n.i, dove: n.posto?.perche ?? 'bordo', fa: n.fai, bordo: mezza(n) - Math.abs(A.lat(n, n.s)), yaw: Math.atan2(Math.sin(n.yaw - Math.atan2(-n.posto.tz * n.posto.lato, n.posto.tx * n.posto.lato)), Math.cos(n.yaw - Math.atan2(-n.posto.tz * n.posto.lato, n.posto.tx * n.posto.lato))), n, t: 0, s: n.s | 0, q: n.qi })
      if (n.gesto && n.gesto.nome !== q?.ge && dist < 60) gesti.push(n.gesto.nome)
      if (n.vivo && !n.va && n.stato === 'scia' && !n.giu && !n.classe && !n.serve && !n.salto && dist < 55 && q?.scia) {
        const vx = (g.x - q.x) / dt, vz = (g.z - q.z) / dt, v = Math.hypot(vx, vz), o = n.q.qui(n.s, [])
        if (q.vx !== undefined && v < 25) { const ax = (vx - q.vx) / dt, az = (vz - q.vz) / dt; if (q.ax !== undefined) strappi.push(Math.min(200, Math.hypot(ax - q.ax, az - q.az))); q.ax2 = ax; q.az2 = az
          const k = v > 1 ? (vx * o[2] + vz * o[3]) / v : 1, C = chi.get(n.i) ?? chi.set(n.i, { v: [], lat: [], curve: [], k: [] }).get(n.i), la = (n.x - o[0]) * o[3] - (n.z - o[1]) * o[2]
          if (N % 6 === 0) { C.v.push(v); C.lat.push(la); C.k.push(k); lati.push(Math.abs(la) / mezza(n)); if (n.vc > 2.5 && !n.sbaglio_ && !(n.vs > 0.8 || n.vs < -0.8)) { C.m ??= []; C.m.push([k, v, N]) } }
          const segno = Math.sign(vx * o[3] - vz * o[2]); if (C.segno && segno !== C.segno) { if (C.da !== undefined && n.s > C.da && n.s - C.da < 90) C.curve.push(n.s - C.da); C.da = n.s } C.segno = segno }
        prima.set(n, { vivo: true, scia: true, st: n.stato, x: g.x, z: g.z, vx, vz, ax: q.ax2, az: q.az2, ge: n.gesto?.nome })
      } else prima.set(n, { vivo: n.vivo, scia: n.stato === 'scia' && !n.va, st: n.stato, x: g.x, z: g.z, ge: n.gesto?.nome })
    }
    if (N % 3 === 0) intreccia(A, d)
    for (const S of soste) if (!S.fine) { if (!S.n.vivo || S.n.stato !== 'fermo') S.fine = true; else { S.t += dt; (S.pose ??= new Set()).add(S.n.pose?.nome) } }
  }
  await new Promise((ok) => setTimeout(ok, 0))
}
for (const C of chi.values()) if (C.m?.length > 60) C.m.forEach(([k, v, t], i) => { let a = 0, q = 0; for (let j = Math.max(0, i - 22); j < Math.min(C.m.length, i + 23); j++) if (Math.abs(C.m[j][2] - t) < 135) { a += C.m[j][1]; q++ } if (q > 30) (k > 0.97 ? dritti : k < 0.87 ? traversi : []).push(v * q / a) }) // rispetto alla sua media di quei quattro secondi
const P = [...chi.values()].filter((C) => C.v.length > 80 && C.curve.length > 5).map((C) => [media(C.v), media(C.curve), scarto(C.curve) / media(C.curve), media(C.lat), scarto(C.lat), pezzo(C.k, 0.1)]), M_ = P[0]?.map((_, j) => [media(P.map((q) => q[j])), scarto(P.map((q) => q[j])) || 1]) ?? []
const coppie = []; for (let i = 0; i < P.length; i++) { let m = 1e9; for (let j = 0; j < P.length; j++) if (i !== j) m = Math.min(m, Math.sqrt(P[i].reduce((a, v, k) => a + ((v - P[j][k]) / M_[k][1]) ** 2, 0))); coppie.push(m) }
const o = { minuti: +(N / 3600).toFixed(1), ms: +(ms / N).toFixed(3), persone: P.length, ritmo: +(media(dritti) / media(traversi)).toFixed(2), strappi: +pezzo(strappi, 0.99).toFixed(2), bordi: Math.round(100 * lati.filter((q) => q > 0.5).length / lati.length) + '%', linee: +scarto(P.map((q) => q[3])).toFixed(2), cambia: +media(P.map((q) => q[2])).toFixed(2), diversi: +media(coppie).toFixed(2),
  soste: { quante: soste.length, persone: new Set(soste.map((q) => q.i)).size, dove: conta(soste.map((q) => q.dove)), fa: conta(soste.map((q) => q.fa)), bordo: [0.1, 0.5, 0.9].map((k) => +pezzo(soste.map((q) => q.bordo), k).toFixed(1)), giro: +scarto(soste.map((q) => q.yaw)).toFixed(2), secondi: [0.1, 0.5, 0.9].map((k) => Math.round(pezzo(soste.filter((q) => q.fine).map((q) => q.t), k))) }, gesti: conta(gesti) }
const I = {}; for (const q of INCROCI) { const k = q.che + ' ' + q.st; (I[k] ??= [0, 0])[0]++; I[k][1] = +(I[k][1] + q.sec).toFixed(1) } o.intrecci = { volte: INCROCI.length, secondi: +INCROCI.reduce((a, q) => a + q.sec, 0).toFixed(1), ...I }; if (process.env.DATI) for (const q of INCROCI) console.log('INTRECCIO', q.che, q.st, q.sec.toFixed(1) + 's', q.r.toFixed(2), q.chi); o.campioni = [dritti.length, traversi.length]; console.log(JSON.stringify(o, null, 1)); if (process.env.DATI) for (const q of soste) console.log(q.i, q.n.tipo, q.dove, q.fa, q.t | 0, [...(q.pose ?? [])].join(' ')); process.exit()
