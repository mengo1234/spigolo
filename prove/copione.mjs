// Quanto si sente il copione. La stessa persona seguita per tre minuti, dieci vicine per un minuto.
// node prove/copione.mjs [stubn saxner kalcher paese sentieri] · SRC=cartella src di un'altra versione · SEC=180 · SEGUI=seme racconta una persona sola
//   uguali     gesti (mano che va e torna) la cui strada intera, punto per punto, ripete entro 4 cm uno già fatto da lei, ogni cento
//   neutra     fra un gesto e il successivo le mani tornano alla posa di riposo, ogni cento passaggi in cui il gesto dopo arriva entro due secondi
//   insieme    due vicini (3 m) che partono entro 0,15 s: quante volte più del puro caso (1 = caso)
//   giunture   accelerazione della mano, m/s², nel mezzo secondo attorno a un cambio di gesto (99º)
//   occhi      quando il corpo si volta di più di 35°, quante volte la testa è partita prima dei piedi, ogni cento
//   ultimo     il passo prima di fermarsi rispetto a uno normale · peso: di quanti cm il bacino va sul piede d'appoggio prima del primo passo
import { festa, orologio, TERRAZZE, K } from './banco-festa.mjs'
const SEC = +(process.env.SEC ?? 180), quali = process.argv.slice(2), dt = 1 / 60, gira = (a) => Math.atan2(Math.sin(a), Math.cos(a)), U = { x: 0, y: 0, z: 0 }, cent = (a, q) => { if (!a.length) return 0; const b = Float64Array.from(a).sort(); return b[Math.min(b.length - 1, Math.floor(q * b.length))] }, med = (a) => a.reduce((s, x) => s + x, 0) / (a.length || 1); void K
for (const quale of quali.length ? quali : ['stubn', 'saxner', 'paese', 'sentieri']) {
  orologio(true); const F = TERRAZZE[quale] ? festa(quale) : await (await import('./banco-paese.mjs')).gente(quale), L = F.g.gente.filter((p) => !p.copione); for (let i = 0; i < 600; i++) F.passo(dt)
  const S = L.map((p) => ({ p, H: [], c: [] })), N = SEC / dt | 0
  for (let i = 0; i < N; i++) { F.passo(dt); for (const s of S) { const c = s.p.corpo, P = c.posa; if (s.p.rif.stato !== 'festa' || c.nuovo || c.cade || c.leva) { s.H.push(null); s.c.push(null); continue }
    const o = new Float32Array(6), co = Math.cos(-c.giro), si = Math.sin(-c.giro); let k = 0; for (const n of ['L_Hand', 'R_Hand']) { P.punto(U, n); const x = U.x - c.x, z = U.z - c.z; o[k++] = x * co + z * si; o[k++] = U.y - c.y; o[k++] = -x * si + z * co } s.H.push(o)
    P.punto(U, 'Pelvis'); const px = U.x, pz = U.z; P.punto(U, 'Head', 0, 0, .1); const ax = U.x, az = U.z; P.punto(U, 'Head'); const a = c.piedi; s.c.push([c.x, c.z, c.giro, Math.hypot(c.vx, c.vz), Math.atan2(ax - U.x, az - U.z), px, pz, a[0].x, a[0].z, a[0].t, a[1].x, a[1].z, a[1].t, c.siede ? 1 : 0]) } }
  const R = { gesti: 0, uguali: 0, passa: 0, neutra: 0, giunture: [], volta: 0, occhi: 0, ultimo: [], peso: [], prima: [] }, D = 15 // campioni per gesto
  for (const s of S) {
    s.via = []; const H = s.H
    for (const m of [0, 3]) {
      // la posa di riposo: il posto dove la mano sta più a lungo
      const C = new Map(); for (let i = 0; i < N; i += 6) if (H[i]) { const k = [0, 1, 2].map((j) => Math.round(H[i][m + j] / .08)).join(); C.set(k, (C.get(k) ?? 0) + 1) } const casa = [...C].sort((a, b) => b[1] - a[1])[0]?.[0].split(',').map((x) => x * .08); if (!casa) continue
      const G = []; let da = -1, zitto = 0, max = 0; for (let i = 6; i < N; i++) { if (!H[i] || !H[i - 6]) { da = -1; continue } const v = Math.hypot(H[i][m] - H[i - 6][m], H[i][m + 1] - H[i - 6][m + 1], H[i][m + 2] - H[i - 6][m + 2]) / .1; if (v > .18) { if (da < 0) { da = i - 6; max = 0 } zitto = 0; max = Math.max(max, Math.hypot(H[i][m] - H[da][m], H[i][m + 1] - H[da][m + 1], H[i][m + 2] - H[da][m + 2])) } else if (da >= 0 && ++zitto > 12) { if (max > .14 && i - 12 - da < 600) G.push([da, i - 12]); da = -1 } }
      const T = G.map(([a, b]) => Array.from({ length: D }, (_, k) => H[Math.round(a + (b - a) * k / (D - 1))].slice(m, m + 3))); R.gesti += G.length
      for (let i = 0; i < G.length; i++) { s.via.push(G[i][0]); if (T.slice(0, i).some((q, j) => Math.abs((G[i][1] - G[i][0]) / (G[j][1] - G[j][0]) - 1) < .25 && q.every((x, k) => x && T[i][k] && Math.hypot(x[0] - T[i][k][0], x[1] - T[i][k][1], x[2] - T[i][k][2]) < .04))) { R.uguali++; const k = s.p.d.ruolo ?? s.p.d.fa + (s.p.d.fa2 ? ':' + s.p.d.fa2 : ''); R.chi ??= {}; R.chi[k] = (R.chi[k] ?? 0) + 1 }
        if (i && G[i][0] - G[i - 1][1] < 120) { R.passa++; const h = H[G[i][0]]; if (Math.hypot(h[m] - casa[0], h[m + 1] - casa[1], h[m + 2] - casa[2]) < .06) R.neutra++ }
        for (const e of G[i]) { let x = 0; for (let j = Math.max(2, e - 15); j < Math.min(N, e + 15); j++) { const a = H[j], b = H[j - 1], c = H[j - 2]; if (a && b && c) x = Math.max(x, Math.hypot(a[m] - 2 * b[m] + c[m], a[m + 1] - 2 * b[m + 1] + c[m + 1], a[m + 2] - 2 * b[m + 2] + c[m + 2]) / dt / dt) } R.giunture.push(x); if (process.env.DIMMI && x > 60) console.log('   strappo', quale, s.p.d.ruolo ?? s.p.d.fa, s.p.seme, (e * dt).toFixed(1), x.toFixed(0), m ? 'dx' : 'sx') } }
    }
    s.via.sort((a, b) => a - b); const c = s.c
    // voltarsi: quando si muove la testa e quando i piedi
    for (let i = 60; i < N - 90; i++) { const a = c[i], b = c[i + 60], z = c[i - 40]; if (!a || !b || !z || a[13]) continue; if (Math.abs(gira(b[2] - a[2])) > .6 && Math.abs(gira(a[2] - z[2])) < .1 && a[3] < .1) { const v = Math.sign(gira(b[2] - a[2])); let te = 999, co = 999; for (let j = i - 40; j < i + 60; j++) { if (!c[j]) break; if (te === 999 && gira(c[j][4] - z[4]) * v > .12) te = j; if (co === 999 && gira(c[j][2] - z[2]) * v > .12) co = j } R.volta++; if (te < co) R.occhi++; i += 90 } }
    // partire e fermarsi
    for (let i = 60; i < N - 60; i++) { const a = c[i], b = c[i - 1]; if (!a || !b || a[13]) continue; if (a[3] > .15 && b[3] <= .15 && c[i - 45] && c[i + 50] && c[i + 50][3] > .6 && c.slice(i - 45, i).every((q) => q && q[3] < .15)) { let j = i - 40; while (j < i + 50 && c[j] && c[j][9] >= 1 && c[j][12] >= 1) j++; const q = c[j], z = c[Math.max(0, j - 30)]; if (q && z && j < i + 50) { const su = q[9] < 1 ? [q[10], q[11]] : [q[7], q[8]], al = q[9] < 1 ? [q[7], q[8]] : [q[10], q[11]], ux = su[0] - al[0], uz = su[1] - al[1], l = Math.hypot(ux, uz) || 1; R.peso.push(((q[5] - z[5]) * ux + (q[6] - z[6]) * uz) / l) } }
      if (a[3] <= .15 && b[3] > .15 && c[i - 50] && c[i - 50][3] > .6 && c[i + 40]?.[3] <= .15) { const P = []; for (let j = Math.max(1, i - 170); j < i + 40; j++) { const q = c[j], z = c[j - 1]; if (!q || !z) continue; for (const f of [7, 10]) if (q[f + 2] >= 1 && z[f + 2] < 1) P.push([q[f], q[f + 1]]) } const l = P.slice(1).map((x, k) => Math.hypot(x[0] - P[k][0], x[1] - P[k][1])); if (l.length > 4) { const n = cent(l.slice(0, -3), .5); let k = l.length - 1; while (k > 2 && l[k] < .24) k--; if (n > .4) R.ultimo.push(l[k] / n) } } }
  }
  // insieme: coppie vicine
  let visti = 0, attesi = 0; for (let a = 0; a < S.length; a++) for (let b = a + 1; b < S.length; b++) { const A = S[a], B = S[b], q = A.c.find(Boolean), z = B.c.find(Boolean); if (!q || !z || TERRAZZE[quale] && Math.hypot(q[0] - z[0], q[1] - z[1]) > 3) continue; let n = 0, vicini = N; if (!TERRAZZE[quale]) { vicini = 0; for (let i = 0; i < N; i += 30) if (A.c[i] && B.c[i] && Math.hypot(A.c[i][0] - B.c[i][0], A.c[i][1] - B.c[i][1]) < 3) vicini += 30; if (vicini < 600) continue } const v = (L) => TERRAZZE[quale] ? L : L.filter((i) => A.c[i] && B.c[i] && Math.hypot(A.c[i][0] - B.c[i][0], A.c[i][1] - B.c[i][1]) < 3), X = v(A.via), Y = v(B.via); for (const i of X) if (Y.some((j) => Math.abs(i - j) <= 9)) n++; visti += n; attesi += X.length * (1 - Math.exp(-Y.length * 19 / vicini)) }
  const f = (x, d = 0) => x.toFixed(d), p100 = (a, b) => f(100 * a / Math.max(1, b))
  console.log(`${quale.padEnd(9)} ${L.length} persone · ${R.gesti} gesti · uguali ${p100(R.uguali, R.gesti)}% · tornano alla neutra ${p100(R.neutra, R.passa)}% di ${R.passa} · insieme ${f(visti / Math.max(1, attesi), 2)} · giunture ${f(cent(R.giunture, .99))} m/s² (metà ${f(cent(R.giunture, .5))}) · occhi prima ${p100(R.occhi, R.volta)}% di ${R.volta} · ultimo passo ${f(med(R.ultimo), 2)} (${R.ultimo.length}) · peso ${f(100 * med(R.peso), 1)} cm (${R.peso.length})`)
  if (process.env.DIMMI) console.log('   ripete:', R.chi)
  if (process.env.SEGUI) { const s = S.find((q) => Math.abs(q.p.seme - process.env.SEGUI) < .01) ?? S[0]; console.log('  ', s.p.d.ruolo ?? s.p.d.fa, s.via.map((i) => (i * dt).toFixed(1)).join(' ')) }
}
orologio(false)
