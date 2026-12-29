// La neve che si alza negli eventi grossi: il tonfo di una cassa, un telo che si affloscia, gli sci di un aereo, l'aria di un'elica, un cesto che tocca terra.
// Sono le stesse nuvole della polvere degli sci (spruzzi.js), con un loro serbatoio: qui servono grandi e durano di più. Finché non succede niente non esistono.
import * as THREE from 'three'
import { GRANELLO, NUVOLA, Spruzzi, VELO } from './spruzzi.js'
import { SOLE } from './mondo.js'
import { perLivello } from './qualita.js'
import { cuci, di, maglia, n, pezzo } from './aereo-materia.js'
const { PI, sin, cos, min, max, hypot, floor } = Math
export const POLVERE = { quante: 1500, k: 1, lontano: 520 }
perLivello(POLVERE, { leggera: { k: 0.4, lontano: 260 }, media: { k: 0.7, lontano: 400 }, ultra: { k: 1.3, lontano: 700 } })

export class Nuvole {
  constructor(scena, M, caso = Math.random) { Object.assign(this, { scena, M, caso, fatte: 0, occhio: new THREE.Vector3() }) }
  get sp() { if (!this.s) { this.s = new Spruzzi(this.scena, this.M.volta?.material?.uniforms?.uSole?.value ?? SOLE, POLVERE.quante); this.s.m.visible = false; this.s.eroe.set(0, -1e6, 0) } return this.s }
  /** Quante particelle valgono la pena da qui: lontano poche e grosse, oltre il limite nessuna. */
  quante(v, x, z) { const D = hypot(x - this.occhio.x, z - this.occhio.z); if (D > POLVERE.lontano) return 0; const q = v * POLVERE.k * (1 - 0.6 * D / POLVERE.lontano); return floor(q) + (this.caso() < q % 1 ? 1 : 0) }
  una(tipo, x, y, z, vx, vy, vz, dim, suolo, forza = 1, svelta = 1) { this.fatte++; this.sp.lancia(x, y, z, vx, vy, vz, dim, tipo, suolo, forza, svelta) }
  /** Qualcosa di pesante cade nella neve: una corona di zolle che schizza bassa, una colonna in mezzo e un velo che resta per aria. */
  tonfo(x, y, z, r = 0.6, forza = 1, vx = 0, vz = 0) {
    const c = this.caso; for (let i = this.quante(46 * forza, x, z); i--;) { const a = c() * 2 * PI, v = (2.2 + 3.4 * c()) * forza; this.una(NUVOLA, x + r * sin(a), y + 0.12, z + r * cos(a), sin(a) * v + vx * 0.4, (0.7 + 2.1 * c()) * forza, cos(a) * v + vz * 0.4, 0.22 + 0.3 * c() * r, y - 0.05, 0.95, 0.55) }
    for (let i = this.quante(80 * forza, x, z); i--;) { const a = c() * 2 * PI, v = (1.5 + 4.5 * c()) * forza; this.una(GRANELLO, x + r * sin(a), y + 0.1, z + r * cos(a), sin(a) * v, (2 + 4 * c()) * forza, cos(a) * v, 0.016 + 0.03 * c() ** 2, y - 0.05) }
    for (let i = this.quante(12 * forza, x, z); i--;) { const a = c() * 2 * PI; this.una(VELO, x + r * sin(a), y + 0.3 + 0.8 * c(), z + r * cos(a), sin(a) * 1.4, 0.5 * c(), cos(a) * 1.4, 0.8 + 0.8 * c(), y, 0.8, 0.8) }
  }
  /** Una riga di neve che viene spinta via: l'orlo di un telo che si posa, un cesto che striscia. (dx, dz) è dove va. */
  striscio(x, y, z, dx, dz, largo, quante) { const c = this.caso; for (let i = this.quante(quante, x, z); i--;) { const u = (c() - 0.5) * largo, l = hypot(dx, dz) || 1; this.una(i % 3 ? NUVOLA : VELO, x + dz / l * u, y + 0.08, z - dx / l * u, dx * (0.5 + 0.6 * c()), 0.35 + 0.7 * c(), dz * (0.5 + 0.6 * c()), 0.2 + 0.25 * c(), y - 0.05, 0.8, 0.6) } }
  /** Uno sci largo che corre: due ali di neve ai lati e la nuvola che resta dietro. vx, vz: la sua velocità. */
  sci(x, y, z, vx, vz, dt, forza = 1) {
    const c = this.caso, v = hypot(vx, vz); if (v < 1) return; const fx = vx / v, fz = vz / v, k = min(1.4, v / 16) * forza
    for (let i = this.quante(150 * k * dt, x, z); i--;) { const l = c() < 0.5 ? -1 : 1, s = (1.2 + 3.2 * c()) * k, i0 = c() * v * dt; this.una(NUVOLA, x + fz * l * 0.2 - fx * i0, y + 0.08, z - fx * l * 0.2 - fz * i0, fz * l * s + vx * 0.32, (0.7 + 2.4 * c()) * k, -fx * l * s + vz * 0.32, 0.26 + 0.42 * c(), y - 0.05, 1, 0.42) }
    for (let i = this.quante(210 * k * dt, x, z); i--;) { const l = c() < 0.5 ? -1 : 1, s = (2 + 4 * c()) * k; this.una(GRANELLO, x + fz * l * 0.18, y + 0.05, z - fx * l * 0.18, fz * l * s + vx * 0.5, (1.4 + 3 * c()) * k, -fx * l * s + vz * 0.5, 0.014 + 0.026 * c() ** 2, y - 0.05) }
  }
  /** L'aria dell'elica che solleva la neve dietro la coda: più gas, più nuvola. (fx, fz): dove guarda il muso. */
  elica(x, z, fx, fz, dt, gas, quota) {
    const c = this.caso; for (let i = this.quante(120 * gas * dt, x, z); i--;) { const giu = 1 + 7 * c(), l = (c() - 0.5) * (1.4 + giu * 0.5), px = x - fx * giu + fz * l, pz = z - fz * giu - fx * l, y = quota(px, pz), v = (4 + 9 * c()) * gas; this.una(c() < 0.72 ? NUVOLA : VELO, px, y + 0.15, pz, -fx * v + fz * l * 1.3, (0.8 + 2.2 * c()) * gas, -fz * v - fx * l * 1.3, 0.34 + 0.55 * c(), y - 0.05, 0.9, 0.38) }
  }
  passo(dt, camera) { const o = this.occhio.copy(camera.position), s = this.s; if (!s) return; if (s.vivi) s.aggiorna(dt, o); s.m.visible = s.g.instanceCount > 0 && s.vivi > 0 }
}

