// I carabinieri che lasciano gli sci: il corpo. Gli scarponi fanno la stessa camminata di chi gioca (posa-piedi.js, passo-scarponi.js), gli sci restano
// sulla neve dove si sono fermati, i bastoni cadono lì accanto. Vale anche mentre parlano o ammanettano: le gambe sono di qui, le mani della loro mossa.
import * as THREE from 'three'
import { Passi, andatura, fotogramma, cadenza, aTerraPer, liscio } from './posa-piedi.js'
import { avanzaScarponi, passoScarponi } from './passo-scarponi.js'
import { SUOLA_SCI } from './scarponi.js'
import { materiaGente } from './attrezzi-gente.js'
import { P } from './figure-azione.js'
import { PIEDE } from './agenti-piede.js'

const limita = (x, a, b) => Math.min(b, Math.max(a, x)), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), SU = V(0, 1, 0)
const PUNTI = [0, 9, 12, 15, 18, 21, 24, 27, 30, 45, 48, 59, 62], VERSI = [3, 6, 65, 68, 71], GIRI = [33, 37, 41, 51, 55], CAVIGLIA = 0.13 - SUOLA_SCI
const SCIA = [P.sci, P.destra, P.sinistra, P.uovo, P.fermo, P.spingeA, P.spingeB] // le pose che non dicono niente: a piedi le fa la camminata
const SGANCIO = [0.42, 0.74], ASTE = 0.3, a = V(), b = V(), q = new THREE.Quaternion(), r = new THREE.Quaternion(), e = new THREE.Euler()

export class PassoAgente {
  /** M: il mondo (altezza, scena). orma(x, z, rotta, v): uno scarpone si è posato. */
  constructor(M, n, orma = null) {
    this.M = M; this.n = n; this.orma = orma; this.m = 0; this.passi = new Passi(); this.F = fotogramma(); this.t = 0; this.g = 0; this.Y = new Float32Array(76); this.S = new THREE.Quaternion(); this.lascia = []; this.sciGiu = [0, 0]; this.asteGiu = [0, 0]
    this.h = (x, z) => M.altezza(x, z); this.o = { x: n.x, z: n.z, rotta: 0, vx: 0, vz: 0, v: 0, alza: 0, guardia: 0, w: 0, manca: 0 }; this.finto = { d: { attrezzo: 'sci', fresca: 0.12, gelo: 0, affondo: 0 }, passi: this.passi, volo: 0, slitta: 0, guardia: 0, neve: this.h }
  }
  /** Al posto di GentePista.posa: in piedi dritti, non di traverso al pendio. L'inclinazione degli sci la tiene this.S e se ne va coi piedi. */
  posa(n, x, z, yaw) {
    const y = this.h(x, z), N = a.set(this.h(x - 0.8, z) - this.h(x + 0.8, z), 1.6, this.h(x, z - 0.8) - this.h(x, z + 0.8)).normalize()
    q.setFromAxisAngle(SU, yaw); this.S.setFromUnitVectors(SU, N).premultiply(r.copy(q).invert()).multiply(q)
    n.g.position.set(x, y, z); n.g.quaternion.copy(q); n.corpo.rotation.set(0, 0, 0); n.x = x; n.z = z; n.y = y; n.yaw = yaw
  }
  /** Un fotogramma, prima di CorpiVeri.posa. p: u.piede. guarda: dove tiene gli occhi. */
  passo(dt, p, guarda) {
    const n = this.n, o = this.o, t = p?.t ?? 9, rotta = Math.PI - n.yaw; this.t += dt; this.guarda = guarda; this.p = p
    this.m = !p ? 0 : p.fase === 'scende' ? liscio(0.18, 1, t / PIEDE.togli) : p.fase === 'sale' ? 1 - liscio(0.1, 0.86, t / PIEDE.metti) : 1
    this.chino = !p ? 0 : p.fase === 'scende' ? Math.sin(Math.PI * limita(t / PIEDE.togli, 0, 1)) : p.fase === 'sale' ? Math.sin(Math.PI * limita(t / PIEDE.metti, 0, 1)) : p.fase === 'butta' ? 0.9 * Math.sin(Math.PI * limita((t - 0.9) / 1, 0, 1)) : 0
    const primo = this.da === undefined, k = 1 - Math.exp(-dt * 14), vx = primo || !dt ? 0 : (n.x - this.da[0]) / dt, vz = primo || !dt ? 0 : (n.z - this.da[1]) / dt, tanto = Math.hypot(vx, vz) > 9, g = primo || !dt ? 0 : Math.atan2(Math.sin(rotta - o.rotta), Math.cos(rotta - o.rotta)) / dt
    if (!tanto) { o.vx += (vx - o.vx) * k; o.vz += (vz - o.vz) * k; o.w += (limita(g, -6, 6) - o.w) * k } o.manca = o.w * 0.12; o.x = n.x; o.z = n.z; o.rotta = rotta; o.v = Math.min(5.4, Math.hypot(o.vx, o.vz)); if (o.v < 0.1) { o.vx = o.vz = o.v = 0 } this.da = [n.x, n.z]
    if (primo || tanto) this.passi.metti(o); avanzaScarponi(this.finto, dt, o, (i, f, v) => { if (this.m > 0.9) this.orma?.(f.x, f.z, f.r, v) }, cadenza, aTerraPer)
    for (const c of this.lascia) if (c.t < 1) { c.t = Math.min(1, c.t + dt / 0.42); const w = c.t * c.t; c.o.position.lerpVectors(c.da, c.a, w); c.o.quaternion.slerpQuaternions(c.qa, c.qb, c.t) }
  }
  /** Sci i attaccato allo scarpone adesso? */
  attaccato(i) { const p = this.p; return !p || (p.fase === 'scende' ? p.t / PIEDE.togli < SGANCIO[i] : p.fase === 'sale' && p.t / PIEDE.metti > 1 - SGANCIO[1 - i]) }
  inMano() { const p = this.p; return !p || (p.fase === 'scende' ? p.t / PIEDE.togli < ASTE : p.fase === 'sale' && p.t / PIEDE.metti > 0.62) }

