// Gli animali colpiti: il punto vero sul pelo, dentro e fuori; il foro bagnato con la carne sotto e i rivoli che scendono; e, solo coi colpi
// pesanti da vicino su chi è abbastanza grande, il fianco aperto. Le ferite sono scritte accanto alle ossa di ognuno (animali-disegno.js):
// restano attaccate al corpo mentre scappa, cade e scivola. Spento il sangue, non resta niente.
import * as THREE from 'three'
import { N_OSSA } from './animali-corpo.js'
import { FERITE_GLSL } from './ferite.js'
import { battito, forma, pezzo } from './carne.js'
import { CORONA, GOCCIA, NEBBIA, SCHEGGIA, VAPORE } from './spari.js'

export const QUANTE = 6, CASELLE = QUANTE * 4 + 2, DA = N_OSSA * 3, APERTI = 3
const limita = (x, a, b) => (x < a ? a : x > b ? b : x), fra = (a, b) => a + Math.random() * (b - a), liscio = (x) => x * x * (3 - 2 * x)
const M = new Float32Array(N_OSSA * 12), Pm = new Map(), v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
/** Le penne che volano via: più chiare e più scure, secondo la specie. */
const PENNE = { aquila: [[0.20, 0.13, 0.08], [0.42, 0.32, 0.20]], gracchio: [[0.03, 0.03, 0.035], [0.07, 0.07, 0.08]] }

/** Le ferite di un animale: posto e raggio · quanto si è bagnato, seme, 0, tipo (0 entra, 1 esce, 2 rosa di pallini) · due rivoli (verso e lunghezza): in piedi e poi a terra. In fondo il fianco aperto: centro e raggio, verso fuori. */
export const nuove = () => ({ D: new Float32Array(CASELLE * 4), n: 0, L: [], apre: null, t: 0, su: null })

