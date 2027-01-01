// Il furto di un'auto, come lo farebbe un corpo vero: mano sulla maniglia, portiera, giacca afferrata, fuori, dentro, portiera chiusa, mani sul volante.
// Qui ci sono solo conti: dato il tempo dice dove stanno mani, piedi, bacino e portiera di tutti e due. Non c'è niente che si accumuli, quindi a 30, 60 e 120
// fotogrammi al secondo la scena è la stessa, e si può tornare indietro. La si prova a tavolino con prove/furto-auto.mjs; la mette in scena guida-auto.js.
//
// Coordinate «di fianco»: o = metri verso l'esterno dal centro dell'auto, y dal suolo, z verso il muso. Si scrive tutto per il lato sinistro (chi guida);
// a destra si specchia (specchio(), e la mano destra diventa la sinistra). Verso di un corpo ψ: 0 guarda il muso, + si gira verso l'esterno.
const R = Math.PI / 180, limita = (v, a, b) => Math.min(b, Math.max(a, v)), tra = (a, b, k) => a + (b - a) * k
export const liscio = (a, b, x) => { const t = limita((x - a) / (b - a || 1e-6), 0, 1); return t * t * (3 - 2 * t) }
export const APERTA = 70 * R

/** Le misure di porte, sedili e volante di un modello (`m` di macchine.json, `d` di abitacoli.json). */
/** Una linea [[quota, z]…] dal basso in alto: la z a una quota, ferma agli estremi. */
export const sulla = (L, y) => { if (y <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (y <= L[i][0]) { const [a, b] = L[i - 1], [c, e] = L[i]; return b + (e - b) * (y - a) / (c - a || 1) } return L.at(-1)[1] }
/** Se abitacoli.json porta le fessure misurate sulla lamiera (`porte`) si usano quelle, altrimenti si stimano dai montanti. */
export function misure(m, d) {
  const [xv, yv, zv] = m.volante, X = d.fianco + 0.075, P = d.porte, y1 = d.cintura - 0.15, z0 = P ? sulla(P.s.battuta, y1) : d.montanti[0] + 0.02, a = m.assi[0], b = m.assi[1], h = P ? sulla(P.s.cerniera, y1) : Math.min(z0 + 1.16, a[1] - a[2] - 0.06), yF = Math.max(0.2, a[0] - 0.02), dietro = P ? (P.ds && P.scorre !== 'ds' ? sulla(P.ds.battuta, y1) : z0) : Math.max(z0 - 0.86, b[1] + b[2] * 0.62)
  const siede = { o: xv, y: Math.min(yv - 0.33, d.tetto - 0.80), z: zv - 0.55 }, guido = { o: xv, y: Math.max(yF + 0.03, Math.min(yv - 0.33, d.tetto - 1.01)), z: zv - 0.35, lean: -28 } // il protagonista ha il casco: sta più giù e più sdraiato, se no gli esce dal tetto
  return { nome: m.nome, X, z0, h, soglia: a[0] + 0.03, alto: d.tetto + 0.03, cintura: d.cintura, tetto: d.tetto, piano: yF, siede, guido, volante: { o: xv, y: yv, z: zv, r: 0.183, pende: 0.42 }, maniglia: P ? { r: h - P.s.maniglia[2], y: P.s.maniglia[1], fuori: Math.max(0.01, P.s.maniglia[0] - X) } : { r: h - z0 - 0.16, y: d.cintura - 0.08, fuori: 0.035 },
    // le porte dietro ci sono solo dove c'è posto davanti alla ruota; il divano è una spanna davanti al suo schienale
    dietro: d.coda !== 'cabina' && z0 - dietro > 0.55 ? { z0: dietro, h: z0 - 0.03, siede: { o: 0.36, y: siede.y + 0.02, z: Math.max(dietro + 0.12, siede.z - 0.82) } } : null }
}
/** Un punto della portiera: r metri dalla cerniera, `fuori` dalla lamiera, con la porta aperta di `ang`. */
export const sullaPorta = (M, ang, r, y, fuori = 0) => [M.X + r * Math.sin(ang) + fuori * Math.cos(ang), y, M.h - r * Math.cos(ang) + fuori * Math.sin(ang)]

// ───────── Le curve
/** Passa per i punti [t, ...valori] senza scatti: la velocità è continua, e ai due capi è zero. */
export function pista(K, t) {
  const n = K.length; if (t <= K[0][0]) return K[0].slice(1); if (t >= K[n - 1][0]) return K[n - 1].slice(1); let i = 0; while (K[i + 1][0] < t) i++
  const A = K[i], B = K[i + 1], P = K[i - 1], N = K[i + 2], h = B[0] - A[0], u = (t - A[0]) / h, u2 = u * u, u3 = u2 * u, out = []
  for (let k = 1; k < A.length; k++) {
    const d = (B[k] - A[k]) / h, dp = P ? (A[k] - P[k]) / (A[0] - P[0]) : 0, dn = N ? (N[k] - B[k]) / (N[0] - B[0]) : 0, m = (a, b) => (a * b <= 0 ? 0 : 2 * a * b / (a + b)) // media armonica: non si va mai oltre un punto
    const ma = P ? m(dp, d) : 0, mb = N ? m(d, dn) : 0; out.push((2 * u3 - 3 * u2 + 1) * A[k] + (u3 - 2 * u2 + u) * h * ma + (-2 * u3 + 3 * u2) * B[k] + (u3 - u2) * h * mb)
  }
  return out
}
/** Un piede: posato [da, a, o, y, z, ψ] resta inchiodato, fra un appoggio e l'altro fa un passo (alto quanto serve a scavalcare la soglia). */
export function piede(L, t, su = 0.09) {
  let i = 0; while (i < L.length - 1 && t >= L[i + 1][0]) i++; const A = L[i], B = L[i + 1]; if (!B || t <= A[1]) return { p: [A[2], A[3], A[4]], psi: A[5], giu: 1, u: 0 }
  const u = limita((t - A[1]) / (B[0] - A[1]), 0, 1), k = u * u * (3 - 2 * u), alto = B[6] ?? su; return { p: [tra(A[2], B[2], k), tra(A[3], B[3], k) + alto * Math.sin(Math.PI * k), tra(A[4], B[4], k)], psi: tra(A[5], B[5], k), giu: 0, u }
}

// ───────── I tempi
export const CARATTERI = ['strattone', 'aggrappa', 'mani', 'scende', 'reagisce']
/** Quando finisce ogni fase. V: { vuota, come, lato (1 chi guida, −1 dal passeggero) }. */
export function tempi(V) {
  const c = V.vuota ? 'vuota' : V.come, solo = c === 'mani' || c === 'scende', T = {}; let t = 0; const f = (n, d) => { T[n] = t += d }
  f('maniglia', 0.6); f('apre', 0.8); f('afferra', V.vuota ? 0 : V.lato < 0 && !solo ? 0.85 : 0.5); f('trattiene', c === 'aggrappa' ? 1.0 : c === 'reagisce' ? 0.8 : 0); f('tira', V.vuota ? 0 : (solo ? 1.75 : 1.35) + (V.lato < 0 ? 0.65 : 0)); f('spinge', V.vuota ? 0 : 0.85)
  f('gira', V.vuota ? 0.55 : 0.75); f('siede', 1.15); f('scivola', V.lato < 0 ? 1.0 : 0); f('chiude', 0.65); f('volante', 0.4); T.tutto = t; return T
}
/** Il tempo della scena quando il giocatore ci ripensa. Prima della presa si torna indietro; con le mani addosso si finisce di tirar fuori e ci si ferma lì; dentro a metà si
 *  risale; a portiera quasi chiusa ormai si è dentro. s: { t, molla (vuole smettere), esito: null | 'lascia' | 'fuori' | 'dentro' }. */
export function avanza(s, dt, T, vuota) {
  if (s.esito) return s; const primo = vuota ? T.siede : T.afferra - 0.12, x = s.molla && s.t < primo ? -1.25 : s.molla && !vuota && s.t > T.spinge && s.t < T.siede ? -1.25 : 1
  s.verso = x; const prima = s.t; s.t = limita(s.t + dt * x, 0, T.tutto)
  if (x < 0 && s.t <= 0) s.esito = 'lascia'; else if (x < 0 && !vuota && prima > T.spinge && s.t <= T.spinge) { s.t = T.spinge; s.esito = 'fuori' } else if (s.molla && !vuota && x > 0 && prima < T.spinge && s.t >= T.spinge) { s.t = T.spinge; s.esito = 'fuori' } else if (s.t >= T.tutto) s.esito = 'dentro'
  return s
}

// ───────── La portiera
export function porta(t, M, V, T = tempi(V)) {
  const S = T.gira, da = V.aperta ?? 0
  return pista([[0, da], [T.maniglia - 0.02, da], [T.maniglia + 0.35, da + (APERTA - da) * 0.52], [T.apre, APERTA], [S + 0.12, APERTA], [S + (T.siede - S) * 0.55, 50 * R], [T.siede, 36 * R], [T.scivola + 0.02, 33 * R], [T.chiude - 0.12, 2 * R], [T.chiude - 0.04, 0]], t)[0]
}

// ───────── I due corpi
/** Dal bacino e dall'inclinazione: gli assi del busto. psi verso, lean in avanti, fianco verso sinistra (gradi). */
export function busto(b) {
  const f = [Math.sin(b.psi * R), 0, Math.cos(b.psi * R)], l = [Math.cos(b.psi * R), 0, -Math.sin(b.psi * R)], a = b.lean * R, q = b.fianco * R // l: la sinistra di quel corpo
  const su = [0, 1, 2].map((k) => (k === 1 ? 1 : 0) * Math.cos(a) * Math.cos(q) + f[k] * Math.sin(a) + l[k] * Math.sin(q)), n = Math.hypot(...su); for (let k = 0; k < 3; k++) su[k] /= n
  const e = f[0] * su[0] + f[1] * su[1] + f[2] * su[2], fr = f.map((v, k) => v - su[k] * e), m = Math.hypot(...fr); for (let k = 0; k < 3; k++) fr[k] /= m
  return { su, fr, l: [su[1] * fr[2] - su[2] * fr[1], su[2] * fr[0] - su[0] * fr[2], su[0] * fr[1] - su[1] * fr[0]] }
}
/** Un punto addosso: `sin` a sinistra, `su` dal bacino, `av` in avanti. */
export const addosso = (b, B, sin, su, av) => [0, 1, 2].map((k) => b.p[k] + B.l[k] * sin + B.su[k] * su + B.fr[k] * av)
export const spalla = (b, B, i) => addosso(b, B, i ? -0.172 : 0.172, 0.458, 0)
const anca = (b, i) => addosso(b, b.B, i ? -0.095 : 0.095, 0, 0), GAMBA = 0.885, BRACCIO = 0.60
/** Il corpo va dove le mani e i piedi lo portano: se quello che tiene è lontano si sporge col bacino, se il piede è piantato scende. Una mano libera invece si ferma dove arriva. */
export function risolvi(b) {
  b.voluto = [...b.p]
  for (let giro = 0; giro < 5; giro++) {
    for (const i of [0, 1]) { const m = b.mani[i], s = spalla(b, b.B, i), d = m.p.map((v, k) => v - s[k]), l = Math.hypot(...d), e = l - BRACCIO; if (e > 0) { const k = m.k * m.k; for (let j = 0; j < 3; j++) { const q = d[j] / l * e; b.p[j] += q * k; if (m.k < 1) m.p[j] -= q * (1 - k) } } }
    for (const i of [0, 1]) { const f = b.piedi[i], a = anca(b, i), d = [f.p[0] - a[0], f.p[1] + 0.09 - a[1], f.p[2] - a[2]], l = Math.hypot(...d), e = l - GAMBA; if (e > 0) { const k = f.giu ? 1 : (2 * f.u - 1) ** 4; for (let j = 0; j < 3; j++) { const q = d[j] / l * e; b.p[j] += q * k; if (!f.giu) f.p[j] -= q * (1 - k) } } }
  }
  return b
}
/** Dove si tiene il volante: angolo dall'alto, + verso l'esterno (sinistra di chi guida). */
export function corona(W, ang, gira = 0, o = W.o) { const a = ang + gira, x = Math.sin(a) * W.r, y = Math.cos(a) * W.r; return [o + x, W.y + y * Math.cos(W.pende), W.z + y * Math.sin(W.pende) * 1] }

/** Chi viene tirato fuori (o scende da solo). `P`: porta e sedile di quel posto. */
function occupante(t, M, V, T, P = M, off = [0, 0, 0]) {
  const S = P.siede, X = M.X, Z = P.z0, o0 = V.lato < 0 && P === M ? -S.o : S.o, a = T.trattieni ?? T.afferra, b = T.trattiene, c = T.tira, L = c - b, e = T.spinge, D = e - c, u = (k) => b + L * k, w = (k) => c + D * k, solo = V.come === 'mani' || V.come === 'scende', lontano = V.lato < 0 && P === M, vG = M.volante
  void a; const s0 = S.y, zz = S.z, K = [[0, o0, s0, zz, 0, -6, 0]]
  if (V.come === 'aggrappa' || V.come === 'reagisce') { const n = V.come === 'reagisce' ? 2 : 3; for (let i = 1; i <= n; i++) { const q = T.afferra + (b - T.afferra) * (i / (n + 0.4)); K.push([q - 0.11, o0 + 0.07, s0, zz, 14, -2, 12], [q + 0.09, o0 + 0.01, s0, zz, 5, -5, 4]) } } else K.push([Math.max(0.1, T.apre - 0.25), o0, s0, zz, 0, -6, 0], [T.afferra - 0.02, o0 + 0.01, s0, zz, 6, -5, 3])
  if (lontano) K.push([u(0.22), -0.02, s0 + 0.10, zz + 0.05, 60, 22, 8]); else K.push([u(0.2), o0 + 0.10, s0 + 0.02, zz + 0.02, 36, 4, 12])
  K.push([u(lontano ? 0.6 : 0.5), X - 0.12, s0 + 0.08, zz + 0.10, 80, 46, 0], [u(lontano ? 0.8 : 0.76), X + 0.28, 0.76, zz + 0.12, 84, 40, 0], [c, X + 0.52, 0.87, Z + 0.06, 78, solo ? 8 : 20, 0], [w(0.5), X + 0.70, 0.88, Z - 0.24, solo ? 80 : 112, solo ? 4 : 22, 0], [e, X + 0.92, solo ? 0.92 : 0.87, Z - 0.66, solo ? 70 : 150, solo ? 2 : 28, 0])
  const [o, y, z, psi, lean, fianco] = pista(K, t), corpo = { p: [o + off[0], y + off[1], z + off[2]], psi, lean, fianco }, B = busto(corpo), g = P === M ? vG.z : S.z + 0.62, o1 = o0 // i piedi sui pedali
  corpo.B = B; corpo.piedi = [
    piede([[0, u(0.18), o1 + 0.11, M.piano, g + 0.12, 4], [u(0.56), u(0.9), X + 0.30, 0, zz - 0.04, 72, 0.2], [w(0.2), w(0.6), X + 0.72, 0, Z - 0.30, 96], [w(1), 1e9, X + 0.98, 0, Z - 0.74, solo ? 78 : 140]], t),
    piede([[0, u(0.4), o1 - 0.11, M.piano, g + 0.12, -4], [u(0.76), w(0.2), X + 0.34, 0, zz + 0.24, 96, 0.22], [w(0.55), 1e9, X + 0.92, 0, Z - 0.46, solo ? 92 : 128]], t)]
  // le mani: sul volante; chi si aggrappa non lo lascia finché non lo strappano; poi cerca il montante, poi l'equilibrio
  const lascia = V.come === 'aggrappa' ? u(0.16) : V.come === 'mani' ? T.maniglia + 0.35 : V.come === 'reagisce' ? T.afferra + 0.05 : u(0.02), guida = P === M && !V.passeggero, sede = (i) => (guida ? corona(vG, (i ? -1 : 1) * 74 * R, 0, o0) : addosso(corpo, B, i ? -0.13 : 0.13, 0.06, 0.34))
  corpo.mani = [0, 1].map((i) => {
    const l = i ? -1 : 1, v = sede(i), k = liscio(lascia, lascia + 0.45, t); let q
    if (V.come === 'mani') q = addosso(corpo, B, l * 0.25, 0.60, 0.20)
    else { const lib = addosso(corpo, B, l * (0.34 - 0.06 * liscio(u(0.3), c, t)), 0.20 + 0.12 * liscio(w(0.2), e, t), 0.22 + 0.10 * Math.sin(t * 7 + i * 2)), mont = i ? [X - 0.04, M.alto - 0.06, zz + 0.32] : null, km = mont ? liscio(u(0.24), u(0.42), t) * (1 - liscio(u(0.58), u(0.74), t)) : 0; q = lib.map((n, j) => (mont ? tra(n, mont[j], km) : n)); if (V.come === 'reagisce') { const s = liscio(T.afferra + 0.1, T.afferra + 0.3, t) * (1 - liscio(u(0.05), u(0.3), t)), z = [Math.min(X + 0.2, o0 + 0.55), S.y + 0.62, zz + 0.28 + l * -0.07]; q = q.map((n, j) => tra(n, z[j], s)) } }
    return { p: v.map((n, j) => tra(n, q[j], k)), k: guida ? 1 - liscio(lascia, lascia + 0.12, t) : 0, dove: guida && t < lascia ? 'volante' : '' }
  })
  risolvi(corpo); corpo.prese = [addosso(corpo, B, 0.185, 0.36, 0.02), addosso(corpo, B, 0.05, 0.33, 0.125)] // la manica vicino alla spalla, e il petto della giacca
  corpo.vel = [1.35, -1.75]; return corpo
}
/** Scende da solo dalla sua porta: gli altri a bordo, davanti dall'altro lato o dietro. u in secondi; dura USCITA. */
export const USCITA = 3.1
export const scendeDa = (t, M, dietro = false) => scende(t, M, dietro, pronta(M, `scende${dietro}`, () => ammorbidisci((q, o) => scende(q, M, dietro, o), USCITA))(t))
function scende(t, M, dietro, off) {
  const P = dietro ? { ...M.dietro, volante: M.volante } : M, V = { come: 'scende', lato: 1, passeggero: true }, T = { maniglia: 0.35, apre: 0.8, afferra: 0.85, trattiene: 0.85, tira: 2.45, spinge: USCITA }, ang = pista([[0, 0], [0.25, 0], [0.95, 62 * R], [2.5, 62 * R], [USCITA, 48 * R]], t)[0], c = occupante(t, M, V, T, P, off), r = (P.h - P.z0) * 0.72, q = [M.X + r * Math.sin(ang) - 0.05 * Math.cos(ang), M.cintura - 0.2, P.h - r * Math.cos(ang) - 0.05 * Math.sin(ang)], k = liscio(0.02, 0.25, t) * (1 - liscio(0.55, 0.95, t))
  c.mani[0] = { p: c.mani[0].p.map((n, j) => tra(n, q[j], k)), k: k > 0.99 ? 1 : 0, dove: 'porta' }; c.porta = ang; return risolvi(c)
}

/** Il protagonista. */
function ladro(t, M, V, T, lui, off = [0, 0, 0]) {
  const { X, z0: Z, h: H } = M, S = M.guido, vuota = V.vuota, m = T.maniglia, a = T.apre, f = T.afferra, b = T.trattiene, c = T.tira, e = T.spinge, g = T.gira, s = T.siede, D = s - g, z = Z, solo = V.come === 'mani' || V.come === 'scende', fine = V.lato < 0 ? -S.o : S.o, lon = V.lato < 0
  const K = [[0, X + 0.58, 0.93, z - 0.16, -60, 5, 0], [m, X + 0.47, 0.90, z - 0.10, -56, 15, 0], [m + 0.4, X + 0.68, 0.92, z - 0.14, -50, 3, 0]]
  if (vuota) K.push([a, X + 0.62, 0.92, z + 0.10, -48, 6, 0])
  else {
    if (solo) K.push([a, X + 0.86, 0.93, z + 0.20, -84, 6, 0], [f, X + 0.98, 0.93, z + 0.34, -88, 5, 0], [b + (c - b) * 0.6, X + 1.08, 0.93, z + 0.42, -110, 5, 0], [c, X + 1.02, 0.91, z + 0.44, -135, 12, 0])
    else {
      K.push([a, X + 0.62, 0.92, z + 0.06, -76, 10, 0]); if (lon) K.push([f - 0.42, X + 0.46, 0.76, z + 0.18, -88, 50, 0]); K.push([f, ...(lon ? [X + 0.04, 0.76, z + 0.18, -90, 60, 0] : [X + 0.40, 0.86, z + 0.22, -86, 38, 0])]); const n = V.come === 'aggrappa' ? 3 : V.come === 'reagisce' ? 2 : 0; for (let i = 1; i <= n; i++) { const q = f + (b - f) * (i / (n + 0.4)); { const x = lon ? -0.34 : 0, j = lon ? 28 : 0; K.push([q - 0.11, X + 0.47 + x, 0.80, z + 0.24, -88, 26 + j, 0], [q + 0.09, X + 0.42 + x, 0.81, z + 0.23, -87, 33 + j, 0]) } }
      if (lon) K.push([b + (c - b) * 0.24, X + 0.24, 0.76, z + 0.24, -88, 50, 0]); K.push([b + (c - b) * 0.42, X + 0.74, 0.84, z + 0.34, -92, 10, 0], [c, X + 1.02, 0.90, z + 0.45, -132, 8, 0])
    }
    K.push([c + (e - c) * 0.45, X + 1.03, 0.89, z + 0.34, -160, 14, 0], [e, X + 0.98, 0.89, z + 0.22, -170, 20, 0])
  }
  // dentro: il piede interno passa la soglia, il sedere scende di lato, la testa sotto il tetto, poi l'altra gamba
  K.push([g, X + 0.36, 0.90, z + 0.40, -24, 12, 0], [g + D * 0.34, X + 0.20, Math.min(0.80, M.tetto - 0.56), S.z + 0.10, -8, 38, -10], [g + D * 0.68, S.o + 0.06, S.y + 0.05, S.z - 0.06, 2, 24, -4], [s, S.o, S.y, S.z, 8, -14, 8])
  if (lon) K.push([s + (T.scivola - s) * 0.5, 0, S.y + 0.03, S.z + 0.01, -6, -26, 0], [T.scivola, fine, S.y, S.z, 0, -24, 0]); else K.push([s + 0.2, S.o + 0.02, S.y, S.z, 8, -14, 8])
  K.push([T.chiude, fine, S.y, S.z, 2, -20, lon ? 0 : 4], [T.tutto, fine, S.y, S.z, 0, S.lean, 0])
  const [o, y, zz, psi, lean, fianco] = pista(K, t), io = { p: [o, y, zz], psi, lean, fianco }, B = busto(io); io.B = B
  if (lui) { const q = solo ? c - 0.16 : f - 0.03, w = liscio(q - (lon ? 0.5 : 0.45), q, t) * (1 - liscio(c + (e - c) * 0.72, e + 0.1, t)); if (w > 0) { const P = [0, 1, 2].map((k) => (lui.prese[0][k] + lui.prese[1][k]) / 2), dy = Math.min(0.45, Math.abs(P[1] - y - 0.458 * B.su[1])), d = Math.sqrt(0.53 ** 2 - dy * dy) + 0.458 * Math.sin(lean * R); io.p[0] = tra(o, P[0] - Math.sin(psi * R) * d, w); io.p[2] = tra(zz, P[2] - Math.cos(psi * R) * d, w) } }
  for (let k = 0; k < 3; k++) io.p[k] += off[k]
  const ped = M.volante.z + 0.12, dentroS = [fine + 0.11, M.piano, ped, 6], dentroD = [fine - 0.10, M.piano, ped, -4], primoS = lon ? [S.o + 0.11, M.piano, ped, 6] : dentroS, primoD = lon ? [S.o - 0.10, M.piano, ped, -4] : dentroD, terra = (x, zt, p) => [x, 0, zt, p]
  const PS = [[0, m + 0.32, ...terra(X + 0.56, z - 0.05, -48)]], PD = [[0, m + 0.02, ...terra(X + 0.66, z - 0.27, -66)], [m + 0.3, lon && !solo && !vuota ? a + 0.2 : m + 0.60, ...terra(X + 0.80, z - 0.28, -56)]]
  if (vuota) { PS.push([m + 0.55, g + D * 0.58, ...terra(X + 0.54, z + 0.26, -34)]); PD.push([a - 0.02, g - 0.32, ...terra(X + 0.58, z - 0.02, -52)], [g - 0.02, g + 0.04, ...terra(X + 0.32, z + 0.26, -18)]) } else {
    const q = b + (c - b) * 0.1, r = b + (c - b) * 0.42
    if (solo) { PS.push([m + 0.6, a, ...terra(X + 0.86, z + 0.30, -78)], [a + 0.35, g - 0.35, ...terra(X + 1.06, z + 0.56, -112)]); PD.push([a, a + 0.36, ...terra(X + 0.92, z + 0.04, -90)], [f + 0.4, c + (e - c) * 0.1, ...terra(X + 1.08, z + 0.28, -128)]) }
    else { PS.push([m + 0.58, q, ...terra(X + (lon ? 0.38 : 0.50), z + 0.36, -78)], [r, g - 0.35, ...terra(X + 1.04, z + 0.58, -112)]); PD.push([lon ? f - 0.1 : a + 0.02, r + (c - b) * 0.02, ...(lon ? [X - 0.16, M.piano, z + 0.40, -80, 0.14] : terra(X + 0.50, z + 0.07, -92))], [r + (c - b) * 0.32, c + (e - c) * 0.1, ...terra(X + 1.02, z + 0.30, -128)]) }
    PD.push([c + (e - c) * 0.6, e + 0.06, ...terra(X + 1.00, z + 0.10, -168)], [g - 0.36, g - 0.02, ...terra(X + 0.66, z + 0.30, -70)]); PS.push([g - 0.06, g + D * 0.58, ...terra(X + 0.48, z + 0.46, -26)])
  }
  PD.push([g + D * 0.36, lon ? s + 0.1 : 1e9, ...primoD, 0.16]); PS.push([g + D * 0.96, lon ? s + 0.35 : 1e9, ...primoS, 0.24]); if (lon) { PD.push([s + 0.5, 1e9, ...dentroD, 0.08]); PS.push([s + 0.85, 1e9, ...dentroS, 0.1]) }
  io.piedi = [piede(PS, t), piede(PD, t)]
  // le mani. 0 la sinistra (verso il muso), 1 la destra
  const ang = porta(t, M, V, T), Mn = M.maniglia, W = M.volante, man = sullaPorta(M, ang, Mn.r, Mn.y, Mn.fuori), tira = sullaPorta(M, ang, (H - Z) * 0.80, M.cintura - 0.16, -0.07), bordo = sullaPorta(M, ang, (H - Z) * 0.80, M.cintura + 0.02, 0), lib = (i, su = 0, av = 0.06) => addosso(io, B, (i ? -1 : 1) * 0.27, -0.02 + su, av)
  const via = (i, L) => { let p = lib(i), k = 0, dove = ''; for (const [da, pieno, fino, molla, q, nome] of L) { const w = liscio(da, pieno, t) * (1 - liscio(fino, molla, t)); if (w > 0) { p = p.map((n, j) => tra(n, q[j], w)); if (w > 0.999) { k = 1; dove = nome } else k = Math.max(k, w * 0.99) } } return { p, k, dove } }
  const LS = V.come === 'scende' ? [] : [[0.12, m - 0.08, m + 0.42, m + 0.66, man, 'maniglia']], LD = []
  if (!vuota) {
    const q = solo ? c - 0.16 : f - 0.03, i = solo ? c - 0.5 : f - (lon ? 0.72 : 0.42), fino = c + (e - c) * 0.72, G = lui.prese
    LD.push([i, q, fino, e + 0.04, G[0], 'manica']); LS.push([i + 0.06, q, fino, e + 0.04, G[1], 'petto']); if (!solo) LS.push([m + 0.44, m + 0.66, a - 0.1, a + 0.2, bordo, 'bordo'])
  } else LS.push([m + 0.44, m + 0.62, a + 0.1, a + 0.35, bordo, 'bordo'])
  const chiudi = lon ? T.scivola : s, vS = corona(W, 74 * R, 0, fine), vD = corona(W, -74 * R, 0, fine)
  if (lon) { LS.push([g - 0.28, g + 0.1, s + 0.02, s + 0.3, tira, 'porta']) } else LS.push([g - 0.28, g + 0.1, T.chiude - 0.03, T.chiude + 0.14, tira, 'porta'])
  LS.push([T.chiude + 0.08, T.tutto - 0.03, 1e9, 2e9, vS, 'volante']); if (lon) LD.push([chiudi - 0.3, chiudi - 0.02, 1e9, 2e9, vD, 'volante']); else LD.push([g + D * 0.42, g + D * 0.78, 1e9, 2e9, vD, 'volante'])
  io.mani = [via(0, LS), via(1, LD)]; risolvi(io); io.guarda = t < f || vuota ? man : t < e ? lui.p.map((n, j) => n + (j === 1 ? 0.5 : 0)) : [fine, W.y + 0.1, W.z + 1]; return io
}

/** Il bacino segue mani e piedi senza scatti: si guarda tutta la scena una volta, si ammorbidisce quanto deve spostarsi, e al momento giusto si è già lì. */
const HZ = 60, NUCLEO = Array.from({ length: 23 }, (_, i) => Math.exp(-(((i - 11) / 5) ** 2) / 2)), SOMMA = NUCLEO.reduce((a, b) => a + b, 0)
export function* ammorbidisci(fa, dura) {
  const n = Math.ceil(dura * HZ) + 2, off = new Float32Array(n * 3), c = new Float32Array(n * 3)
  for (let giro = 0; giro < 6; giro++) { for (let i = 0; i < n; i++) { if (i % 20 === 19) yield; const b = fa(i / HZ, [off[i * 3], off[i * 3 + 1], off[i * 3 + 2]]); for (let k = 0; k < 3; k++) c[i * 3 + k] = b.p[k] - b.voluto[k] } for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { let v = 0; for (let j = 0; j < 23; j++) v += NUCLEO[j] * c[limita(i + j - 11, 0, n - 1) * 3 + k]; off[i * 3 + k] += v / SOMMA * 1.35 } }
  return (t) => { const x = limita(t * HZ, 0, n - 1.001), i = x | 0, u = x - i; return [0, 1, 2].map((k) => tra(off[i * 3 + k], off[i * 3 + 3 + k], u)) }
}
const PRONTE = new WeakMap(), pronta = (M, k, crea) => { let m = PRONTE.get(M); if (!m) PRONTE.set(M, m = new Map()); let v = m.get(k); if (v) return v; const g = crea(); let x; do x = g.next(); while (!x.done); m.set(k, v = x.value); return v }
const chiave = (V) => `${V.vuota ? 'vuota' : V.come}${V.lato}${V.aperta ?? 0}`
function* conti(M, V, T = tempi(V)) { const a = V.vuota ? null : yield* ammorbidisci((q, o) => occupante(q, M, V, T, M, o), T.spinge), l = (q) => (a ? occupante(q, M, V, T, M, a(q)) : null); return { l, b: yield* ammorbidisci((q, o) => ladro(q, M, V, T, l(q), o), T.tutto) } }
/** Gli stessi conti a piccoli bocconi, mentre ci si avvicina: `for (const _ of prepara(M, V))` un po' per fotogramma. */
export function* prepara(M, V) { let m = PRONTE.get(M); if (!m) PRONTE.set(M, m = new Map()); const k = chiave(V); if (!m.has(k)) { const v = yield* conti(M, V); m.set(k, v) } }
/** Tutta la scena al tempo t. Torna { porta, io, lui } in coordinate di fianco. */
export function scena(t, M, V) { const T = tempi(V), O = pronta(M, chiave(V), () => conti(M, V, T)), lui = O.l(t); return { T, porta: porta(t, M, V, T), io: ladro(t, M, V, T, lui, O.b(t)), lui } }
/** Da «di fianco» alle coordinate dell'auto (x + a sinistra, z + verso il muso): `verso` 1 lato sinistro, −1 destro. Le mani e i piedi di destra e sinistra si scambiano. */
export function specchio(c, verso) {
  if (!c || verso > 0) return c; const g = (p) => [-p[0], p[1], p[2]], v = { ...c, p: g(c.p), psi: -c.psi, fianco: -c.fianco, piedi: [c.piedi[1], c.piedi[0]].map((f) => ({ ...f, p: g(f.p), psi: -f.psi })), mani: [c.mani[1], c.mani[0]].map((m) => ({ ...m, p: g(m.p) })) }; v.B = busto(v); if (c.prese) v.prese = c.prese.map(g); if (c.vel) v.vel = [-c.vel[0], c.vel[1]]; if (c.guarda) v.guarda = g(c.guarda); return v
}
/** C'è posto? libero(o, z) dice se in quel punto (di fianco, coordinate dell'auto) ci si può stare. La portiera deve aprirsi e ci devono stare due persone. */
export function posto(M, libero, verso = 1, vuota = false) { const P = vuota ? [[0.45, 0.2], [0.62, -0.1], [0.75, 0.5]] : [[0.45, 0.2], [0.62, -0.1], [0.75, 0.5], [1.0, 0.45], [0.95, -0.6]]; return P.every(([a, b]) => libero(verso * (M.X + a), M.z0 + b)) }
