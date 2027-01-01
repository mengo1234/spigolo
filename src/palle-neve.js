// Le palle di neve vere: nasce in mano (la neve arriva, le mani la pigiano, prende forma), vola perdendo farina e si spacca dove batte;
// quella grande rotola con la pendenza, scava il suo canale, si porta via la neve che trova e per questo cresce, finché non si sfascia.
// La neve spostata è quella di solchi.js, impronta.js, zolle.js e spruzzi.js: qui ci sono solo la forma e i conti.
import * as THREE from 'three'
import { limita } from './corpo.js'
import { Solchi } from './solchi.js'
import { materiaZolle, pezzo, ZOLLE } from './zolle.js'
import { GRANELLO, NUVOLA } from './spruzzi.js'

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), P = V(), S = V(), A = V(), M = new THREE.Matrix4(), PI2 = Math.PI * 2
const tra = (a, b) => a + Math.random() * (b - a), liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const caso = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v) }
let materia; export const materiaNeve = () => (materia ??= materiaZolle())

/** Superficie chiusa da una funzione (longitudine 0..1, latitudine 0..1) → [x, y, z]; le normali vengono dalla forma. */
function guscio(nu, nv, f) {
  const p = new Float32Array((nu + 1) * (nv + 1) * 3), I = []; let k = 0
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = f((i % nu) / nu, j / nv); p[k++] = q[0]; p[k++] = q[1]; p[k++] = q[2] }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, b, a + 1, a + 1, b, b + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(I); g.computeVertexNormals()
  { const i = (nv >> 1) * (nu + 1) + (nu >> 2), q = g.attributes.normal; if (q.getX(i) * p[i * 3] + q.getY(i) * p[i * 3 + 1] + q.getZ(i) * p[i * 3 + 2] < 0) { const I2 = g.index.array; for (let k = 0; k < I2.length; k += 3) { const t = I2[k]; I2[k] = I2[k + 1]; I2[k + 1] = t } g.computeVertexNormals() } } // le facce guardano fuori
  const n = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu; P.fromBufferAttribute(n, a).add(S.fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, P.x, P.y, P.z); n.setXYZ(b, P.x, P.y, P.z) } // niente cucitura
  return g
}
/** Pigiata con le mani, raggio 1: le conche dei palmi, le dita, la crosta sbriciolata. */
export function pallaPigiata(fine = 1) {
  return guscio(Math.round(40 * fine), Math.round(26 * fine), (u, v) => {
    const a = u * PI2, t = v * Math.PI, x = Math.cos(a) * Math.sin(t), y = Math.cos(t), z = Math.sin(a) * Math.sin(t)
    let r = 1 + 0.05 * Math.sin(x * 3.1 + 1) * Math.sin(y * 2.7 + z * 2.3) + 0.03 * Math.sin(x * 9 + y * 6) * Math.sin(z * 8 - y * 5) + 0.016 * Math.sin(x * 21 + z * 17) * Math.sin(y * 19 + x * 8)
    for (const [cx, cy, cz, l, f] of [[0.7, 0.5, 0.5, 0.5, 0.07], [-0.7, -0.35, 0.62, 0.55, 0.08], [0.1, 0.8, -0.6, 0.3, 0.05], [0.42, 0.7, -0.58, 0.26, 0.05], [-0.25, 0.75, -0.62, 0.26, 0.045]]) r -= f * Math.exp(-((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) / (l * l * 0.5))
    return [x * r, y * r, z * r]
  })
}
/** Rotolata: una botte tonda fatta di strati arrotolati attorno all'asse x, sbrecciati sul bordo, con la spirale sui due fianchi. */
function rotolone() {
  return guscio(96, 64, (u, v) => {
    const a = u * PI2, t = v * Math.PI, c = Math.cos(t), s = Math.sin(t), giri = a / PI2, f = Math.sign(c) * Math.abs(c) ** 0.82, R = s ** 0.72
    const strato = ((giri + 0.12 * Math.sin(c * 5)) * 3 % 1 + 1) % 1, gradino = (0.075 * strato - 0.075 * liscio(0.9, 1, strato) * strato) * R // il lembo dell'ultimo giro
    const spira = 0.05 * Math.sin((R * 5.5 - giri) * PI2) * liscio(0.55, 0.95, Math.abs(c)) * liscio(0.05, 0.3, R)
    const y = Math.cos(a), z = Math.sin(a), g = 0.045 * Math.sin(y * 4 + c * 5) * Math.sin(z * 4.4 - c * 3) + 0.028 * Math.sin(y * 11 + c * 9) * Math.sin(z * 10 + 1) + 0.014 * Math.sin(y * 23 - c * 19) * Math.sin(z * 21 + c * 13), calmo = liscio(0.02, 0.4, R)
    const r = R * (0.95 + gradino + g); return [f * 0.86 * (1 + g * calmo) + Math.sign(c) * spira, y * r, z * r]
  })
}
/** Rametti e aghi raccolti per strada: spuntano dagli strati. */
function rametti() {
  const p = [], c = [], I = []; const col = new THREE.Color()
  for (let k = 0; k < 16; k++) {
    const a = caso(k) * PI2, x = (caso(k, 2) - 0.5) * 1.3, R = Math.sqrt(Math.max(0.1, 1 - x * x * 1.1)) * 0.95, da = V(x, Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9), v = V(caso(k, 3) - 0.5, Math.cos(a + 1.1 * (caso(k, 4) - 0.2)), Math.sin(a + 1.1 * (caso(k, 4) - 0.2))).normalize(), l = 0.1 + 0.15 * caso(k, 5), g = 0.008 + 0.007 * caso(k, 6), n = V(1, 0.3, 0).cross(v).normalize(), b = v.clone().cross(n); col.set(k % 3 ? '#4a3422' : '#2f4a2c')
    const i0 = p.length / 3; for (const [e, q] of [[0, 1], [1, 0.35]]) for (let j = 0; j < 4; j++) { const w = j / 4 * PI2, o = da.clone().addScaledVector(v, l * e).addScaledVector(n, Math.cos(w) * g * q).addScaledVector(b, Math.sin(w) * g * q); p.push(o.x, o.y, o.z); c.push(col.r, col.g, col.b) }
    for (let j = 0; j < 4; j++) { const m = (j + 1) % 4; I.push(i0 + j, i0 + 4 + j, i0 + m, i0 + m, i0 + 4 + j, i0 + 4 + m) }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(I); g.computeVertexNormals(); return g
}

const NASCE = 0.95 // secondi per farne una da zero; le altre si pigiano più in fretta
export const RAGGIO = 0.074

/** Quella che hai in mano. Sta appesa al corpo, così non trema: `posto` è la matrice della presa. */
export class PallaInMano {
  constructor() {
    this.g = new THREE.Group(); this.m = new THREE.Mesh(pallaPigiata(), materiaNeve()); this.m.castShadow = this.m.receiveShadow = true; this.g.add(this.m)
    this.n = 34; this.grani = new THREE.InstancedMesh(pezzo(5, ZOLLE.piccole, 13), materiaZolle({ sforma: 0.34 }), this.n); this.grani.frustumCulled = false; this.grani.count = 0; this.g.add(this.grani); this.da = Array.from({ length: this.n }, (_, i) => ({ p: V(), t0: caso(i) * 0.5, r: 0.006 + 0.012 * caso(i, 1) ** 2, giro: caso(i, 2) * 6 })); this.t = 9; this.k = 0
  }
  /** Comincia: da dove arriva la neve, nel verso della mano (metri). svelta: se ne hai appena tirata una. */
  nasci(svelta = false, da = null) { this.t = svelta && !da ? -0.5 : 0 /* la prossima arriva in mano a braccio tornato, non durante il lancio */; this.dura = svelta ? 0.5 : NASCE; for (const q of this.da) { const a = Math.random() * PI2; if (da) q.p.copy(da).add(P.set(tra(-0.3, 0.3), tra(-0.35, 0.35), tra(-0.3, 0.3))); else q.p.set(Math.cos(a) * tra(0.1, 0.28), tra(-0.5, -0.12), Math.sin(a) * tra(0.1, 0.28)) } }
  get pronta() { return this.t >= this.dura * 0.8 }
  /** Quanto le mani si stringono adesso, 0..1: serve anche alle braccia. */
  get stretta() { const u = this.t / this.dura; return u > 1 || u < 0 ? 0 : Math.max(0, Math.sin((u * 3 - 0.35) * PI2)) * liscio(0.12, 0.3, u) }
  passo(dt, r = RAGGIO) {
    if (this.t > 4) { this.m.visible = true; this.m.scale.setScalar(r); return } const u = (this.t += dt) / this.dura; this.m.visible = u > 0; if (u <= 0) { this.grani.count = 0; this.grani.visible = false; return } const s = this.stretta, k = r * (0.2 + 0.8 * liscio(0.05, 0.92, u) + 0.05 * Math.sin(Math.min(1, u) * Math.PI))
    this.m.scale.set(k * (1 + 0.09 * s), k * (1 - 0.16 * s), k * (1 + 0.09 * s)); this.m.rotation.set(Math.floor(u * 3) * 1.3 + 0.5 * s, u * 2.2, 0); let c = 0 // fra una stretta e l'altra la si gira
    for (const q of this.da) {
      const w = (u - q.t0) / 0.42; if (w <= 0 || w >= 1) continue; const e = w * w * (3 - 2 * w), a = q.giro + w * 5, l = (1 - e) * 0.05
      P.copy(q.p).multiplyScalar(1 - e); P.x += Math.cos(a) * l; P.z += Math.sin(a) * l; P.y += Math.sin(w * Math.PI) * 0.06; Q.setFromEuler(new THREE.Euler(a, a * 1.3, 0)); M.compose(P, Q, S.setScalar(q.r * (1 - 0.35 * e))); this.grani.setMatrixAt(c++, M)
    }
    this.grani.count = c; this.grani.visible = c > 0; if (c) this.grani.instanceMatrix.needsUpdate = true
  }
}

/** Il rotolone. Si crea la prima volta che serve. */
export class Rotolone {
  constructor(mondo, scena, altezza) {
    Object.assign(this, { mondo, scena, altezza, q: new THREE.Quaternion(), dove: {}, attivo: false })
    this.g = new THREE.Group(); this.m = new THREE.Mesh(rotolone(), materiaNeve()); this.piccola = new THREE.Mesh(pallaPigiata(), this.m.material); this.legni = new THREE.Mesh(rametti(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }))
    for (const o of [this.m, this.piccola, this.legni]) { o.castShadow = o.receiveShadow = true; o.renderOrder = -29; o.userData.senzaPiede = true; this.g.add(o) } // subito dopo il canale: la parte che affonda si vede
    this.g.visible = false; scena.add(this.g)
    const fx = mondo.fx, quota = fx?.solchi?.quota ?? altezza; this.quota = quota
    if (mondo.matNeve) this.solco = new Solchi(scena, mondo.matNeve, quota, (x, z) => mondo.piste.vicina(x, z, this.dove).margine, 420)
  }
  fresca(x, z) { return this.mondo.piste ? liscio(0.4, 3, -this.mondo.piste.vicina(x, z, this.dove).margine) : 0 }
  /** b: { x, y, z, rotta, v, r }. Da qui in poi b la muove passo(). */
  parti(b) { this.attivo = true; this.solco?.azzera(); this.q.identity(); this.g.visible = true; Object.assign(b, { rotola: true, vy: b.vy ?? 0, aria: true, strada: 0 }) }
  /** Un fotogramma. Torna false quando si è sfasciata da sola. */
  passo(b, dt, pista) {
    const h = this.quota, fx = this.mondo.fx, fr = this.fresca(b.x, b.z), g = 9.8, e = Math.max(0.5, b.r), sx = Math.sin(b.rotta), sz = -Math.cos(b.rotta)
    if (pista) { let a = Math.atan2(pista.tx, -pista.tz); if (Math.cos(a - b.rotta) < 0) a += Math.PI; b.rotta += Math.atan2(Math.sin(a - b.rotta), Math.cos(a - b.rotta)) * Math.min(1, dt * 0.55) }
    // anche la discesa più ripida la tira, come un sasso
    const gx = (h(b.x + e, b.z) - h(b.x - e, b.z)) / (2 * e), gz = (h(b.x, b.z + e) - h(b.x, b.z - e)) / (2 * e), lungo = gx * sx + gz * sz, lato = gx * sz * -1 + gz * sx, affonda = Math.min(b.r * 0.42, (0.035 + 0.26 * fr) * Math.sqrt(b.r / 0.8) + 0.02)
    b.vx = sx * b.v; b.vz = sz * b.v; b.x += b.vx * dt; b.z += b.vz * dt; const terra = h(b.x, b.z)
    b.vy -= g * dt; b.y += b.vy * dt; const appoggio = terra + b.r * 0.95 - affonda, sotto = b.y < appoggio
    if (sotto) {
      const colpo = b.vy - lungo * b.v; b.y = appoggio; if (colpo < -3 && b.r > 0.3) { this.botto(b, -colpo); b.colpo = -colpo } b.vy = Math.max(lungo * b.v, colpo < -3 ? lungo * b.v - colpo * 0.18 : -99)
      // una palla piena che rotola: 5/7 della spinta della pendenza; la frena la neve che apre davanti e, veloce, l'aria
      b.v += (-lungo * g * 5 / 7 - (0.5 + 2.6 * fr) * affonda / b.r * 2.2 - 0.0042 * b.v * b.v / (0.5 + b.r)) * dt; b.v = limita(b.v, 0, 27); b.rotta -= limita(lato * g * 0.3 / Math.max(5, b.v), -0.6, 0.6) * dt
      // ogni giro si arrotola addosso uno strato: l'area cresce con la strada fatta
      const ds = b.v * dt; b.strada += ds; b.r = Math.min(1.75, Math.sqrt(b.r * b.r + (0.062 + 0.15 * fr) * ds / Math.PI))
      if (this.solco) this.solco.segui({ x: b.x, z: b.z, dx: sx, dz: sz, prof: affonda, mezzo: 0, largo: b.r * 0.52, orlo: 0.03 + b.r * (0.07 + 0.1 * fr), fuori: 0, rotta: 0.55 + 0.35 * fr, mucchio: Math.min(0.3, b.r * (0.08 + 0.2 * fr)), davanti: Math.max(0.12, b.r * 0.55) })
      this.sporca(b, dt, fr, sx, sz, terra)
    } else this.solco?.azzera()
    b.a = (b.a ?? 0) + b.v * dt / b.r; Q2.setFromAxisAngle(A.set(1, 0, 0), -b.a); Q.setFromAxisAngle(A.set(0, 1, 0), -b.rotta).multiply(Q2)
    const k = liscio(0.3, 0.62, b.r), L = this.g; L.position.set(b.x, b.y, b.z); L.quaternion.copy(Q); L.scale.setScalar(b.r); this.piccola.visible = k < 1; this.m.visible = k > 0; this.m.scale.setScalar(0.72 + 0.28 * k); this.piccola.scale.setScalar(1 - 0.12 * k); this.legni.visible = b.r > 0.55; this.legni.scale.setScalar(liscio(0.5, 1, b.r) * 0.35 + 0.65)
    return b.t < 14 && (b.v > 1.4 || b.t < 1.5)
  }
  /** La neve che si alza ai fianchi e quella che la palla lascia cadere dietro. */
  sporca(b, dt, fr, sx, sz, y) {
    const fx = this.mondo.fx; if (!fx) return; const quota = fx.zolle.usa / 340, n = (s) => Math.floor(s * dt * Math.max(0.35, Math.min(1, quota)) + Math.random()), px = -sz, pz = sx, forza = limita(b.v / 14, 0.2, 1.4)
    for (let i = n(60 + 190 * b.r * forza); i > 0; i--) { const l = Math.random() < 0.5 ? -1 : 1, d = b.r * tra(0.35, 0.62), v = tra(0.8, 3.4) * forza; fx.sp.lancia(b.x + px * l * d + sx * b.r * tra(-0.1, 0.6), y + 0.03, b.z + pz * l * d + sz * b.r * tra(-0.1, 0.6), px * l * v + b.vx * tra(0.2, 0.55), tra(0.6, 2.7) * forza, pz * l * v + b.vz * tra(0.2, 0.55), tra(0.008, 0.028), GRANELLO, y - 0.05) }
    for (let i = n((8 + 26 * b.r) * (0.5 + fr) * forza); i > 0; i--) { const l = tra(-1, 1); fx.sp.lancia(b.x + px * l * b.r * 0.6 - sx * b.r * 0.4, y + 0.12, b.z + pz * l * b.r * 0.6 - sz * b.r * 0.4, b.vx * 0.32 + px * l, tra(0.4, 1.3), b.vz * 0.32 + pz * l, tra(0.16, 0.34) * (0.5 + b.r * 0.7), NUVOLA, y - 0.1, 0.55 + 0.35 * fr, 0.8) }
    if (b.r > 0.35) for (let i = n(5 + 8 * b.r * forza); i > 0; i--) { const l = Math.random() < 0.5 ? -1 : 1, v = tra(0.6, 2.6); fx.zolle.lancia(b.x + px * l * b.r * 0.6, y + 0.1, b.z + pz * l * b.r * 0.6, px * l * v + b.vx * 0.5, tra(0.8, 2.6), pz * l * v + b.vz * 0.5, tra(0.02, 0.05 + 0.05 * b.r), 8) }
  }
  botto(b, v) { const fx = this.mondo.fx; if (!fx) return; const y = b.y - b.r * 0.9; for (let k = 0; k < 14 * b.r + 6; k++) { const a = Math.random() * PI2, r = tra(1, 3.5); fx.sp.lancia(b.x + Math.cos(a) * b.r * 0.6, y, b.z + Math.sin(a) * b.r * 0.6, Math.cos(a) * r + b.vx * 0.5, tra(0.5, 2) * Math.min(1.6, v / 5), Math.sin(a) * r + b.vz * 0.5, k % 3 ? tra(0.01, 0.03) : tra(0.2, 0.45), k % 3 ? GRANELLO : NUVOLA, y - 0.1, 0.8) } }
  /** Si sfascia: blocchi che continuano a rotolare, schegge e una nuvola larga. */
  rompi(b) {
    this.attivo = false; this.g.visible = false; this.solco?.azzera(); const fx = this.mondo.fx; if (!fx) return; const R = b.r, y = b.y
    for (let k = 0, n = Math.round(9 + 13 * R); k < n; k++) { const a = Math.random() * PI2, u = tra(-0.7, 0.9), l = Math.sqrt(1 - u * u) * R * 0.6, v = tra(0.8, 3.6); fx.zolle.lancia(b.x + Math.cos(a) * l, y + u * R * 0.6, b.z + Math.sin(a) * l, Math.cos(a) * v + b.vx * tra(0.25, 0.8), tra(0.6, 3.4), Math.sin(a) * v + b.vz * tra(0.25, 0.8), R * tra(0.09, 0.34), 16) }
    for (let k = 0; k < 46; k++) { const a = Math.random() * PI2, v = tra(1, 6); fx.zolle.lancia(b.x + Math.cos(a) * R * 0.4, y + tra(-0.4, 0.6) * R, b.z + Math.sin(a) * R * 0.4, Math.cos(a) * v + b.vx * 0.5, tra(0.8, 4.6), Math.sin(a) * v + b.vz * 0.5, tra(0.015, 0.06), 9) }
    schianto(fx, b.x, y, b.z, b.vx, b.vz, 1.2 + R)
  }
}

/** La nuvola di una palla che si spacca. f: 1 una palla da mano, 2–3 il rotolone. */
export function schianto(fx, x, y, z, vx = 0, vz = 0, f = 1, vy = 0) {
  const n = Math.round(30 * f)
  for (let k = 0; k < n; k++) { const a = Math.random() * PI2, r = tra(0.4, 3.6) * Math.sqrt(f); fx.sp.lancia(x, y, z, Math.cos(a) * r + vx * 0.18, tra(-0.4, 2.8) * Math.sqrt(f) + vy * 0.1, Math.sin(a) * r + vz * 0.18, tra(0.006, 0.024) * (0.8 + 0.2 * f), GRANELLO, y - 3) }
  for (let k = 0; k < 7 * f; k++) { const a = Math.random() * PI2, r = tra(0.2, 1.3) * f; fx.sp.lancia(x + Math.cos(a) * 0.1 * f, y, z + Math.sin(a) * 0.1 * f, Math.cos(a) * r + vx * 0.12, tra(0, 1) * f, Math.sin(a) * r + vz * 0.12, tra(0.14, 0.32) * (0.55 + 0.45 * f), NUVOLA, y - 3, 0.75, 0.9) }
  if (f < 1.6) for (let k = 0; k < 7; k++) { const a = Math.random() * PI2, r = tra(0.5, 2.6); fx.zolle.lancia(x, y, z, Math.cos(a) * r + vx * 0.16, tra(0.2, 2.2), Math.sin(a) * r + vz * 0.16, tra(0.009, 0.03), 7) }
}
/** Dove batte sulla neve resta il buco, con i suoi orli. */
export function buco(fx, x, z, vx, vz, r = 0.08, fresca = 0) {
  const I = fx.impronta; if (!I) return; const y = I.quota(x, z), l = Math.hypot(vx, vz) || 1, d = r * 1.4; I.premi(x - vx / l * d, y + r * 0.45, z - vz / l * d, x + vx / l * d * 0.6, y - r * (0.1 + 1.2 * fresca), z + vz / l * d * 0.6, r * 1.15, 0.01, 0.08 + 0.4 * fresca); I.aggiorna()
}

/** L'urlo dello yeti: la neve si alza davvero in un anello che corre fuori, si arriccia e ricade a zolle. */
export class Fronte {
  constructor(scena, altezza, n = 120) {
    Object.assign(this, { altezza, n, t: 9 }); this.prof = [[-1.5, 0], [-0.95, 0.12], [-0.5, 0.42], [-0.12, 0.85], [0.22, 1], [0.42, 0.8], [0.36, 0.45], [0.42, 0]]; const m = this.prof.length, I = []
    for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = ((i + 1) % n) * m + j; I.push(a, a + 1, b, b, a + 1, b + 1) }
    const g = this.g = new THREE.BufferGeometry(); this.P = new THREE.BufferAttribute(new Float32Array(n * m * 3), 3).setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', this.P); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * m * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(I)
    const mat = materiaZolle(); mat.side = THREE.DoubleSide; this.m = new THREE.Mesh(g, mat); this.m.castShadow = this.m.receiveShadow = true; this.m.frustumCulled = false; this.m.visible = false; this.m.userData.senzaPiede = true; scena.add(this.m)
  }
  via(x, z, raggio = 27) { Object.assign(this, { x, z, raggio, t: 0, r: 0 }); this.y = this.altezza(x, z); this.m.position.set(x, this.y, z); this.m.visible = true }
  passo(dt, fx) {
    if (!this.m.visible) return false; this.t += dt; const u = this.t / 1.05; if (u >= 1) { this.m.visible = false; return false }
    const r = this.r = this.raggio * u ** 0.72, alto = 1.5 * Math.sin(Math.min(1, u * 1.15 + 0.06) * Math.PI) ** 0.7 * (1 - 0.35 * u), p = this.P.array, n = this.n, m = this.prof.length; let k = 0
    for (let i = 0; i < n; i++) {
      const a = i / n * PI2, c = Math.cos(a), s = Math.sin(a), rug = 0.72 + 0.3 * Math.sin(a * 7 + this.t * 3) * Math.sin(a * 11 + 1) + 0.28 * caso(i, 4) + 0.12 * Math.sin(a * 31), h = alto * rug, piede = this.altezza(this.x + c * r, this.z + s * r)
      for (let j = 0; j < m; j++) { const [l, v] = this.prof[j], R = Math.max(0.05, r + l * (0.6 + 0.6 * h) + 0.12 * (caso(i, j) - 0.5)); p[k++] = c * R; p[k++] = piede - this.y + (v ? v * h : -0.12); p[k++] = s * R }
    }
    this.P.needsUpdate = true; this.g.computeVertexNormals()
    if (fx) { const q = Math.min(1, fx.zolle.usa / 340); for (let i = Math.floor(300 * q * dt + Math.random()); i > 0; i--) { const a = Math.random() * PI2, c = Math.cos(a), s = Math.sin(a), X = this.x + c * r, Z = this.z + s * r, Y = this.altezza(X, Z) + alto * 0.8, v = 9 * (1 - 0.6 * u); if (i % 5 === 0) fx.zolle.lancia(X, Y, Z, c * v, tra(0.6, 3), s * v, tra(0.02, 0.09), 8); else fx.sp.lancia(X, Y, Z, c * v * tra(0.6, 1.2), tra(0.6, 3.4), s * v * tra(0.6, 1.2), i % 3 ? tra(0.012, 0.035) : tra(0.3, 0.7), i % 3 ? GRANELLO : NUVOLA, Y - 2, 0.8) } }
    return true
  }
}
