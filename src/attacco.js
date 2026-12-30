// Uscire dagli attacchi e rientrarci, passo per passo. Quello che tocca (scarpone nell'attacco, piede sulla neve, puntale) sta fermo finché tocca;
// quello che si muove va da un appoggio all'altro senza strappi. Uscita e rientro sono due movimenti diversi: si esce dal tallone, si rientra di punta e si pesta.
// Il corpo parte dalla posa vera in cui si trova (`fotografa`) e ci torna: nessuno scatto fra sci, attacchi e passi. Unità: metri e secondi; x a destra, y in su, −z avanti.
import * as THREE from 'three'
import { limita } from './corpo.js'
import { SUOLA_SCI } from './scarponi.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), GIU = V(0, -1, 0), X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1)
const SUOLA = 0.13, TALLONE = 0.055, ASTA = 1.11, PUNTA = V(0, SUOLA_SCI, -0.186), TACCO = V(0, SUOLA_SCI, 0.169), A3 = (v) => [v.x, v.y, v.z], tra = (a, b, k) => a + (b - a) * k, mix = (a, b, k) => a.map((v, i) => tra(v, b[i], k))
/** Da 0 a 1 partendo e arrivando fermi, senza strappi. */
export const dolce = (a, b, t) => { const k = limita((t - a) / (b - a), 0, 1); return k * k * k * (k * (k * 6 - 15) + 10) }
/** Una riga di momenti [t, ...valori]: passa per tutti senza fermarsi e senza andare oltre; due momenti uguali di fila sono una sosta. */
export function scorre(K, t) {
  let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++
  const a = K[i], b = K[i + 1], h = b[0] - a[0], u = limita((t - a[0]) / h, 0, 1), u2 = u * u, u3 = u2 * u
  const tang = (n, j) => { if (n <= 0 || n >= K.length - 1) return 0; const p = K[n - 1], q = K[n], r = K[n + 1], h1 = q[0] - p[0], h2 = r[0] - q[0], s1 = (q[j] - p[j]) / h1, s2 = (r[j] - q[j]) / h2; if (s1 * s2 <= 0) return 0; const w1 = 2 * h2 + h1, w2 = h2 + 2 * h1; return (w1 + w2) / (w1 / s1 + w2 / s2) }
  return a.slice(1).map((v, k) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * tang(i, k + 1) + (3 * u2 - 2 * u3) * b[k + 1] + (u3 - u2) * h * tang(i + 1, k + 1))
}
const bez = (P, k) => { const j = 1 - k; return [0, 1, 2].map((n) => j * j * j * P[0][n] + 3 * j * j * k * P[1][n] + 3 * j * k * k * P[2][n] + k * k * k * P[3][n]) }

// ───────── La posa di adesso, da portare in un altro movimento
const terna = (x, y) => { const a = x.clone().normalize(), z = V().crossVectors(a, y).normalize(), u = V().crossVectors(z, a); return Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(a, u, z)) }
/** Il corpo com'è disegnato, nel mondo: bacino, busto, testa, polsi, gomiti, scarponi. */
export function fotografa(tu) {
  const m = tu.gruppo.matrixWorld, U = tu.punti; if (!U) return null; const su = U.petto.clone().sub(U.anche).normalize(), q = terna(U.assS, su), t = new THREE.Euler().setFromQuaternion(q.clone().invert().multiply(tu.testa.quaternion), 'YXZ'), d = (v) => v.clone().transformDirection(m), p = (v) => v.clone().applyMatrix4(m)
  const B = tu.atleta?.braccia ?? U.gomiti.map((g, i) => ({ gomito: g, polso: U.manine[i] })), spalla = (i) => U.petto.clone().addScaledVector(U.assS, i ? 0.172 : -0.172)
  return { a: p(U.anche), su: d(su), fr: d(V().crossVectors(su, U.assS)), te: [t.x * 180 / Math.PI, -t.y * 180 / Math.PI], m: B.map((b) => p(b.polso)), g: B.map((b, i) => d(b.gomito.clone().sub(spalla(i).add(b.polso).multiplyScalar(0.5)))), gi: [0, 1].map((i) => d(U.ginocchia[i].clone().sub(U.ank[i].clone().add(U.cav[i]).multiplyScalar(0.5)))), piedi: tu.piedi.map((P) => ({ p: p(P.position), q: Q().setFromRotationMatrix(new THREE.Matrix4().extractRotation(m)).multiply(P.quaternion) })) }
}
/** Mescola nel fotogramma F la posa fotografata W. inv: dal mondo al corpo; w: quanto ne resta. */
export function fondi(F, W, inv, w, mani = w) {
  if (!W || (w <= 0 && mani <= 0)) return F; const p = (v) => A3(v.clone().applyMatrix4(inv)), d = (v) => A3(v.clone().transformDirection(inv)), n = (v) => { const l = Math.hypot(...v) || 1; return v.map((q) => q / l) }
  F.a = mix(F.a, p(W.a), w); F.su = mix(n(F.su), d(W.su), w); F.fr = mix(n(F.fr), d(W.fr), w); F.te = mix(F.te, W.te, w)
  for (const i of [0, 1]) { F.m[i] = mix(F.m[i], p(W.m[i]), mani); F.g[i] = mix(n(F.g[i]), d(W.g[i]), mani); F.gi[i] = mix(n(F.gi[i]), d(W.gi[i]), w) } return F
}

