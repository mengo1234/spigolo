// Le zolle: pezzi di neve compatta che si staccano, rimbalzano, rotolano a valle e si fermano mezzi affondati.
// Un disegno solo per tutte. Le usano gli atterraggi, le frenate, le cadute, i rami che si scaricano e la valanga (con blocchi veri).
import * as THREE from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { limita } from './corpo.js'

const tra = (a, b) => a + (b - a) * Math.random()
const caso = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }
const STATO = 13 // x y z · vx vy vz · raggio · età · vita · asse di rotazione (3) · fermo da quanto
const Q = new THREE.Quaternion(), QG = new THREE.Quaternion(), A = new THREE.Vector3(), P = new THREE.Vector3(), S = new THREE.Vector3(), M = new THREE.Matrix4()

/** Un pezzo di neve rotto: bitorzoluto come una palla mal fatta, appena schiacciato dove si è staccato. Niente facce. */
const grumi = (x, y, z, s) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = (t) => t * t * (3 - 2 * t), u = f(x - i), v = f(y - j), w = f(z - k), c = (a, b, d) => caso(i + a + (k + d) * 17.3, j + b + s * 5.7), m = (a, b, t) => a + (b - a) * t
  return m(m(m(c(0, 0, 0), c(1, 0, 0), u), m(c(0, 1, 0), c(1, 1, 0), u), v), m(m(c(0, 0, 1), c(1, 0, 1), u), m(c(0, 1, 1), c(1, 1, 1), u), v), w) - 0.5 }
