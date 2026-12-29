// Chi lavora in paese usa davvero quello che ha in mano: spala e il mucchio cresce, scopa davanti alle casse, porta il pane, mette fuori la lavagna.
// L'attrezzo non è incollato alla posa voluta: passa per le due mani dove sono adesso, così il manico non esce mai dalle dita.
// Ogni mestiere è un passo della giornata (gente-paese.js): f(G, p, s, dt, eng). Le mani si scrivono nelle coordinate del corpo: +x sinistra, y su, z avanti.
import * as THREE from 'three'
import { AZIONI, B, liscio } from './movimenti.js'
import { LUNGA } from './attrezzi-lavoro.js'

const VUOTO = {}, M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), O = new THREE.Vector3(), SC = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), PD = new THREE.Vector3(), PS = new THREE.Vector3()
export const lerp = (a, b, k) => a + (b - a) * k, gira = (a) => Math.atan2(Math.sin(a), Math.cos(a)), frac = (v) => v - Math.floor(v)
export const caso = (n) => { const s = Math.sin(n * 91.7 + 4.1) * 43758.5453; return s - Math.floor(s) }
/** Va e torna: sale fra a e b, scende fra c e d. */
export const onda = (a, b, c, d, x) => liscio(a, b, x) * (1 - liscio(c, d, x))
/** Un braccio verso una posa, quanto w: gli altri gesti restano sotto. gom: verso dove guarda il gomito. dal: 1 = rispetto ai piedi, 0 = segue il busto. */
export function braccio(c, i, w, [x, y, z], dir, palmo, presa = 0.3, gom = [1, -0.7, -0.3], dal = 0) {
  if (w <= 0) return; const T = c.T, o = i ? B.R : B.L, s = i ? -1 : 1, V = [x, y, z, gom[0] * s, gom[1], gom[2], ...dir, ...palmo, presa, presa]; for (let k = 0; k < 14; k++) T[o + k] = lerp(T[o + k], V[k], w); const m = i ? B.mR : B.mL; T[m] = lerp(T[m], dal, w)
}
/** La mano i stringe un manico che corre lungo (sx, sy, sz): dita e palmo di traverso al manico, come una mano vera. n: da che parte sta il palmo. */
export function impugna(c, i, w, x, y, z, sx, sy, sz, n, gom) {
  const l = Math.hypot(sx, sy, sz) || 1; sx /= l; sy /= l; sz /= l; const d = n[0] * sx + n[1] * sy + n[2] * sz; let a = n[0] - d * sx, b = n[1] - d * sy, e = n[2] - d * sz; const m = Math.hypot(a, b, e) || 1; a /= m; b /= m; e /= m
  let u = sy * e - sz * b, v = sz * a - sx * e, q = sx * b - sy * a; const dentro = i ? 1 : -1; if (u * dentro + q * 0.6 < 0) { u = -u; v = -v; q = -q } // le dita girano verso il davanti e verso l'altra mano
  const f = 0.088, g = 0.02; braccio(c, i, w, [x - u * f - a * g, y - v * f - b * g, z - q * f - e * g], [u, v, q], [a, b, e], 0.92, gom, 1)
}
/** Dove sta adesso il cavo della mano, tolto il passo che il corpo ha fatto da quando la posa è stata calcolata. */
export function cavo(p, i, eng, o) {
  const c = p.corpo, e = eng.presa(p, i ? 'R' : 'L', M1, 0.02).elements, P = c.posa, a = gira(c.giro - P.giro), dx = e[12] - P.x, dz = e[14] - P.z, C = Math.cos(a), S = Math.sin(a); return o.set(c.x + dx * C + dz * S, e[13] + c.y - P.y, c.z - dx * S + dz * C)
}
const pronta = (c) => !c.nuovo && c.posa.x !== undefined
export const cosaDi = (p, tipo) => { for (const q of p.cose) if (q.tipo === tipo) return q; return null }
/** Disegna un attrezzo e segna che in questo istante serve: quelli non segnati li toglie `riponi`. */
const metti = (eng, h, m) => { h.oggi = eng.t; eng.cose.metti(h, m, 1, false) }
/** Un oggetto nel gruppo: punto, giro, inclinazione, scala. */
export function appoggia(eng, g, h, x, y, z, giro = 0, su = 0, rollio = 0, sc = 1) { if (!h) return; E.set(su, giro, rollio); metti(eng, h, M2.multiplyMatrices(g.G.matrixWorld, M1.compose(O.set(x, y, z), Q.setFromEuler(E), typeof sc === 'number' ? SC.set(sc, sc, sc) : SC.set(...sc)))) }
/** Il manico passa per le due mani: alta sull'impugnatura, bassa sul fusto. Torna dove finisce la punta (coordinate del gruppo). */
export function manico(p, h, alta, eng, davanti, lunga, punta, terra = null) {
  const c = p.corpo; if (!pronta(c)) return null; const A = cavo(p, alta, eng, PD), D = cavo(p, 1 - alta, eng, PS); Y.subVectors(A, D); if (Y.lengthSq() < 0.01) return null; Y.normalize()
  if (terra !== null) { const y = A.y - Y.y * lunga; if (Math.abs(y - terra) < 0.22 && Y.y > 0.3) { const w = Math.sqrt(Math.max(0, 1 - ((A.y - terra) / lunga) ** 2)), o = Math.hypot(Y.x, Y.z) || 1, v = Math.min(0.999, (A.y - terra) / lunga); Y.set(Y.x / o * w, v, Y.z / o * w) } } // la punta striscia per terra: non ci entra e non ci vola sopra
  Z.set(...davanti); Z.addScaledVector(Y, -Z.dot(Y)).normalize(); X.crossVectors(Y, Z); punta.copy(A).addScaledVector(Y, -lunga)
  if (h) { M1.makeBasis(X, Y, Z).setPosition(A); metti(eng, h, M2.multiplyMatrices(p.gruppo.G.matrixWorld, M1)) } return M1
}
/** Neve che vola, nelle coordinate del gruppo. */
export function spruzza(p, eng, x, y, z, n, vx, vz, alto, r = 0.012, largo = 0.25) { if (p.dist > 45 || !p.davanti) return; const g = p.gruppo, w = g.G.matrixWorld.elements; for (let i = 0; i < n; i++) eng.schizzi.butta(w[12] + x + (Math.random() - 0.5) * largo, w[13] + y + Math.random() * 0.05, w[14] + z + (Math.random() - 0.5) * largo, vx * (0.6 + 0.7 * Math.random()) + (Math.random() - 0.5) * 0.5, alto * (0.5 + 0.7 * Math.random()), vz * (0.6 + 0.7 * Math.random()) + (Math.random() - 0.5) * 0.5, i % 3 ? '#f4f8fd' : '#dfe8f3', r * (0.5 + Math.random()), w[13] + p.corpo.y + 0.01, 1) }
const volta = (c, a, dt, k = 3) => (c.giro += gira(a - c.giro) * Math.min(1, dt * k)), fermo = (c) => (c.vx = c.vz = 0)
const PUNTA = new THREE.Vector3()