// ───────── Dove passa il colpo
function punti(X, C, lod) {
  const F = X.F, A = F.attributi, n = A.position.count, I = F.indici[Math.min(lod, F.indici.length - 1)].array, q = Pm.get(F) ?? {}; if (!Pm.has(F)) { Pm.set(F, q); q.usati = Uint32Array.from(new Set(I)); q.P = new Float32Array(n * 3) }
  C.scrivi(M, 0, 0, 0, 0); const p = A.position.array, o = A.osso.array, w = A.peso.array, P = q.P, s = F.scala / 65535, [a, b, c] = F.da
  for (const i of q.usati) { const x = p[i * 3] * s + a, y = p[i * 3 + 1] * s + b, z = p[i * 3 + 2] * s + c; let X = 0, Y = 0, Z = 0; for (let j = 0; j < 4; j++) { const u = w[i * 4 + j] / 255; if (!u) continue; const m = o[i * 4 + j] * 12; X += u * (M[m] * x + M[m + 1] * y + M[m + 2] * z + M[m + 3]); Y += u * (M[m + 4] * x + M[m + 5] * y + M[m + 6] * z + M[m + 7]); Z += u * (M[m + 8] * x + M[m + 9] * y + M[m + 10] * z + M[m + 11]) } P[i * 3] = X; P[i * 3 + 1] = Y; P[i * 3 + 2] = Z }
  return { P, I, s, da: F.da, p, o, w, pelo: A.pelo.array }
}
/** Il raggio contro la pelle com'è posata adesso: { entra, esce, spesso } coi posti a riposo (r), nel mondo (m), il verso fuori (n) e l'osso; null se non la prende. */
export function tocca(X, C, o, d) {
  const G = punti(X, C, 2), { P, I } = G; let A = null, B = null
  for (let k = 0; k < I.length; k += 3) {
    const a = I[k] * 3, b = I[k + 1] * 3, c = I[k + 2] * 3, ax = P[a], ay = P[a + 1], az = P[a + 2], e1x = P[b] - ax, e1y = P[b + 1] - ay, e1z = P[b + 2] - az, e2x = P[c] - ax, e2y = P[c + 1] - ay, e2z = P[c + 2] - az
    const px = d.y * e2z - d.z * e2y, py = d.z * e2x - d.x * e2z, pz = d.x * e2y - d.y * e2x, D = e1x * px + e1y * py + e1z * pz; if (Math.abs(D) < 1e-12) continue; const f = 1 / D, tx = o.x - ax, ty = o.y - ay, tz = o.z - az, u = f * (tx * px + ty * py + tz * pz); if (u < 0 || u > 1) continue
    const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = f * (d.x * qx + d.y * qy + d.z * qz); if (v < 0 || u + v > 1) continue; const t = f * (e2x * qx + e2y * qy + e2z * qz); if (t < 0) continue
    if (!A || t < A.t) A = { t, k, u, v }; if (!B || t > B.t) B = { t, k, u, v }
  }
  if (!A) return null; const entra = posto(G, A, d, 1), esce = B.t - A.t > 0.012 ? posto(G, B, d, -1) : null; return { entra, esce, spesso: B.t - A.t }
}
function posto(G, { k, u, v }, d, verso) {
  const { I, P, p, s, da, o, w } = G, J = [I[k], I[k + 1], I[k + 2]], W = [1 - u - v, u, v], r = v3(), m = v3(); let pelo = 0
  J.forEach((i, j) => { r.x += W[j] * (p[i * 3] * s + da[0]); r.y += W[j] * (p[i * 3 + 1] * s + da[1]); r.z += W[j] * (p[i * 3 + 2] * s + da[2]); m.x += W[j] * P[i * 3]; m.y += W[j] * P[i * 3 + 1]; m.z += W[j] * P[i * 3 + 2]; pelo += W[j] * G.pelo[i * 4] / 255 })
  const q = (i, e) => v3(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).sub(e), a = v3(P[J[0] * 3], P[J[0] * 3 + 1], P[J[0] * 3 + 2]), n = q(J[1], a).cross(q(J[2], a)).normalize(); if (n.dot(d) * verso > 0) n.negate()
  const i = J[W.indexOf(Math.max(...W))]; let osso = 0, x = -1; for (let j = 0; j < 4; j++) if (w[i * 4 + j] > x) { x = w[i * 4 + j]; osso = o[i * 4 + j] } return { r, m, n, osso, pelo }
}
/** Se il raggio della mira (fatta con capsule) sfiora la pelle senza prenderla, si va verso il centro del corpo. */
export function punto(b, e, d) {
  const o = v3(e.x - d.x * 1.5, e.y - d.y * 1.5, e.z - d.z * 1.5); let T = tocca(b.X, b.C, o, d); if (T) return T; const P = b.C.P
  let m = 1e9, q = v3(); for (let i = 0; i < 31; i++) { const l = (P[i * 3] - e.x) ** 2 + (P[i * 3 + 1] - e.y) ** 2 + (P[i * 3 + 2] - e.z) ** 2; if (l < m && l > 0) { m = l; q.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]) } }
  for (const k of [0.35, 0.7, 1]) { const w = q.clone().sub(e); w.addScaledVector(d, -w.dot(d)); T = tocca(b.X, b.C, o.clone().addScaledVector(w, k), d); if (T) return { ...T, striscio: true } } return null
}

