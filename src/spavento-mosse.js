// La paura nel corpo, sopra le mosse di figure-azione.js: niente statue. Chi si copre la testa, chi urla coi pugni o con le mani nei capelli, chi trema
// con le mani alzate, chi scappa pattinando, voltandosi, inciampando. Ognuno ha i suoi numeri (a.semi) e nessuno va a tempo con un altro.
// X: i punti del corpo (corpo-vero.js); a: l'azione (panico.js); a.dove: da che parte sta il pericolo rispetto a dove guarda; a.sobbalzo: quando ha sentito l'ultimo sparo.
const liscio = (a, b, k) => { const q = Math.min(1, Math.max(0, (k - a) / (b - a))); return q * q * (3 - 2 * q) }, limita = (v, a, b) => Math.min(b, Math.max(a, v)), { sin, cos, max, min, abs, PI } = Math
const s = [0, 1, 0], f = [0, 0, 1], x = [1, 0, 0], SU = [0, 1, 0]
const norma = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; v[0] /= l; v[1] /= l; v[2] /= l }
function assi(X) { for (let i = 0; i < 3; i++) { s[i] = X[3 + i]; f[i] = X[6 + i] } norma(s); const d = f[0] * s[0] + f[1] * s[1] + f[2] * s[2]; for (let i = 0; i < 3; i++) f[i] -= s[i] * d; norma(f); x[0] = s[1] * f[2] - s[2] * f[1]; x[1] = s[2] * f[0] - s[0] * f[2]; x[2] = s[0] * f[1] - s[1] * f[0] }
const gq = (X, b, u, a) => { const n = sin(a / 2), w0 = cos(a / 2), i = u[0] * n, j = u[1] * n, l = u[2] * n, p = X[b], q = X[b + 1], r = X[b + 2], w = X[b + 3]; X[b] = w0 * p + i * w + j * r - l * q; X[b + 1] = w0 * q + j * w + l * p - i * r; X[b + 2] = w0 * r + l * w + i * q - j * p; X[b + 3] = w0 * w - i * p - j * q - l * r }
const gv = (X, b, u, a, ox = 0, oy = 0, oz = 0) => { const p = X[b] - ox, q = X[b + 1] - oy, r = X[b + 2] - oz, S = sin(a), C = cos(a), d = (u[0] * p + u[1] * q + u[2] * r) * (1 - C); X[b] = ox + p * C + (u[1] * r - u[2] * q) * S + u[0] * d; X[b + 1] = oy + q * C + (u[2] * p - u[0] * r) * S + u[1] * d; X[b + 2] = oz + r * C + (u[0] * q - u[1] * p) * S + u[2] * d }
/** Piega o gira il busto attorno al bacino: con lui vanno braccia, testa e bastoni in mano. */
function busto(X, u, a) { if (abs(a) < 1e-4) return; const c = [u[0], u[1], u[2]], [ox, oy, oz] = X; gv(X, 3, c, a); gv(X, 6, c, a); for (const b of [9, 12, 15, 18]) gv(X, b, c, a, ox, oy, oz); for (const i of [0, 1]) if (X[74 + i] > 0.5) gv(X, 59 + i * 3, c, a, ox, oy, oz); gq(X, 41, c, a); assi(X) }
/** Porta la mano i in un punto del busto: su, verso il suo lato, avanti. gomito: quanto sta largo. */
function mano(X, i, su, lato, avanti, k, largo = 0.1) {
  if (k <= 0) return; const l = i ? -1 : 1, m = 9 + i * 3, g = 15 + i * 3
  for (let j = 0; j < 3; j++) { const q = X[j] + s[j] * su + x[j] * lato * l + f[j] * avanti, d = (q - X[m + j]) * k; X[m + j] += d; if (X[74 + i] > 0.5) X[59 + i * 3 + j] += d; const sp = X[j] + s[j] * 0.47 + x[j] * 0.185 * l, e = (sp + q) / 2 + x[j] * l * largo - s[j] * 0.06 - f[j] * 0.03; X[g + j] += (e - X[g + j]) * k }
}
/** Un numero che cambia a scatti dolci: tiene un valore per `ogni` secondi, poi passa al prossimo in un quarto. Da -1 a 1. */
const h = (n) => { const q = sin(n * 127.1) * 43758.5453; return (q - Math.floor(q)) * 2 - 1 }, scatti = (t, ogni, seme) => { const q = t / ogni + seme * 7.3, n = Math.floor(q), a = liscio(0, 0.25, q - n); return h(n - 1 + seme * 91) * (1 - a) + h(n + seme * 91) * a }