// ───────── La pala
/** Un colpo di pala, u da 0 a 1: spinge, carica, alza, butta di lato, torna. l: da che parte butta (+1 sinistra). Torna quanta neve c'è sulla lama. */
export function colpoDiPala(c, u, l, forza = 1, { alto = 1, lungo = 1, basso: giuPiu = 0 } = {}) {
  const T = c.T, spinge = onda(0.02, 0.26, 0.34, 0.50, u), alza = onda(0.36, 0.56, 0.66, 0.84, u), butta = onda(0.52, 0.64, 0.72, 0.94, u), basso = 1 - liscio(0.38, 0.58, u) + liscio(0.72, 0.97, u), bassa = l > 0 ? 0 : 1, s = bassa ? -1 : 1 // la mano bassa è dalla parte dove si butta
  c.riposo(); T[B.by] = -0.05 - 0.10 * basso; T[B.bz] = -0.05 * basso; T[B.ginocchia] = 0.03; T[B.largo] = 0.13; T[B.sx] = 11 + 25 * basso + 4 * spinge; T[B.brx] = 5 + 7 * basso; T[B.sx] += giuPiu * basso; T[B.sy] = l * (-8 * basso + 42 * butta * lungo); T[B.bry] = l * 16 * butta; T[B.sz] = -l * 5 * alza; T[B.tx] = 9 * basso - 6 * butta; T[B.ty] = l * 20 * butta; T[B.gy] = 5 * basso; T[B.bocca] = 0.10 + 0.22 * butta * forza; T[B.broncio] = 0.35 * alza * forza; T[B.sorriso] = 0; c.presto = 0.55
  // la punta e l'impugnatura volute; le mani stanno sulla retta fra le due
  const bx = s * lerp(0.05, 0.78 * lungo, butta), by = lerp(0.03, 0.98 * alto, alza), bz = lerp(0.98 + 0.22 * spinge * lungo, 0.86, alza) * (1 - 0.34 * butta), ax = -s * (0.13 - 0.05 * butta), ay = lerp(0.90 - 0.04 * spinge, 1.03, alza), az = 0.10 + 0.12 * spinge + 0.05 * alza
  const dx = bx - ax, dy = by - ay, dz = bz - az, L = Math.hypot(dx, dy, dz), k = 0.50 / L; c.fermi = u > 0.30 && u < 0.96
  impugna(c, 1 - bassa, 1, ax, ay, az, dx, dy, dz, [0, -0.7, 0.7], [1, -0.1, -0.7]); impugna(c, bassa, 1, ax + dx * k, ay + dy * k, az + dz * k, dx, dy, dz, [0, 1, 0.2], [0.9, -0.8, -0.1])
  return onda(0.30, 0.38, 0.60, 0.67, u)
}
/** Appoggiato alla pala: una mano sull'impugnatura, l'altra sopra, il peso su un'anca. Il manico sta dritto davanti. */
export function appoggiato(c, t, l) {
  AZIONI.sta(c, t, VUOTO); const T = c.T, r = Math.sin(t * 1.1 + c.s) * 0.006; T[B.sx] += 7; T[B.bx] += l * 0.045; T[B.sz] -= l * 3; T[B.spL] += 5; T[B.spR] += 5
  braccio(c, 1, 1, [l > 0 ? 0.02 : -0.05, 1.205 + r, 0.30], [0.9, -0.10, 0.25], [0, -1, 0.05], 0.55, [1, -0.6, -0.2], 1); braccio(c, 0, 1, [l > 0 ? 0.05 : -0.02, 1.235 + r, 0.31], [-0.9, -0.12, 0.25], [0, -1, 0.05], 0.4, [1, -0.6, -0.2], 1)
}
/** La pala dritta, piantata: dove l'ha lasciata o davanti a chi ci si appoggia. */
export function piantata(p, eng, h, x, z, giro, su = -0.05) { appoggia(eng, p.gruppo, h, x, p.corpo.suolo(x, z) + LUNGA.pala - 0.10, z, giro + Math.PI, su) }

