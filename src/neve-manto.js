// Lo spessore della neve sul dorso di sci e tavola: una superficie vera appoggiata sopra attrezzo e attacco, che riempie le conche (dietro il puntale,
// attorno alla talloniera), si assottiglia ai bordi e affonda sotto il dorso dove non ce n'è: l'orlo irregolare viene da lì. Solo per chi gioca e da vicino.
import * as THREE from 'three'
import { taglio, piegaCon } from './attrezzi-forme.js'
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), lis = (a, b, v) => { const t = lim((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const tra = (a, b, t) => a + (b - a) * t
const caso = (x, z, s) => { const h = Math.sin(x * 127.1 + z * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h) }
const rumore = (x, z, s) => { const i = Math.floor(x), j = Math.floor(z), a = x - i, b = z - j, f = a * a * (3 - 2 * a), h = b * b * (3 - 2 * b); return (caso(i, j, s) * (1 - f) + caso(i + 1, j, s) * f) * (1 - h) + (caso(i, j + 1, s) * (1 - f) + caso(i + 1, j + 1, s) * f) * h }

/** Dove poggia: la quota più alta dell'attrezzo in ogni punto della griglia, e quanto manca a riempire la conca. Una volta per disegno. */
const PIANI = new Map()
function piano(id, F, g, tavola) {
  if (PIANI.has(id)) return PIANI.get(id)
  const nx = tavola ? 23 : 13, Z = [], corto = tavola ? 0.42 : 0.33; for (let z = -F.avanti * 0.985; z < F.dietro * 0.985;) { Z.push(z); z += Math.abs(z) < corto ? 0.0085 : tavola ? 0.018 : 0.02 } Z.push(F.dietro * 0.985)
  const nz = Z.length, X = new Float32Array(nx * nz), Y = new Float32Array(nx * nz), via = new Uint8Array(nx * nz), W = Z.map((z) => taglio(F, z)), P = g.attributes.position, I = g.index
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i, u = i / (nx - 1) * 2 - 1; X[k] = Math.sin(u * 1.35) / Math.sin(1.35) * (W[j].w - 0.0012); Y[k] = W[j].y + W[j].sp; if (W[j].h && Math.abs(X[k]) < W[j].h) via[k] = 1 }
  const sotto = (z) => { let a = 0, b = nz; while (a < b) { const m = (a + b) >> 1; if (Z[m] < z) a = m + 1; else b = m } return a }
  for (let t = 0; t < I.count; t += 3) {
    const a = I.getX(t), b = I.getX(t + 1), c = I.getX(t + 2), ax = P.getX(a), az = P.getZ(a), bx = P.getX(b), bz = P.getZ(b), cx = P.getX(c), cz = P.getZ(c), D = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(D) < 1e-12) continue
    const z1 = Math.max(az, bz, cz), x0 = Math.min(ax, bx, cx), x1 = Math.max(ax, bx, cx)
    for (let j = sotto(Math.min(az, bz, cz)); j < nz && Z[j] <= z1; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i, x = X[k]; if (x < x0 || x > x1) continue; const u = ((bz - cz) * (x - cx) + (cx - bx) * (Z[j] - cz)) / D, v = ((cz - az) * (x - cx) + (ax - cx) * (Z[j] - cz)) / D; if (u < 0 || v < 0 || u + v > 1) continue; const y = u * P.getY(a) + v * P.getY(b) + (1 - u - v) * P.getY(c); if (y > Y[k]) Y[k] = y }
  }
  // riempire le conche: si alza tutto al massimo dei vicini e poi si torna giù (chiusura), entro 26 mm
  const alza = (A, seg) => { const B = new Float32Array(A.length), R = 0.026; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; let m = A[k]; for (let q = j; q >= 0 && Z[j] - Z[q] < R; q--) for (let p = 0; p < nx; p++) { const o = q * nx + p; if (Math.abs(X[o] - X[k]) < R * 0.7) m = seg > 0 ? Math.max(m, A[o]) : Math.min(m, A[o]) } for (let q = j + 1; q < nz && Z[q] - Z[j] < R; q++) for (let p = 0; p < nx; p++) { const o = q * nx + p; if (Math.abs(X[o] - X[k]) < R * 0.7) m = seg > 0 ? Math.max(m, A[o]) : Math.min(m, A[o]) } B[k] = m } return B }
  for (let k = 0; k < Y.length; k++) { const w = W[(k / nx) | 0], alto = w.y + w.sp + 0.034; if (Y[k] > alto) { Y[k] = alto; via[k] = 2 } } // la quota si misura dal dorso di quel punto: in punta lo sci sale
  const C = alza(alza(Y, 1), -1); for (let k = 0; k < C.length; k++) C[k] = lim(C[k] - Y[k], 0, 0.017)
  if (tavola) for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i, r = Math.hypot(X[k] * 0.86, Math.abs(Z[j]) - 0.275); C[k] = Math.max(C[k], 0.013 * Math.exp(-(((r - 0.10) / 0.028) ** 2))) }
  const M = []; for (let j = 0; j + 1 < nz; j++) for (let i = 0; i + 1 < nx; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; if (via[a] === 1 || via[b] === 1 || via[c] === 1 || via[d] === 1) continue; M.push(a, c, b, b, c, d) }
  const o = { nx, nz, X, Y, Z, C, via, I: M, bordo: Float32Array.from(X, (x, k) => { const j = (k / nx) | 0; return lis(0, 0.011, W[j].w - Math.abs(x)) * lis(0, 0.03, Math.min(Z[j] + F.avanti, F.dietro - Z[j])) }) }; PIANI.set(id, o); return o
}

