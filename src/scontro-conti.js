// Due persone che si scontrano: solo conti, niente disegno (prove/scontri.mjs li controlla senza browser).
// Da velocità, pesi, direzione, altezza e scarto di lato escono la spinta, il giro, chi cade, come e quanto si fa male.
import { spaventa, visoPaura } from './spavento-mosse.js'
const limita = (v, a, b) => Math.min(b, Math.max(a, v)), verso = (a) => Math.atan2(Math.sin(a), Math.cos(a)), liscio = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }

export const PRESA = 0.64, SFIORA = 1.0 // metri fra i due assi: fin qui ci si prende col corpo, fin qui con spalle, gomiti e bastoni
/** Quanto regge ogni parte: chi è preso alle gambe va giù con molto meno. E quanto ci si fa male lì. */
const REGGE = { gambe: 0.62, bacino: 1.05, busto: 1, testa: 0.72, terra: 9 }, MALE = { gambe: 1.05, bacino: 0.85, busto: 0.95, testa: 1.4, terra: 0.3 }

/**
 * Quando ci si tocca. (dx, dz): da chi arriva all'altro; (rx, rz): la velocità di chi arriva vista dall'altro.
 * Torna null se non è ancora il momento o se si passa di fianco, altrimenti { b, l }: scarto di lato con segno, e distanza.
 */
export function contatto(dx, dz, rx, rz, dt = 1 / 60) {
  const R = Math.hypot(rx, rz), l = Math.hypot(dx, dz); if (R < 0.3) return null
  const ux = rx / R, uz = rz / R, lungo = dx * ux + dz * uz, b = dx * uz - dz * ux; if (lungo <= 0 && l > PRESA * 0.7 || Math.abs(b) > SFIORA) return null
  const q = Math.sqrt(Math.max(0, PRESA * PRESA - b * b)); return lungo - q <= R * dt ? { b, l } : null
}

/**
 * v, w: velocità (x, z) di chi arriva e dell'altro · b: scarto di lato · su: metri da terra dei piedi di chi arriva · uovo 0-1: quanto è raccolto
 * ma, mb: i pesi · yaw: dove guarda l'altro (sin, cos) · stato: scia, fermo, seduto, terra · scivola: chi arriva è già a terra
 */