/** Un solco nella neve fresca: il fondo pressato e i due bordi alzati e un po' mangiati, che prendono la luce. Cresce mentre qualcosa passa. */
const S = [[-0.40, -0.03], [-0.27, 0.075], [-0.17, 0.014], [0, 0.010], [0.17, 0.014], [0.27, 0.075], [0.40, -0.03]], NS = S.length
export class Solco {
  constructor(scena, sezioni = 420, largo = 1) {
    const N = sezioni * NS, g = this.g = new THREE.BufferGeometry(), I = []; this.max = sezioni; this.largo = largo; this.n = 0; this.pezzi = []
    for (let i = 0; i + 1 < sezioni; i++) for (let j = 0; j + 1 < NS; j++) { const a = i * NS + j; I.push(a, a + NS, a + 1, a + 1, a + NS, a + NS + 1) }
    const G = new Float32Array(N * 4), C = new Float32Array(N * 4), campione = campioneNeve(); for (let i = 0; i < N; i++) { const fondo = abs3(S[i % NS][0]) < 0.2; G[i * 4] = S[i % NS][0]; G[i * 4 + 1] = floor(i / NS) * 0.4; G[i * 4 + 2] = campione.so; C.set(fondo ? [0.70, 0.79, 0.93, 0] : [0.90, 0.94, 1, 0], i * 4) }
    for (const [k, a, z] of [['position', new Float32Array(N * 3), 3], ['normal', new Float32Array(N * 3), 3], ['color', C, 4], ['grana', G, 4], ['vento', new Float32Array(N * 4), 4], ['uv', campione.uv(N), 2]]) g.setAttribute(k, new THREE.BufferAttribute(a, z))
    g.setIndex(I); g.setDrawRange(0, 0); this.m = maglia(g); this.m.castShadow = false; this.m.frustumCulled = false; scena.add(this.m)
  }
  /** Un'altra sezione in (x, z), andando verso (dx, dz). stacca: qui il solco ricomincia. */
  metti(x, z, dx, dz, quota, stacca = false) {
    if (this.n >= this.max) return; const l = hypot(dx, dz) || 1, fx = dx / l, fz = dz / l, P = this.g.attributes.position, N = this.g.attributes.normal, o = this.n * NS, mangia = 0.72 + 0.28 * sin(this.n * 2.3) * sin(this.n * 0.71)
    for (let j = 0; j < NS; j++) { const u = S[j][0] * this.largo, px = x + fz * u, pz = z - fx * u, e = 0.3; P.setXYZ(o + j, px, quota(px, pz) + S[j][1] * (S[j][1] > 0.05 ? mangia : 1) * this.largo * (stacca || !this.n ? 0.05 : 1), pz); const w = j === 1 ? -0.1 : j === 5 ? 0.1 : j === 0 ? -0.5 : j === 6 ? 0.5 : j === 2 ? 0.55 : j === 4 ? -0.55 : 0, nx = quota(px - e, pz) - quota(px + e, pz) + fz * w * 2 * e, nz = quota(px, pz - e) - quota(px, pz + e) - fx * w * 2 * e, m = hypot(nx, 2 * e, nz); N.setXYZ(o + j, nx / m, 2 * e / m, nz / m) }
    if (stacca && this.n) { const I = this.g.index, k = (this.n - 1) * (NS - 1) * 6; for (let i = 0; i < (NS - 1) * 6; i++) I.setX(k + i, 0); I.needsUpdate = true }
    this.n++; P.needsUpdate = N.needsUpdate = true; this.g.setDrawRange(0, max(0, this.n - 1) * (NS - 1) * 6)
  }
  togli() { this.m.removeFromParent(); this.g.dispose() }
}
const abs3 = Math.abs
/** Il numero della sostanza neve e il bianco delle stampe, presi da una maglia fatta come tutte le altre. */
const campioneNeve = () => { di('neve'); const g = cuci([pezzo(new THREE.PlaneGeometry(1, 1), '#ffffff')]), U = g.attributes.uv.array; return { so: g.attributes.grana.array[2], uv: (N) => { const A = new Float32Array(N * 2); for (let i = 0; i < N; i++) { A[i * 2] = U[0]; A[i * 2 + 1] = U[1] } return A } } }
/** La neve spinta via da una cosa pesante: un orlo a zolle attorno a un rettangolo largo a, lungo b. */
export function orlo(a, b, alto = 0.2, seme = 1) {
  di('neve'); const g = new THREE.TorusGeometry(1, 1, n(18, 8), n(120, 36)), P = g.attributes.position, r = (v) => { const q = sin(v * 91.7 + seme * 13.1) * 43758.5; return q - floor(q) }, onda = (t) => { let s = 0; for (let k = 1; k < 8; k++) s += sin(t * k * 2 + 6.28 * r(k)) / k; return s * 0.28 }
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), t = Math.atan2(y, x), e = hypot(x, y) - 1, c = cos(t), s = sin(t), q = 1 / max(Math.abs(c) / a, Math.abs(s) / b) * 0.5, L = q * 0.8 + 0.2 * hypot(a, b) / 2, gonfia = 0.75 + 0.5 * onda(t) + 0.10 * sin(t * 31 + e * 9) * sin(t * 17 + 2), R = L + 0.10 + e * 0.27 * gonfia + 0.12; P.setXYZ(i, R * c, max(-0.12, z * alto * gonfia * (1 - 0.35 * e) - 0.02), R * s) }
  g.computeVertexNormals(); return cuci([pezzo(g, '#e9f0fb')])
}