/** Pulisce un tratto: s.zona = { a: [x, z], giro, lungo, lato, fatto 0..1 }. A ogni colpo un passo avanti; ogni tanto si raddrizza e prende fiato. */
export function spala(G, p, s, dt, eng) {
  const c = p.corpo, m = p.m, z = G.giornata.zone[s.zona], h = cosaDi(p, 'pala')?.h, n = cosaDi(p, 'nevepala')?.h; if (!z) return G.avanti(p)
  const sin = Math.sin(z.giro), cos = Math.cos(z.giro); m.su ??= { t: 0, n: 0, pausa: 0, u: 0 }; const W = m.su; fermo(c)
  if (z.fatto >= 1 || m.f > s.t) { m.su = null; return G.avanti(p) }
  volta(c, z.giro, dt)
  if (W.pausa > 0) { // fiato: ci si appoggia, si guarda in giro, si soffia nelle mani
    W.pausa -= dt; appoggiato(c, p.t, z.lato); const f = W.dura - W.pausa; c.T[B.ty] += 34 * Math.sin(f * 0.9 + p.seme); c.T[B.spL] += 5 * Math.sin(f * 3.4) * (1 - liscio(1, 5, f)); c.T[B.spR] = c.T[B.spL]; c.T[B.bocca] = 0.22 * (0.5 + 0.5 * Math.sin(f * 3.4)) * (1 - liscio(1, 5, f)); c.fumo = f < 5 && Math.sin(f * 3.4) > 0.5 ? 1 : 0
    if (f > 1.4 && f < 2.9 && W.n % 2 === 0) { const k = onda(1.4, 1.8, 2.5, 2.9, f); braccio(c, 1, k, [lerp(0.06, -0.09, liscio(1.8, 2.5, f)), 1.63, 0.15], [0.9, 0.3, -0.1], [0, 0, -1], 0.3, [1, 0.1, 0]) } // si asciuga la fronte
    if (h) { const x = c.x + Math.sin(c.giro) * 0.40, zz = c.z + Math.cos(c.giro) * 0.40; piantata(p, eng, h, x, zz, c.giro) } return
  }
  // nessuna palata è la copia di quella prima: piena o mezza, alta o rasoterra, svelta o di malavoglia, e più si va avanti più si rallenta
  const q = (k) => caso(W.n * 3.7 + p.seme * 0.31 + k), piena = q(1) < 0.22 ? 0.55 : 0.85 + 0.3 * q(2), ritmo = 0.86 + 0.3 * q(3), curva = (v) => Math.pow(Math.min(1, v), ritmo), prima = curva(W.u); W.u += dt / ((2.35 + 0.5 * caso(p.seme) + 0.9 * q(4) + 0.08 * (W.n % (5 + p.seme % 3))) * (piena < 0.6 ? 0.78 : 1)); const u = curva(W.u), carico = piena * colpoDiPala(c, u, z.lato, piena, { alto: 0.78 + 0.34 * q(5) * piena, lungo: 0.80 + 0.32 * q(6), basso: 5 * q(7) - 2 })
  if (u < 0.30) { const v = 0.95 * onda(0.02, 0.10, 0.22, 0.30, u); c.vx = sin * v; c.vz = cos * v; c.x += c.vx * dt; c.z += c.vz * dt } c.y = c.suolo(c.x, c.z)
  z.fatto = Math.max(z.fatto, Math.min(1, ((c.x - z.a[0]) * sin + (c.z - z.a[1]) * cos + 0.75) / z.lungo))
  const davanti = [Math.sin(c.giro) * 0.4, 1, Math.cos(c.giro) * 0.4], P = manico(p, h, z.lato > 0 ? 1 : 0, eng, davanti, LUNGA.pala, PUNTA, u < 0.34 || u > 0.97 ? c.y + 0.015 : null), lx = cos * z.lato, lz = -sin * z.lato
  if (n) { if (P && carico > 0.05) { M1.multiply(M2.makeTranslation(0, -LUNGA.pala + 0.20, 0.05)); M1.scale(SC.setScalar(0.5 + 0.55 * carico)); metti(eng, n, M2.multiplyMatrices(p.gruppo.G.matrixWorld, M1)) } }
  if (P) { if (u > 0.06 && u < 0.32 && Math.random() < dt * 26) spruzza(p, eng, PUNTA.x, c.y + 0.03, PUNTA.z, 1, sin * 0.7, cos * 0.7, 0.7, 0.012, 0.4); if (prima < 0.62 && u >= 0.62) { spruzza(p, eng, PUNTA.x, PUNTA.y, PUNTA.z, 16, lx * 2.0, lz * 2.0, 1.3, 0.024, 0.3); const i = Math.min(z.mucchi.length - 1, Math.floor(z.fatto * z.mucchi.length)); z.mucchi[i].k = Math.min(1, z.mucchi[i].k + 0.24) } }
  if (W.u >= 1) { W.u = 0; W.n++; if (W.n % (5 + p.seme % 3) === 0) { W.pausa = W.dura = 4.5 + 4 * caso(W.n + p.seme) } }
}