export function calcolaUrto({ v, w = [0, 0], b = 0, su = 0, uovo = 0, ma = 85, mb = 74, yaw = 0, stato = 'scia', scivola = false, innocuo = false, dado = Math.random }) {
  const rx = v[0] - w[0], rz = v[1] - w[1], R = Math.hypot(rx, rz) || 1e-6, ux = rx / R, uz = rz / R, tra = (x, y) => x + (y - x) * dado()
  const pieno = Math.abs(b) < PRESA ? Math.max(0.2, Math.sqrt(1 - (b / PRESA) ** 2)) : 0.2 * (1 - (Math.abs(b) - PRESA) / (SFIORA - PRESA)), sinB = limita(b / PRESA, -1, 1)
  // la linea dell'urto: dritta davanti se ci si prende in pieno, tanto più di lato quanto più di striscio. (uz, −ux) è il lato da cui b è positivo
  const nx = ux * pieno + uz * sinB, nz = uz * pieno - ux * sinB, L = Math.hypot(nx, nz) || 1, N = [nx / L, nz / L], vn = R * pieno
  const alto = su + (scivola ? 0.3 : 1.18 - 0.36 * uovo) + (stato === 'seduto' ? 0.4 : 0), falcia = !scivola && su < 0.25 && pieno > 0.5 && vn > 4 && dado() < limita(0.14 + 0.045 * (vn - 4), 0, 0.55)
  const zona = stato === 'terra' ? 'terra' : falcia || alto < 0.62 ? 'gambe' : alto < 0.98 ? 'bacino' : alto < 1.45 ? 'busto' : 'testa'
  const mu = ma * mb / (ma + mb), J = (1 + tra(0.04, 0.16)) * mu * vn * (zona === 'terra' ? 0.3 : 1), T = Math.min(0.3 * J, mu * R * Math.abs(sinB) * 0.4), tx = ux - N[0] * (ux * N[0] + uz * N[1]), tz = uz - N[1] * (ux * N[0] + uz * N[1]), tl = Math.hypot(tx, tz) || 1
  const spinta = [(N[0] * J + tx / tl * T) / mb, (N[1] * J + tz / tl * T) / mb], forza = Math.hypot(...spinta), da = verso(Math.atan2(spinta[0], spinta[1]) - yaw) // 0 = spinto in avanti, da dietro; ±π = preso davanti
  const lato = Math.abs(da) < 1.05 ? 'dietro' : Math.abs(da) > 2.1 ? 'davanti' : 'fianco', attento = lato === 'davanti' ? 1.12 : lato === 'dietro' ? 0.86 : 0.95
  const k = forza * tra(0.88, 1.12) / (REGGE[zona] * attento * (stato === 'fermo' ? 0.92 : 1)), grado = zona === 'terra' || k < 0.75 ? 'sfiora' : k < 2.2 ? 'barcolla' : k < 5.8 ? 'cade' : 'vola', giu = grado === 'cade' || grado === 'vola'
  // chi arriva: falciando le gambe perde poco e inciampa sopra, di petto si ferma
  const persa = Math.min(R, J / ma * tra(0.86, 1.14) * (zona === 'gambe' ? 0.82 : zona === 'testa' ? 0.9 : 1) * (1 - 0.12 * uovo)), cadi = persa > 4.2 || (zona === 'terra' && R > 6 && dado() < 0.5)
  // il corpo cade dalla parte della spinta; se gli portano via i piedi, dalla parte opposta, addosso a chi lo ha preso
  const dove = zona === 'gambe' && lato !== 'fianco' ? verso(da + Math.PI) : da, come = Math.abs(dove) < 1.05 ? 'avanti' : Math.abs(dove) > 2.1 ? 'indietro' : 'fianco'
  const danno = innocuo ? 0 : limita((forza - 2.1) / 8.5 * MALE[zona] * tra(0.65, 1.3), 0, 1), gravi = { gambe: ['gamba', 'gamba', 'polso'], bacino: ['schiena', 'schiena', 'gamba', 'polso'], busto: ['costole', 'costole', 'spalla', 'polso'], testa: ['testa', 'testa', 'testa', 'spalla'], terra: ['costole'] }[zona]
  return {
    grado, giu, zona, lato, da, come, spinta, forza, vn, pieno, n: N, persa, cadi, b,
    vy: !giu ? 0 : zona === 'gambe' ? limita(0.7 + 0.17 * vn, 0.9, 3) * tra(0.85, 1.1) : zona === 'testa' ? 0.4 : limita(0.25 + 0.13 * vn, 0.4, 2.4) * tra(0.75, 1.15),
    giro: limita(sinB * J * 0.2 / 3.4 * 0.3, -8, 8) + tra(-1, 1) * Math.min(1.6, forza * 0.25), // presi di lato si gira su se stessi, dalla parte giusta
    ribalta: giu ? limita((zona === 'gambe' ? 0.35 + 0.06 * vn : zona === 'testa' ? 0.45 : 0.12 + 0.035 * vn), 0, 1.15) * tra(0.7, 1.1) : 0,
    rotoli: grado === 'vola' ? (dado() < limita((forza - 5) / 5, 0.15, 0.85) ? 1 + (forza > 9.5 && dado() < 0.6) : 0) : 0,
    groviglio: giu && cadi && pieno > 0.55 && dado() < 0.72,
    danno, male: danno < 0.2 ? 0 : danno < 0.62 ? 1 : 2, sangue: danno > 0.36 && dado() < 0.22 + 0.6 * danno, parte: gravi[dado() * gravi.length | 0], lui: sinB || dado() - 0.5,
    tuo: { quanto: limita((persa - 3.4) / 7.5 * tra(0.6, 1.25), 0, 1), dove: su > 0.6 ? 'gamba' : ['spalla', 'costole', 'testa', 'polso', 'gamba'][dado() * 5 | 0] },
  }
}
/** Lo stesso esito partendo dalla spinta già presa (un sasso, uno che rotola, un pezzo che vola): (vx, vz) metri al secondo ricevuti. */
export const daSpinta = (vx, vz, o = {}) => { const mb = o.mb ?? 74, ma = o.ma ?? 74, k = (ma + mb) / (1.1 * ma); return calcolaUrto({ v: [vx * k, vz * k], ma, mb, uovo: 1, ...o }) }