/** La neve da vicino: grana, un po' di luce che ci passa dentro, crosta lucida o bagnata grigia. */
function materia() {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.93, metalness: 0, side: THREE.DoubleSide }), U = m.userData.U = { uStatoM: { value: new THREE.Vector4() } }
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=position;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vQ; uniform vec4 uStatoM; float cM(vec3 p){ return fract(sin(dot(p,vec3(12.98,78.23,37.72)))*43758.5); } float gM(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec2 e=vec2(0.,1.); return mix(mix(mix(cM(i),cM(i+e.yxx),f.x),mix(cM(i+e.xyx),cM(i+e.yyx),f.x),f.y),mix(mix(cM(i+e.xxy),cM(i+e.yxy),f.x),mix(cM(i+e.xyy),cM(i+e.yyy),f.x),f.y),f.z); }`)
      .replace('#include <color_fragment>', `float pxM=length(fwidth(vQ)), fM=1.-smoothstep(.0004,.0025,pxM); float a1=gM(vQ*420.), a2=mix(.5,gM(vQ*1300.),fM);
        diffuseColor.rgb=mix(mix(vec3(.865,.905,.97),vec3(.69,.755,.84),uStatoM.z*.75),vec3(.62,.72,.81),uStatoM.y*.8)*(.93+.09*a1+.07*(a2-.5));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(.94,.5,uStatoM.z),.25,uStatoM.y);')
      .replace('#include <normal_fragment_maps>', `{ vec3 d=vec3(a1-gM(vQ*420.+vec3(.35,0.,0.)),0.,a1-gM(vQ*420.+vec3(0.,0.,.35)))*(1.1-.7*uStatoM.y)+vec3(a2-.5,0.,.5-a1)*.35*fM; normal=normalize(normal+(viewMatrix*vec4(d,0.)).xyz*(1.-smoothstep(.002,.008,pxM))); }`)
  }
  m.customProgramCacheKey = () => 'mantoAttrezzi'; return m
}

