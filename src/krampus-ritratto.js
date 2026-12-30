// Il ritratto rubato del villone: un barone inventato, dipinto a olio pennellata per pennellata da questo programma (nessuna immagine, nessuna persona vera), poi crepato, sporco e rovinato dai Krampus:
// corna rosse a vernice, denti, uno strappo. Si dipinge a pezzetti mentre il villaggio si monta. Si vede solo da vicino: da lontano resta la versione semplice di krampus-villone.js.
import * as THREE from 'three'
import { VILLONE } from './krampus-posti.js'
import { nuvole, rumore } from './scultura.js'

const { sin, cos, abs, min, max, hypot, sqrt, exp, atan2, PI, floor } = Math, liscio = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x) }, misto = (a, b, t) => a + (b - a) * t, tra = (a, b, t) => a.map((x, i) => misto(x, b[i], t))
const caso = (n) => { const x = sin(n * 127.1 + 311.7) * 43758.5453; return x - floor(x) }, g = (x, y, a, b, r, s = r) => exp(-(((x - a) / r) ** 2) - ((y - b) / s) ** 2)
/** Quanto è grande la tela (metri) e oltre quanti metri non si disegna. */
export const TELA = { w: 0.90, h: 1.18, px: 512, py: 672, via: 15 }

/** Il colore che il pittore ha davanti in (x, y): x da −1 a 1, y da −1,31 (sotto) a 1,31. Luce da sinistra in alto, il resto in ombra: [r, g, b] da 0 a 1 e da che parte va il pennello. */
export function modello(x, y) {
  let c = tra([0.20, 0.14, 0.085], [0.40, 0.30, 0.17], exp(-((x + 0.35) ** 2) * 1.6 - (y - 0.35) ** 2 * 1.1) * 0.9), v = 0.9 + 0.8 * nuvole(x * 1.3, y * 1.3, 4, 2); c = c.map((q) => q * (0.72 + 0.5 * nuvole(x * 2, y * 2, 7, 3)))
  // il mantello: spalle larghe, velluto verde scuro con le pieghe, il bordo di pelliccia, la catena d'oro
  const spalla = -0.40 - 0.62 * max(0, abs(x) - 0.22) ** 1.35; if (y < spalla) {
    const p = sin(x * 9 + 2.2 * sin(y * 3 + x)) * 0.5 + 0.5, luce = liscio(0.6, -0.7, x) * 0.8 + 0.2; c = tra([0.025, 0.045, 0.040], [0.10, 0.20, 0.155], luce * (0.25 + 0.75 * p ** 2)); v = PI / 2 + 0.5 * x
    const lembo = abs(abs(x) - (0.20 + 0.26 * (spalla - y))) ; if (lembo < 0.13) { const f = nuvole(x * 9, y * 9, 2, 3); c = tra([0.17, 0.10, 0.055], [0.62, 0.47, 0.31], f * (0.35 + 0.8 * luce)); v = PI / 2 + (x > 0 ? -0.9 : 0.9) + 1.2 * (rumore(x * 14, y * 14, 3) - 0.5) } else if (abs(x) < 0.20 + 0.26 * (spalla - y)) { c = tra([0.12, 0.025, 0.02], [0.44, 0.10, 0.07], luce * (0.4 + 0.6 * abs(cos(x * 7)))); v = PI / 2; for (let k = 0; k < 4; k++) { const d = hypot(x - 0.02, y + 0.66 + k * 0.19); if (d < 0.034) c = tra([0.35, 0.20, 0.05], [1, 0.86, 0.46], liscio(0.03, 0, hypot(x + 0.0, y + 0.65 + k * 0.19))) } }
    const cat = abs(hypot(x * 0.92, (y + 0.42) * 0.95) - 0.50); if (cat < 0.026 && y < -0.5) { c = tra([0.34, 0.20, 0.05], [0.98, 0.80, 0.36], (0.5 + 0.5 * sin(atan2(y + 0.42, x) * 46)) * luce); v = atan2(y + 0.42, x) + PI / 2 } }
  // la gorgiera di pizzo, a cannoncini
  { const q = hypot(x / 0.47, (y + 0.36) / 0.185); if (q < 1) { const a = atan2((y + 0.36) * 2.5, x), r = 0.5 + 0.5 * sin(a * 19); c = tra([0.34, 0.33, 0.33], [0.93, 0.90, 0.80], (0.30 + 0.70 * r) * (0.62 + 0.38 * liscio(0.5, -0.5, x)) * liscio(0.25, 0.8, q) + 0.08); v = a } }
  // i capelli: folti, castani, fino alle spalle
  const X = x - 0.02, Y = y - 0.22, capo = hypot(X / 0.46, (Y - 0.10) / 0.55); if (capo < 1 && y > -0.42) { const o = sin(atan2(X, Y + 0.7) * 26 + 5 * nuvole(x * 3, y * 3, 1, 2)) * 0.5 + 0.5, l = liscio(0.5, -0.45, X) * (0.35 + 0.65 * liscio(-0.4, 0.5, Y)); c = tra([0.055, 0.030, 0.018], [0.46, 0.27, 0.13], l * o ** 1.5); v = atan2(Y + 0.15, X) + PI / 2 }
  // il viso: un volume vero, illuminato
  const fx = X / 0.285, fy = (Y - 0.01) / (Y > 0 ? 0.36 : 0.43), f = fx * fx + fy * fy; if (f < 1) {
    const S = X * 1.0, naso = g(S, Y, -0.004, -0.045, 0.040, 0.115), z = (dx, dy) => { const a = X + dx, b = Y + dy, q = max(0, 1 - (a / 0.285) ** 2 - ((b - 0.01) / (b > 0 ? 0.36 : 0.43)) ** 2); return 0.24 * sqrt(q) + 0.085 * g(a, b, -0.004, -0.060, 0.036, 0.105) + 0.060 * g(a, b, -0.004, -0.115, 0.050, 0.034) - 0.052 * (g(a, b, 0.105, 0.055, 0.055, 0.036) + g(a, b, -0.112, 0.055, 0.055, 0.036)) + 0.030 * (g(a, b, 0.105, 0.115, 0.075, 0.026) + g(a, b, -0.112, 0.115, 0.075, 0.026)) + 0.034 * (g(a, b, 0.140, -0.070, 0.06, 0.05) + g(a, b, -0.147, -0.070, 0.06, 0.05)) + 0.05 * g(a, b, 0, -0.33, 0.07, 0.05) }
    const e = 0.012, n = [z(-e, 0) - z(e, 0), z(0, -e) - z(0, e), 2 * e], L = hypot(...n), l = max(0, (-0.60 * n[0] * -1 * -1 + 0.50 * n[1] + 0.62 * n[2]) / L), t = liscio(0.05, 0.98, l)
    c = t < 0.35 ? tra([0.13, 0.060, 0.038], [0.44, 0.235, 0.145], t / 0.35) : tra([0.44, 0.235, 0.145], [0.95, 0.735, 0.545], (t - 0.35) / 0.65); const rosa = 0.55 * (g(X, Y, 0.140, -0.085, 0.08, 0.06) + g(X, Y, -0.150, -0.085, 0.08, 0.06)) + 0.6 * g(X, Y, 0, -0.115, 0.05, 0.04); c = tra(c, [c[0] * 1.02, c[1] * 0.66, c[2] * 0.60], min(1, rosa)); v = atan2(fy, fx) + PI / 2; void naso
    for (const s of [-1, 1]) { const ex = -0.003 + s * 0.108, ey = 0.052, d = hypot((X - ex) / 0.046, (Y - ey) / 0.021); if (d < 1) { c = tra([0.78, 0.73, 0.64], [0.40, 0.31, 0.25], liscio(0.3, 1, d) + (Y > ey + 0.010 ? 0.4 : 0)); const i = hypot(X - ex + 0.006, Y - ey - 0.002); if (i < 0.0185) c = i < 0.0085 ? [0.02, 0.015, 0.012] : [0.17, 0.115, 0.055]; if (hypot(X - ex + 0.013, Y - ey - 0.009) < 0.0048) c = [1, 0.97, 0.9]; v = 0 } else if (d < 1.5 && Y > ey) { c = tra(c, [0.10, 0.045, 0.03], 0.75); v = 0.2 * s }
      const sy = ey + 0.066 + 0.018 * cos((X - ex) * 22), so = abs(Y - sy) / 0.019; if (so < 1 && abs(X - ex) < 0.078) { c = tra([0.10, 0.055, 0.03], [0.30, 0.17, 0.08], 0.5 * (1 - so)); v = -s * 0.35 + 0.25 } }
    if (hypot((abs(X + 0.004) - 0.026) / 0.013, (Y + 0.142) / 0.009) < 1) c = [0.10, 0.03, 0.02]; if (abs(Y + 0.232) < 0.018 && abs(X) < 0.075) { c = tra([0.27, 0.055, 0.045], [0.64, 0.23, 0.18], liscio(-0.245, -0.225, Y) * 0.4 + liscio(-0.232, -0.245, Y) * 0.8); v = 0 } }
  // baffi enormi, arricciati all'insù, e il pizzo
  for (const s of [-1, 1]) { const u = s * (X + 0.003), m = -0.175 - 0.055 * sin(min(1, u / 0.2) * PI * 0.9) + 0.42 * max(0, u - 0.13) ** 1.15, w = 0.036 * (1 - liscio(0.12, 0.36, u)) + 0.010; if (u > 0 && u < 0.36 && abs(Y - m) < w) { const h = sin((Y - m) * 260 + u * 30) * 0.5 + 0.5; c = tra([0.10, 0.052, 0.026], [0.62, 0.39, 0.19], (0.25 + 0.75 * h) * (s < 0 ? 1 : 0.62)); v = s * (u < 0.13 ? -0.45 : 0.75) } }
  if (hypot(X / (0.060 * liscio(-0.52, -0.30, Y) + 0.004), (Y + 0.36) / 0.105) < 1) { c = tra([0.09, 0.048, 0.025], [0.50, 0.31, 0.16], (sin(X * 190 + Y * 24) * 0.5 + 0.5) * liscio(0.08, -0.06, X)); v = PI / 2 }
  return [c, v]
}

