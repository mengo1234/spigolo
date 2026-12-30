// Le penne che un uccello colpito perde: volano via nel verso del colpo, scendono dondolando e restano sulla neve, finché altre ne prendono il posto.
import * as THREE from 'three'

const QUANTE = 56, fra = (a, b) => a + Math.random() * (b - a)
/** Una penna lunga 1 lungo z: vessillo più largo da una parte, curvo, col rachide chiaro. */
function penna() {
  const P = [], C = [], I = [], N = 8; for (let i = 0; i <= N; i++) { const t = i / N, w = 0.17 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + t * 0.94)), 0.6) * (t < 0.14 ? 0.35 + 4.6 * t : 1), y = 0.16 * t * t, x = 0.05 * Math.sin(t * 2.2); for (const [l, k, c] of [[-0.72, 0.035, 0.8], [0, 0, 1.9], [1, 0.045, 1.05]]) { P.push(x + l * w, y - k * (w / 0.17), t - 0.5 - Math.abs(l) * 0.05); C.push(c, c, c) } }
  for (let i = 0; i < N; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j; I.push(a, a + 3, a + 1, a + 1, a + 3, a + 4) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g
}
const E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), M = new THREE.Matrix4(), C = new THREE.Color()

export class Penne {
  constructor(scena) { this.scena = scena; this.lista = []; this.i = 0; this.m = null; this.mosse = 0 }
  crea() { const m = this.m = new THREE.InstancedMesh(penna(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide }), QUANTE); m.count = 0; m.frustumCulled = false; m.receiveShadow = true; m.userData.senzaPiede = true; m.name = 'penne'; m.setColorAt(0, C.setRGB(1, 1, 1)); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.scena.add(m) }
  /** quante penne, dal punto p, nel verso d; lunga: metri; colori: quelli della specie. */
  lancia(p, d, quante, lunga, colori) {
    if (!this.m) this.crea(); for (let k = 0; k < quante; k++) { const i = this.i; this.i = (i + 1) % QUANTE; const v = fra(0.6, 3.6)
      this.lista[i] = { x: p.x + fra(-0.04, 0.04), y: p.y + fra(-0.02, 0.05), z: p.z + fra(-0.04, 0.04), vx: d.x * v + fra(-0.9, 0.9), vy: fra(0.2, 2), vz: d.z * v + fra(-0.9, 0.9), l: lunga * fra(0.55, 1.15), w: fra(0.8, 1.3), g: fra(0, 6.28), f: fra(0, 6.28), giro: fra(-2.5, 2.5), ritmo: fra(4, 7), t: 0, ferma: false }
      this.m.setColorAt(i, C.setRGB(...colori[k % colori.length])); this.scrivi(i, this.lista[i]) }
    this.m.count = this.lista.length; this.m.instanceColor.needsUpdate = true; this.mosse = 1
  }
  scrivi(i, q) { const s = q.ferma ? 0 : Math.sin(q.f + q.t * q.ritmo); E.set(q.ferma ? q.posa : 0.5 * s, q.g, q.ferma ? q.storta : 0.7 * Math.cos(q.f + q.t * q.ritmo * 0.7)); this.m.setMatrixAt(i, M.compose(P.set(q.x, q.y, q.z), Q.setFromEuler(E), S.set(q.l * q.w, q.l, q.l))); this.m.instanceMatrix.needsUpdate = true }
  passo(dt, quota) {
    if (!this.mosse) return; let mosse = 0; for (let i = 0; i < this.lista.length; i++) { const q = this.lista[i]; if (q.ferma) continue; q.t += dt; const f = Math.exp(-dt * 3.4), s = Math.sin(q.f + q.t * q.ritmo); q.vx *= f; q.vz *= f; q.vy = (q.vy + 0.75) * Math.exp(-dt * 4.5) - 0.75 // presto scende piano, dondolando
      q.x += (q.vx + Math.sin(q.g) * s * 0.5) * dt; q.z += (q.vz + Math.cos(q.g) * s * 0.5) * dt; q.y += q.vy * dt * (0.7 + 0.5 * s * s); q.g += q.giro * dt; const h = quota(q.x, q.z) + 0.004
      if (q.y <= h) { q.y = h + 0.03 * q.l; q.ferma = true; q.posa = fra(-0.12, 0.05); q.storta = fra(-0.22, 0.22) } else mosse++; this.scrivi(i, q) }
    this.mosse = mosse
  }
  via() { if (!this.lista.length) return; this.lista.length = this.i = this.mosse = 0; this.m.count = 0 }
}