// ───────── Quanto fa
/** Che cosa succede secondo arma, distanza, taglia e parte: conti soli, così si provano da soli. */
export function giudica({ forza = 1, rosa = false, dist = 20, come = 'sparo', k = 0, peso = 30, uccello = false, parte = 'corpo', spesso = 0.3, largo = 0.3, striscio = false }) {
  const taglia = limita(Math.cbrt(peso / 40), 0.28, 1.5), vicino = rosa ? limita(1.25 - dist / 45, 0.35, 1.2) : 1, f = forza * vicino, tronco = parte === 'corpo' || parte === 'cuore', pieno = !striscio && spesso > largo * 0.55
  const pesante = come === 'botto' ? k > 0.6 : rosa ? dist <= 6.5 && forza >= 1.05 : forza >= 1.6 || (forza >= 1.2 && dist <= 5) // scoppio vicino, rosa a bruciapelo, cecchino, palla da caccia da due passi
  return { taglia, schizzo: limita(f * (0.45 + 0.55 * taglia), 0.22, 1.5), raggio: limita((rosa ? 0.055 + 0.03 * f : 0.026 + 0.020 * f) * (0.45 + 0.6 * taglia), 0.014, 0.105), passa: !rosa && come === 'sparo' && f * 0.46 > spesso, apre: !uccello && tronco && pieno && pesante && peso >= 2.5, penne: uccello }
}

/** Aggiunge un segno; pieno, si allarga quello più vicino. */
function segna(F, T, raggio, tipo, cola) {
  let i = F.n; if (i >= QUANTE) { let m = 1e9; F.L.forEach((q, j) => { const l = q.r.distanceToSquared(T.r); if (l < m) { m = l; i = j } }); F.D[i * 4 + 3] = Math.min(F.D[i * 4 + 3] * 1.18, raggio * 1.8); return } F.n++
  F.D.set([T.r.x, T.r.y, T.r.z, raggio], i * 4); F.D.set([0, Math.random() * 40, 0, tipo], QUANTE * 4 + i * 4); F.L[i] = { ...T, t: 0, cola, tipo, fine: 0 }
}
/** Il giù del mondo nel corpo a riposo, seguendo l'osso. */
function giu(C, osso) { const R = C.R, o = osso * 9, x = -R[o + 1], y = -R[o + 4], z = -R[o + 7], l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l] }
function nelMondo(C, q, osso, o) { const R = C.R, P = C.P, r = C.O.r, i = osso * 3, w = osso * 9, k = C.k, x = (q.x - r[i]) * k, y = (q.y - r[i + 1]) * k, z = (q.z - r[i + 2]) * k; return o.set(P[i] + R[w] * x + R[w + 3] * y + R[w + 6] * z, P[i + 1] + R[w + 1] * x + R[w + 4] * y + R[w + 7] * z, P[i + 2] + R[w + 2] * x + R[w + 5] * y + R[w + 8] * z) }

export class FeriteAnimali {
  /** sangue: quello del gioco (sangue.js); scena: dove si appende la carne. */
  constructor(scena) { this.scena = scena; this.aperti = []; this.vivi = new Set(); this.sangue = null; this.p = v3(); this.calda = false }
  scalda() { if (this.calda) return; this.calda = true; forma('torace'); forma('ventre') }