// ───────── Lo scarpone
/** Uno scarpone appoggiato in (x, y, z): becco > 0 alza il tallone sulla punta, < 0 alza la punta sul tacco; giro verso destra; rolla di lato. */
function scarpa(p, becco = 0, giro = 0, rolla = 0) {
  const g = Q().setFromAxisAngle(Y, -giro), q = g.clone().multiply(Q().setFromAxisAngle(Z, -rolla)).multiply(Q().setFromAxisAngle(X, -becco)), perno = becco >= 0 ? PUNTA : TACCO
  const o = V(...p).add(perno.clone().applyQuaternion(g)).sub(perno.clone().applyQuaternion(q)); o.y += 0.045 * Math.abs(Math.sin(rolla)); return { p: o, q }
}
/** Dove si finisce rispetto agli sci: il piede sinistro appena oltre lo sci destro, il destro accanto. mezzo: metà della distanza fra gli sci. */
export const LARGO = 0.215, MEZZO = 0.17, INDIETRO = 0.056 // gli sci stanno 5,6 cm più avanti del punto di chi scia
const T_LASCIA = 3, T_RIMETTI = 2.7
/** Quando scatta l'attacco [sinistro, destro], da 0 a 1 del movimento. */
export const CLIC = { lascia: [1.62 / T_LASCIA, 0.5 / T_LASCIA], rimette: [1.25 / T_RIMETTI, 2.07 / T_RIMETTI] }

/** Dove il piede [sinistro, destro] si ferma a grattare via la neve, un dito prima del puntale (u di chi rientra: 1 → 0). */
export const SOSTE = [1 - 1.01 / T_RIMETTI, 1 - 1.87 / T_RIMETTI]