/** Dipinge su due fogli: `T` il colore, `R` quanto è spessa la pasta. Un passo ogni poche pennellate. */
export function* dipingi(T, R, W, H) {
  const S = W / 2, css = (c, k = 1) => `rgb(${c.map((v) => floor(255 * min(1, max(0, v * k)))).join(',')})`, X = (x) => (x + 1) * S, Y = (y) => (1.3125 - y) * S; let n = 0
  T.lineCap = R.lineCap = 'round'; T.fillStyle = 'rgb(64,46,28)'; T.fillRect(0, 0, W, H); R.fillStyle = 'rgb(110,110,110)'; R.fillRect(0, 0, W, H)
  const tratto = (C, P, col, w, a) => { C.strokeStyle = col; C.lineWidth = w; C.globalAlpha = a; C.beginPath(); C.moveTo(...P[0]); for (let i = 1; i < P.length; i++) C.lineTo(...P[i]); C.stroke() }
  // dal pennello largo al pennellino: gli ultimi giri solo sul viso, dove si guarda
  for (const [quante, w, l, x0, x1, y0, y1, a] of [[900, 0.105, 0.26, -1, 1, -1.31, 1.31, 0.95], [2600, 0.058, 0.17, -1, 1, -1.31, 1.31, 0.9], [4200, 0.034, 0.11, -1, 1, -1.31, 1.0, 0.85], [3600, 0.020, 0.065, -0.55, 0.58, -0.62, 0.92, 0.85], [4200, 0.0115, 0.038, -0.34, 0.40, -0.35, 0.66, 0.85], [2600, 0.0070, 0.024, -0.30, 0.34, -0.12, 0.44, 0.9], [2200, 0.0045, 0.012, -0.16, 0.19, 0.21, 0.37, 0.95]]) for (let k = 0; k < quante; k++) {
    const q = (i) => caso(++n * 1.13 + i * 7.7), x = misto(x0, x1, q(1)), y = misto(y0, y1, q(2)), [c, v0] = modello(x, y), v = v0 + 0.5 * (q(3) - 0.5), lu = l * (0.6 + 0.7 * q(4)), dx = cos(v) * lu / 2, dy = sin(v) * lu / 2, piega = 0.12 * lu * (q(5) - 0.5), tono = 0.90 + 0.20 * q(6), caldo = 0.03 * (q(7) - 0.5), L = c[0] * 0.3 + c[1] * 0.6 + c[2] * 0.1
    // le setole: qualche riga di tono diverso dentro ogni pennellata, e la pasta alta al bordo
    for (let b = -1; b <= 1; b++) { const o = b * w * 0.30, P = [[-1, 0], [0, 1], [1, 0]].map(([t, m]) => [X(x + dx * t - sin(v) * (o + piega * m)), Y(y + dy * t + cos(v) * (o + piega * m))]), t = tono * (1 + 0.10 * (q(9 + b) - 0.5)); tratto(T, P, css([c[0] + caldo, c[1], c[2] - caldo], t), w * S * (b ? 0.46 : 0.52), a); const p = floor(88 + 60 * q(12 + b) + 70 * L); tratto(R, P, `rgb(${p},${p},${p})`, w * S * 0.30, 0.75) }
    if (k % 60 === 0) yield }
  // la vernice ingiallita e il nero di camino, più scuri agli orli
  T.globalAlpha = R.globalAlpha = 1; for (let k = 0; k < 900; k++) { const q = (i) => caso(k * 3.7 + i * 11.3), x = q(1) * 2 - 1, y = q(2) * 2.62 - 1.31, o = max(abs(x), abs(y) / 1.31), f = liscio(0.55, 1.02, o) * (0.4 + nuvole(x * 2, y * 2, 3, 2)); T.globalAlpha = 0.035 + 0.13 * f; T.fillStyle = q(3) > 0.35 ? 'rgb(58,38,14)' : 'rgb(20,14,8)'; const r = (0.05 + 0.12 * q(4)) * S; T.beginPath(); T.arc(X(x), Y(y), r, 0, 7); T.fill(); if (k % 200 === 0) yield }
  for (let k = 0; k < 26; k++) { const x = caso(k * 5.1) * 2 - 1, y = 1.31 - caso(k * 2.3) * 0.7, l = 0.3 + caso(k) * 0.9; tratto(T, [[X(x), Y(y)], [X(x + 0.01), Y(y - l / 2)], [X(x - 0.005), Y(y - l)]], 'rgb(30,20,9)', 2 + 5 * caso(k * 7), 0.10) } // colature
  // le crepe: una rete di scaglie, più fitta sul viso e sul fondo chiaro
  { const G = 15, nx = Math.ceil(W / G) + 2, ny = Math.ceil(H / G) + 2, P = (i, j) => [(i - 0.5 + 1.05 * (caso(i * 17.3 + j * 3.1) - 0.5)) * G, (j - 0.5 + 1.05 * (caso(i * 5.7 + j * 23.9) - 0.5)) * G]
    for (let j = 0; j < ny; j++) { for (let i = 0; i < nx; i++) { const a = P(i, j), f = nuvole(a[0] / W * 5, a[1] / W * 5, 9, 2); for (const [u, w] of [[1, 0], [0, 1]]) { if (caso(i * 7.1 + j * 13.7 + u) > 0.02 + 1.15 * f) continue; const b = P(i + u, j + w), m = [(a[0] + b[0]) / 2 + 7 * (caso(i + j * 9 + u) - 0.5), (a[1] + b[1]) / 2 + 7 * (caso(i * 3 + j + w) - 0.5)], gr = 0.35 + 0.65 * caso(i * 2.7 + j * 4.1 + w); tratto(T, [a, m, b], 'rgb(24,15,8)', gr, 0.30 + 0.35 * f); tratto(R, [a, m, b], 'rgb(8,8,8)', gr + 0.5, 0.9) } } if (j % 8 === 0) yield } }
  // scaglie cadute: sotto si vede la preparazione chiara, con la tela
  for (let k = 0; k < 34; k++) { const q = (i) => caso(k * 9.1 + i * 3.3), orlo = q(5) > 0.4, x = orlo ? (q(6) > 0.5 ? 1 : -1) * (0.78 + 0.22 * q(1)) : q(1) * 1.7 - 0.85, y = q(2) * 2.5 - 1.25; if (abs(x) < 0.36 && y > -0.25 && y < 0.7) continue; const r = (0.012 + 0.035 * q(3) ** 2) * S, P = Array.from({ length: 8 }, (_, i) => { const a = i / 7 * 2 * PI, m = r * (0.6 + 0.7 * caso(k * 3 + (i % 7))); return [X(x) + cos(a) * m, Y(y) + sin(a) * m] }); for (const [C, c] of [[T, 'rgb(168,150,118)'], [R, 'rgb(40,40,40)']]) { C.globalAlpha = 0.9; C.fillStyle = c; C.beginPath(); C.moveTo(...P[0]); for (const p of P) C.lineTo(...p); C.fill() } }
  // lo strappo, coi fili della tela
  { const P = Array.from({ length: 13 }, (_, k) => [X(0.50 + 0.20 * (k / 12) + 0.016 * sin(k * 2.1)), Y(-0.62 - 0.42 * (k / 12) - 0.012 * cos(k * 1.7))]); for (const [C, c, w] of [[T, 'rgb(158,140,110)', 9], [R, 'rgb(225,225,225)', 11], [T, 'rgb(12,9,7)', 5], [R, 'rgb(0,0,0)', 5]]) for (let k = 0; k < 12; k++) tratto(C, [P[k], P[k + 1]], c, w * sin((k + 0.6) / 12.5 * PI) ** 0.6 + 0.5, 1); for (let k = 0; k < 9; k++) { const p = P[2 + k]; tratto(T, [[p[0] - 6, p[1] + 1], [p[0] + 5 * caso(k), p[1] + 3]], 'rgb(190,172,140)', 0.9, 0.9) } }
  // le corna e i denti aggiunti dai Krampus: vernice rossa densa, a pennellate grosse, che cola
  for (const s of [-1, 1]) for (let b = -2; b <= 2; b++) { const P = []; for (let k = 0; k <= 14; k++) { const t = k / 14, o = b * 0.020 * (1 - t) ** 0.7, a = 0.17 + 0.50 * sin(t * 2.3) ** 0.95; P.push([X(0.02 + s * (a + o * cos(t * 2)) + 0.006 * sin(k * 3 + b)), Y(0.66 + 0.52 * t ** 1.35 + o * sin(t * 2))]) } for (let k = 0; k < 14; k++) { const t = k / 14, w = (0.050 * (1 - t) ** 0.6 + 0.008) * S; tratto(T, [P[k], P[k + 1]], css([0.60, 0.045, 0.030], 0.62 + 0.24 * caso(b * 7 + s) + 0.18 * caso(b + k * 3) + 0.05 * b), w, 0.9); const p = floor(170 + 70 * caso(b * 5 + s + k * 0.01)); tratto(R, [P[k], P[k + 1]], `rgb(${p},${p},${p})`, w * 0.55, 0.85) } }
  for (const [x, y, l] of [[-0.24, 0.72, 0.16], [0.30, 0.74, 0.27], [-0.42, 0.93, 0.20], [0.06, -0.10, 0.10]]) { const P = [[X(x), Y(y)], [X(x + 0.004), Y(y - l)]]; tratto(T, P, 'rgb(158,14,10)', 4.5, 0.95); tratto(R, P, 'rgb(225,225,225)', 4, 0.9); tratto(T, [P[1], [P[1][0], P[1][1] + 2]], 'rgb(150,12,9)', 8, 0.95) }
  for (const s of [-1, 1]) { const x = 0.02 + s * 0.045; for (const [C, c] of [[T, 'rgb(226,216,186)'], [R, 'rgb(230,230,230)']]) { C.globalAlpha = 0.96; C.fillStyle = c; C.beginPath(); C.moveTo(X(x - 0.022), Y(-0.005)); C.lineTo(X(x + 0.022), Y(-0.002)); C.lineTo(X(x + s * 0.006), Y(-0.115)); C.fill() } }
  // la trama della tela, sotto tutto
  R.fillStyle = 'rgb(0,0,0)'; R.globalAlpha = 0.10; for (let y = 0; y < H; y += 3) R.fillRect(0, y, W, 1); for (let x = 0; x < W; x += 3) R.fillRect(x, 0, 1, H); T.globalAlpha = R.globalAlpha = 1
}