  /** Il colpo su b. Torna vero se ci ha pensato lui (anche a non fare niente). */
  colpo(b, e, sangue) {
    if (!b?.C || b.nome === 'cane' || b.magica) return true; this.sangue = sangue; if (!sangue?.acceso) return true
    const l = Math.hypot(e.vx ?? 0, e.vz ?? 0) || 1, d = v3(e.dir?.x ?? e.vx / l, e.dir?.y ?? 0, e.dir?.z ?? e.vz / l).normalize(), T = punto(b, e, d); if (!T) return false
    const S = b.S, h = b.C.O.anca * b.k, uccello = !!b.X.F.uccello, E = giudica({ forza: e.forza ?? 1, rosa: e.rosa, dist: e.dist, come: e.come, k: e.k, peso: S.peso ?? 1, uccello, parte: e.parteVera ?? 'corpo', spesso: T.spesso, largo: (uccello ? 0.6 : 0.42) * h, striscio: T.striscio }), F = b.ferite ??= nuove(), cola = (uccello ? 0.03 : 0.45 * h) * fra(0.7, 1.2)
    const r = E.raggio / b.k; segna(F, T.entra, r, e.rosa ? 2 : 0, cola / b.k); if (E.passa && T.esce) segna(F, T.esce, r * 1.35, 1, cola * 1.3 / b.k); this.vivi.add(b)
    const fuori = (q) => ({ x: q.m.x + q.n.x * 0.006, y: q.m.y + q.n.y * 0.006, z: q.m.z + q.n.z * 0.006 }), entra = fuori(T.entra), esce = E.passa && T.esce ? fuori(T.esce) : { x: entra.x - d.x * 0.01 + T.entra.n.x * 0.02, y: entra.y + 0.02, z: entra.z - d.z * 0.01 + T.entra.n.z * 0.02 }
    if (E.taglia > 0.85 && E.passa) sangue.schizzo(entra.x, entra.y, entra.z, d.x, d.y, d.z, E.schizzo, 'testa', { entra, esce }) // 'testa': lì non vola il piumino della giacca
    else { this.spruzza(sangue, entra, T.entra.n, d, E, -1); if (E.passa && T.esce) this.spruzza(sangue, esce, T.esce.n, d, E, 1) }
    if (E.penne) this.penne(b, entra, d, sangue); if (E.apre) this.apri(b, T.entra, d, sangue); else if (E.schizzo > 0.8) sangue.getto(entra, T.entra.n, 0.8, 5); return true
  }
  /** Lo schizzo a misura di chi è colpito: da una lepre non esce il sangue di un uomo. verso 1: dove il colpo esce, tirato dalla corsa della palla; -1: dove entra, poco e corto. */
  spruzza(sangue, p, n, d, E, verso) {
    const K = sangue.spari, t = E.taglia, f = E.schizzo, R = [0.40, 0.014, 0.016], V = [0.34, 0.028, 0.030], u = verso > 0 ? v3(d.x, d.y, d.z).lerp(n, 0.25) : v3().copy(n), corsa = (verso > 0 ? 1 : 0.42) * (0.55 + 0.6 * t), quante = f * (verso > 0 ? 1 : 0.55) * (0.45 + 0.8 * t); u.normalize()
    const via = (tipo, v, l, su, dim, dura, c, a, o) => K.lancia(tipo, p.x, p.y, p.z, u.x * v + fra(-l, l), u.y * v + su, u.z * v + fra(-l, l), dim, dura, c, a, { bagnato: 1, ...o })
    via(CORONA, 0, 0, 0, 0.10 * t * (0.7 + 0.3 * f), 0.11, R, 0.85); for (let k = K.quanti(2 + 5 * t); k--;) via(NEBBIA, fra(0.2, 3.2) * corsa, 0.35 * t, fra(0, 0.5), fra(0.03, 0.075) * t * 1.3, fra(0.3, 0.75), V, fra(0.2, 0.38), { attrito: 6, cresce: 2.6, peso: 0.4 })
    for (let k = K.quanti(70 * quante); k--;) { const v = fra(0.5, 7) * corsa; via(GOCCIA, v, v * fra(0.1, 0.3), fra(-0.3, 1.7), (0.0012 + 0.006 * Math.random() ** 3) * (0.6 + 0.5 * t), fra(0.5, 1.2), R, 1, { peso: 9.81, attrito: 0.6 }) }
    for (let k = 0; k < 9 * quante + 1; k++) { const v = fra(0.8, 4.5) * corsa; sangue.versa({ x: p.x, y: p.y, z: p.z, vx: u.x * v + fra(-0.2, 0.2) * v, vy: u.y * v + fra(0, 1.3), vz: u.z * v + fra(-0.2, 0.2) * v, r: fra(0.5, 1.4) * (0.5 + 0.5 * t), segna: true, piccola: t < 0.7 || k % 3 > 0 }) }
  }
  penne(b, p, d, sangue) { const K = sangue.spari, C = PENNE[b.nome] ?? PENNE.gracchio, s = (b.S.raggio ?? 0.2) / 0.16; for (let k = K.quanti(16 + 8 * s); k--;) K.lancia(SCHEGGIA, p.x + fra(-0.04, 0.04) * s, p.y + fra(-0.03, 0.05), p.z + fra(-0.04, 0.04) * s, d.x * fra(0.3, 3.4) + fra(-1, 1), fra(0.1, 1.7), d.z * fra(0.3, 3.4) + fra(-1, 1), fra(0.008, 0.020) * Math.sqrt(s), fra(1.6, 4), C[k % 2], 0.96, { attrito: 4.2, peso: 0.9, cresce: 0.8, lungo: fra(2, 6), dopo: k * 0.004 }) }