  /** Dentro CorpiVeri.posa, quando i 76 numeri della mossa sono pronti: w sono i pesi, SUOLA l'altezza della caviglia di quelle figure. */
  scrivi(X, w, SUOLA) {
    const m = this.m, S = q.identity().slerp(this.S, 1 - m), su = 0.035 * (1 - m)
    for (const i of PUNTI) { a.fromArray(X, i).applyQuaternion(S).toArray(X, i); X[i + 1] += su } for (const i of VERSI) a.fromArray(X, i).applyQuaternion(S).toArray(X, i); for (const i of GIRI) r.fromArray(X, i).normalize().premultiply(S).toArray(X, i)
    if (m <= 0 || this.n.azione?.terra) return
    let scia = 1; for (let i = 1; i < w.length; i++) if (!SCIA.includes(i)) scia -= Math.max(0, w[i]); const mani = m * limita(scia, 0, 1)
    const F = this.F, o = this.o, y = this.n.y, Y = this.Y, B = this.passi.p; o.y = y; o.quota = y; o.t = this.t; o.gira = limita(-o.w * o.v * 0.035, -0.2, 0.2); o.spinta = 30 * this.chino; o.china = 0.42 * this.chino + Math.max(0, y - Math.min(this.h(B[0].x, B[0].z), this.h(B[1].x, B[1].z))) * 1.2; o.testaS = 0; o.testaG = 0
    andatura(F, this.passi, o, this.h); passoScarponi(F, this.finto, o, aTerraPer(o.v))
    // dal corpo di chi gioca (destra +x, avanti -z) a queste figure (sinistra +x, avanti +z)
    const gira = (i, p, dx = 0, dy = 0, dz = 0) => { Y[i] = -p[0] + dx; Y[i + 1] = p[1] + dy; Y[i + 2] = -p[2] + dz }; gira(0, F.a); gira(3, F.su); gira(6, F.fr); a.set(1, 0, F.fr[0] * 0.55).normalize().toArray(Y, 71)
    for (const i of [0, 1]) {
      const l = i ? -1 : 1, M = 9 + i * 3; gira(M, F.m[i]); if (this.chino > 0) { const c = this.chino * (this.p?.fase === 'sale' ? 0.9 : 0.8); a.set(l * 0.2, 0.42, 0.12).sub(b.fromArray(Y, M)).multiplyScalar(c).add(b).toArray(Y, M) }
      a.set(-F.g[i][0], F.g[i][1], -F.g[i][2]).normalize(); const sx = Y[0] + Y[3] * 0.46 + l * 0.19, sy = Y[1] + Y[4] * 0.46, sz = Y[2] + Y[5] * 0.46; Y[15 + i * 3] = (sx + Y[M]) / 2 + a.x * 0.2; Y[16 + i * 3] = (sy + Y[M + 1]) / 2 + a.y * 0.2; Y[17 + i * 3] = (sz + Y[M + 2]) / 2 + a.z * 0.2
      gira(21 + i * 3, F.gi[i], Y[0], Y[1], Y[2]); const Q = F.fissi?.[i]; if (Q) r.set(-Q.x, Q.y, -Q.z, Q.w); else r.identity(); r.normalize().toArray(Y, 33 + i * 4)
      gira(27 + i * 3, F.p[i]); a.set(0, SUOLA - CAVIGLIA, 0).applyQuaternion(r); for (let j = 0; j < 3; j++) Y[27 + i * 3 + j] += a.getComponent(j)
      if (this.chino > 0) Y[28 + i * 3] += 0.07 * m * (1 - m) * 4 * 0.5 // esce dall'attacco verso l'alto
    }
    // si butta: lungo disteso con le mani avanti, poi si rialza passando dalle ginocchia
    const tb = this.p?.fase === 'butta' ? this.p.t : 9, giu = liscio(0.02, 0.26, tb) * (1 - liscio(0.95, 1.7, tb)); if (giu > 0) {
      const volo = Math.sin(Math.PI * limita(tb / 0.34, 0, 1)) * 0.22, va = (i, x, y_, z) => { Y[i] += (x - Y[i]) * giu; Y[i + 1] += (y_ - Y[i + 1]) * giu; Y[i + 2] += (z - Y[i + 2]) * giu }, piede = this.butta ??= new THREE.Quaternion().setFromAxisAngle(a.set(1, 0, 0), 1.25)
      va(0, 0, 0.2 + volo, 0); va(3, 0, 0.16, 0.98); va(6, 0, -0.98, 0.16)
      for (const i of [0, 1]) { const l = i ? -1 : 1; va(9 + i * 3, l * 0.24, 0.13 + volo, 0.98); va(15 + i * 3, l * 0.4, 0.18 + volo, 0.66); va(21 + i * 3, l * 0.12, Y[1] - 0.5, Y[2] - 0.2); r.fromArray(Y, 33 + i * 4).slerp(piede, giu).toArray(Y, 33 + i * 4); a.set(0, SUOLA, 0).applyQuaternion(r); va(27 + i * 3, l * (0.13 + 0.03 * i) + a.x, 0.1 + volo + a.y, -0.78 - 0.08 * i + a.z) }
    }
    // ti è addosso: allunga una mano verso la tua spalla, l'altra segue
    const D = this.guarda, lx = D ? D.x - o.x : 9, lz = D ? D.z - o.z : 9, ld = Math.hypot(lx, lz), cy = Math.cos(this.n.yaw), sy = Math.sin(this.n.yaw), av = lx * sy + lz * cy, sx0 = lx * cy - lz * sy, vuole = this.p?.fase === 'corre' && this.caccia && av > 0.2 ? 1 - liscio(1.5, 2.3, ld) : 0; this.presa = (this.presa ?? 0) + (vuole - (this.presa ?? 0)) * 0.16
    if (this.presa > 0.01) for (const i of [0, 1]) { const l = i ? -1 : 1, M = 9 + i * 3, k = this.presa * (i ? 1 : 0.55), px = Y[0] + Y[3] * 0.46 + l * 0.19, pz = Y[2] + Y[5] * 0.46; a.set(limita(sx0, -0.4, 0.4) + l * 0.13 - px, 1.34 + limita((D.y ?? y) - y, -0.3, 0.3) - (Y[1] + Y[4] * 0.46), av - pz).clampLength(0, 0.5); b.set(px, Y[1] + Y[4] * 0.46, pz).add(a); for (let j = 0; j < 3; j++) Y[M + j] += (b.getComponent(j) - Y[M + j]) * k; Y[15 + i * 3] += ((px + Y[M]) / 2 + l * 0.12 - Y[15 + i * 3]) * k; Y[16 + i * 3] += ((Y[1] + Y[4] * 0.46 + Y[M + 1]) / 2 - 0.16 - Y[16 + i * 3]) * k; Y[17 + i * 3] += ((pz + Y[M + 2]) / 2 - Y[17 + i * 3]) * k }
    const G = this.guarda; let gx = 0, gy = 0; if (G) { const l = Math.hypot(G.x - o.x, G.z - o.z); if (l > 0.3) { gx = Math.atan2(Math.sin(Math.atan2(G.x - o.x, G.z - o.z) - this.n.yaw), Math.cos(Math.atan2(G.x - o.x, G.z - o.z) - this.n.yaw)); gx = Math.abs(gx) > 2.2 ? 0 : limita(gx, -1, 1); gy = limita(((G.y ?? y) - y) / l, -0.4, 0.4) } } this.gx = (this.gx ?? 0) + (gx - (this.gx ?? 0)) * 0.12
    r.setFromEuler(e.set(-gy * 0.7 + 0.25 * this.chino - F.te[0] * 0.006, this.gx, 0, 'YXZ')).toArray(Y, 41)
    const mischia = (i, n, k) => { for (let j = i; j < i + n; j++) X[j] += (Y[j] - X[j]) * k }, giro = (i, k) => { let d = 0; for (let j = 0; j < 4; j++) d += X[i + j] * Y[i + j]; for (let j = 0; j < 4; j++) X[i + j] += (Y[i + j] * (d < 0 ? -1 : 1) - X[i + j]) * k; r.fromArray(X, i).normalize().toArray(X, i) }
    mischia(0, 3, m); mischia(3, 6, mani); mischia(9, 12, mani); mischia(21, 12, m); giro(33, m); giro(37, m); giro(41, mani); mischia(71, 3, m); X[74] *= 1 - m; X[75] *= 1 - m
  }
  /** Dopo la posa: quello che si è sganciato passa alla neve, quello che si riprende torna addosso. */
  vede(o) {
    for (const i of [0, 1]) {
      for (const [L, pezzi, tiene] of [[this.sciGiu, o.sci, this.attaccato(i)], [this.asteGiu, o.aste, this.inMano()]]) {
        const pz = pezzi[i]; if (!tiene && !L[i]) L[i] = this.posaGiu(pz, L === this.asteGiu, i); else if (tiene && L[i]) { this.togli(L[i]); L[i] = 0 } pz.visible &&= tiene
      }
    }
  }
  posaGiu(pz, asta, i) {
    pz.updateWorldMatrix(true, false); const m = new THREE.Mesh(pz.geometry, pz.material ?? materiaGente()); m.castShadow = m.receiveShadow = true; m.userData.condivisa = true; pz.matrixWorld.decompose(m.position, m.quaternion, m.scale); this.M.scena.add(m); const c = { o: m, t: 1 }
    if (asta) { // cade di fianco: la punta resta indietro come sugli sci
      const yaw = this.n.yaw, l = i ? -1 : 1, x = this.n.x + Math.cos(yaw) * 0.42 * l, z = this.n.z - Math.sin(yaw) * 0.42 * l, su = V(Math.sin(yaw - l * 0.13), 0, Math.cos(yaw - l * 0.13)), L = 0.55; c.da = m.position.clone(); c.a = V(x + su.x * L, 0, z + su.z * L); c.a.y = this.h(c.a.x, c.a.z) + 0.03
      const fine = V(x - su.x * L, 0, z - su.z * L); fine.y = this.h(fine.x, fine.z) + 0.03; c.qa = m.quaternion.clone(); c.qb = new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), fine.sub(c.a).normalize()); c.t = 0
    }
    this.lascia.push(c); return c
  }
  togli(c) { c.o.removeFromParent(); this.lascia.splice(this.lascia.indexOf(c), 1) }
  via() { for (const c of this.lascia) c.o.removeFromParent(); this.lascia.length = 0; this.sciGiu = [0, 0]; this.asteGiu = [0, 0]; if (this.n.aPiedi === this) this.n.aPiedi = null }
}
/** Da chiamare per ogni carabiniere prima di vestirlo. */
export function agenteAPiedi(u, dt, d, M, orma, caccia = false) {
  const n = u.f; u.corpo = !!n?.ossuto && n.ossuto.mix >= 1 && !(u.ronda && !u.ronda.finita); if (!n || u.terra) return
  if (u.piede && !n.aPiedi) { n.aPiedi = new PassoAgente(M, n, orma); n.aPiedi.posa(n, u.x, u.z, u.yaw) } else if (!u.piede && n.aPiedi) return n.aPiedi.via()
  if (n.aPiedi) { const c = n.aPiedi; c.caccia = caccia; n.x = u.x; n.z = u.z; n.yaw = u.yaw; n.y = M.altezza(u.x, u.z); c.passo(dt, u.piede, d) }
}