// ───────── La scopa
export function scopa(G, p, s, dt, eng) {
  const c = p.corpo, m = p.m, h = cosaDi(p, 'scopa')?.h, W = (m.su ??= { giro: c.giro, u: 0, x: c.x, z: c.z }); c.y = c.suolo(c.x, c.z); if (m.f > s.t) { m.su = null; fermo(c); return G.avanti(p) }
  // avanza piano lungo il muro e in fondo si volta; mentre riposa non cammina
  const a = s.verso ?? 0, lungo = s.lungo ?? 4, k = Math.floor(m.f / (lungo / 0.22)) % 2, giro = a + (k ? Math.PI : 0), v = Math.abs(gira(giro - c.giro)) < 0.4 && !(W.pausa > 0) ? 0.22 : 0; volta(c, giro, dt, 2); c.vx = Math.sin(giro) * v; c.vz = Math.cos(giro) * v; c.x += c.vx * dt; c.z += c.vz * dt
  const n = Math.floor(W.u), sorte = (k) => caso(n * 5.3 + p.seme * 0.17 + k); if (n !== W.n) { W.n = n; if (n && n % (6 + p.seme % 4) === 0) W.pausa = W.dura = 2.2 + 2.6 * sorte(9) }
  if (W.pausa > 0) W.pausa -= dt; else W.u += dt * (0.52 + 0.30 * sorte(1)); const ferma = W.pausa > 0, largo = ferma ? 0 : 0.62 + 0.48 * sorte(2) // qualche colpo corto, qualcuno largo; ogni tanto si ferma, si raddrizza e guarda chi passa
  const u = frac(W.u), da = largo * (u < 0.42 ? -1 + 2 * liscio(0, 0.42, u) : 1 - 2 * liscio(0.46, 1, u)), sfrega = !ferma && u > 0.04 && u < 0.40, T = c.T // colpo svelto di qua, ritorno più lento e sollevato
  AZIONI.sta(c, p.t, VUOTO); T[B.sx] = 15; T[B.brx] = 4; T[B.sy] = 17 * da; T[B.bry] = 7 * da; T[B.bx] = 0.03 * da; T[B.tx] = 12; T[B.ty] = -6 * da; T[B.gy] = 6; T[B.largo] = 0.07; c.presto = 0.45; if (ferma) { const f = W.dura - W.pausa, s = onda(0, 0.6, W.dura - 0.6, W.dura, f); T[B.sx] = lerp(15, 3, s); T[B.tx] = lerp(12, -4, s); T[B.ty] = s * (sorte(3) < 0.5 ? -1 : 1) * (18 + 26 * sorte(4)) * liscio(0.4, 1.1, f); T[B.gy] = lerp(6, 0, s); c.presto = 0 }
  const bx = 0.10 + 0.40 * da, by = sfrega ? 0.01 : 0.05, bz = 0.86 - 0.10 * da * da, ax = -0.10 - 0.05 * da, ay = 1.27, az = 0.20, dx = bx - ax, dy = by - ay, dz = bz - az, L = Math.hypot(dx, dy, dz), q = 0.47 / L
  impugna(c, 1, 1, ax, ay, az, dx, dy, dz, [0.2, -0.3, 0.9], [1, -0.4, -0.5]); impugna(c, 0, 1, ax + dx * q, ay + dy * q, az + dz * q, dx, dy, dz, [-0.6, 0.2, -0.3], [1, -0.7, -0.2])
  if (manico(p, h, 1, eng, [Math.sin(c.giro), 0, Math.cos(c.giro)], LUNGA.scopa, PUNTA, c.y + (sfrega ? 0 : 0.035)) && sfrega && Math.random() < dt * 34) spruzza(p, eng, PUNTA.x, c.y + 0.015, PUNTA.z, 1, Math.cos(c.giro) * 1.1, -Math.sin(c.giro) * 1.1, 0.45, 0.009, 0.25)
}