/** Appende la tela vera al villone `R` e torna la funzione che la accende da vicino: riceve i metri che mancano. */
export function* ritratto(R) {
  if (typeof document === 'undefined') return null
  const { w, h, px, py, via } = TELA, fogli = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = px; c.height = py; return c }), G = dipingi(...fogli.map((c) => c.getContext('2d')), px, py); let q = performance.now(); for (const _ of G) if (performance.now() - q > 4) { yield; q = performance.now() }
  const [colore, pasta] = fogli.map((c) => { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t }); colore.colorSpace = THREE.SRGBColorSpace
  const g_ = new THREE.PlaneGeometry(w, h, 6, 8), p = g_.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.004 * sin(p.getX(i) * 7 + 1) * cos(p.getY(i) * 5)); g_.computeVertexNormals() // la tela si è mollata
  const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(2.3, 2.2, 2.05) /* sta sotto il portico, sempre in ombra: colori schiariti */, map: colore, bumpMap: pasta, bumpScale: 2.2, roughness: 0.52, metalness: 0 }), o = new THREE.Mesh(g_, m), O = new THREE.Group(); m.userData.insieme = [1, 0]; o.name = 'ritratto'; o.castShadow = false; o.receiveShadow = true; o.raycast = () => {}; o.userData = { breccia: true, senzaUrto: true, fino: true, mio: true }; o.position.z = 0.042
  O.position.set(2.48, VILLONE.piano + 1.80, 3.7 + 0.23); O.rotation.set(0.03, 0, 0.09); O.add(o); R.add(O); R.updateMatrixWorld(true); return (d) => { O.visible = d < via + (O.visible ? 1 : 0) }
}