/** Dove sta il corpo in questo fotogramma, piegato col pendio: il gruppo ci arriva solo dopo essere stato vestito. */
export function dove(scena) {
  const d = scena.d, M = scena.ap, n = M.normale(d.x, d.z).clone(), f = V(Math.sin(d.rotta), 0, -Math.cos(d.rotta)); f.addScaledVector(n, -f.dot(n)).normalize(); const r = V().crossVectors(f, n)
  const qui = new THREE.Matrix4().makeBasis(r, n, f.clone().negate()).setPosition(d.x, (d.y ?? M.altezza(d.x, d.z)) - (d.affondo ?? 0), d.z); return { n, f, r, qui, inv: qui.clone().invert() }
}
/** Chi era bloccato e viene messo accanto agli sci: la posa di partenza lo segue tutta intera, se no i piedi restano dov'era e la gamba si stira. */
export function accosta(W, p) { const c = W.piedi[0].p.clone().add(W.piedi[1].p).multiplyScalar(0.5), v = V(p.x - c.x, 0, p.z - c.z); if (v.length() < 0.6) return false; v.y = p.y - Math.min(W.piedi[0].p.y, W.piedi[1].p.y); W.a.add(v); for (const q of W.m) q.add(v); for (const P of W.piedi) P.p.add(v); return true }
/** Il punto fermo di partenza: dove sono sci, scarponi, bastoni e mani adesso, visti dagli sci. */
export function inizia(K, scena) {
  const tu = scena.tu, d = scena.d, M = scena.ap, { n, f, r, qui, inv } = dove(scena); K.qui = qui; K.inv = inv; K.lx = limita(r.y / n.y, -0.7, 0.7); K.lz = limita(-f.y / n.y, -0.7, 0.7)
  K.terra = (x, z) => { const p = V(x, 0, z).applyMatrix4(K.qui); return limita(M.altezza(p.x, p.z) - (d.affondo ?? 0) - p.y, -0.15, 0.15) } // la neve vera, che non è piana come gli sci
  const B = tu.atleta?.braccia, giu = (b) => GIU.clone().applyQuaternion(b.quaternion); K.off = [0, 1].map((i) => B ? B[i].polso.clone().sub(tu.bastoni[i].position) : V(0, 0.08, 0.05))
  if (K.verso > 0) { K.S = tu.piedi.map((P) => ({ p: P.position.clone(), q: P.quaternion.clone() })); K.B = [-K.S[0].p.x, K.S[1].p.x]; K.grip = tu.bastoni.map((b) => A3(b.position)); K.tip = tu.bastoni.map((b) => A3(b.position.clone().addScaledVector(giu(b), ASTA))) }
  else {
    tu.sotto?.copy(n); K.W = fotografa(tu); const m = K.mezzo ?? MEZZO; accosta(K.W, V(m + LARGO, 0, 0).applyMatrix4(qui)); const qi = Q().setFromRotationMatrix(new THREE.Matrix4().extractRotation(K.inv)); K.B = [m, m]; K.S = [0, 1].map((i) => ({ p: V(i ? m : -m, 0, -INDIETRO), q: Q() })); K.da = K.W.piedi.map((P) => { const p = P.p.clone().applyMatrix4(K.inv), q = qi.clone().multiply(P.q), a = V(0, 0, -1).applyQuaternion(q); return { p, q, giro: Math.atan2(a.x, -a.z) } })
    const L = (K.aste ?? []).map((o) => ({ p: o.position.clone().applyMatrix4(K.inv), d: GIU.clone().applyQuaternion(o.quaternion).transformDirection(K.inv) })).sort((a, b) => a.p.x - b.p.x)
    K.piantati = L.length === 2 && L.every((a) => a.d.y < -0.75 && Math.hypot(a.p.x - m - LARGO, a.p.z) < 1.1); const G = K.piantati ? L : [-1, 1].map((l) => { const p = V(m + LARGO + 0.3 * l, 0.98, -0.42), t = V(m + LARGO + 0.42 * l, 0.02, -0.3); return { p, d: t.sub(p).normalize() } })
    K.vie = G; K.grip = G.map((a) => A3(a.p)); K.tip = G.map((a) => A3(a.p.clone().addScaledVector(a.d, ASTA)))
  }
}

