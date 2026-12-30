// I capelli visti da qualche metro in su: un telo solo, chiuso, pettinato come da vicino. Le colonne vicine hanno i bordi in comune: niente buchi e niente strisce.
// Solo le punte si aprono in ciuffi. Lo usa capelli.js per i livelli 1, 2 e 3 (da vicino ci pensa chiome.js).
const lim = (x, a, b) => Math.min(b, Math.max(a, x)), S = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, mis = (a, b, t) => a + (b - a) * t
const caso = (i, j = 0) => { const v = Math.sin(i * 127.1 + j * 269.5 + 311.7) * 43758.5453; return v - Math.floor(v) }
const uni = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l] }, cro = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], pun = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const CY = 1.703, CZ = .012, G = Math.PI / 180, C = [0, CY, CZ]

/** Cuce le colonne fra loro. colonne: [[punti dalla radice alla punta]]; v(k, j): 0 radice, sotto .35 pieno, 1 punta aperta. */
function cuci(N, colonne, v, seme, molle, ossa, unica = null) {
  const J = colonne.length, K = colonne[0].length
  const no = colonne.map((c, j) => c.map((p, k) => {
    const a = colonne[Math.max(0, j - 1)][k], b = colonne[Math.min(J - 1, j + 1)][k], d = c[Math.max(0, k - 1)], e = c[Math.min(K - 1, k + 1)], fuori = uni([p[0], (p[1] - CY) * (p[1] > CY ? 1 : .1), p[2] - CZ + .01])
    let n = cro([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [e[0] - d[0], e[1] - d[1], e[2] - d[2]]); if (Math.hypot(...n) < 1e-9) return fuori; n = uni(n); const s = pun(n, fuori) < 0 ? -1 : 1; return uni([0, 1, 2].map((i) => n[i] * s + fuori[i] * .8))
  }))
  for (let j = 0; j < J - 1; j++) {
    const v0 = N.P.length / 3, x = caso(j, seme + 4), tinta = unica ?? (x < .16 ? 3 : x > .86 ? 2 : 0), se = 24 + Math.floor(caso(j, seme + 9) * 7.9)
    for (let k = 0; k < K; k++) for (const l of [0, 1]) {
      const p = colonne[j + l][k], os = ossa(p); N.P.push(...p); N.N.push(...no[j + l][k]); N.T.push(tinta)
      N.U.push((se + .02 + .96 * mis(.23, .77, l)) / 32, (molle + .01 + .98 * lim(v(k, j + l), 0, 1)) / 16); N.O.push(...os[0]); N.W.push(...os[1])
      if (k && l) { const q = v0 + k * 2; N.I.push(q - 2, q - 1, q + 1, q - 2, q + 1, q) }
    }
  }
}
const sulla = (a, y) => [Math.sin(a), y, Math.cos(a)]

/** Sciolti: dalla riga giù ai lati e dietro. A: { raggio, attaccatura, attorno } di capelli.js. */
export function teloSciolto(N, liv, c, seme, { riga, fine, mossi, frangia }, A, ossa) {
  const J = [0, 15, 8, 5][liv], sopra = [0, 6, 4, 3][liv], sotto = [0, 5, 3, 2][liv], alto = .0065, molle = fine > 1.5 ? 6 : 9
  const pelle = (a, y, h) => { let r = .1; for (let k = 0; k < 4; k++) { const u = uni([Math.sin(a) * r, y - CY, Math.cos(a) * r - .004]), R = A.raggio(u, c); r = Math.sqrt(Math.max(1e-4, R * R - (y - CY) ** 2)) } return [Math.sin(a) * (r + h), y, .008 + Math.cos(a) * (r + h)] }
  for (const s of [1, -1]) {
    const col = []
    for (let j = 0; j <= J; j++) {
      const q = j / J, az = mis(63, 180, Math.pow(q, .92)), f = mis(.98, -.78, S(0, .85, q) * .55 + .45 * q), z = CZ + Math.sin(f) * .1, u0 = uni([riga * S(-.06, .02, z), Math.cos(f) * .1, z - CZ])
      const yE = mis(1.682, 1.672, q), E = pelle(az * G * s, yE, 0), u1 = uni([E[0] - C[0], E[1] - C[1], E[2] - C[2]]), fi = Math.acos(lim(pun(u0, u1), -1, 1)), a0 = Math.atan2(u0[0], u0[2]), pt = [], bordo = 1 - S(0, .26, q)
      for (let k = 0; k <= sopra; k++) {
        const t = k / sopra, sa = Math.sin(fi) || 1e-3; let u = uni([0, 1, 2].map((i) => u0[i] * Math.sin((1 - t) * fi) / sa + u1[i] * Math.sin(t * fi) / sa))
        // le prime colonne seguono l'attaccatura: la fronte resta scoperta e non si vede la pelle fra il telo e i capelli
        if (bordo > 0) { const a = mis(a0, az * G * s, t), p = pelle(a, mis(A.attaccatura(Math.abs(a) / G, .08) + .001, yE, S(.75, 1, t)), 0), w = uni([p[0], p[1] - CY, p[2] - CZ]); u = uni([0, 1, 2].map((i) => mis(u[i], w[i], bordo))) }
        const r = A.raggio(u, c) + alto * (.62 + .38 * S(0, .3, t)) + .0016 * Math.sin(q * 23 + seme) * S(0, .4, t); pt.push([u[0] * r, CY + u[1] * r, CZ + u[2] * r])
      }
      const da = pt[sopra], zc = -.012, dx = da[0], dz = da[2] - zc, l0 = Math.hypot(dx, dz), ux = dx / l0, uz = dz / l0, giu = fine + (fine > 1.5 ? .012 : .034) * (caso(j % J, seme + (s > 0 ? 1 : j === J ? 1 : 2)) - .5) + .030 * (1 - S(0, .3, q)) - .012 * S(.6, 1, q)
      const caschetto = fine > 1.5
      const nuca = S(.25, .8, -uz)
      let l = l0
      for (let k = 1; k <= sotto; k++) {
        const t = k / sotto, y = mis(da[1], giu, t)
        const m = A.attorno(y, uz < 0) * (Math.abs(ux) * .72 + .28 + Math.abs(uz) * .06) + .004
        const onda = .003 * mossi * Math.sin(t * 7 + q * 17 + seme) * t
        if (caschetto) {
          // Il caschetto finisce al collo. Il volume della schiena qui
          // apriva di colpo le ciocche, soprattutto sul cranio meno profondo.
          // Un arco unico per i due lati, con le punte rivolte all'interno.
          const punta = mis(l0, .084 + .006 * nuca, .72)
          const arco = (.006 + .004 * nuca) * Math.sin(Math.PI * t)
          // Finché c'è ancora la testa dietro, le ciocche le stanno fuori:
          // nei tagli che finiscono sopra il collo il telo entrava nella nuca.
          let testa = 0
          if (y > 1.60) { testa = .09; for (let i = 0; i < 5; i++) { const d = [ux * testa, y - CY, zc + uz * testa - CZ], h = Math.hypot(...d); testa *= mis(1, A.raggio(d.map((x) => x / h), c) / h, .9) } testa += .0065 }
          l = Math.max(m, testa * S(1.598, 1.625, y), mis(l0, punta, S(0, 1, t)) + arco + onda)
        } else {
          const schiena = mis(.108, .142, S(1.54, 1.43, y)) * nuca
          l = Math.max(mis(l, .080, .10), m, schiena) + onda
        }
        pt.push([ux * l, y, zc + uz * l])
      }
      col.push(pt)
    }
    const K = sopra + sotto; cuci(N, col, (k) => k <= sopra ? mis(.21, .33, k / sopra) : mis(.33, 1, Math.pow((k - sopra) / sotto, liv === 1 ? 3 : 4)), seme * 7 + (s > 0 ? 0 : 50), molle, ossa); if (K < 0) return
  }
  if (frangia) {
    const n = [0, 9, 5, 3][liv], K = [0, 4, 3, 2][liv], col = []
    for (let j = 0; j <= n; j++) { const a = mis(-50, 50, j / n) * G, pt = []; for (let k = 0; k <= K; k++) { const t = k / K, y = mis(1.788, 1.726 + .006 * caso(j, seme), t), p = pelle(a * mis(.55, 1, t), Math.min(y, 1.79), .009 + .003 * t); pt.push(p) } col.push(pt) }
    cuci(N, col, (k) => mis(.20, .72, (k / K) ** 2), seme * 7 + 90, 2, ossa)
  }
}

/** Raccolti: dal contorno della testa tutti verso T. meta: 1 o -1 solo quel lato, con la scriminatura in mezzo; 0 tutta la testa. */
export function teloRaccolto(N, liv, c, seme, T, meta, A, ossa) {
  const J = Math.round([0, 30, 22, 14][liv] * (meta ? .8 : 1)), K = [0, 6, 6, 4][liv], giro = [], uT = uni([T[0], T[1] - CY, T[2] - CZ])
  const orlo = (g) => { const a = g * G, y = A.attaccatura(Math.abs(g), .08) + .001; let r = .1; for (let k = 0; k < 4; k++) { const u = uni([Math.sin(a) * r, y - CY, Math.cos(a) * r - .004]), R = A.raggio(u, c); r = Math.sqrt(Math.max(1e-4, R * R - (y - CY) ** 2)) } return uni([Math.sin(a) * r, y - CY, Math.cos(a) * r - .004]) }
  for (let j = 0; j <= J; j++) { const q = j / J
    if (!meta) giro.push(orlo(mis(-180, 180, q))); else if (q < .55) giro.push(orlo(mis(0, 180, q / .55) * meta)); else { const f = mis(-1.95, 1.0, (q - .55) / .45); giro.push(uni([.0006 * meta, Math.cos(f), Math.sin(f)])) } }
  const col = giro.map((a, j) => { const fi = Math.acos(lim(pun(a, uT), -1, 1)), sa = Math.sin(fi) || 1e-3, pt = []
    for (let k = 0; k <= K; k++) { const t = k / K * .97; let u = A.strada(a, uT, t, fi, A.sopra(a, T)); let r = A.raggio(u, c) + .0030 + .0066 * Math.sin(Math.min(1, t * 1.8) * Math.PI / 2) + .0010 * Math.sin(j * 2.3 + seme) * S(0, .3, t), p = [u[0] * r, CY + u[1] * r, CZ + u[2] * r]
      const an = Math.abs(Math.atan2(p[0], p[2] - .008)) / G, su = A.attaccatura(an, .08); if (an < 112 && p[1] < su) { const y = mis(p[1], su, 1 - S(100, 112, an)); if (an < 58) { const w = uni([p[0], y - CY, p[2] - CZ]), R = A.raggio(w, c) + .003; p = [w[0] * R, CY + w[1] * R, CZ + w[2] * R] } else p = [p[0] * 1.02, y, p[2]] } pt.push(p) }
    return pt })
  cuci(N, col, (k) => mis(.20, .34, k / K), seme * 7 + 20 + (meta || 0), 0, ossa)
}

/** Quanto spazio occupano le ciocche di un taglio corto: dalle stesse guide di quando si è vicini, così da lontano la testa ha la stessa forma. Torna { alto(u): metri sopra il cranio, orlo(gradi): fin dove scendono le punte }. */
export function massa(guide, c, A, stem) {
  const NA = 24, NE = 11, cel = Array.from({ length: NA * NE }, () => []), punte = Array.from({ length: NA }, () => []), casella = (u) => [(Math.atan2(u[0], u[2]) / (2 * Math.PI) + 1.5) % 1 * NA, lim((u[1] + .75) / 1.75, 0, .9999) * NE]
  for (const pt of guide) pt.forEach((p, k) => { const d = [p[0], p[1] - CY, p[2] - CZ], l = Math.hypot(...d), u = d.map((x) => x / l), [a, e] = casella(u); if (k) cel[(a | 0) % NA + NA * (e | 0)].push(Math.max(0, l - A.raggio(u, c))); if (k === pt.length - 1) punte[Math.floor((Math.atan2(p[0], p[2] - .008) / (2 * Math.PI) + 1.5) % 1 * NA) % NA].push(p[1]) })
  let H = cel.map((q) => { if (!q.length) return -1; q.sort((x, y) => x - y); return q[Math.floor(q.length * .82)] })
  for (let g = 0; g < 14; g++) H = H.map((h, k) => { const a = k % NA, e = (k - a) / NA; let s = 0, n = 0; for (const [x, y] of [[1, 0], [NA - 1, 0], [0, 1], [0, -1]]) { if (e + y < 0 || e + y >= NE) continue; const q = H[(a + x) % NA + NA * (e + y)]; if (q >= 0) { s += q; n++ } } return h < 0 ? (n ? s / n : -1) : g < 2 && n ? h * .6 + .4 * s / n : h })
  const giu = punte.map((q, a) => { const an = Math.abs((a + .5) / NA * 360 - 180), y = A.attaccatura(an, stem); if (!q.length) return y; q.sort((x, z) => x - z); const g = an, basso = Math.min(y + .002, q[Math.floor(q.length * .12)]); return g < 104 ? Math.max(basso, y - (g < 50 ? .020 : .004)) : basso }) // davanti la frangia, mai sul viso o sull'orecchio
  return { alto: (u) => { const [a, e] = casella(u), x = a - .5 + NA, y = lim(e - .5, 0, NE - 1.001), i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, z = (m, n) => Math.max(0, H[(i + m) % NA + NA * (j + n)]); return mis(mis(z(0, 0), z(1, 0), f), mis(z(0, 1), z(1, 1), f), g) },
    orlo: (gradi) => { const x = ((gradi / 360 + 1.5) % 1) * NA - .5 + NA, i = Math.floor(x), f = x - i; return mis(giu[i % NA], giu[(i + 1) % NA], f) } }
}
/** I corti: un telo chiuso dal cocuzzolo alle punte, alto quanto la massa vera. */
export function teloCorto(N, liv, c, seme, stem, M, A, unica = null, frange = 1 /* quanto si sfila l'orlo: a 1 gli ultimi due centimetri sono fili staccati */) {
  const J = [0, 34, 18, 11][liv], K = [0, 6, 5, 4][liv], V = uni([.012 * (seme % 2 ? 1 : -1), .985, -.20]), col = []
  for (let j = 0; j <= J; j++) {
    const g = mis(-180, 180, j / J), a = g * G, basso = M.orlo(g), y = basso + .006 * (caso(j % J, seme + 3) - .5); let r = .1
    for (let k = 0; k < 4; k++) { const u = uni([Math.sin(a) * r, y - CY, .008 + Math.cos(a) * r - CZ]), R = A.raggio(u, c); r = Math.sqrt(Math.max(1e-4, R * R - (y - CY) ** 2)) }
    const u1 = uni([Math.sin(a) * r, y - CY, .008 + Math.cos(a) * r - CZ]), fi = Math.acos(lim(pun(V, u1), -1, 1)), sa = Math.sin(fi) || 1e-3, pt = []
    for (let k = 0; k <= K; k++) { const t = Math.pow(k / K, .85), u = uni([0, 1, 2].map((i) => V[i] * Math.sin((1 - t) * fi) / sa + u1[i] * Math.sin(t * fi) / sa)), R = A.raggio(u, c) + Math.max(.0012, M.alto(u) * mis(1, .55, S(.72, 1, t))) * (1 + .10 * Math.sin(j * 2.4 + seme + k)); pt.push([u[0] * R, CY + u[1] * R, CZ + u[2] * R]) }
    col.push(pt)
  }
  cuci(N, col, (k) => mis(.22, .34, Math.min(1, k / (K - 1.5))) + (k >= K - 1 ? (k === K ? .60 * frange : .10 * frange) : 0), seme * 7 + 31, 1, () => [[13, 0, 0, 0], [255, 0, 0, 0]], unica)
}