// ───────── Quello che si porta in giro
/** Sopra il passo: le braccia tengono il carico. */
export function porta(p, eng, dt) {
  const c = p.corpo, m = p.m, che = m.porta; if (!che) return; const g = p.gruppo, passo = Math.sin(p.t * 7 + p.seme) * Math.min(1, Math.hypot(c.vx || 0, c.vz || 0)) * 0.008
  if (che === 'panepieno' || che === 'panevuoto') {
    const pieno = che === 'panepieno', y = pieno ? 1.02 : 0.98; c.T[B.sx] -= pieno ? 6 : 2; c.T[B.brx] -= pieno ? 2 : 0; for (const i of [0, 1]) braccio(c, i, m.presa ?? 1, [(i ? -1 : 1) * 0.262, y + passo, 0.30], [0, 0.05, 1], [i ? 1 : -1, 0.35, 0], 0.7, [0.7, -1, -0.5]); cassetta(p, eng, che)
  } else if (che === 'lavagnachiusa') {
    c.T[B.sz] -= 4; braccio(c, 1, m.presa ?? 1, [-0.315, 0.93 + passo, 0.03], [0.05, -1, 0.1], [1, 0, 0], 0.85, [1, -0.2, -0.7]); const h = cosaDi(p, che)?.h; if (h && pronta(c)) { cavo(p, 1, eng, PD); appoggia(eng, g, h, PD.x, PD.y - 0.84, PD.z, c.giro + Math.PI / 2 + 0.05, 0, 0.03) }
  } else if (che === 'pala' || che === 'scopa') { // in spalla, il ferro dietro
    braccio(c, 1, 1, [-0.17, 1.20 + passo, 0.27], [0.25, 0.75, 0.3], [0.2, 0.1, -1], 0.9, [0.6, -1, 0.1]); const h = cosaDi(p, che)?.h; if (!h || !pronta(c)) return; cavo(p, 1, eng, PD); const s = Math.sin(c.giro), k = Math.cos(c.giro); Y.set(s * 0.80, -0.60, k * 0.80).normalize(); Z.set(0, -1, 0).addScaledVector(Y, Y.y).normalize(); X.crossVectors(Y, Z); M1.makeBasis(X, Y, Z).setPosition(PD.x + Y.x * 0.42, PD.y + Y.y * 0.42, PD.z + Y.z * 0.42); metti(eng, h, M2.multiplyMatrices(g.G.matrixWorld, M1))
  }
}
/** La cassa sta fra le due mani, in piano. */
function cassetta(p, eng, tipo) { const h = cosaDi(p, tipo)?.h, c = p.corpo; if (!h || !pronta(c)) return; const A = cavo(p, 0, eng, PD), D = cavo(p, 1, eng, PS); appoggia(eng, p.gruppo, h, (A.x + D.x) / 2, (A.y + D.y) / 2 + 0.01, (A.z + D.z) / 2, Math.atan2(-(A.z - D.z), A.x - D.x), 0, Math.atan2(A.y - D.y, 0.52) * 0.8) }
/** Si china con le due mani fino a terra: k 0..1. */
function chino(c, k) { const T = c.T; T[B.by] = lerp(T[B.by], -0.30, k); T[B.bz] = lerp(T[B.bz], -0.14, k); T[B.sx] = lerp(T[B.sx], 47, k); T[B.brx] = lerp(T[B.brx], 14, k); T[B.tx] = lerp(T[B.tx], 4, k); T[B.largo] = lerp(T[B.largo], 0.10, k) }