  /** Il fianco si apre: costole e polmoni davanti all'ultima costola, il ventre dietro. Le costole stanno di traverso alla spina, in ogni specie. */
  apri(b, T, d, sangue) {
    const F = b.ferite, C = b.C, O = C.O, h = O.anca; if (F.apre) { return sangue.getto(T.m, T.n, 1, 6) } this.scalda()
    const r = O.r, spalla = r[2 * 3 + 2], anca = r[0 * 3 + 2], q = (T.r.z - anca) / ((spalla - anca) || 1), ventre = q < 0.48; if (q < 0.16) return sangue.getto(T.m, T.n, 1, 6) // lì è coscia: muscolo, niente da aprire
    const peso = b.S.peso ?? 30, raggio = h * (peso > 60 ? 0.125 : peso > 12 ? 0.13 : 0.14) * (ventre ? 1.08 : 1), cy = Math.max(T.r.y, r[1 * 3 + 1] - 0.15 * h), dentro = (peso > 12 ? 0.034 : 0.068) * h, c = v3(T.r.x, cy, ventre ? Math.max(T.r.z, anca + (peso > 12 ? 0.36 : 0.54) * (spalla - anca)) : T.r.z) // sul fianco, mai sotto la pancia; nei piccoli la coscia copre mezzo ventre: più avanti
    // nel corpo a riposo: su = fuori dal fianco, Z = lungo la spina (nella gente è l'alto), X = di traverso
    const lato = Math.sign(T.r.x) || 1, su = v3(lato, limita(cy - r[1 * 3 + 1] + 0.12 * h, -0.2 * h, 0.2 * h) / h, 0).normalize(), Z = v3(0, 0, 1), X = v3().crossVectors(su, Z).normalize(); Z.crossVectors(X, su)
    // più la specie è piccola più il petto è stretto e lungo: costole fitte; il ventre della lepre è quasi tutto intestino, quello del cervo ha il rumine largo
    const stretto = ventre ? (peso > 60 ? 1.12 : 0.92) : 0.9, lungo = ventre ? (peso > 60 ? 1.1 : 1.2) : (peso > 60 ? 1.12 : 1), fondo = peso > 60 ? 0.95 : 0.75, o = pezzo(ventre ? 'ventre' : 'torace'); o.matrixAutoUpdate = false; o.userData.senzaPiede = true
    const riposo = new THREE.Matrix4().makeBasis(X, su, Z).scale(v3(raggio * stretto * 1.32, raggio * fondo * 1.2, raggio * lungo * 1.32)).setPosition(c.x - su.x * dentro, c.y - su.y * dentro, c.z), osso = T.osso < 3 ? T.osso : ventre ? 1 : 2
    const A = F.apre = { b, o, riposo, osso, t: 0, r: v3().copy(T.r), raggio, ventre, su, pozza: 0, p: v3(), d: v3() }; F.D.set([c.x, c.y, c.z, raggio, su.x, su.y, su.z, 0], F.D.length - 8)
    this.scena.add(o); this.aperti.push(A); if (this.aperti.length > APERTI) this.chiudi(this.aperti[0]); this.segui(A); sangue.getto(A.p, { x: A.d.x, y: 0.35, z: A.d.z }, 0.5 + 0.8 * h, 3 + 7 * h); if (peso > 12) sangue.brandelli(A.p, d.x * 2 + A.d.x * 2, 0.8, d.z * 2 + A.d.z * 2, peso > 60 ? 6 : 3)
  }
  segui(A) {
    const C = A.b.C, R = C.R, P = C.P, r = C.O.r, i = A.osso * 3, w = A.osso * 9, k = C.k, m = A.o.matrix, a = r[i], b = r[i + 1], c = r[i + 2], f = (j) => [R[w + j] * k, R[w + 3 + j] * k, R[w + 6 + j] * k], [x0, x1, x2] = f(0), [y0, y1, y2] = f(1), [z0, z1, z2] = f(2)
    m.set(x0, x1, x2, P[i] - x0 * a - x1 * b - x2 * c, y0, y1, y2, P[i + 1] - y0 * a - y1 * b - y2 * c, z0, z1, z2, P[i + 2] - z0 * a - z1 * b - z2 * c, 0, 0, 0, 1).multiply(A.riposo); A.o.matrixWorldNeedsUpdate = true; A.p.setFromMatrixPosition(m); A.d.setFromMatrixColumn(m, 1).normalize()
  }
  chiudi(A) { A.o.removeFromParent(); const i = this.aperti.indexOf(A); if (i >= 0) this.aperti.splice(i, 1); const F = A.b.ferite; if (F?.apre === A) { F.apre = null; F.D.fill(0, F.D.length - 8) } }
  /** Sangue spento, o l'animale non c'è più. */
  lava(b) { if (b.ferite?.apre) this.chiudi(b.ferite.apre); b.ferite = null; this.vivi.delete(b) }
  via() { for (const b of [...this.vivi]) this.lava(b); for (const A of [...this.aperti]) this.chiudi(A) }

