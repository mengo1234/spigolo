// La scocca delle motoslitte, a pannelli veri: ogni pannello è una lamiera col bordo ripiegato in dentro, e fra l'uno e l'altro resta la fuga sul guscio nero.
// La usano le sportive e quelle da montagna (slitte.js) e quella del soccorso (macchine.js). Il davanti guarda +z.
// Superficie: h va dal centro del cofano (0) al filo della vasca (5), t dal cruscotto (0) al muso (1), l è il lato (±1).
const PI = Math.PI, PI2 = PI * 2, limita = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t
const curva = (K) => (t) => { t = limita(t, 0, 0.99999) * (K.length - 1); const i = Math.floor(t), f = t - i, a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(K.length - 1, i + 2)]; return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))) }
const Z = curva([-0.10, 0.14, 0.40, 0.66, 0.92, 1.14])
const X = [[0, 0, 0, 0, 0, 0], [0.085, 0.112, 0.125, 0.120, 0.105, 0.075], [0.200, 0.268, 0.300, 0.295, 0.258, 0.185], [0.236, 0.335, 0.400, 0.408, 0.352, 0.238], [0.236, 0.322, 0.372, 0.374, 0.322, 0.214], [0.19, 0.24, 0.27, 0.265, 0.23, 0.15]].map(curva)
const Y = [[0.925, 0.985, 0.958, 0.866, 0.736, 0.606], [0.918, 0.972, 0.944, 0.852, 0.722, 0.594], [0.850, 0.880, 0.852, 0.772, 0.664, 0.562], [0.700, 0.700, 0.680, 0.636, 0.576, 0.514], [0.500, 0.480, 0.465, 0.455, 0.446, 0.440], [0.385, 0.350, 0.334, 0.338, 0.356, 0.385]].map(curva)
export const pelle = (h, t, l) => { const i = Math.min(4, Math.floor(limita(h, 0, 4.9999))), f = limita(h, 0, 5) - i; return [l * mix(X[i](t), X[i + 1](t), f), mix(Y[i](t), Y[i + 1](t), f), Z(t)] }
/** Un punto alzato di f metri dalla pelle, lungo la sua normale. */
export const su = (h, t, l, f = 0) => {
  const e = 0.01, i = Math.min(4, Math.floor(limita(h, 0, 4.9999))), h0 = Math.max(i, h - e), h1 = Math.min(i + 1, h + e), a = pelle(h1, t, l), b = pelle(h0, t, l), c = pelle(h, Math.min(1, t + e), l), d = pelle(h, Math.max(0, t - e), l), p = pelle(h, t, l)
  const u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], v = [c[0] - d[0], c[1] - d[1], c[2] - d[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], k = f / (Math.hypot(...n) * -l || 1); return [p[0] + n[0] * k, p[1] + n[1] * k, p[2] + n[2] * k]
}
/** Un pannello: quattro angoli [h, t] sulla pelle (alto dietro, basso dietro, basso davanti, alto davanti), alto `f`, bombato `gonfio`, col bordo ripiegato di `giu`. */
export function pannello(B, l, [a, b, c, d], { f = 0.004, giu = 0.016, gonfio = 0.004, n = [8, 16], zona = null, metri = [0.3, 0.9], stampa = null, rilievo = null } = {}) {
  const G = B.grado, passi = (n, orlo) => { const m = Math.max(1, Math.round(n * (G > 1 ? 1 : G ? 0.5 : 0.25))), P = Array.from({ length: m + 1 }, (_, i) => [i / m, 0]); if (!G) return P; P[0] = [orlo, 0]; P[m] = [1 - orlo, 0]; return G > 1 ? [[0, 1], [0, 0.18], [orlo * 0.35, 0.02], ...P, [1 - orlo * 0.35, 0.02], [1, 0.18], [1, 1]] : [[0, 1], ...P, [1, 1]] }
  const U = passi(n[0], 0.05), V = passi(n[1], 0.025), nu = U.length - 1, nv = V.length - 1, q = (u, v) => [U[Math.round(u * nu)], V[Math.round(v * nv)]]
  return B.griglia(nu, nv, (i, j) => { const [[u, p], [v, r]] = q(i, j), h = mix(mix(a[0], b[0], u), mix(d[0], c[0], u), v), t = mix(mix(a[1], b[1], u), mix(d[1], c[1], u), v), k = Math.max(p, r); return su(h, t, l, f * (1 - k) - giu * k + (gonfio * 4 * u * (1 - u) * Math.min(1, 6 * v * (1 - v)) + (rilievo?.(u, v) ?? 0)) * (1 - k)) },
    { rovescia: l > 0, metri, zona, uv: (i, j) => { const [[u], [v]] = q(i, j); return [u * metri[0], v * metri[1]] }, stampa: stampa && ((i, j) => { const [[u], [v]] = q(i, j); return stampa(u, v) }) })
}
/** Una linea in rilievo sulla pelle: i punti sono [h, t]. */
const riga = (B, l, P, r, f = 0.004, lati = 6) => B.tubo(P.map(([h, t]) => su(h, t, l, f)), r, lati)
const fila = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a.map((q, k) => mix(q, b[k], i / n)))