const premuta = (B, l, giu) => [l * B, 0.105 - 0.035 * giu, 0.235 - INDIETRO]
/** Tutto il movimento al tempo t: { F, piedi, tip, grip, tiene, k } nel sistema degli sci. */
function esce(K, t) {
  const [BS, BD] = K.B, ix = K.lx, iz = K.lz, XS = BD + LARGO - 0.085, XD = BD + LARGO + 0.085, z = K.S.map((s) => s.p.z)
  const p1 = (n, d) => [n, ...d]
  // i puntali: dove toccano, e la strada fra un appoggio e l'altro. Le mani: solo in pianta, l'altezza la dà il bastone
  const tD = [[0, ...K.tip[1]], p1(0.2, [0.4, 0.3, 0.3]), p1(0.4, premuta(BD, 1, 0)), p1(0.44, premuta(BD, 1, 0)), p1(0.52, premuta(BD, 1, 1)), p1(0.64, premuta(BD, 1, 1)), p1(0.84, [0.56, 0.22, 0.06]), p1(1.04, [XD + 0.26, -0.02, -0.2]), p1(2.08, [XD + 0.26, -0.02, -0.2]), p1(2.3, [XD + 0.14, 0.16, -0.36]), p1(2.5, [XD + 0.05, -0.12, -0.5]), p1(3, [XD + 0.05, -0.12, -0.5])]
  const tS = [[0, ...K.tip[0]], p1(0.16, [-0.6, 0.16, -0.08]), p1(0.34, [-0.5, -0.02, -0.26]), p1(1.2, [-0.5, -0.02, -0.26]), p1(1.36, [-0.38, 0.24, 0.02]), p1(1.52, premuta(BS, -1, 0)), p1(1.56, premuta(BS, -1, 0)), p1(1.64, premuta(BS, -1, 1)), p1(1.74, premuta(BS, -1, 1)), p1(1.94, [-0.3, 0.26, -0.2]), p1(2.2, [0.1, 0.3, -0.52]), p1(2.44, [XS + 0.02, -0.12, -0.46]), p1(3, [XS + 0.02, -0.12, -0.46])]
  const gD = [[0, K.grip[1][0] - ix, K.grip[1][2] - iz], [0.4, 0.44, -0.12], [0.62, 0.42, -0.06], [1.04, XD + 0.14, -0.34], [1.6, XD + 0.12, -0.36], [2.08, XD + 0.16, -0.34], [2.5, XD + 0.03, -0.43], [3, XD + 0.03, -0.43]]
  const gS = [[0, K.grip[0][0] - ix, K.grip[0][2] - iz], [0.34, -0.42, -0.34], [1.18, -0.36, -0.36], [1.52, -0.28, -0.12], [1.72, -0.24, -0.08], [2.08, 0.06, -0.34], [2.44, XS, -0.4], [3, XS, -0.4]]
  // scarpone destro: tallone su, indietro dal puntale, fuori sulla neve. Il sinistro passa sopra lo sci destro
  const eD = dolce(0.64, 1.16, t), eS = dolce(1.76, 2.34, t), T0 = -SUOLA_SCI, hS = K.hS ??= K.terra(XS, 0.02), hD = K.hD ??= K.terra(XD, -0.02)
  const pD = bez([[BD, 0, z[1]], [BD, 0.1, z[1] + 0.07], [BD + 0.22, 0.17, z[1] + 0.05], [XD, T0 + hD, -0.02]], eD), pS = bez([[-BS, 0, z[0]], [-BS, 0.2, z[0] + 0.13], [BD + 0.04, 0.34, z[0] + 0.06], [XS, T0 + hS, 0.02]], eS)
  const bD = scorre([[0.5, 0], [0.64, 0.24], [0.8, 0.36], [1.1, -0.1], [1.22, 0], [3, 0]], t)[0], bS = scorre([[1.62, 0], [1.8, 0.28], [1.98, 0.42], [2.3, -0.1], [2.42, 0], [3, 0]], t)[0]
  const [x, y, zb] = scorre([[0, 0, 0.93, 0.03], [0.36, -0.06, 0.905, 0.0], [0.5, -0.08, 0.89, 0.0], [0.84, -0.09, 0.9, 0.0], [1.14, 0.07, 0.86, 0.0], [1.4, 0.1, 0.89, 0.0], [1.62, 0.11, 0.885, 0.01], [1.92, BD + 0.13, 0.9, 0.02], [2.16, XD - 0.06, 0.92 + hD, 0.02], [2.5, BD + LARGO + 0.02, 0.91 + (hS + hD) / 2, 0.0], [3, BD + LARGO, 0.925 + (hS + hD) / 2, 0.04]], t)
  const [av, la, to, te, tg] = scorre([[0, 0.3, 0, 0, 4, 0], [0.4, 0.36, 0.07, 0.3, -22, 34], [0.62, 0.38, 0.07, 0.3, -24, 30], [0.9, 0.24, 0.0, 0.1, -20, 26], [1.16, 0.2, -0.02, 0.0, -14, 8], [1.52, 0.36, -0.1, -0.34, -24, -34], [1.74, 0.36, -0.09, -0.32, -24, -30], [2.05, 0.24, 0.03, -0.1, -18, -14], [2.44, 0.3, 0, 0, -20, 0], [2.66, 0.2, 0, 0, -8, 0], [3, 0.06, 0, 0, 0, 0]], t)
  const lib = [dolce(2.56, 3, t), dolce(2.6, 3, t)], mol = [t > 2.55 ? 1 : 0, t > 2.59 ? 1 : 0]
  return { k: dolce(0, 0.36, t), a: [x, y, zb], av, la, to, te, tg, piedi: [{ p: pS, becco: bS, giro: -0.13 * eS, chiuso: t < 1.62, aria: Math.sin(Math.PI * eS) }, { p: pD, becco: bD, giro: 0.13 * eD, chiuso: t < 0.5, aria: Math.sin(Math.PI * eD) }], tip: [scorre(tS, t), scorre(tD, t)], grip: [scorre(gS, t), scorre(gD, t)], lib, mol, W: 0, WM: 0, aperto: [t > 1.6 ? 1 : 0.6 * dolce(1.54, 1.62, t), t > 0.48 ? 1 : 0.6 * dolce(0.44, 0.5, t)] }
}
function entra(K, t) {
  const [BS, BD] = K.B, z = K.S.map((s) => s.p.z), [q0, q1] = K.da, c0 = (q0.p.x + q1.p.x) / 2, XD = q1.p.x, G = K.grip.map((g) => [g[0] - K.lx, 0, g[2] - K.lz]), T = K.tip, su = K.piantati ? 1 : 0
  const tS = [[0, ...T[0]], [0.44, ...T[0]], [0.7, 0.06, 0.24, -0.54], [0.98, -0.5, -0.02, -0.28], [2.7, -0.5, -0.02, -0.28]], tD = [[0, ...T[1]], [0.48, ...T[1]], [0.64, XD + 0.18, 0.16, -0.4], [0.84, XD + 0.27, -0.02, -0.22], [2.12, XD + 0.27, -0.02, -0.22], [2.34, 0.66, 0.12, -0.08], [2.7, 0.62, 0.3, 0.12]]
  const gS = [[0, G[0][0], G[0][2]], [0.42, G[0][0], G[0][2]], [0.98, -0.32, -0.4], [1.3, -0.4, -0.36], [2.7, -0.42, -0.42]], gD = [[0, G[1][0], G[1][2]], [0.46, G[1][0], G[1][2]], [0.86, XD + 0.13, -0.38], [1.3, XD + 0.02, -0.36], [1.9, 0.5, -0.36], [2.7, 0.42, -0.5]]
  // di punta, un dito indietro e col tallone alto; la punta scivola nel puntale; poi si pesta
  const eS = dolce(0.5, 1.04, t), dS = dolce(1.02, 1.15, t), eD = dolce(1.36, 1.88, t), dD = dolce(1.88, 1.99, t)
  const pS = bez([[q0.p.x, q0.p.y, q0.p.z], [q0.p.x + 0.01, 0.24, q0.p.z + 0.1], [-BS + 0.02, 0.3, z[0] + 0.12], [-BS, 0.022, z[0] + 0.04]], eS), pD = bez([[q1.p.x, q1.p.y, q1.p.z], [q1.p.x, 0.14, q1.p.z + 0.07], [BD + 0.03, 0.2, z[1] + 0.11], [BD, 0.022, z[1] + 0.04]], eD)
  pS[1] -= 0.022 * dS; pS[2] -= 0.04 * dS; pD[1] -= 0.022 * dD; pD[2] -= 0.04 * dD
  const pesta = (a, b) => { const k = limita((t - a) / (b - a), 0, 1); return 1 - k * k }, alza = (T1, su1, T2, v) => scorre([[T1, 0], [su1, 0.34], [T2, v], [T2 + 2, v]], t)[0]
  const bS = alza(0.46, 0.62, 1.0, 0.2) * pesta(1.15, 1.25), bD = alza(1.33, 1.5, 1.86, 0.2) * pesta(1.98, 2.07)
  const [x, y, zb] = scorre([[0, c0, 0.93, 0.02], [0.36, XD - 0.07, 0.905, 0.0], [0.6, XD - 0.055, 0.915, 0.0], [0.92, XD - 0.2, 0.895, 0.0], [1.12, 0.11, 0.89, -0.01], [1.25, 0.06, 0.86, -0.02], [1.42, -0.03, 0.865, -0.01], [1.7, -0.1, 0.91, 0.0], [1.96, -0.05, 0.92, -0.01], [2.07, -0.01, 0.88, -0.02], [2.3, 0, 0.92, 0.01], [2.7, 0, 0.935, 0.035]], t)
  const [av, la, to, te, tg] = scorre([[0, 0.1, 0, 0, -6, 0], [0.4, 0.26, 0, 0, -20, 0], [0.7, 0.22, -0.02, -0.12, -22, -26], [1.12, 0.26, -0.03, -0.14, -26, -26], [1.3, 0.26, -0.02, -0.06, -24, -16], [1.6, 0.24, 0.02, 0.12, -22, 22], [2.07, 0.28, 0.02, 0.1, -24, 20], [2.4, 0.28, 0, 0, -4, 0], [2.7, 0.3, 0, 0, 2, 0]], t)
  const f = dolce(2.24, 2.7, t); return { k: 1 - f, a: [x, y, zb], av, la, to, te, tg, piedi: [{ p: pS, becco: bS, giro: q0.giro * (1 - eS), chiuso: t >= 1.25, aria: Math.sin(Math.PI * eS) }, { p: pD, becco: bD, giro: q1.giro * (1 - eD), chiuso: t >= 2.07, aria: Math.sin(Math.PI * eD) }], tip: [scorre(tS, t), scorre(tD, t)], grip: [scorre(gS, t), scorre(gD, t)], lib: [0, 0], mol: [su && t < 0.42 ? 1 : 0, su && t < 0.45 ? 1 : 0], W: 1 - dolce(0, 0.42, t), WM: 1 - dolce(0, 0.42, t), largo: f, aperto: [t < 1.23 ? 1 : 0, t < 2.05 ? 1 : 0] }
}