  /** A ogni quadro. quota(x, z): la neve; D: quanto è lontano chi guarda. */
  passo(dt, quota) {
    const S = this.sangue; if (!this.vivi.size || !(dt > 0)) return; if (!S?.acceso) return this.via(); if (this.aperti.length) battito.value = (battito.value + dt) % 1000
    for (const b of this.vivi) {
      if (b.tolto) { this.lava(b); continue } const F = b.ferite; F.t += dt; if (b.fuoriVista && b.D > 120) continue
      const terra = b.giu && F.t > 0.6 && (b.crollo ? b.crollo.t > 0.9 : b.giuInTerra)
      for (let i = 0; i < F.n; i++) { const q = F.L[i], T = QUANTE * 4 + i * 4, o = QUANTE * 8 + i * 8; q.t += dt; F.D[T] = 1 - 0.74 * Math.exp(-q.t / 2); if (q.t > 40) continue
        const j = terra ? 1 : 0; if (!q.g?.[j]) { (q.g ??= [])[j] = giu(b.C, q.osso); q.da ??= []; q.da[j] = q.t; F.D.set(q.g[j], o + j * 4) } F.D[o + j * 4 + 3] = q.cola * (j ? 0.6 : 1) * (1 - Math.exp(-Math.max(0, q.t - q.da[j] - 0.3) / 4)) }
      const A = F.apre, p = this.p; if (A) { A.t += dt; const vede = A.o.visible = !b.nascosto && !b.fuoriVista && b.D < 60; if (vede) { this.segui(A); p.copy(A.p) } else continue } else if (F.n) nelMondo(b.C, F.L[0].r, F.L[0].osso, p)
      const h = p.y - quota(p.x, p.z), caldo = Math.exp(-F.t / 14), fred = b.D < 16
      if (A && A.t < 14 && Math.random() < dt * (2 + 24 * Math.exp(-A.t / 3)) * limita(b.C.O.anca * b.k, 0.12, 1)) S.getto(p, A.d, 0.25 + 0.7 * Math.exp(-A.t / 3), 1) // cola a battiti, sempre meno
      if (fred && Math.random() < dt * (A ? 7 : 2.2) * caldo) S.spari.lancia(VAPORE, p.x, p.y + 0.02, p.z, fra(-0.05, 0.05), fra(0.12, 0.3), fra(-0.05, 0.05), (A ? 0.07 : 0.035) * fra(0.7, 1.3), fra(1.2, 2.4), [0.86, 0.90, 0.95], (A ? 0.16 : 0.09) * caldo, { attrito: 0.8, cresce: 3.2 }) // il caldo che fuma nel freddo
      if (terra && b.D < 90) { const l = Math.max(0.12, b.C.O.anca * b.k), v = b.crollo?.andatura ?? 0; if (v > 0.5 && h < 0.5) S.striscia(F, p.x, p.z, Math.min(0.8, 0.25 + v / 9)); else if (v < 0.3 && !F.pozza && F.t > 1.2) { F.pozza = 1; const w = A ? 1 : 0.6; S.macchia(p.x, p.z, 0, l * 1.1 * w, l * 0.95 * w, undefined, 1, 14) } else if (A && F.pozza === 1 && F.t > 9 && v < 0.3) { F.pozza = 2; S.macchia(p.x, p.z, 0, l * 1.6, l * 1.4, undefined, 0.9, 26) } }
    }
  }
}