/** La cassa di pane arriva: la raccoglie da terra davanti al pulmino; davanti alla porta la posa, fa scrocchiare la schiena, la riprende. */
export function posaCassa(G, p, s, dt, eng) {
  const c = p.corpo, m = p.m, f = m.f, h = cosaDi(p, m.porta)?.h; fermo(c); c.y = c.suolo(c.x, c.z); AZIONI.sta(c, p.t, VUOTO); const giu = onda(0.2, 1.1, 1.5, 2.2, f), su = onda(5.6, 6.5, 6.9, 7.7, f), a = Math.max(giu, su), tiene = f < 1.25 || f > 6.75; chino(c, a)
  const y = lerp(1.02, 0.14, a), z = lerp(0.30, 0.48, a); for (const i of [0, 1]) braccio(c, i, f < 1.35 || f > 5.9 ? 1 : 1 - liscio(1.35, 1.8, f) + liscio(5.5, 5.9, f), [(i ? -1 : 1) * 0.262, y, z], [0, lerp(0.05, -0.3, a), 1], [i ? 1 : -1, 0.35, 0], 0.7, [0.7, -1, -0.5], a)
  if (tiene) { cassetta(p, eng, m.porta); m.terra = null } else { m.terra ??= [c.x + Math.sin(c.giro) * 0.50, c.z + Math.cos(c.giro) * 0.50, c.giro]; appoggia(eng, p.gruppo, h, m.terra[0], c.y + 0.115, m.terra[1], m.terra[2]) }
  const st = onda(2.2, 2.9, 3.9, 4.5, f); if (st) { c.T[B.sx] -= 15 * st; c.T[B.tx] -= 12 * st; c.T[B.occhi] = 0.7 * st; for (const i of [0, 1]) braccio(c, i, st, [(i ? -1 : 1) * 0.13, 1.02, -0.14], [(i ? 1 : -1) * 0.5, -0.75, 0.1], [0, 0.1, 1], 0.2, [1, 0.1, -0.7]) } // le mani sulle reni
  const so = onda(4.5, 4.9, 5.3, 5.7, f); if (so) for (const i of [0, 1]) braccio(c, i, so, [(i ? -1 : 1) * (0.035 + 0.01 * Math.sin(f * 20)), 1.42, 0.24], [(i ? 1 : -1) * 0.4, 0.8, 0.1], [i ? 1 : -1, 0, -0.3], 0.35, [1, -0.8, 0]) // si scalda le dita
  if (f > 7.9) { m.terra = null; G.avanti(p) }
}
export function prendePane(G, p, s, dt, eng) { const c = p.corpo, m = p.m, f = m.f; if (m.porta && f < 0.05) m.porta = null; fermo(c); AZIONI.sta(c, p.t, VUOTO); const a = onda(0.1, 0.9, 1.25, 2.0, f); chino(c, a); const y = lerp(1.02, 0.14, a), z = lerp(0.30, 0.48, a); for (const i of [0, 1]) braccio(c, i, liscio(0, 0.6, f), [(i ? -1 : 1) * 0.262, y, z], [0, -0.3 * a, 1], [i ? 1 : -1, 0.35, 0], 0.7, [0.7, -1, -0.5], a); const h = cosaDi(p, 'panepieno')?.h; if (f < 1.05) { m.terra ??= [c.x + Math.sin(c.giro) * 0.50, c.z + Math.cos(c.giro) * 0.50, c.giro]; appoggia(eng, p.gruppo, h, m.terra[0], c.y + 0.115, m.terra[1], m.terra[2]) } else cassetta(p, eng, 'panepieno'); if (f > 2.05) { m.terra = null; m.porta = 'panepieno'; G.avanti(p) } }

