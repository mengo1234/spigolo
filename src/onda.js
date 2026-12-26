// La neve fresca davanti a chi scia. Lì è ancora intatta: gli sci ci corrono sotto, e quella che le gambe spingono si gonfia, si ammucchia contro gli
// stinchi e si apre ai lati. È una coperta fitta di neve, ancorata al pendio, che si alza solo dove passa l'onda; il solco (solchi.js) comincia dietro.
import * as THREE from 'three'
import { limita } from './corpo.js'

const A = 26, B = 31, LARGA = 0.95, DIETRO = 0.42 // punti in avanti e di lato; mezza larghezza, e quanto torna indietro lungo gli orli (metri)
const caso = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }
const grumi = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return ((caso(i, j) * (1 - a) + caso(i + 1, j) * a) * (1 - b) + (caso(i, j + 1) * (1 - a) + caso(i + 1, j + 1) * a) * b) * 2 - 1 }
const liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const campana = (v) => Math.exp(-v * v)

export class Onda {
  constructor(scena, materia, quota) {
    const g = this.g = new THREE.BufferGeometry(), at = (n) => { const a = new THREE.BufferAttribute(new Float32Array(A * B * 3), 3); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a }, I = []
    this.quota = quota; this.Q = new Float32Array(A * B); this.s = 0; this.ux = this.uz = 0; this.P = at('position'); this.N = at('normal'); const D = at('dati').array; for (let i = 0; i < D.length; i += 3) { D[i] = 0.013; D[i + 1] = 6 } // 6 = neve smossa, vedi aperto.js
    for (let j = 0; j < A - 1; j++) for (let i = 0; i < B - 1; i++) { const a = j * B + i, b = a + B; I.push(a, a + 1, b, b, a + 1, b + 1) }
    g.setIndex(I); this.m = new THREE.Mesh(g, materia); this.m.receiveShadow = true; this.m.renderOrder = -30 // col canale: prima di chi scia
    this.m.frustumCulled = false; this.m.visible = false; this.m.matrixAutoUpdate = false; this.m.userData.senzaPiede = true; scena.add(this.m); this.alta = 0
  }
  via() { this.m.visible = false; this.alta = 0 }