/** Una sfera contro l'altra, i corpi a terra: quanto si sovrappongono due elenchi di [x, y, z, r]. Torna il punto peggiore o null. */
export function incastro(A, B) {
  let peggio = null, m = 0.012; for (const a of A) for (const b of B) { const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], r = a[3] + b[3], q = x * x + y * y + z * z; if (q >= r * r) continue; const l = Math.sqrt(q) || 1e-4, s = r - l; if (s > m) { m = s; peggio = { s, x: x / l, y: y / l, z: z / l, px: a[0] + x / 2, pz: a[2] + z / 2 } } } return peggio
}

// ───────── Le mosse che nessuno ha disegnato: si aggiungono ai punti del corpo prima della cinematica inversa
// X è l'elenco dei punti di corpo-vero.js e corpi-pista.js (gli stessi primi 76): 0 bacino, 3 busto, 6 petto, 9 mani, 15 gomiti, 21 ginocchia, 27 piedi, 45 sci, 59 bastoni, 74 li tiene.
const s = [0, 1, 0], f = [0, 0, 1], x = [1, 0, 0], unita = (v) => { const l = Math.hypot(...v) || 1; v[0] /= l; v[1] /= l; v[2] /= l }
function assi(X) { for (let i = 0; i < 3; i++) { s[i] = X[3 + i]; f[i] = X[6 + i] } unita(s); const d = f[0] * s[0] + f[1] * s[1] + f[2] * s[2]; for (let i = 0; i < 3; i++) f[i] -= s[i] * d; unita(f); x[0] = s[1] * f[2] - s[2] * f[1]; x[1] = s[2] * f[0] - s[0] * f[2]; x[2] = s[0] * f[1] - s[1] * f[0] }
const mano = (X, i, su, fuori, avanti, k) => { for (let j = 0; j < 3; j++) { const q = X[j] + s[j] * su + x[j] * fuori + f[j] * avanti, d = (q - X[9 + i * 3 + j]) * k; X[9 + i * 3 + j] += d; if (X[74 + i] > 0.5) X[59 + i * 3 + j] += d; X[15 + i * 3 + j] += d * 0.45 } }
const gq = (X, b, ax, sn, cs) => { const x = X[b], y = X[b + 1], z = X[b + 2], w = X[b + 3], i = ax[0] * sn, j = ax[1] * sn, l = ax[2] * sn; X[b] = cs * x + i * w + j * z - l * y; X[b + 1] = cs * y + j * w + l * x - i * z; X[b + 2] = cs * z + l * w + i * y - j * x; X[b + 3] = cs * w - i * x - j * y - l * z }
/** Il piede cade di lato con il suo sci, girando attorno alla gamba: nessuno resta steso con gli sci dritti in cielo. */
function sdraia(X, i, ang) {
  const c = 27 + i * 3, p = 45 + i * 3, sn = Math.sin(ang / 2), cs = Math.cos(ang / 2); gq(X, 33 + i * 4, s, sn, cs); gq(X, 51 + i * 4, s, sn, cs)
  const D = [X[p] - X[c], X[p + 1] - X[c + 1], X[p + 2] - X[c + 2]], S = Math.sin(ang), C = Math.cos(ang), d = (s[0] * D[0] + s[1] * D[1] + s[2] * D[2]) * (1 - C), v = [s[1] * D[2] - s[2] * D[1], s[2] * D[0] - s[0] * D[2], s[0] * D[1] - s[1] * D[0]]; for (let r = 0; r < 3; r++) X[p + r] = X[c + r] + D[r] * C + v[r] * S + s[r] * d
}
/** Dove va la mano di chi si è fatto male: [su, di lato (dalla sua parte), avanti] dal bacino lungo il busto. */
const TIENE = { testa: [0.66, 0.05, 0.12], costole: [0.27, 0.13, 0.13], spalla: [0.45, 0.17, 0.09], schiena: [0.06, 0.09, -0.15], polso: [0.24, 0.03, 0.2] }