export function pezzo(seme = 1, fine = 3) {
  const base = new THREE.IcosahedronGeometry(1, fine); base.deleteAttribute('uv'); base.deleteAttribute('normal')
  const g = mergeVertices(base, 1e-4), p = g.attributes.position, tagli = Array.from({ length: 4 }, (_, k) => new THREE.Vector3(caso(k, seme) - 0.5, caso(k, seme + 1) - 0.5, caso(k, seme + 2) - 0.5).normalize())
  for (let i = 0; i < p.count; i++) {
    P.fromBufferAttribute(p, i); const { x, y, z } = P; let r = 1 + 0.62 * grumi(x * 1.25 + 7, y * 1.25 + 7, z * 1.25 + 7, seme) + 0.34 * grumi(x * 2.7 + 9, y * 2.7 + 9, z * 2.7 + 9, seme + 3) + 0.16 * grumi(x * 5.6 + 9, y * 5.6 + 9, z * 5.6 + 9, seme + 6)
    P.multiplyScalar(r); for (const [k, n] of tagli.entries()) { const e = P.dot(n) - (0.66 + 0.2 * caso(k, seme + 5)); if (e > 0) P.addScaledVector(n, -e * 0.55) }
    p.setXYZ(i, P.x * 1.1, P.y * 0.88, P.z)
  }
  g.computeVertexNormals(); return g
}
/** La neve delle zolle: bianca al sole, azzurra sotto, granulosa da vicino e sbriciolata sul bordo; di notte buia come il resto. */
export function materiaZolle() {
  const m = new THREE.MeshStandardMaterial({ color: 0xf3f7fd, roughness: 1, metalness: 0, envMapIntensity: 1, emissive: 0x2c4468, emissiveIntensity: 0.42 })
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGrana; varying mat3 vGiro;').replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        { float l=length(instanceMatrix[0].xyz); vGrana=position*clamp(l*9.,1.8,9.)+fract(instanceMatrix[1].xyz/max(l,1e-4)*1.7)*5.; vGiro=normalMatrix*mat3(instanceMatrix)/max(l,1e-4); }
      #else
        vGrana=position*3.; vGiro=normalMatrix;
      #endif`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vGrana; varying mat3 vGiro; float hG(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
      vec4 nG(vec3 x){ vec3 i=floor(x), f=fract(x), u=f*f*(3.-2.*f), d=6.*f*(1.-f); float a=hG(i),b=hG(i+vec3(1,0,0)),c=hG(i+vec3(0,1,0)),e=hG(i+vec3(1,1,0)),g=hG(i+vec3(0,0,1)),h=hG(i+vec3(1,0,1)),k=hG(i+vec3(0,1,1)),l=hG(i+vec3(1,1,1));
        float k1=b-a,k2=c-a,k3=g-a,k4=a-b-c+e,k5=a-c-g+k,k6=a-b-g+h,k7=-a+b+c-e+g-h-k+l; // valore e pendenza insieme: niente quadretti
        return vec4(d*vec3(k1+k4*u.y+k6*u.z+k7*u.y*u.z,k2+k5*u.z+k4*u.x+k7*u.z*u.x,k3+k6*u.x+k5*u.y+k7*u.x*u.y),a+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float passo=length(fwidth(vGrana)), l1=1.-smoothstep(.3,.9,passo), l2=1.-smoothstep(.12,.36,passo); vec4 g1=nG(vGrana), g2=nG(vGrana*2.7+4.); // lontano la grana sparisce, non sfarfalla
        normal=normalize(normal-vGiro*(g1.xyz*.3*l1+g2.xyz*.17*l2)); diffuseColor.rgb*=1.-.1*l1*(1.-smoothstep(.1,.6,g1.w))-.05*l2*(1.-g2.w);
        if(dot(normalize(vNormal),normalize(vViewPosition))<.3*g1.w*l1) discard; }`)
  }
  return m
}

export class Zolle {
  /** quota(x, z): la neve com'è disegnata. n: quante al massimo; o: { geometria, ombra } */
  constructor(scena, quota, n = 150, o = {}) {
    Object.assign(this, { quota, n, usa: n }); this.s = new Float32Array(n * STATO); this.q = new Float32Array(n * 4); this.i = 0; this.vive = 0
    this.m = new THREE.InstancedMesh(o.geometria ?? pezzo(3, 3), materiaZolle(), n); this.m.frustumCulled = false; this.m.count = 0; this.m.receiveShadow = true; this.m.castShadow = o.ombra ?? false; this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    this.m.userData.senzaPiede = true; this.m.onBeforeRender = (_, __, c) => { this.occhio = (this.occhio ?? new THREE.Vector3()).setFromMatrixPosition(c.matrixWorld) }; scena.add(this.m)
  }
  lunga(n) { this.usa = Math.min(this.n, Math.max(8, n | 0)) }
  azzera() { this.s.fill(0); this.vive = 0; this.m.count = 0 }

  /** Una zolla da (x, y, z) con la sua velocità; r: mezzo lato in metri; vita: secondi prima che la neve la ricopra. */
  lancia(x, y, z, vx, vy, vz, r = 0.05, vita = 9) {
    const i = this.i = (this.i + 1) % this.usa, k = i * STATO, s = this.s
    s[k] = x; s[k + 1] = y; s[k + 2] = z; s[k + 3] = vx; s[k + 4] = vy; s[k + 5] = vz; s[k + 6] = r * tra(0.65, 1.35); s[k + 7] = 0; s[k + 8] = vita * tra(0.8, 1.2); s[k + 9] = tra(-9, 9); s[k + 10] = tra(-5, 5); s[k + 11] = tra(-9, 9); s[k + 12] = 0
    Q.setFromEuler(new THREE.Euler(tra(0, 6), tra(0, 6), tra(0, 6))); this.q.set([Q.x, Q.y, Q.z, Q.w], i * 4); if (this.vive < i + 1) this.vive = i + 1
  }

  /** soffice 0..1: nella farina si fermano subito e affondano. toccata(x, z, r, v): ogni volta che una batte forte. */
  aggiorna(dt, soffice = 0, toccata = null) {
    if (!this.vive) return; const s = this.s, h = Math.min(dt, 0.05); let ultima = 0, c = 0
    for (let i = 0; i < this.vive; i++) {
      const k = i * STATO, r = s[k + 6]; if (!r) continue
      const eta = (s[k + 7] += h), resta = s[k + 8] - eta; if (resta <= 0) { s[k + 6] = 0; continue }
      ultima = i + 1
      if (s[k + 12] < 0.4) { // ancora in moto
        s[k + 4] -= 9.8 * h; s[k] += s[k + 3] * h; s[k + 1] += s[k + 4] * h; s[k + 2] += s[k + 5] * h
        const x = s[k], z = s[k + 2], y = this.quota(x, z) + r * (0.62 - 0.4 * soffice)
        if (s[k + 1] < y) {
          const e = Math.max(0.25, r), gx = (this.quota(x + e, z) - this.quota(x - e, z)) / (2 * e), gz = (this.quota(x, z + e) - this.quota(x, z - e)) / (2 * e), l = 1 / Math.hypot(gx, 1, gz), vn = (-gx * s[k + 3] + s[k + 4] - gz * s[k + 5]) * l
          s[k + 1] = y
          if (vn < 0) { const rimbalzo = vn < -1 ? 1.28 - 0.2 * soffice : 1; s[k + 3] += gx * l * vn * rimbalzo; s[k + 4] -= l * vn * rimbalzo; s[k + 5] += gz * l * vn * rimbalzo; if (vn < -2.2) toccata?.(x, z, r, -vn) }
          // rotola: le grosse vanno più lontano, la farina le frena
          const f = Math.exp(-h * (1.5 + 0.16 / Math.max(0.03, r) + 5 * soffice)); s[k + 3] *= f; s[k + 5] *= f
          s[k + 9] = s[k + 5] / r * 0.8; s[k + 10] *= f; s[k + 11] = -s[k + 3] / r * 0.8
          s[k + 12] = Math.hypot(s[k + 3], s[k + 5]) < 0.35 ? s[k + 12] + h : 0
        }
        A.set(s[k + 9], s[k + 10], s[k + 11]); const w = A.length(); Q.fromArray(this.q, i * 4); if (w > 0.01) { QG.setFromAxisAngle(A.divideScalar(w), Math.min(w * h, 1.2)); Q.premultiply(QG); Q.toArray(this.q, i * 4) }
      } else Q.fromArray(this.q, i * 4)
      const E = this.occhio, vede = E && r > 0.25 ? limita((Math.hypot(s[k] - E.x, s[k + 1] - E.y, s[k + 2] - E.z) - r - 1.7) / 2.6, 0, 1) : 1, via = limita(resta / 1.6, 0, 1) * vede, piu = limita(eta / 0.05, 0.3, 1); if (!vede) continue // niente macigni davanti agli occhi
      P.set(s[k], s[k + 1] - (1 - via) * r * 1.3, s[k + 2]); S.setScalar(r * piu * (0.55 + 0.45 * via) * Math.min(1, vede * 2)); this.m.setMatrixAt(c++, M.compose(P, Q, S))
    }
    this.vive = ultima; this.m.count = c; const b = this.m.instanceMatrix; b.clearUpdateRanges(); if (c) { b.addUpdateRange(0, c * 16); b.needsUpdate = true }
  }
}
