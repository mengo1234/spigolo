// Le cose minute che saltano via e restano per terra: aghi, scaglie di corteccia, schegge di legno chiaro, ghiaia e sassi.
// Un disegno per tipo, i posti sono pochi e fissi: finiti quelli si riusa il più vecchio. Chi si è fermato non costa conti, solo il disegno.
// Le usano src/rami-rotti.js e src/sassolini.js. lancia(tipo, x, y, z, vx, vy, vz, grande, tinta).
import * as THREE from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { perLivello } from './qualita.js'

/** Quante per tipo: di più sul PC, meno sul telefono; il disegno è lo stesso. */
export const TANTE = { k: 0.7 }
perLivello(TANTE, { leggera: { k: 0.35 }, media: { k: 0.55 }, ultra: { k: 1 } })
const N = 14 // x y z · vx vy vz · grande · asse (3) · giro · fermo da · dorme · età
const tra = (a, b) => a + (b - a) * Math.random(), caso = (a, b = 0) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }
const Q = new THREE.Quaternion(), D = new THREE.Quaternion(), A = new THREE.Vector3(), P = new THREE.Vector3(), S = new THREE.Vector3(), M = new THREE.Matrix4(), C = new THREE.Color(), NN = new THREE.Vector3()
const tinta = (g, f) => { const p = g.attributes.position, n = p.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) f(p.getX(i), p.getY(i), p.getZ(i), C).toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g }