// ───────── Sulla pelle e sul pelo: dentro i materiali di animali-disegno.js. Chi non è ferito non paga niente.
/** Nel vertex shader. */
export const VERTICE = { comune: 'flat varying int vRiga; varying vec3 vQui; varying float vTronco;', corpo: 'vTronco=dot(peso,vec4(lessThan(osso,uvec4(3u)))); vRiga=chi.w>0.?int(chi.x+.5):-1; vQui=qui;' }
export const FRAMMENTO = `flat varying int vRiga; varying vec3 vQui; varying float vTronco; uniform highp sampler2D uOssa;
${FERITE_GLSL.slice(FERITE_GLSL.indexOf('float fH'), FERITE_GLSL.indexOf('// x: quanto'))}
// x: quanto è bagnato, y: quanto è denso, z: carne viva, w: il foro
vec4 ferAni(vec3 P,float h){ vec4 o=vec4(0.);
  for(int i=0;i<${QUANTE};i++){ vec4 f=texelFetch(uOssa,ivec2(${DA}+i,vRiga),0); if(f.w<=0.) continue; vec4 T=texelFetch(uOssa,ivec2(${DA + QUANTE}+i,vRiga),0); vec3 q=P-f.xyz; float R0=f.w,d=length(q); vec4 g0=texelFetch(uOssa,ivec2(${DA + QUANTE * 2}+i*2,vRiga),0),g1=texelFetch(uOssa,ivec2(${DA + QUANTE * 2 + 1}+i*2,vRiga),0); if(d>R0*3.+max(g0.w,g1.w)) continue;
    float R=R0*mix(.35,1.,T.x),z=.09/max(R0,.02),s=T.y,n=fN(P*31.*z*.5+s)*.5+fN(P*74.*z*.5+s)*.32+fN(P*190.)*.18;
    float b=1.-smoothstep(R*.75,R*1.05,d+(n-.5)*R*1.3),c=1.-smoothstep(R*.1,R*.8,d+(n-.5)*R*.8);
    for(int j=0;j<2;j++){ vec4 g=j==0?g0:g1; if(g.w<=0.) continue; float a=dot(q,g.xyz); if(a<0.) continue; vec3 lat=q-g.xyz*a; float fuori=length(lat),r=fN((lat+(fN(vec3(a*26.,s,1.))-.5)*.012)*70.*z*.5+s),l=g.w*smoothstep(.42,.9,r)+R*.6,rivo=(1.-smoothstep(R*.6,R*.95,fuori))*smoothstep(.50,.62,r-.06*smoothstep(0.,l,a))*(1.-smoothstep(l*.85,l,a)); b=max(b,rivo); c=max(c,rivo*.6); }
    vec3 u=P*62.*z*.6+s,k=floor(u); float sp=step(fH(k+3.7),.22*(1.-d/(R0*2.8)))*(1.-smoothstep(.16,.30,length(fract(u)-.5))); b=max(b,sp); c=max(c,sp*.3);
    float foro=T.w>1.5?0.:T.w>.5?R0*.30:R0*.17,m=T.w>1.5?0.:1.-smoothstep(foro*1.5,foro*2.6,d+(n-.5)*foro*1.6),w=T.w>1.5?0.:1.-smoothstep(foro*.55,foro,d+(n-.5)*foro*.8);
    if(T.w>1.5&&d<R0){ vec3 e=P/(R0*.42)+s,p0=floor(e),x=fract(e)-.5-.36*(vec3(fH(p0+1.),fH(p0+2.),fH(p0+5.))-.5); float lp=length(x),si=step(.35,fH(p0+8.))*(1.-smoothstep(R0*.7,R0,d)); m=max(m,si*(1.-smoothstep(.20,.36,lp))); w=max(w,si*(1.-smoothstep(.09,.17,lp))); c=max(c,m); b=max(b,m); }
    o=max(o,vec4(b,c,m,w)); } return o; }
// il fianco aperto: orlo strappato, il resto non si disegna
float apertAni(vec3 P,out float orlo){ vec4 a=texelFetch(uOssa,ivec2(${DA + QUANTE * 4},vRiga),0); orlo=0.; if(a.w<=0.) return 1.; vec3 d=P-a.xyz,su=texelFetch(uOssa,ivec2(${DA + QUANTE * 4 + 1},vRiga),0).xyz; float dn=dot(d,su),l=length(d-su*dn)/a.w+max(0.,abs(dn)/a.w-.75)+(fN(P*3.1/a.w)-.5)*.34+(fN(P*11./a.w)-.5)*.16; if(sign(P.x)!=sign(a.x)) return 1.; l+=1.6*smoothstep(.25,.6,1.-vTronco); /* zampe e coscia stanno lì accanto a riposo, ma poi si muovono: la loro pelle resta intera */ orlo=1.-smoothstep(0.,.75,l-1.); return l; }`
/** tipo: '' la pelle, 'guscio' o 'ciuffo' il pelo. Va dopo il colore del mantello; `umido` è quello di animali-disegno.js. */
export const COLORE = (tipo) => `if(vRiga>=0){ float orlo; if(apertAni(vQui,orlo)<1.) discard; vec4 fe=ferAni(vQui,0.); fe.x=max(fe.x,smoothstep(.05,.45,orlo)); fe.y=max(fe.y,orlo); float osso_=1.-eOcchio; fe*=osso_;
  ${tipo ? `if(fe.z>.35||orlo>.72) discard; if(fe.x>.05){ float ciocca=.55+.45*cio.b; if(hG>mix(1.,.34+.5*ciocca,fe.x*(.45+.55*fe.y))) discard; }` : ''} // bagnato, il pelo si incolla a ciocche e si abbassa
  float lu=dot(diffuseColor.rgb,vec3(.3,.5,.2)); vec3 velo=mix(diffuseColor.rgb*vec3(.60,.06,.05),vec3(.20,.006,.008),.6+.3*lu); diffuseColor.rgb=mix(diffuseColor.rgb,mix(velo,vec3(.080,.0016,.0025),fe.y)*(.72+.5*cio.g),fe.x);
  ${tipo ? '' : 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.030,.028)*(.6+.8*fN(vQui*260.)),fe.z*(1.-fe.w)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.0008,.001),fe.w);'} umido=max(umido,max(fe.x*${tipo ? '.18' : '.4'},fe.z*.8)); }`