  /** o: { x, z, dx, dz (verso), prof (metri di affondo), mezzo (dal centro a ogni sci), largo (mezza larghezza di quello che tocca), parete (metri dai piedi a dove finisce il solco), forza 0..1, fuori −1..1, punte (metri fino alle punte), dt } */
  segui(o) {
    this.alta += (o.forza * (0.02 + 0.5 * Math.min(0.42, o.prof)) - this.alta) * (1 - Math.exp(-o.dt * 9)); const M = this.alta; if (M < 0.008) return this.via()
    this.s += Math.min(1, Math.hypot(o.x - this.ux, o.z - this.uz)); this.ux = o.x; this.uz = o.z
    const s = this.s, Q = this.Q, P = this.P.array, N = this.N.array, L = 0.5 + 2.2 * M, S = o.mezzo + o.largo + 0.3 * o.prof, W0 = o.mezzo + o.largo + 0.14 + 0.5 * o.prof, larga = Math.max(LARGA, W0 * 1.75), lisce = o.mezzo < 0.04 ? 1 : 0.72, fine = Math.max(L, o.punte - o.parete + 0.2)
    for (let j = 0; j < A; j++) {
      const q = j / (A - 1), a0 = q < 0.36 ? -DIETRO * (1 - q / 0.36) ** 1.5 : fine * ((q - 0.36) / 0.64) ** 1.2, a = a0, t = limita(a / L, 0, 1), W = W0 * (1 - 0.3 * t), su = a > 0 ? (1 - t) ** 1.6 : 1 - liscio(0, DIETRO * 0.95, -a), punta = (0.35 + 0.65 * liscio(0.45, 0.85, a + o.parete)) * liscio(0, 0.2, a) * (1 - liscio(o.punte + 0.02, o.punte + 0.16, a + o.parete))
      for (let i = 0; i < B; i++) {
        const l = (i / (B - 1) * 2 - 1), w = l * larga * (0.45 + 0.55 * Math.abs(l))
        // dove si rompe: mai una riga. Ogni punto cede un po' prima o un po' dopo, cambia andando avanti, e sotto frana sugli sci
        const g1 = grumi(w * 6.5 + 40, s * 0.45), g2 = grumi(w * 17 + 9, s * 1.1 + 5), av = o.parete + a + (0.1 * g1 + 0.05 * g2) * campana(a / 0.2), frana = 0.07 + 0.2 * limita(0.5 + 0.5 * grumi(w * 9 + 70, s * 0.6) + 0.35 * g2, 0, 1)
        const x = o.x + o.dx * av - o.dz * w, z = o.z + o.dz * av + o.dx * w, k = (j * B + i) * 3, e = Math.abs(w)
        const gambe = Math.max(campana((e - o.mezzo) / 0.12), lisce), base = M * su * Math.exp(-((e / W) ** 3)) * gambe, rotta = base < 0.004 ? 0 : 0.55 * grumi(x * 5.2, z * 5.2) + 0.32 * grumi(x * 12.5 + 7, z * 12.5) + 0.16 * grumi(x * 27, z * 27 + 3)
        let h = base * (1 + 0.5 * o.fuori * w / W) * (1 + 0.75 * rotta) + 0.042 * punta * (1 + 0.5 * rotta) * campana((e - o.mezzo) / 0.1) * limita(M * 14, 0, 1)
        h = h > 0.012 ? h - 0.004 : h * 1.6 - 0.0112 - 0.02 * (1 - h / 0.012) // sul bordo scende sotto la neve: nessun gradino
        if (j === 0 || j === A - 1 || i === 0 || i === B - 1) h = -0.06
        const Sa = S + liscio(0, 0.16, -a) * (0.03 + 0.25 * o.prof), dentro = (0.45 * liscio(0.05, -0.03, a) + 0.55 * liscio(0.02, -frana, a)) * (1 + 0.12 * g2 * campana((a + frana * 0.5) / 0.09)) * liscio(Sa + 0.05, Sa - 0.02, e); P[k] = x; P[k + 1] = (Q[j * B + i] = this.quota(x, z)) + h * (1 - dentro) - (o.prof + 0.07) * dentro; P[k + 2] = z // dentro il solco si tuffa: è la sua parete
      }
    }
    for (let j = 0; j < A; j++) for (let i = 0; i < B; i++) {
      const k = (j * B + i) * 3, l = (j * B + Math.max(0, i - 1)) * 3, r = (j * B + Math.min(B - 1, i + 1)) * 3, d = (Math.max(0, j - 1) * B + i) * 3, u = (Math.min(A - 1, j + 1) * B + i) * 3
      const ux = P[r] - P[l], uy = P[r + 1] - P[l + 1], uz = P[r + 2] - P[l + 2], vx = P[u] - P[d], vy = P[u + 1] - P[d + 1], vz = P[u + 2] - P[d + 2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const m = (y < 0 ? -1 : 1) / (Math.hypot(x, y, z) || 1); x *= m; y *= m; z *= m
      const K = k / 3, alto = Math.abs(P[k + 1] - Q[K]), f = liscio(0.05, 0.004, alto); if (f > 0) { // dove la coperta tocca il pendio prende la sua luce: nessun bordo
        const qy = Q[r / 3] - Q[l / 3], wy = Q[u / 3] - Q[d / 3]; let X = qy * vz - uz * wy, Y = uz * vx - ux * vz, Z = ux * wy - qy * vx; const n = f * (Y < 0 ? -1 : 1) / (Math.hypot(X, Y, Z) || 1); x = x * (1 - f) + X * n; y = y * (1 - f) + Y * n; z = z * (1 - f) + Z * n
        const e = 1 / (Math.hypot(x, y, z) || 1); x *= e; y *= e; z *= e }
      N[k] = x; N[k + 1] = y; N[k + 2] = z
    }
    this.P.needsUpdate = this.N.needsUpdate = true; this.m.visible = true
  }
}