/** Veste lo sciatore con questo momento. da: la posa che avrebbe sugli sci adesso. */
export function vesti(K, scena, da, dt) {
  const tu = scena.tu, s = K.verso > 0 ? K.u : 1 - K.u, F = K.F; if (K.verso > 0 && K.u === 0) { tu.applica(da); inizia(K, scena); return } if (!K.qui) inizia(K, scena)
  const o = K.verso > 0 ? esce(K, s * T_LASCIA) : entra(K, s * T_RIMETTI), dritto = (p) => [p[0] + K.lx * p[1], p[1], p[2] + K.lz * p[1]], A = tu.atleta
  if (K.verso < 0) for (const i of [0, 1]) { const g = K.strofina?.(i); if (g) { // la suola appoggiata allo spigolo del puntale (a z −0,1765, 32 mm sopra il posto chiuso), punta un filo alta, avanti e indietro
    const P = o.piedi[i], c = g.avanti + 0.04 * g.via - 0.04, l = i ? -1 : 1, B = 1 - i; P.p[2] -= g.avanti + 0.04 * g.via; P.p[1] = tra(P.p[1], 0.0335 - (0.3455 - c) * g.punta, g.su); P.becco = tra(P.becco, -g.punta, g.su)
    o.a[0] += l * 0.025 * g.su; o.a[1] -= 0.014 * g.su; o.a[2] += 0.008 * g.s; o.av += 0.05 * g.su; o.la += l * 0.03 * g.su; for (const n of [0, 1]) o.grip[B][n] = tra(o.grip[B][n], o.tip[B][n * 2], 0.14 * g.su) } } // il peso sulla gamba ferma e sul bastone da quella parte
  F.k = o.k; F.a = dritto(o.a); F.su = [K.lx + o.la, 1, K.lz - o.av]; F.fr = [Math.sin(o.to), -o.av, -Math.cos(o.to)]; F.te = [o.te, o.tg]; F.fissi ??= [Q(), Q()]; F.sciolto = 1; F.fermi = true; F.sganci = [1, 1]; F.sciVia ??= [{}, {}]; F.astaVia ??= [{}, {}]; K.rolla ??= [0, 0]
  if (o.largo) for (const i of [0, 1]) K.S[i].p.x = tra(K.B[i], MEZZO, o.largo) * (i ? 1 : -1)
  for (const i of [0, 1]) {
    const l = i ? 1 : -1, P = o.piedi[i], S = K.S[i], G = A?.gambe[i]; let c
    // la tibia si piega di lato solo fin dove la lascia lo scarpone: sulla neve oltre si inclina lui, dentro l'attacco no
    if (G) { const v = G.ginocchio.clone().sub(G.caviglia), a = Math.atan2(v.x, v.y), r = P.chiuso ? 0 : Math.sign(a) * Math.max(0, Math.abs(a) - 0.16) * (1 - 0.4 * P.aria); K.rolla[i] += (limita(r, -0.3, 0.3) - K.rolla[i]) * (1 - Math.exp(-dt * 12)) }
    if (P.chiuso) c = { p: S.p.clone(), q: S.q.clone() }; else { c = scarpa(P.p, P.becco, P.giro, K.rolla[i]); if (K.verso > 0) { const w = 1 - dolce(CLIC.lascia[i] * T_LASCIA, CLIC.lascia[i] * T_LASCIA + 0.3, s * T_LASCIA); if (w > 0) { c.q.slerp(S.q.clone().multiply(Q().setFromAxisAngle(X, -Math.max(0, P.becco))), w); c.p.y += S.p.y * w } } else if (o.W > 0) { c.p.lerp(K.da[i].p, o.W); c.q.slerp(K.da[i].q, o.W) } }
    F.fissi[i].copy(c.q); F.p[i] = A3(V(0, SUOLA, TALLONE).applyQuaternion(c.q).add(c.p)); F.gi[i] = [l * 0.12 + P.giro + l * 0.1 * P.aria, 0.2, -1]; F.sciVia[i] = { p: A3(S.p), q: S.q }
    // il bastone: il puntale dove deve, la mano in pianta, e l'altezza la decide la lunghezza
    const T = o.tip[i], g = [o.grip[i][0] + K.lx, 0, o.grip[i][1] + K.lz], dx = g[0] - T[0], dz = g[2] - T[2]; g[1] = T[1] + Math.sqrt(Math.max(0.3, ASTA * ASTA - dx * dx - dz * dz)); const asse = V(T[0] - g[0], T[1] - g[1], T[2] - g[2]).normalize()
    F.as[i] = A3(asse); F.m[i] = [g[0] + K.off[i].x, g[1] + K.off[i].y, g[2] + K.off[i].z]; F.g[i] = [l * 0.8, -0.35, 0.7]; F.cadute[i] = o.mol[i]; F.astaVia[i] = { p: A3(V(...T).addScaledVector(asse, -ASTA)), d: A3(asse) }
    if (o.lib[i] > 0) { F.m[i] = mix(F.m[i], dritto([o.a[0] + l * 0.305, o.a[1] - 0.07, -0.02]), o.lib[i]); F.g[i] = mix(F.g[i], [l * 0.55, -0.2, 0.85], o.lib[i]) }
  }
  if (o.W > 0 || o.WM > 0) fondi(F, K.W, K.inv, o.W, o.WM)
  F.nascosta = false; const p = { ...da, rotta: 0, tempo: scena.t, caduto: F, mani: o.mol.map((q) => (q ? 'sciolta' : 'bastone')) }; if (o.k > 0.5) p.tiene = p.appeso = p.presa = null
  tu.applica(p)
  for (const i of [0, 1]) {
    tu.attrezzi.apri(tu.piedi[i], o.aperto[i]); if (o.mol[i]) continue; const b = tu.bastoni[i], w = V(...o.tip[i]).sub(b.position), manca = w.length() - ASTA; w.normalize(); const a = GIU.clone().applyQuaternion(b.quaternion), gira = Q().setFromUnitVectors(a, w), ang = a.angleTo(w); K.storto = Math.max(K.storto ?? 0, o.k > 0.99 ? ang : 0)
    b.quaternion.premultiply(Q().slerp(gira, Math.min(1, 0.4 / Math.max(ang, 1e-4)) * o.k)); const polso = A?.braccia[i].polso.clone().sub(b.position); b.position.addScaledVector(w, limita(manca, -0.035, 0.035) * o.k); if (A && !o.lib[i]) K.off[i].lerp(polso, 1 - Math.exp(-dt * 10)) // il polso rispetto al pugno: lo dice la mano vera
  }
}