// ───────── La lavagna
/** La mette giù, l'apre con un piede fermo, fa un passo indietro, la guarda, la raddrizza. Al contrario la sera. */
export function mettiLavagna(G, p, s, dt, eng) {
  const c = p.corpo, m = p.m, f = m.f, L = G.giornata.lavagna, h = cosaDi(p, 'lavagnachiusa')?.h; c.y = c.suolo(c.x, c.z); fermo(c); const vx = L.x - c.x, vz = L.z - c.z, d = Math.hypot(vx, vz); volta(c, Math.atan2(vx, vz), dt, 4)
  const indietro = onda(3.2, 3.4, 4.2, 4.4, f), torna = onda(6.4, 6.6, 7.3, 7.5, f); if (indietro || torna) { const v = 0.62 * (torna - indietro); if (torna ? d > 0.62 : d < 1.35) { c.vx = vx / d * v; c.vz = vz / d * v; c.x += c.vx * dt; c.z += c.vz * dt } }
  if (indietro || torna) AZIONI.cammina(c, p.t, m); else AZIONI.sta(c, p.t, VUOTO)
  const giu = onda(0.1, 0.9, 2.2, 3.0, f), dritta = onda(7.5, 8.0, 9.0, 9.5, f); if (giu) { chino(c, giu * 0.42); for (const i of [0, 1]) braccio(c, i, giu, [(i ? -1 : 1) * lerp(0.05, 0.26, liscio(1.2, 1.8, f)), 0.80, 0.52], [0, -0.55, 0.8], [i ? 1 : -1, -0.3, 0], 0.6, [1, -0.6, -0.4], 1) }
  if (f > 4.4 && f < 6.4) { const w = onda(4.4, 4.9, 6.0, 6.4, f); braccio(c, 1, w, [-0.23, 1.03, 0.02], [0.75, -0.4, 0.3], [0.7, 0, -0.6], 0.3, [1, 0.1, -0.7]); braccio(c, 0, w, [0.04, 1.44, 0.20], [-0.5, 0.75, 0.1], [0, 0.1, -1], 0.5, [0.8, -1, 0.1]); c.T[B.tz] += 11 * w; c.guarda(L.x, c.y + 0.6, L.z, 0.9 * w) } // la testa piegata, una mano al mento
  if (dritta) { chino(c, dritta * 0.34); for (const i of [0, 1]) braccio(c, i, dritta, [(i ? -1 : 1) * 0.27, 0.80 + 0.01 * Math.sin(f * 14) * dritta, 0.50], [0, -0.4, 0.9], [i ? 1 : -1, 0, 0], 0.6, [1, -0.6, -0.4], 1); L.storta = 0.16 * (1 - liscio(8.0, 8.9, f)) }
  if (f < 0.9) { if (h && pronta(c)) { const k = liscio(0.1, 0.9, f); cavo(p, 1, eng, PD); appoggia(eng, p.gruppo, h, lerp(PD.x, L.x, k), lerp(PD.y - 0.84, c.y, k), lerp(PD.z, L.z, k), lerp(c.giro + Math.PI / 2, c.giro + Math.PI / 2 + gira(L.giro - c.giro - Math.PI / 2), k)) } } else if (!L.fuori || L.apre < 1) { m.porta = null; L.fuori = true; L.storta = 0.16; L.apre = liscio(1.2, 2.0, f) }
  if (f > 9.7) { L.apre = 1; L.storta = 0; G.avanti(p) }
}
export function togliLavagna(G, p, s, dt, eng) {
  const c = p.corpo, m = p.m, f = m.f, L = G.giornata.lavagna, h = cosaDi(p, 'lavagnachiusa')?.h; if (!L.fuori && f < 1.5 && !m.porta) return G.avanti(p); c.y = c.suolo(c.x, c.z); fermo(c); volta(c, Math.atan2(L.x - c.x, L.z - c.z), dt, 4); AZIONI.sta(c, p.t, VUOTO); const giu = onda(0.4, 1.2, 2.4, 3.2, f); chino(c, giu * 0.42)
  for (const i of [0, 1]) braccio(c, i, giu, [(i ? -1 : 1) * lerp(0.26, 0.05, liscio(1.2, 1.9, f)), 0.80, 0.52], [0, -0.55, 0.8], [i ? 1 : -1, -0.3, 0], 0.6, [1, -0.6, -0.4], 1); L.apre = 1 - liscio(1.2, 1.9, f)
  if (f > 2.3) { L.fuori = false; if (h && pronta(c)) { const k = liscio(2.3, 3.2, f); cavo(p, 1, eng, PD); appoggia(eng, p.gruppo, h, lerp(L.x, PD.x, k), lerp(c.y, PD.y - 0.84, k), lerp(L.z, PD.z, k), lerp(L.giro, L.giro + gira(c.giro + Math.PI / 2 - L.giro), k)) } braccio(c, 1, liscio(2.4, 3.1, f), [-0.315, 0.93, 0.03], [0.05, -1, 0.1], [1, 0, 0], 0.85, [1, -0.2, -0.7]) }
  if (f > 3.25) { m.porta = 'lavagnachiusa'; G.avanti(p) }
}
/** Chi passa si ferma a leggerla: il dito segue le righe, poi la mano sulla pancia. */
export function legge(G, p, s, dt) {
  const c = p.corpo, f = p.m.f, L = G.giornata.lavagna; fermo(c); if (!L.fuori || Math.hypot(L.x - c.x, L.z - c.z) > 2.4) return G.avanti(p); volta(c, Math.atan2(L.x - c.x, L.z - c.z), dt); AZIONI.sta(c, p.t, VUOTO); c.guarda(L.x, c.y + 0.6 - 0.07 * Math.floor(f * 0.9 % 4), L.z, 0.95); const T = c.T, k = onda(0.6, 1.3, 5.6, 6.2, f); T[B.sx] += 13 * k; T[B.tz] += 6 * Math.sin(p.seme)
  braccio(c, 0, k, [0.10, 0.98, -0.02], [-0.5, -0.8, 0.1], [0, 0, 1], 0.25, [1, 0.1, -0.7]); braccio(c, 1, onda(1.4, 1.9, 4.6, 5.1, f), [-0.10, 1.10 - 0.05 * (f * 0.9 % 4), 0.46], [0.05, -0.45, 0.9], [0.3, -0.9, 0], 0.55, [1, -0.8, -0.1]); braccio(c, 1, onda(5.2, 5.7, 7.2, 7.8, f), [-0.02 + 0.03 * Math.sin(f * 7), 1.08, 0.19], [0.95, 0, 0.1], [0, 0, -1], 0.2, [1, -0.6, 0.1]); T[B.sorriso] = 0.7 * liscio(5, 6, f); if (f > (s.t ?? 8)) G.avanti(p)
}
/** Dopo la giornata: bastoni e sci giù non si può, ma si beve qualcosa in piedi e si ride. */
export function stiracchia(G, p, s, dt) { const c = p.corpo, f = p.m.f; fermo(c); AZIONI.sta(c, p.t, VUOTO); const quale = (p.m.stira ??= Math.floor(3 * Math.random())), k = onda(0.5, 1.4, 2.6, 3.4, f)
  if (k && quale === 1) { c.T[B.sx] -= 13 * k; c.T[B.tx] -= 10 * k; c.T[B.occhi] = 0.7 * k; c.T[B.sz] += 5 * k * Math.sin(f * 2.1); for (const i of p.d.sci ? [0] : [0, 1]) braccio(c, i, k, [(i ? -1 : 1) * 0.13, 1.02, -0.14], [(i ? 1 : -1) * 0.5, -0.75, 0.1], [0, 0.1, 1], 0.2, [1, 0.1, -0.7]) } // le mani sulle reni
  else if (k && quale === 2) { c.T[B.tz] += 17 * k * Math.sin((f - 0.5) * 2.2); c.T[B.tx] += 7 * k; c.T[B.spL] += 9 * k * (0.5 + 0.5 * Math.sin(f * 3.1)); c.T[B.spR] += 9 * k * (0.5 + 0.5 * Math.sin(f * 3.1 + 2)); c.T[B.occhi] = 0.8 * k; braccio(c, 0, k, [0.07, 1.60, -0.06], [-0.7, 0.4, -0.4], [0, 0, 1], 0.4, [1, 0.3, 0.2]) } // il collo e le spalle
  else if (k) { c.T[B.sx] -= 11 * k; c.T[B.tx] -= 14 * k; c.T[B.occhi] = 0.9 * k; c.T[B.bocca] = 0.75 * onda(0.9, 1.5, 2.2, 2.8, f); for (const i of p.d.sci ? [0] : [0, 1]) braccio(c, i, k, [(i ? -1 : 1) * 0.26, 1.92, -0.02], [0, 1, 0.1], [0, 0, 1], 0.8, [1, 0.6, -0.2]) } if (f > (s.t ?? 5)) { p.m.stira = undefined; G.avanti(p) } }

/** Questi passi tengono già in mano quello che serve: niente braccia da trasporto sopra. */
export const DA_SE = ['spala', 'scopa', 'posaCassa', 'prendePane', 'mettiLavagna', 'togliLavagna']
export const MESTIERI = { spala, scopa, posaCassa, prendePane, mettiLavagna, togliLavagna, legge, stiracchia }
export const ATTREZZI = ['pala', 'nevepala', 'scopa', 'panepieno', 'panevuoto', 'lavagnachiusa']
/** Gli attrezzi che in questo istante nessuno ha disegnato spariscono: niente pale ferme a mezz'aria quando si cambia mestiere. */
export function riponi(p, eng) { for (const q of p.cose) if (q.lato === 'X' && q.h.visto && q.h.oggi !== eng.t && ATTREZZI.includes(q.tipo)) eng.cose.nascondi(q.h) }