export class Manto {
  /** lama: la maglia dell'attrezzo; piede 0, 1, o −1 per la tavola (media dei due). */
  constructor(lama, piede) { this.lama = lama; this.piede = piede; const m = this.m = new THREE.Mesh(new THREE.BufferGeometry(), materia()); m.receiveShadow = true; m.visible = false; m.frustumCulled = false; m.userData.fatto = m.userData.senzaPiede = true; m.name = 'neve sugli attrezzi'; lama.add(m); this.era = new Float32Array(8).fill(-1); this.fatta = false }
  /** Cambiato attrezzo: la griglia si rifà la prima volta che serve. */
  forma(id, F, tavola) { if (this.id === id) return; this.id = id; this.F = F; this.tavola = tavola; this.p = null; this.era.fill(-1); this.m.visible = false }
  prepara() {
    const p = this.p = piano(this.id, this.F, this.lama.geometry, this.tavola), n = p.nx * p.nz, g = new THREE.BufferGeometry(), P = new Float32Array(n * 3); for (let k = 0; k < n; k++) { P[k * 3] = p.X[k]; P[k * 3 + 1] = p.Y[k] - 0.004; P[k * 3 + 2] = p.Z[(k / p.nx) | 0] }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(p.I)
    g.morphTargetsRelative = true; g.morphAttributes.position = [0, 1, 2].map(() => new THREE.BufferAttribute(new Float32Array(n * 3), 3)); piegaCon(g, this.F); if (this.tavola) for (let k = 0; k < n; k++) g.morphAttributes.position[2].setY(k, 0.13 * Math.max(0, (P[k * 3 + 2] - 0.2) / this.F.dietro) ** 1.5)
    this.m.geometry.dispose(); this.m.geometry = g
  }
  /** nv: NeveAttrezzi. Rifà la superficie solo quando la neve è cambiata abbastanza da vedersi. Torna true se ci ha lavorato. */
  passo(nv, vicino = true) {
    const m = this.m, A = nv.piedi[Math.max(0, this.piede)], B = this.piede < 0 ? nv.piedi[1] : A, E = this.era, q = (z) => (A.q[z] + B.q[z]) / 2; let c = 0, tanta = 0; for (let z = 0; z < 5; z++) { c = Math.max(c, Math.abs(q(z) - E[z])); tanta = Math.max(tanta, q(z)) } const lato = (A.lato + B.lato) / 2; c = Math.max(c, Math.abs(lato - E[5]) * 0.2)
    m.visible = vicino && tanta > 0.05 && !!this.id && this.lama.visible && this.lama.geometry.index?.count > 0; m.morphTargetInfluences = this.lama.morphTargetInfluences; m.material.userData.U.uStatoM.value.set(0, A.crosta, A.umido, A.bagnato); if (!m.visible || c < 0.009) return false
    if (!this.p) this.prepara(); for (let z = 0; z < 5; z++) E[z] = q(z); E[5] = lato; this.scolpisci(E, A.crosta); return true
  }
  scolpisci(q, crosta) {
    const { p, tavola } = this, { nx, nz, X, Y, Z, C, bordo, via } = p, P = this.m.geometry.attributes.position, V = P.array, S = Math.max(0, this.piede) * 7 + 3, H = this.H ??= new Float32Array(nx * nz)
    p.g ??= [0, 1].map((s) => Float32Array.from(X, (x, k) => { const z = Z[(k / nx) | 0], t = s * 7 + 3; return 0.5 * rumore(x * 31, z * 26, t) + 0.3 * rumore(x * 78, z * 66, t + 1) + 0.2 * rumore(x * 150, z * 120, t + 2) })); p.l ??= [0, 1].map((s) => Float32Array.from(X, (x, k) => rumore(x * 13, Z[(k / nx) | 0] * 7.5, s * 7 + 11))); const G = p.g[S > 5 ? 1 : 0], L = p.l[S > 5 ? 1 : 0] // G i grumi, L le lingue lunghe del vento
    for (let j = 0; j < nz; j++) {
      const s = -Z[j]; let k0
      if (tavola) { const no = lis(0.36, 0.52, s), ta = lis(0.36, 0.52, -s), fr = 1 - lis(0.10, 0.19, Math.abs(s)); k0 = q[0] * no + q[4] * ta + q[1] * fr + q[2] * Math.max(0, 1 - no - ta - fr) }
      else { const sp = lis(0.48, 0.74, s), pu = lis(0.08, 0.15, s) * (1 - lis(0.24, 0.32, s)), ta = lis(0.09, 0.15, -s) * (1 - lis(0.31, 0.39, -s)), da = lis(0.24, 0.32, s) * (1 - sp), di = lis(0.31, 0.39, -s); k0 = q[0] * sp + q[1] * da + q[2] * pu + q[3] * ta + q[4] * di + 0.3 * (q[2] + q[3]) * Math.max(0, 1 - sp - pu - ta - da - di) }
      for (let i = 0; i < nx; i++) {
        const a = j * nx + i, k1 = k0 * (1 + 0.6 * q[5] * lim(X[a] / (tavola ? 0.12 : 0.045), -1, 1)), k = lim(k1 * tra(0.52 + 0.80 * L[a], 1, lis(0.30, 1, k1)), 0, 1), g = G[a], cop = g - (1.0 - 0.95 * k - 0.30 * lis(0, 0.3, k) + 0.20 * lis(0.2, 0.42, k) * (1 - lis(0.45, 1.0, k)))
        H[a] = via[a] ? -0.038 + 0.018 * lis(0.02, 0.30, k) /* dentro l'attacco: da qui nasce il mucchietto, e cala con la neve */ : k < 0.02 ? -0.004 : lim(cop * 0.022, -0.004, 0.0026) + (lis(-0.05, 0.07, cop) * 0.0078 * k * k * (0.35 + 1.1 * g) * bordo[a] + lis(-0.10, 0.48, cop) * C[a] * lis(0.12, 0.8, k) * (0.85 + 0.6 * g)) * (1 - 0.3 * crosta) - 0.003 * (1 - bordo[a]); V[a * 3 + 1] = Y[a] + H[a]
      }
    }
    P.needsUpdate = true; const N = this.m.geometry.attributes.normal, n = N.array
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * nx + i, l = i ? a - 1 : a, r = i + 1 < nx ? a + 1 : a, u = j ? a - nx : a, d = j + 1 < nz ? a + nx : a, gx = (V[r * 3 + 1] - V[l * 3 + 1]) / Math.max(1e-4, X[r] - X[l]), gz = (V[d * 3 + 1] - V[u * 3 + 1]) / Math.max(1e-4, V[d * 3 + 2] - V[u * 3 + 2]), h = 1 / Math.hypot(gx, 1, gz); n[a * 3] = -gx * h; n[a * 3 + 1] = h; n[a * 3 + 2] = -gz * h }
    N.needsUpdate = true
  }
  via() { this.m.removeFromParent(); this.m.geometry.dispose(); this.m.material.dispose() }
}