/** Chi barcolla, cade, si tiene dove fa male, sgrida o chiede aiuto. a: la sua azione (panico.js); k: la taglia. */
export function vivacizza(X, a, k = 1) {
  mossa(X, a, k); if (!a) return; if (!a.terra && !a.urto) spaventa(X, a, k); if (a.cede?.fine && !a.terra) a.cede.scrivi(X)
  // da una reazione all'altra senza scatti: si parte da com'era un attimo fa
  const D = a.prec, q = D ? liscio(0, 0.42, a.t) : 1, cade = D && a.terra && a.cede ? liscio(0, 0.16, a.t) : 1; if (cade < 1 && D.length === X.length) for (let i = 9; i < 21; i++) X[i] = D[i] + (X[i] - D[i]) * cade /* chi scappava coi gomiti larghi: le braccia seguono la caduta, non ci saltano dentro */
  else if (q < 1 && !a.terra && D.length === X.length) { for (const i of QUATERNI) { if (i + 3 >= X.length) continue; let d = 0; for (let j = 0; j < 4; j++) d += X[i + j] * D[i + j]; if (d < 0) for (let j = 0; j < 4; j++) D[i + j] *= -1 } for (let i = 0; i < X.length; i++) if (i < 59 || i > 75) X[i] = D[i] + (X[i] - D[i]) * q } else if (D) a.prec = null
  if (a.ultima?.length !== X.length) a.ultima = new Float32Array(X.length); a.ultima.set(X) // da vicino e da lontano i corpi hanno pose di misura diversa
}
function mossa(X, a, k) {
  if (!a) return; if (a.cede && a.terra) return a.cede.scrivi(X); const t = a.t, U = a.urto, S = a.semi ??= Array.from({ length: 12 }, () => Math.random() * 2 - 1); assi(X)
  if (a.fa === 'barcolla' && a.bar) { // tutto il busto pende e torna, il bacino va dall'altra parte, le braccia cercano l'aria
    const { x: bx, z: bz } = a.bar, e = Math.min(1, Math.hypot(bx, bz) * 2.2), hy = X[1]; for (const i of [9, 12, 15, 18, 59, 62]) { const h = X[i + 1] - hy; X[i] += h * bx; X[i + 2] += h * bz } X[3] += bx; X[5] += bz; X[0] -= bx * 0.13 * k; X[2] -= bz * 0.13 * k; X[1] -= 0.05 * e * k; assi(X)
    for (const i of [0, 1]) { const l = i ? -1 : 1, g = t * (10 + S[i]) + S[i + 2] * 3; for (const [q, m] of [[9, 1], [15, 0.5], [59, X[74 + i]]]) { X[q + i * 3] += l * (0.17 + 0.07 * Math.sin(g)) * e * k * m; X[q + 1 + i * 3] += (0.13 + 0.12 * Math.cos(g)) * e * k * m; X[q + 2 + i * 3] += 0.1 * Math.sin(g) * e * k * m } } return
  }
  if (a.terra) {
    const v = Math.hypot(a.vx, a.vz), c = Math.cos(a.yaw ?? 0), q = Math.sin(a.yaw ?? 0), lx = (a.vx * c - a.vz * q) * (a.lato ?? 1), lz = a.vx * q + a.vz * c, via = Math.min(1, v / 7) * liscio(0.05, 0.3, t), posa = liscio(0.12, 0.6, t), molle = a.h > 0 || v > 2 ? 1 : 0; a.molle = (a.molle ?? 0) + (molle - (a.molle ?? 0)) * 0.12
    if (a.come === 'indietro' && !a.tavola) { const r = liscio(0.7, 1.5, t) * (a.rialzo ?? 1); for (const i of [0, 1]) { const l = i ? -1 : 1, g = (1.05 + 0.25 * S[i + 6]) * r; sdraia(X, i, l * g); for (let q = 0; q < 3; q++) X[21 + i * 3 + q] += x[q] * l * 0.09 * r * k } }
    for (let i = 0; i < 4; i++) { // mani e piedi: ognuno finisce dove capita, resta indietro rispetto alla corsa e sbatte finché si scivola
      const piede = i > 1; if (piede && a.tavola) continue; const j = i % 2, m = piede ? 0.5 : 1, w = t * (7 + 2 * S[i]) + S[i + 4] * 6, at = limita(0.03 * a.molle, 0, 0.03) * m, D = [(S[i] * 0.15 * posa + Math.sin(w) * 0.1 * via) * m - limita(lx * at, -0.2, 0.2), (Math.abs(S[i + 4]) * 0.06 * posa + (0.5 + 0.5 * Math.cos(w * 1.3)) * 0.15 * via) * m, (S[i + 8] * 0.14 * posa + Math.cos(w) * 0.1 * via) * m - limita(lz * at, -0.2, 0.2)]
      for (const [b, g] of piede ? [[27, 1], [21, 0.6], [45, 1]] : [[9, 1], [15, 0.55]]) for (let r = 0; r < 3; r++) X[b + j * 3 + r] += D[r] * g * k
    }
  }
  const male = U && a.male && U.parte, dopo = a.terra ? liscio(0.95, 1.7, t) : a.fa === 'zoppica' && U ? 1 : 0
  if (male && dopo) {
    const l = Math.sign(U.lui) || 1, trema = Math.sin(t * 5.3 + S[0]) * 0.012, j = l > 0 ? 1 : 0 // la mano che va a tenere è quella dell'altra parte
    if (U.parte === 'gamba' && a.tavola) { if (a.terra) for (const i of [0, 1]) for (let r = 0; r < 3; r++) { const m = X[21 + i * 3 + r] + f[r] * 0.08 * k, d = (m - X[9 + i * 3 + r]) * dopo * 0.8; X[9 + i * 3 + r] += d; X[15 + i * 3 + r] += d * 0.4 } }
    else if (U.parte === 'gamba') { if (a.terra) { const g = l > 0 ? 0 : 1, tira = (0.34 + 0.05 * Math.sin(t * 1.9)) * dopo; for (const b of [27, 45]) for (let r = 0; r < 3; r++) X[b + g * 3 + r] += (X[r] - X[27 + g * 3 + r]) * tira + (r === 1 ? 0.07 * dopo * k : 0); for (const i of [0, 1]) for (let r = 0; r < 3; r++) { const m = X[21 + g * 3 + r] * 0.4 + (X[r] * 0.55 + X[27 + g * 3 + r] * 0.45) * 0.6 + f[r] * 0.1 * k + x[r] * (i ? -0.05 : 0.05) * k, d = (m - X[9 + i * 3 + r]) * dopo * (i === g ? 0.9 : 0.75); X[9 + i * 3 + r] += d; X[15 + i * 3 + r] += d * 0.4 } } }
    else { const [su, di, av] = TIENE[U.parte], due = U.parte === 'testa' ? 1 : U.parte === 'costole' && a.terra ? 0.8 : 0; mano(X, U.parte === 'schiena' ? 1 - j : j, su * k, l * di * k, (av + trema) * k, dopo * 0.95); if (due) mano(X, U.parte === 'schiena' ? j : 1 - j, (su - 0.05) * k, (U.parte === 'testa' ? -l * 0.07 : l * 0.06) * k, (av + 0.03 + trema) * k, dopo * due) }
    if (a.terra) { const g = 0.05 * dopo * Math.sin(t * 1.5 + S[1] * 3); X[3] += x[0] * g; X[4] += x[1] * g; X[5] += x[2] * g; if (U.parte !== 'gamba' && !a.tavola) for (let i = 0; i < 2; i++) { const p = dopo * (0.12 + 0.1 * Math.sin(t * 1.3 + i * 2.2 + S[2])); for (const b of [27, 45]) { X[b + i * 3] += (X[0] - X[27 + i * 3]) * p; X[b + 2 + i * 3] += (X[2] - X[29 + i * 3]) * p } } } // si contorce, le ginocchia si muovono
  }
  if (a.aiuto > 0) mano(X, U?.lui > 0 ? 0 : 1, 0.62 * k, (U?.lui > 0 ? 1 : -1) * (0.3 + 0.1 * Math.sin(t * 6)) * k, 0.42 * k, a.aiuto) // alza un braccio
  if (a.fa === 'sgrida') { const w = Math.min(1, t * 3, Math.max(0, a.dura - t) * 2.5), g = Math.sin(t * 11), modo = Math.abs(S[3]) < 0.4; if (modo) for (const i of [0, 1]) mano(X, i, (0.42 + 0.06 * g) * k, (i ? -1 : 1) * 0.34 * k, 0.36 * k, w); else { mano(X, 1, (0.6 + 0.08 * g) * k, -0.24 * k, (0.34 + 0.06 * g) * k, w); mano(X, 0, 0.08 * k, 0.24 * k, 0.05 * k, w) } } // il pugno, o le braccia aperte
  if (a.terra) for (const i of [9, 12, 21, 24, 27, 30]) { const m = (i > 20 && i < 27 ? 0.07 : 0.05) * k; if (X[i + 1] < m) X[i + 1] = m }
}
const QUATERNI = [33, 37, 41, 51, 55, 79]
const FACCIA = { bocca: 0, sorriso: 0, occhi: 0, stupore: 0, broncio: 0, sx: 0, sy: 0 }
/** Il viso di chi ha preso una botta: sorpreso nell'urto, poi stringe gli occhi; se sgrida, urla. */
export function smorfia(a) { const F = faccia(a); if (!a.terra && !a.urto) visoPaura(a, F); if (a.terra && a.cede && a.cede.cosciente < 0.12) { F.occhi = 1; F.bocca = 0.22; F.stupore = F.broncio = 0 } return F }
function faccia(a) {
  const t = a.t, F = FACCIA, U = a.urto; F.sorriso = 0; F.stupore = F.occhi = F.broncio = F.bocca = 0; if (a.fa === 'sgrida') { F.broncio = 1; F.bocca = 0.35 + 0.35 * Math.sin(t * 13) } else if (a.terra && !(a.male && t > 0.9)) { F.stupore = Math.max(0, 1 - t / 2); F.bocca = 0.7 * F.stupore; F.broncio = 1 - F.stupore } else if (a.male) { const m = 0.5 + 0.5 * Math.sin(t * 1.9); F.occhi = 0.45 + 0.5 * m; F.broncio = 1; F.bocca = a.aiuto > 0.3 ? 0.6 : 0.15 + 0.35 * m } else if (U) { F.stupore = 0.8; F.bocca = 0.4 } else { F.stupore = 0.8; F.broncio = 0.6; F.bocca = 0.3 } return F
}