/** tinta: cofano; due: fianco (può portare la stampa `livrea(l)`); alto: quanto sale il vetro; schermo: la zona del cruscotto. */
export function* scocca(B, { tinta, due, livrea = null, alto = 0.24, schermo = null, tubo = '#2a2e33' }) {
  const G = B.grado, G2 = G > 1, NERO = '#141619', GRAFITE = '#24282c', nt = G2 ? 26 : G ? 12 : 6
  for (const l of [-1, 1]) {
    // il guscio nero dietro ai pannelli: si vede solo nelle fughe e nelle bocche
    B.con('#0b0c0e', 'pvc').griglia(G2 ? 15 : 5, nt, (u, v) => su(u * 5, v, l, -0.013), { rovescia: l > 0, metri: [0.8, 1.3] })
    // cofano: la schiena rialzata, con tre sfoghi; il fianco, che scende fino ai fari
    pannello(B.con(tinta, 'vernice', 0.35), l, [[0, 0.17], [0.94, 0.17], [0.9, 0.80], [0, 0.84]], { f: 0.013, gonfio: 0, n: [5, 18], metri: [0.12, 0.8] })
    pannello(B.con(tinta, 'vernice', 0.35), l, [[1.06, 0.15], [1.93, 0.13], [1.9, 0.66], [1.06, 0.79]], { n: [6, 18], gonfio: 0.005, metri: [0.18, 0.8] })
    if (G) for (let k = 0; k < 3; k++) { const t = 0.40 + k * 0.075; pannello(B.con(NERO, 'pvc', 0.1), l, [[1.22, t], [1.74, t - 0.022], [1.74, t + 0.012], [1.22, t + 0.034]], { f: 0.011, giu: 0.004, gonfio: 0.004, n: [5, 2], metri: [0.1, 0.03] }) }
    // fianco: il pannello grande con la livrea, a cuneo, e sotto lo scudo nero nervato attorno al piede
    pannello(B.con(livrea ? '#ffffff' : due, 'vernice', 0.2), l, [[2.05, 0.02], [3.03, 0.02], [3.02, 0.40], [2.05, 0.60]], { f: 0.010, gonfio: 0.007, n: [8, 18], metri: [0.22, 0.6], zona: livrea?.(l), stampa: (u, v) => [l > 0 ? 1 - v : v, 1 - u] })
    pannello(B.con(GRAFITE, 'pvc', 0.15), l, [[3.12, 0.02], [4.05, 0.02], [4.02, 0.62], [3.10, 0.42]], { f: 0.004, n: [6, 14], metri: [0.22, 0.6], rilievo: G2 ? (u, v) => 0.004 * Math.max(0, Math.sin(v * 34 + u * 5)) * Math.min(1, 8 * u * (1 - u)) : null })
    pannello(B.con(tinta, 'vernice', 0.15), l, [[2.05, 0.785], [3.05, 0.70], [3.6, 0.93], [2.5, 0.96]], { f: 0.009, gonfio: 0.005, n: [6, 8], metri: [0.15, 0.3] }) // la guancia sotto il faro
    pannello(B.con(NERO, 'pvc', 0.2), l, [[4.12, 0.03], [4.95, 0.05], [4.95, 0.97], [4.06, 0.97]], { f: 0.006, n: [3, 14], metri: [0.12, 1.1] })
    pannello(B.con(GRAFITE, 'pvc', 0.15), l, [[3.2, 0.74], [3.98, 0.67], [3.98, 0.96], [3.72, 0.955]], { f: 0.005, n: [4, 6], metri: [0.12, 0.3] })
    // la bocca fra i due pannelli: telaio a tubi, scambiatore alettato e rete, tutto arretrato
    if (G) {
      B.con('#6c747a', 'alluminio', 0.05); const Q = (u, v, f) => su(mix(2.12, 3.9, u), mix(mix(0.62, 0.45, Math.min(1, u * 1.9)), mix(0.77, 0.69, u), v), l, f); if (G2) for (let k = 0; k < 13; k++) B.tubo([Q(0, k / 12, -0.009), Q(0.5, k / 12, -0.010), Q(1, k / 12, -0.009)], 0.0028, 4)
      B.con(tubo, 'vernice', 0.1); riga(B, l, [[1.98, 0.70], [2.6, 0.56], [3.15, 0.46]], 0.0095, 0.0, 9); riga(B, l, [[2.35, 0.77], [3.2, 0.60], [4.02, 0.64]], 0.0095, -0.001, 9); if (G2) { const p = su(2.62, 0.625, l, 0.006); B.bullone(...p, 0.012, [0, l * 1.35, 0]) }
      // il faro: vasca scura, due lenti a proiettore e la lama di led che fa la firma
      pannello(B.con('#08090b', 'vetro'), l, [[0.98, 0.835], [1.97, 0.70], [2.36, 0.955], [1.02, 0.955]], { f: 0.003, giu: 0.014, gonfio: 0.003, n: [6, 8], metri: [0.2, 0.2] })
      const L = [[1.90, 0.725], [1.55, 0.775], [1.12, 0.838], [1.14, 0.925]]; B.con('#f4f8fb', 'rifrangente'); riga(B, l, L.flatMap((p, i) => (i < 3 ? fila(p, L[i + 1], 4).slice(0, 4) : [p])), 0.0052, 0.006, 6)
      for (const [h, t, r] of [[1.52, 0.865, 0.029], [1.98, 0.85, 0.024]]) { const p = su(h, t, l, 0.001), q = su(h, t, l, 0.02), dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2]; B.qui(p, [Math.atan2(Math.hypot(dx, dz), dy), Math.atan2(dx, dz), 0], () => { B.con('#cfd6dc', 'alluminio').tornio([[r * 1.25, 0], [r * 1.22, 0.005], [r * 1.05, 0.006], [r * 0.98, 0.001]], 22); B.con('#b9cad6', 'vetro').tornio([[r, 0.002], [r * 0.86, 0.008], [r * 0.5, 0.013], [0, 0.015]], 22) }) }
      B.con('#e07a1c', 'rifrangente'); riga(B, l, fila([2.42, 0.80], [2.72, 0.93], 5), 0.0042, 0.011, 5)
    }
    if (G2) { // viti a testa larga, ganci di gomma, filo del pannello
      B.con(GRAFITE, 'pvc'); for (const [h, t, f] of [[2.18, 0.07, 0.013], [2.9, 0.07, 0.013], [2.9, 0.37, 0.013], [2.18, 0.52, 0.013], [1.8, 0.18, 0.006], [1.78, 0.62, 0.006], [3.95, 0.08, 0.007], [3.95, 0.56, 0.007], [4.4, 0.35, 0.008], [4.4, 0.75, 0.008], [3.35, 0.90, 0.007]]) { const p = su(h, t, l, f); B.bullone(...p, 0.0082, [h < 2 ? -0.7 : 0, l * (h < 2 ? 0.8 : 1.45), 0]) }
      for (const t of [0.30, 0.56]) { B.con('#0c0d0f', 'gomma'); B.tubo([su(1.86, t, l, 0.006), su(1.98, t, l, 0.016), su(2.0, t, l, 0.022), su(2.12, t, l, 0.016)], 0.0085, 8) }
    } yield
  }
  // muso: paramotore di plastica, bocca d'aria larga con la griglia, e il paraurti a tubo doppio
  const filo = (u) => { const q = (u - 0.5) * 2, h = 5 * Math.abs(q); return pelle(h, 1, q < 0 ? -1 : 1) }, stringe = (u, k, z) => { const p = filo(u); return [p[0] * k, 0.49 + (p[1] - 0.49) * k, p[2] + z] }
  B.con(NERO, 'pvc', 0.2).griglia(G2 ? 30 : 10, 4, (u, v) => stringe(u, 1.02 - 0.2 * v * v, 0.055 * Math.sin(v * PI / 2) - 0.006), { rovescia: true, metri: [0.7, 0.12] }); B.con('#060708', 'gomma').griglia(G2 ? 30 : 10, 2, (u, v) => stringe(u, 0.82 * (1 - v), 0.049 - 0.03 * Math.min(1, v * 4)), { rovescia: true, metri: [0.6, 0.1] })
  if (G) { B.con('#3b4147', 'pvc', 0.1); for (let k = 0; k < (G2 ? 5 : 3); k++) { const y = 0.435 + k * (G2 ? 0.027 : 0.05), w = 0.118 - Math.abs(y - 0.49) * 0.35; B.tubo([[-w, y, 1.165], [0, y + 0.004, 1.186], [w, y, 1.165]], 0.0048, 5) } }
  B.con(tubo, 'vernice', 0.35); for (const [y, z] of [[0.385, 0], [0.475, 0.012]]) B.curvo([[-0.262, y - 0.02, 0.94], [-0.235, y - 0.012, 1.12], [-0.13, y, 1.252 + z], [0.13, y, 1.252 + z], [0.235, y - 0.012, 1.12], [0.262, y - 0.02, 0.94]], 0.0125, 9); if (G) for (const l of [-1, 1]) B.tubo([[l * 0.125, 0.385, 1.25], [l * 0.125, 0.475, 1.262]], 0.0115, 8)
  yield
  // la consolle: bordo di gomma, cruscotto inclinato, vaschetta, chiave e strappo
  const dietro = (u) => { const q = (u - 0.5) * 2; return pelle(5 * Math.abs(q), 0, q < 0 ? -1 : 1) }; B.con('#16181b', 'pvc', 0.15).griglia(G2 ? 26 : 10, 4, (u, v) => { const p = dietro(u), k = 1 - 0.62 * v; return [p[0] * k, 0.63 + (p[1] - 0.63) * k, p[2] + 0.004 - 0.03 * Math.sin(v * PI) + 0.05 * v] }, { metri: [0.9, 0.3] })
  B.con(GRAFITE, 'pvc', 0.1).carena([{ z: -0.09, y0: 0.86, y1: 0.935, w0: 0.30, w1: 0.24, r: 0.02 }, { z: 0.06, y0: 0.88, y1: 0.992, w0: 0.36, w1: 0.28, r: 0.025 }, { z: 0.22, y0: 0.9, y1: 1.05, w0: 0.38, w1: 0.25, r: 0.03 }], { testate: [0.01, 0.01] })
  if (G) {
    B.qui([0, 1.072, 0.205], [0.75, 0, 0], () => { B.con(NERO, 'pvc').scatola([0.225, 0.135, 0.034], [0, 0, 0.004], [0, PI, 0], 0.014); B.con('#ffffff', 'vetro').scatola([0.19, 0.108, 0.004], [0, 0, -0.0145], [0, PI, 0], 0.0015, schermo ? { davanti: schermo } : null) })
    B.con('#a3221a', 'pvc').tornio([[0.017, 0], [0.019, 0.006], [0.018, 0.02], [0, 0.023]], 16, [0.105, 0.985, 0.035], [-0.35, 0, 0]); B.con('#c3c9cd', 'zinco').tornio([[0.014, 0], [0.014, 0.008], [0, 0.009]], 14, [-0.105, 0.985, 0.035], [-0.35, 0, 0]).scatola([0.004, 0.03, 0.02], [-0.105, 1.006, 0.028], [-0.35, 0, 0], 0.0015); B.con('#0c0d0f', 'gomma').scatola([0.085, 0.022, 0.026], [0.215, 0.80, -0.075], [0, 0.5, -0.75], 0.009)
  }
  // il vetro: lastra fumé con spessore, piega ai lati, piede di plastica imbullonato
  const vetro = (u, v, f = 0) => { const q = (u - 0.5) * 2, a = Math.abs(q), w = 0.262 - 0.07 * Math.max(0, v) ** 1.4, h = v * alto * (1 - 0.42 * a ** 3); return [q * w, 0.952 + h * 0.88 - 0.095 * a ** 1.8, 0.455 - h * 0.60 - 0.17 * q * q + 0.03 * v * v + f] }
  B.con('#1d262e', 'vetro', 0.05); for (const f of G2 ? [0.0022, -0.0022] : [0]) B.griglia(G2 ? 24 : 8, G2 ? 10 : 4, (u, v) => vetro(u, v, f), { rovescia: f < 0, metri: [0.5, 0.35] })
  if (G) { B.con(NERO, 'gomma').tubo([...Array.from({ length: 9 }, (_, i) => vetro(0, i / 8)), ...Array.from({ length: 23 }, (_, i) => vetro((i + 1) / 24, 1)), ...Array.from({ length: 9 }, (_, i) => vetro(1, 1 - i / 8))], 0.0042, 6); B.con(NERO, 'pvc', 0.2).griglia(G2 ? 24 : 10, 3, (u, v) => { const p = vetro(u, v * 0.2 - 0.05, 0.007); return p }, { metri: [0.5, 0.06] }); if (G2) for (const u of [0.1, 0.36, 0.64, 0.9]) { const p = vetro(u, 0.07, 0.009); B.bullone(...p, 0.0085, [-0.6, (u - 0.5) * 1.7, 0]) } } yield
}
/** Il paramano: guscio a spigolo aperto sotto, col suo braccetto. Stesso posto di prima: le mani di chi guida non si spostano. */
export function paramano(B, l, tinta, due) {
  const G2 = B.grado > 1, s = (u, v, f) => { const k = Math.sin((0.2 + 0.72 * u) * PI) ** 0.4, y = v < 0.45 ? mix(0.052, 0.014, v / 0.45) : mix(0.014, -0.052, (v - 0.45) / 0.55), z = v < 0.45 ? mix(-0.022, 0.012, v / 0.45) : mix(0.012, -0.004, (v - 0.45) / 0.55); return [l * (0.185 + 0.262 * u), 1.118 - 0.030 * u + y * k, 0.074 - 0.135 * u * u + z + f] }
  B.con('#17191c', 'pvc', 0.1).griglia(G2 ? 14 : 5, G2 ? 10 : 4, (u, v) => s(u, v, 0), { rovescia: l < 0, metri: [0.27, 0.12] }).griglia(G2 ? 14 : 5, G2 ? 10 : 4, (u, v) => s(u, v, -0.004), { rovescia: l > 0, metri: [0.27, 0.12] })
  B.con(tinta, 'pvc', 0.1).griglia(G2 ? 10 : 4, 3, (u, v) => s(0.12 + 0.74 * u, 0.05 + 0.33 * v, 0.0035), { rovescia: l < 0, metri: [0.2, 0.04] }); if (!B.grado) return; B.con(due, 'pvc').griglia(4, 2, (u, v) => s(0.2 + 0.36 * u, 0.62 + 0.14 * v, 0.003), { rovescia: l < 0, metri: [0.1, 0.02] })
  B.con('#17191c', 'gomma').tubo(Array.from({ length: 13 }, (_, i) => s(i / 12, 0, -0.002)), 0.004, 6).tubo(Array.from({ length: 13 }, (_, i) => s(i / 12, 1, -0.002)), 0.004, 6); if (G2) { const p = s(0.16, 0.5, 0.004); B.bullone(...p, 0.0075, [0, 0, 0]) }
}
/** Il paraneve dietro il cingolo: gomma stampata a coste col bordo grosso, stretta sotto un piatto imbullonato, incrostata di neve in basso. */
export function paraneve(B, y0, z0, { largo = 0.46, alto = 0.42 } = {}) {
  const G = B.grado, G2 = G > 1, p = (u, v, f = 0) => { const q = (u - 0.5) * 2, a = Math.abs(q), orlo = Math.max(0, 1 - Math.min((1 - a) * largo * 0.5, (1 - v) * alto) / 0.014), costa = v > 0.16 && v < 0.88 ? Math.max(0, Math.sin(a * 13.5 + 0.9)) ** 3 * (a < 0.82 ? 0.0065 : 0) * Math.min(1, (v - 0.16) * 18, (0.88 - v) * 18) : 0, tondo = Math.max(0, v - 0.82) / 0.18; return [q * largo * 0.5 * (1 - 0.12 * v * v) * (1 - 0.16 * tondo ** 3), y0 - v * alto, z0 - 0.14 * v ** 1.4 - 0.02 * Math.cos(q * 2.5) * v - f * (1 + 0) - (f ? costa + 0.004 * Math.min(1, orlo) : 0)] }
  B.con('#17191c', 'gomma', 0.32).griglia(G2 ? 44 : G ? 14 : 4, G2 ? 22 : G ? 8 : 3, (u, v) => p(u, v, 0.007), { rovescia: true, metri: [largo, alto] }).griglia(G ? 10 : 3, G ? 8 : 3, (u, v) => p(u, v), { metri: [largo, alto] }); if (!G) return
  B.tubo([...Array.from({ length: 9 }, (_, i) => p(0, i / 8, 0.004)), ...Array.from({ length: 9 }, (_, i) => p((i + 1) / 10, 1, 0.004)), ...Array.from({ length: 9 }, (_, i) => p(1, 1 - i / 8, 0.004))], 0.0055, 6)
  B.con('#8b9297', 'zinco', 0.2).scatola([largo * 0.94, 0.03, 0.005], [0, y0 - 0.026, z0 - 0.0155], [-0.06, 0, 0], 0.002); for (const x of [-0.38, -0.13, 0.13, 0.38]) B.bullone(x * largo, y0 - 0.026, z0 - 0.0185, 0.008, [0, PI, 0])
  B.con('#b3201a', 'rifrangente', 0.15); for (const l of [-1, 1]) { const q = p(0.5 + l * 0.36, 0.2, 0.012); B.scatola([0.05, 0.03, 0.005], [q[0], q[1], q[2] - 0.001], [-0.2, 0, 0], 0.002) }
}