/** Un rametto con gli aghi, lungo 1: l'asse bruno e gli aghi attorno, ognuno una lama sottile. */
function aghi() {
  const pos = [], idx = [], col = [], lama = (a, b, w, c0, c1) => { const d = new THREE.Vector3().subVectors(b, a).normalize(), u = new THREE.Vector3(0.3, 1, 0.2).cross(d).normalize().multiplyScalar(w), k = pos.length / 3; pos.push(a.x - u.x, a.y - u.y, a.z - u.z, a.x + u.x, a.y + u.y, a.z + u.z, b.x, b.y, b.z); col.push(...c0, ...c0, ...c1); idx.push(k, k + 1, k + 2) }
  const asse = (t) => new THREE.Vector3(t - 0.5, 0.05 * Math.sin(t * 4), 0.06 * Math.sin(t * 3 + 1)); for (let i = 0; i < 3; i++) lama(asse(i / 3), asse(Math.min(1, i / 3 + 0.5)), 0.018, [0.16, 0.10, 0.06], [0.14, 0.10, 0.05])
  for (let i = 0; i < 26; i++) { const t = (i + 0.3) / 27, a = i * 2.4, L = 0.24 * (1 - 0.4 * t), o = asse(t), v = 0.75 + 0.5 * caso(i, 2); lama(o, o.clone().add(new THREE.Vector3(L * 0.75, Math.cos(a) * L * 0.8, Math.sin(a) * L * 0.8)), 0.013, [0.045 * v, 0.075 * v, 0.028 * v], [0.075 * v, 0.115 * v, 0.040 * v]) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g
}
/** Una scaglia di corteccia: ricurva, grigia fuori e rossiccia dentro, coi bordi strappati. */
function scorza() {
  const g = new THREE.BoxGeometry(1, 0.13, 0.6, 5, 1, 4), p = g.attributes.position
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), o = 1 - 0.32 * caso(Math.round(x * 5) + 9, Math.round(z * 7) + 3) * (Math.abs(x) > 0.45 || Math.abs(z) > 0.28 ? 1 : 0); p.setXYZ(i, x * o, y - z * z * 0.7 + 0.03 * Math.sin(x * 13 + z * 9) * (y > 0 ? 1 : 0.2), z * o) }
  g.computeVertexNormals(); g.deleteAttribute('uv'); return tinta(g, (x, y, z, c) => { const n = 0.7 + 0.6 * caso(Math.round(x * 9), Math.round(z * 11)); return y + z * z * 0.7 > 0 ? c.setRGB(0.17 * n, 0.145 * n, 0.125 * n) : c.setRGB(0.30 * n, 0.16 * n, 0.085 * n) })
}
/** Una scheggia di legno vivo: lunga, storta, appuntita dai due capi. */
function scheggia() { const g = new THREE.CylinderGeometry(0.012, 0.085, 1, 5, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setXYZ(i, (p.getX(i) + 0.05 * Math.sin(y * 5)) * (y < -0.45 ? 0.3 : 1), y, p.getZ(i) * 0.6 * (y < -0.45 ? 0.3 : 1)) } g.rotateZ(Math.PI / 2); g.computeVertexNormals(); g.deleteAttribute('uv'); return tinta(g, (x, y, z, c) => { const n = 0.8 + 0.35 * caso(Math.round(y * 60), Math.round(z * 60)); return c.setRGB(0.66 * n, 0.46 * n, 0.25 * n) }) }
/** Un sasso largo circa 1 (raggio 0,5): spaccato su qualche faccia, smussato dal gelo e dall'acqua, mai una palla e mai un dado. */
export function sasso(seme, fine = 3) {
  const b = new THREE.IcosahedronGeometry(1, fine); b.deleteAttribute('uv'); b.deleteAttribute('normal'); const g = mergeVertices(b, 1e-4), p = g.attributes.position
  const facce = Array.from({ length: 9 }, (_, k) => { const y = 1 - 2 * (k + 0.5) / 9, a = k * 2.4 + 2.5 * caso(seme, k), r = Math.sqrt(1 - y * y); return [r * Math.cos(a), y, r * Math.sin(a), 0.62 + 0.30 * caso(seme, k + 20)] }), lx = 0.95 + 0.25 * caso(seme, 1), ly = 0.55 + 0.25 * caso(seme, 2), lz = 0.72 + 0.2 * caso(seme, 3)
  for (let i = 0; i < p.count; i++) {
    P.fromBufferAttribute(p, i); let s = Math.exp(-13); for (const [x, y, z, h] of facce) { const d = P.x * x + P.y * y + P.z * z; if (d > 0.05) s += Math.exp(-13 * Math.min(3, h / d)) }
    const r = -Math.log(s) / 13 * (1 + 0.035 * Math.sin(P.x * 9 + seme) * Math.sin(P.y * 11 + 2) * Math.sin(P.z * 8 + 1)); p.setXYZ(i, P.x * r * lx * 0.56, P.y * r * ly * 0.56, P.z * r * lz * 0.56)
  }
  g.computeVertexNormals(); return tinta(g, (x, y, z, c) => c.setRGB(1, 1, 1))
}
/** La pietra dei sassi: gneiss grigio e bruno a vene, coi granelli chiari di quarzo e quelli scuri di mica; la grana sta attaccata al sasso e rotola con lui. `posato`: umido attorno al piede e una spolverata di neve sopra. */
export function materiaSasso(posato = false) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0, envMapIntensity: 0.6 })
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vSas, vSu; varying float vPasso, vAltS;${posato ? ' uniform vec2 uFino; ' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        float l_=length(instanceMatrix[0].xyz); vPasso=l_; vec3 o_=instanceMatrix[3].xyz; vSas=position*clamp(l_*22.,1.3,7.)+fract(o_*vec3(.37,.11,.53))*${posato ? '9.' : '0.'}; vSu=normalize(mat3(instanceMatrix)*normal); vAltS=(mat3(instanceMatrix)*position).y/l_;
        ${posato ? 'transformed*=1.-smoothstep(uFino.x,uFino.y,(l_<.032 ? 1.9 : 1.)*distance((modelMatrix*vec4(o_,1.)).xz,cameraPosition.xz)); // in fondo si rimpiccioliscono fino a sparire: nessuno compare di colpo' : ''}
      #else
        vPasso=1.; vSas=position*7.; vSu=normal; vAltS=position.y;
      #endif`)
    if (posato) s.uniforms.uFino = m.userData.uFino
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vSas, vSu; varying float vPasso, vAltS; float hS(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
      float nS(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(hS(i),hS(i+vec3(1,0,0)),f.x),mix(hS(i+vec3(0,1,0)),hS(i+vec3(1,1,0)),f.x),f.y),mix(mix(hS(i+vec3(0,0,1)),hS(i+vec3(1,0,1)),f.x),mix(hS(i+vec3(0,1,1)),hS(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { float vic_=1.-smoothstep(4.,14.,length(vViewPosition)), n1=nS(vSas*1.3), n2=nS(vSas*4.1+3.), vena=smoothstep(.36,.64,.5+.5*sin(vSas.y*5.+n1*5.+vSas.x*1.7)), gra=nS(vSas*15.);
        vec3 c_=mix(vec3(.215,.205,.195),vec3(.395,.375,.345),vena*.65+.35*n2); c_=mix(c_,vec3(.33,.265,.195),smoothstep(.55,.80,n1)*.6); // ruggine a chiazze
        c_*=mix(1.,.72+.56*gra,vic_); c_+=vic_*(smoothstep(.80,.90,gra)*.16-smoothstep(.24,.14,gra)*.10);
        ${posato ? `float bagna_=1.-smoothstep(-.20,.02,vAltS+.10*(n2-.5)); c_*=mix(1.,.55,bagna_); // dove tocca la neve è bagnato
        float neve_=smoothstep(.97,1.07,vSu.y+.62*(n1-.5)+.34*(n2-.5))*smoothstep(.05,.12,vPasso)*.85; c_=mix(c_,vec3(.76,.785,.835),neve_);` : ''}
        diffuseColor.rgb*=c_; }`)
  }
  m.userData.insieme = [1, 0] // la neve del posto la metterebbe luce.js fino a venti centimetri da terra: un sasso piccolo diventerebbe tutto bianco
  m.customProgramCacheKey = () => 'sasso' + posato; return m
}

export class Minuzie {
  constructor(scena) {
    this.tipi = {}; this.t = 0; const legno = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: THREE.DoubleSide }), foglia = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), pietra = materiaSasso(); legno.userData.insieme = foglia.userData.insieme = [1, 0]
    // [forma, materia, quanti al massimo, aria, rimbalzo, rotola]
    for (const [nome, g, m, n, aria, molla, rotola, ombra] of [['aghi', aghi(), foglia, 170, 3.2, 0, 0, false], ['scorza', scorza(), legno, 90, 1.1, 0.10, 0, true], ['scheggia', scheggia(), legno, 90, 0.7, 0.18, 0, true], ['ghiaia', sasso(3, 1), pietra, 260, 0.05, 0.36, 1, false], ['ghiaia2', sasso(8, 1), pietra, 260, 0.05, 0.36, 1, false], ['sasso', sasso(5, 4), pietra, 34, 0.02, 0.30, 1, true]]) {
      const o = new THREE.InstancedMesh(g, m, n); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.setColorAt(0, C.set('#fff')); o.count = 0; o.visible = false; o.frustumCulled = false; o.castShadow = ombra; o.receiveShadow = true; o.userData.senzaPiede = true; o.renderOrder = -29 /* prima dei coperchi: in fondo a una conca si vedono */; scena.add(o)
      this.tipi[nome] = { o, n, aria, molla, rotola, i: -1, usati: 0, vivi: 0, s: new Float32Array(n * N), q: new Float32Array(n * 4) }
    }
  }
  /** Un pezzetto in (x, y, z) che parte a (vx, vy, vz); grande: quanto è lungo, in metri. tinta: quanto è chiaro. */
  lancia(nome, x, y, z, vx, vy, vz, grande, chiaro = 1, dorme = 0) {
    const T = this.tipi[nome], posti = Math.max(6, Math.round(T.n * TANTE.k)), i = T.i = (T.i + 1) % posti, k = i * N; T.usati = Math.max(T.usati, i + 1)
    const g = 5 + Math.hypot(vx, vz) * 1.4; A.set(tra(-1, 1), tra(-1, 1), tra(-1, 1)).normalize(); T.s.set([x, y, z, vx, vy, vz, grande, A.x, A.y, A.z, tra(0.4, 1) * g, 0, dorme, 0], k); Q.set(tra(-1, 1), tra(-1, 1), tra(-1, 1), tra(-1, 1)).normalize().toArray(T.q, i * 4)
    const t = chiaro * tra(0.85, 1.15); T.o.setColorAt(i, C.setRGB(t * tra(0.96, 1.05), t, t * tra(0.92, 1.03))); T.o.instanceColor.needsUpdate = true; T.o.count = T.usati; T.o.visible = true; T.sveglio = true; this.scrivi(T, i)
  }
  scrivi(T, i) { const k = i * N, g = T.s[k + 6]; T.o.setMatrixAt(i, M.compose(P.set(T.s[k], T.s[k + 1], T.s[k + 2]), Q.fromArray(T.q, i * 4), S.set(g, g, g))); T.o.instanceMatrix.needsUpdate = true }
  /** suolo(x, z): quota della neve; soffice(x, z): 0 battuta … 1 fresca. urta(T, k): chi vuole sapere quando un sasso batte forte. */
  passo(dt, suolo, soffice) {
    this.t += dt; if (!(dt > 0)) return
    for (const nome in this.tipi) {
      const T = this.tipi[nome]; if (!T.sveglio) continue; let vivi = 0; const s = T.s
      for (let i = 0; i < T.usati; i++) {
        const k = i * N; if (s[k + 12]) continue; vivi++; s[k + 13] += dt; const g = s[k + 6], r = g * (T.rotola ? 0.30 : 0.05)
        s[k + 4] -= 9.81 * dt; const f = Math.exp(-dt * T.aria); s[k + 3] *= f; s[k + 4] *= f; s[k + 5] *= f
        if (nome === 'aghi') { s[k + 3] += Math.sin(this.t * 7 + i) * 1.6 * dt; s[k + 5] += Math.cos(this.t * 6 + i * 2) * 1.6 * dt } // un rametto leggero cade ondeggiando
        s[k] += s[k + 3] * dt; s[k + 1] += s[k + 4] * dt; s[k + 2] += s[k + 5] * dt
        const h = suolo(s[k], s[k + 2]); if (s[k + 1] < h + r) {
          const e = 0.3, gx = (suolo(s[k] + e, s[k + 2]) - h) / e, gz = (suolo(s[k], s[k + 2] + e) - h) / e, n = NN.set(-gx, 1, -gz).normalize(), q = soffice ? soffice(s[k], s[k + 2]) : 0, un = s[k + 3] * n.x + s[k + 4] * n.y + s[k + 5] * n.z; s[k + 1] = h + r * (1 - 0.7 * q)
          if (un < 0) { const j = -(1 + (un < -0.7 ? T.molla * (1 - 0.85 * q) : 0)) * un; s[k + 3] += n.x * j; s[k + 4] += n.y * j; s[k + 5] += n.z * j; if (un < -2.5 && g > 0.05) this.batte?.(s[k], h, s[k + 2], -un, g) }
          // la neve frena: un sasso piccolo si pianta presto, uno grosso rotola a valle; la fresca ferma tutti
          const frena = (T.rotola ? 1.1 + 0.16 / (g + 0.03) : 9) * (1 + 7 * q), v = Math.hypot(s[k + 3], s[k + 4], s[k + 5]), c = v > 1e-4 ? Math.max(0, 1 - frena * dt / v - dt * (T.rotola ? 0.35 : 4)) : 0; s[k + 3] *= c; s[k + 4] *= c; s[k + 5] *= c
          if (T.rotola) { A.set(s[k + 5] * n.y - s[k + 4] * n.z, s[k + 3] * n.z - s[k + 5] * n.x, s[k + 4] * n.x - s[k + 3] * n.y); const l = A.length(); if (l > 1e-4) { s[k + 7] = A.x / l; s[k + 8] = A.y / l; s[k + 9] = A.z / l; s[k + 10] = l / Math.max(0.01, g * 0.4) } else s[k + 10] = 0 } else { s[k + 10] *= Math.exp(-dt * 12); // piatto sulla neve
            A.set(0, 1, 0).applyQuaternion(Q.fromArray(T.q, i * 4)); if (nome !== 'aghi') { D.setFromUnitVectors(A, A.dot(n) < 0 ? n.clone().negate() : n); D.slerp(new THREE.Quaternion(), Math.exp(-dt * 14)); Q.premultiply(D).toArray(T.q, i * 4) } }
          s[k + 11] = v * c < 0.12 ? s[k + 11] + dt : 0; if (s[k + 11] > 0.25) { s[k + 12] = 1; s[k + 1] = h + (T.rotola ? g * (0.16 - 0.10 * q) : 0.006) }
        }
        const w = s[k + 10] * dt; if (w > 1e-4) Q.fromArray(T.q, i * 4).premultiply(D.setFromAxisAngle(A.set(s[k + 7], s[k + 8], s[k + 9]), Math.min(2, w))).normalize().toArray(T.q, i * 4)
        if (s[k + 13] > 14) s[k + 12] = 1; this.scrivi(T, i)
      }
      T.sveglio = vivi > 0
    }
  }
  /** Chi ci passa sopra sposta di nuovo i sassi già fermi. */
  calcia(x, z, vx, vz, raggio = 0.3) { const v = Math.hypot(vx, vz); let n = 0; for (const nome of ['ghiaia', 'ghiaia2', 'sasso']) { const T = this.tipi[nome], s = T.s; for (let i = 0; i < T.usati; i++) { const k = i * N; if (!s[k + 12] || !s[k + 6] || Math.abs(s[k] - x) > raggio || Math.abs(s[k + 2] - z) > raggio) continue; s[k + 12] = s[k + 11] = s[k + 13] = 0; s[k + 3] = vx * tra(0.2, 0.7) + tra(-1, 1); s[k + 4] = tra(0.3, 1) + v * 0.06; s[k + 5] = vz * tra(0.2, 0.7) + tra(-1, 1); T.sveglio = true; n++ } } return n }
  togli() { for (const k in this.tipi) { const T = this.tipi[k]; T.usati = 0; T.i = -1; T.s.fill(0); T.o.count = 0; T.o.visible = false; T.sveglio = false } }
}