export function spaventa(X, a, k = 1) {
  const t = a.t, S = a.semi; if (!S || a.festa) return; assi(X); if (a.senza && !a.tavola) { X[74] = X[75] = 0; X[60] = X[63] = -0.9 * k } /* i bastoni li ha persi: in curva non gli tornano in mano */ const fermo = 1 - min(1, (a.v ?? 0) / 3), e = liscio(0.02, 0.5, t), dove = a.dove ?? 0, ansia = 1 + 0.4 * S[7], scia = a.fa === 'fugge'
  // chi non ha capito: si volta verso il rumore. Il collo arriva dove arriva, il resto lo fa il busto
  const guarda = (quanto, su = 0) => { const y = limita(dove, -1.9, 1.9) * quanto; busto(X, SU, y * 0.32); gq(X, 41, SU, limita(y * 0.55, -1.05, 1.05)); if (su) gq(X, 41, x, su) }
  const fiato = sin(t * 9.5 * ansia + S[0] * 3), trema = (i) => (sin(t * 47 + i * 2 + S[1] * 5) + sin(t * 61 + i)) * 0.0045 * k
  if (!a.tavola && fermo > 0.3) { const d = 0.035 * sin(t * (0.9 + 0.3 * S[2]) + S[3] * 3) * fermo * k; X[0] += d; for (const b of [9, 12, 15, 18, 59, 62]) X[b] += d } // il peso da un piede all'altro
  if (a.fa === 'accuccia') {
    const sbircia = max(0, sin(t * (0.7 + 0.2 * S[4]) + S[5] * 3)) ** 8, giu = e * fermo * (1 - 0.18 * sbircia), basso = (0.44 + 0.05 * S[6]) * k, dy = (basso - X[1]) * giu; X[1] += dy; X[2] -= 0.13 * giu * k; for (const b of [9, 12, 15, 18, 59, 62]) { X[b + 1] += dy; X[b + 2] -= 0.13 * giu * k } for (const i of [0, 1]) { X[21 + i * 3 + 2] += 0.2 * giu * k; X[21 + i * 3] += (i ? -1 : 1) * 0.05 * giu * k; X[22 + i * 3] += 0.05 * giu * k }
    busto(X, x, (0.62 + 0.03 * fiato) * giu); busto(X, SU, 0.35 * S[8] * giu); gq(X, 41, x, (0.55 - 1.15 * sbircia) * giu); gq(X, 41, SU, limita(dove, -1.1, 1.1) * sbircia)
    const su = 0.62 - 0.1 * sbircia; if (S[9] > -0.4) for (const i of [0, 1]) mano(X, i, (su + 0.03 * i) * k, (0.075 + 0.05 * sbircia) * k, (i ? -0.03 : 0.0) * k + trema(i), giu, 0.17 * k); else { mano(X, 0, 0.6 * k, 0.08 * k, trema(0), giu, 0.17 * k); mano(X, 1, 0.3 * k, -0.12 * k, 0.2 * k + trema(1), giu, 0.1 * k) }
  } else if (a.fa === 'urla') {
    const onda = 0.5 + 0.5 * sin(t * (2.6 + S[4]) + S[5] * 3), w = e * fermo; X[1] -= (0.05 + 0.05 * onda) * w * k; for (const b of [10, 13, 16, 19, 60, 63]) X[b] -= (0.05 + 0.05 * onda) * w * k
    busto(X, x, (0.32 * onda - 0.1) * w); busto(X, SU, 0.25 * scatti(t, 0.8, S[6]) * w); gq(X, 41, x, (0.18 - 0.42 * onda) * w); guarda(0.5 * w)
    if (S[9] > 0.2) for (const i of [0, 1]) mano(X, i, (0.7 + 0.02 * i) * k, 0.12 * k, (0.05 + 0.02 * onda) * k + trema(i), w, 0.2 * k) // le mani nei capelli
    else if (S[9] > -0.4) for (const i of [0, 1]) mano(X, i, (0.36 + 0.13 * onda + 0.05 * S[i]) * k, (0.24 + 0.05 * S[i + 2]) * k, (0.24 + 0.1 * onda) * k + trema(i), w, 0.12 * k) // i pugni stretti che battono l'aria
    else { mano(X, 0, 0.62 * k, -0.02 * k, 0.15 * k + trema(0), w, 0.12 * k); mano(X, 1, 0.45 * k, 0.34 * k, (0.3 + 0.1 * onda) * k, w * 0.9, 0.05 * k) } // una mano sulla bocca, l'altra indica
  } else if (a.fa === 'maniSu') {
    const w = e * fermo, stanco = 0.5 + 0.5 * sin(t * 0.55 + S[3] * 3), q = [0.86 - 0.16 * stanco + 0.07 * S[0], 0.8 - 0.1 * (1 - stanco) + 0.07 * S[1]]; busto(X, x, (-0.1 + 0.02 * fiato) * w); X[1] -= (0.04 + 0.03 * stanco) * k * w; for (const b of [10, 13, 16, 19]) X[b] -= (0.04 + 0.03 * stanco) * k * w
    for (const i of [0, 1]) mano(X, i, q[i] * k, (0.27 + 0.04 * S[i + 4]) * k + trema(i) * 2, (0.12 + 0.05 * S[i + 6]) * k + trema(i + 3), w, 0.13 * k); gq(X, 41, SU, 0.45 * scatti(t, 1.5, S[2]) * w); gq(X, 41, x, (0.12 + 0.18 * scatti(t, 1.9, S[8])) * w)
  } else if (a.fa === 'telefona' || a.fa === 'filma') {
    const w = e * fermo, tel = a.fa === 'telefona', y = 0.5 * scatti(t, 1.9, S[2]) * w; if (tel) { busto(X, x, (0.12 + 0.1 * scatti(t, 2.3, S[4])) * w); gq(X, 41, SU, y); const g = 0.5 + 0.5 * sin(t * 6.5) * (scatti(t, 1.1, S[5]) > 0 ? 1 : 0.15); if (S[9] > 0) mano(X, 0, (0.3 + 0.14 * g) * k, 0.3 * k, (0.3 + 0.08 * g) * k, w, 0.08 * k); else mano(X, 0, 0.6 * k, 0.02 * k, 0.14 * k + trema(0), w * liscio(-0.2, 0.3, scatti(t, 2.4, S[6])), 0.14 * k) } // parla con le mani, o se ne tiene una sulla fronte
    else { X[1] -= 0.03 * k * w; busto(X, x, 0.05 * fiato * 0.4 * w) }
  } else if (scia) {
    const v = a.v ?? 0, forte = min(1, v / 8), c = [a.stile === 1 || a.senza, a.stile === 2, a.stile === 0 || a.stile === 3]
    if (!a.tavola) { const p = (1 - liscio(4.5, 9.5, v)) * liscio(0.1, 0.5, t); if (p > 0.02) pattina(X, t * (6.2 + S[4]) + S[0] * 3, p, k, !c[0]) }
    const ap = (a.su ? 0.26 : 0.12) + 0.14 * forte + 0.03 * fiato; busto(X, x, ap * e)
    // si volta a vedere se lo inseguono: di colpo, da una parte o dall'altra
    const g = t / (2.2 + 0.7 * S[5]) + S[3] * 5, n = Math.floor(g), q = g - n, l = a.vn === n ? a.vl : (a.vn = n, a.vl = abs(dove) > 0.6 ? Math.sign(dove) : h(n + S[2] * 50) > 0 ? 1 : -1), volta = liscio(0.1, 0.22, q) * (1 - liscio(0.42, 0.58, q)) * (h(n * 3 + S[1] * 40) > -0.35 ? 1 : 0) * e; if (volta > 0.01) { busto(X, SU, l * 0.42 * volta); gq(X, 41, SU, l * 1.05 * volta); if (!c[0]) mano(X, l > 0 ? 0 : 1, 0.3 * k, 0.42 * k, -0.02 * k, volta * 0.6, 0.06 * k) }
    // ogni tanto perde l'equilibrio e si riprende con le braccia
    const G = t / (3.4 + S[6]) + S[8] * 4, N = Math.floor(G), Q = (G - N) * (3.4 + S[6]), sb = h(N * 5 + S[7] * 30) > 0.1 && t > 0.8 ? max(0, sin(min(1, Q / 0.95) * PI)) ** 1.5 * liscio(0.8, 1.3, t) : 0; if (sb > 0.01) { const z = h(N + 7) > 0 ? 1 : -1; busto(X, f, z * 0.34 * sb); busto(X, x, 0.22 * sin(Q * 7) * sb); X[1] -= 0.09 * sb * k; for (const i of [0, 1]) mano(X, i, (0.5 + 0.18 * sin(Q * 13 + i * 2.4)) * k, 0.5 * k, (0.1 + 0.16 * cos(Q * 11 + i)) * k, sb * 0.9, 0.04 * k) }
    const libere = 1 - min(1, sb * 2.5), corsa = liscio(3.8, 5.8, v) * (1 - liscio(11.5, 13.5, v)) // niente si accende di netto: le braccia passano da una cosa all'altra
    if (c[0]) for (const i of [0, 1]) { const w = t * (8.5 + S[i]) + i * PI + S[i + 2]; mano(X, i, (0.4 + 0.22 * sin(w)) * k, (0.34 + 0.06 * cos(w)) * k, (0.22 + 0.2 * cos(w)) * k, 0.75 * e * libere, 0.1 * k) } // le braccia vanno per conto loro
    else if (c[1] && corsa * libere > 0.01) { const r = corsa * libere, w = (t * (1.05 + 0.1 * S[9])) % 1, giu = liscio(0.25, 0.55, w) * (1 - liscio(0.7, 1, w)), su = liscio(0.7, 1, w) + (1 - liscio(0, 0.25, w)); busto(X, x, 0.38 * giu * r); X[1] -= 0.08 * giu * r * k; for (const i of [0, 1]) mano(X, i, (0.44 + 0.12 * su - 0.42 * giu) * k, 0.27 * k, (0.42 - 0.62 * giu) * k, 0.85 * e * r, 0.05 * k) } // la doppia spinta coi bastoni
  }
  // le ginocchia vanno avanti sopra le punte, non in fuori, quando ci si abbassa da fermi
  if (!scia && !a.tavola) for (const i of [0, 1]) { const b = 21 + i * 3, w = 0.85 * e * fermo; X[b] += (X[27 + i * 3] * 1.08 - X[b]) * w; X[b + 2] += (max(X[2], X[29 + i * 3]) + 0.34 * k - X[b + 2]) * w }
  // lo sparo: la testa rientra nelle spalle, le ginocchia cedono, le mani salgono alle orecchie
  if (a.sobbalzo !== undefined) { const q = t - a.sobbalzo, w = q < 0 ? 0 : liscio(0, 0.09, q) * Math.exp(-max(0, q - 0.09) * 4.2), wm = q < 0 ? 0 : liscio(0.02, 0.26, q) * Math.exp(-max(0, q - 0.26) * 3.4) /* le mani hanno più strada della testa: arrivano dopo */; if (w > 0.002 || wm > 0.002) { const giu = 0.13 * w * k * (a.fa === 'accuccia' ? 0.3 : 1); X[1] -= giu; for (const b of [10, 13, 16, 19, 60, 63]) X[b] -= giu; busto(X, x, 0.3 * w); gq(X, 41, x, 0.3 * w); gq(X, 41, f, 0.2 * S[10] * w); if (a.fa !== 'telefona' && a.fa !== 'filma') for (const i of [0, 1]) mano(X, i, 0.6 * k, 0.15 * k, 0.07 * k, wm * (S[11] > (i ? 0.3 : -0.6) ? 0.85 : 0.3), 0.2 * k) } }
}
/** Il passo pattinato: uno sci spinge di taglio, l'altro scivola, il bacino va da una parte all'altra. */
function pattina(X, w, p, k, spinge) {
  for (const i of [0, 1]) { const l = i ? -1 : 1, q = sin(w + (i ? PI : 0)), fuori = max(0, q), torna = max(0, -q), yaw = l * (0.16 + 0.2 * fuori) * p, dx = l * (0.03 + 0.17 * fuori) * p * k, dz = (-0.16 * fuori + 0.08 * torna) * p * k, dy = 0.075 * torna * max(0, cos(w + (i ? PI : 0))) * p * k; for (const [b, m] of [[27, 1], [45, 1], [21, 0.5]]) { X[b + i * 3] += dx * m; X[b + 1 + i * 3] += dy * m; X[b + 2 + i * 3] += dz * m } for (const b of [33, 51]) gq(X, b + i * 4, SU, yaw) }
  const d = -0.075 * sin(w) * p * k; X[0] += d; for (const b of [9, 12, 15, 18, 59, 62]) X[b] += d; X[1] -= 0.045 * p * k; busto(X, f, 0.1 * sin(w) * p); busto(X, SU, 0.2 * sin(w) * p)
  for (const i of [0, 1]) { const q = sin(w + (i ? 0 : PI)); mano(X, i, (0.3 + 0.12 * q) * k, 0.26 * k, (0.12 + 0.3 * q) * k, p * (spinge ? 0.75 : 0.9), 0.08 * k) }
}
/** Il viso della paura: { stupore, bocca, broncio, occhi } sopra quello che c'è. */
export function visoPaura(a, F) {
  const t = a.t, S = a.semi; if (!S || a.festa) return; const q = a.sobbalzo === undefined ? 0 : Math.exp(-max(0, t - a.sobbalzo) * 5)
  if (a.fa === 'urla') { F.stupore = 0.8; F.bocca = 0.55 + 0.45 * abs(sin(t * (2.6 + S[4]) / 2)) } else if (a.fa === 'fugge') { F.stupore = 0.6; F.bocca = 0.25 + 0.2 * sin(t * 9.5) } else if (a.fa === 'accuccia') { F.occhi = 0.8; F.broncio = 0.8 } else if (a.fa === 'maniSu') { F.stupore = 0.7; F.bocca = 0.18 + 0.08 * sin(t * 7) } else if (a.fa === 'telefona') { F.stupore = 0.4; F.bocca = max(0, sin(t * 11) * sin(t * 2.3)) * 0.5 } else return
  F.occhi = max(F.occhi, q); F.sorriso = 0
}
