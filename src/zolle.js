// Le zolle: pezzi di neve compatta che si staccano, rimbalzano, rotolano a valle e si fermano mezzi affondati.
// Un disegno solo per tutte. Le usano gli atterraggi, le frenate, le cadute, i rami che si scaricano e la valanga (con blocchi veri).
import * as THREE from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { limita } from './corpo.js'
import { perLivello } from './qualita.js'
import { LUCE } from './luce.js'

const tra = (a, b) => a + (b - a) * Math.random()
const caso = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }
/** Quanto è fitta la maglia dei pezzi: `grosse` da vicino, `piccole` per briciole e lontananza (triangoli = 20 × (n + 1)²). */
export const ZOLLE = { grosse: 8, piccole: 4 }
perLivello(ZOLLE, { leggera: { grosse: 5, piccole: 2 }, media: { grosse: 6, piccole: 3 }, ultra: { grosse: 11, piccole: 5 } })
const STATO = 13 // x y z · vx vy vz · raggio · età · vita · asse di rotazione (3) · fermo da quanto
const Q = new THREE.Quaternion(), QG = new THREE.Quaternion(), A = new THREE.Vector3(), P = new THREE.Vector3(), S = new THREE.Vector3(), M = new THREE.Matrix4()

/** Un pezzo di neve rotto: tanti grumi pressati insieme, con le pieghe fra l'uno e l'altro, e un paio di lati appena spianati dove si è staccato: mai uno spigolo vivo, è neve. */
const grumi = (x, y, z, s) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = (t) => t * t * (3 - 2 * t), u = f(x - i), v = f(y - j), w = f(z - k), c = (a, b, d) => caso(i + a + (k + d) * 17.3, j + b + s * 5.7), m = (a, b, t) => a + (b - a) * t
  return m(m(m(c(0, 0, 0), c(1, 0, 0), u), m(c(0, 1, 0), c(1, 1, 0), u), v), m(m(c(0, 0, 1), c(1, 0, 1), u), m(c(0, 1, 1), c(1, 1, 1), u), v), w) - 0.5 }
export function pezzo(seme = 1, fine = 5, quanti = 15) {
  const base = new THREE.IcosahedronGeometry(1, fine); base.deleteAttribute('uv'); base.deleteAttribute('normal')
  const verso = (k, s) => new THREE.Vector3(caso(k, s) - 0.5, caso(k, s + 1) - 0.5, caso(k, s + 2) - 0.5).normalize()
  const g = mergeVertices(base, 1e-4), p = g.attributes.position, tagli = Array.from({ length: 2 }, (_, k) => verso(k, seme))
  const palle = Array.from({ length: quanti }, (_, k) => { const u = 1 - 2 * (k + 0.5) / quanti, a = k * 2.39996 + seme, h = Math.sqrt(1 - u * u), l = 0.42 + 0.34 * caso(k, seme + 7); return { c: new THREE.Vector3(Math.cos(a) * h, u, Math.sin(a) * h).multiplyScalar(l), r: 0.26 + 0.3 * caso(k, seme + 9) } })
  for (let i = 0; i < p.count; i++) {
    P.fromBufferAttribute(p, i); const { x, y, z } = P; let r = 0.62
    for (const { c, r: q } of palle) { const b = P.dot(c), d = q * q - c.lengthSq() + b * b; if (d <= 0) continue; const t = b + Math.sqrt(d), e = 0.1, h = Math.max(0, e - Math.abs(t - r)) / e; r = Math.max(r, t) + h * h * e * 0.25 } // i grumi si saldano, non si tagliano di netto
    r += 0.16 * grumi(x * 3.4 + 9, y * 3.4 + 9, z * 3.4 + 9, seme + 3) + 0.09 * grumi(x * 7.5 + 9, y * 7.5 + 9, z * 7.5 + 9, seme + 6)
    P.multiplyScalar(r); for (const [k, n] of tagli.entries()) { const e = P.dot(n) - (0.62 + 0.2 * caso(k, seme + 5)); if (e > 0) P.addScaledVector(n, -0.75 * e * e / (e + 0.09)) }
    p.setXYZ(i, P.x, P.y, P.z)
  }
  g.computeVertexNormals(); return g
}
/** Rumore a tre dimensioni: xyz la pendenza, w il valore. */
export const RUMORE = /* glsl */`float hG(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
      vec4 nG(vec3 x){ vec3 i=floor(x), f=fract(x), u=f*f*(3.-2.*f), d=6.*f*(1.-f); float a=hG(i),b=hG(i+vec3(1,0,0)),c=hG(i+vec3(0,1,0)),e=hG(i+vec3(1,1,0)),g=hG(i+vec3(0,0,1)),h=hG(i+vec3(1,0,1)),k=hG(i+vec3(0,1,1)),l=hG(i+vec3(1,1,1));
        float k1=b-a,k2=c-a,k3=g-a,k4=a-b-c+e,k5=a-c-g+k,k6=a-b-g+h,k7=-a+b+c-e+g-h-k+l; // valore e pendenza insieme: niente quadretti
        return vec4(d*vec3(k1+k4*u.y+k6*u.z+k7*u.y*u.z,k2+k5*u.z+k4*u.x+k7*u.z*u.x,k3+k6*u.x+k5*u.y+k7*u.x*u.y),a+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z); }`
/** La neve delle zolle: bianca, la luce le passa dentro (l'ombra resta chiara e azzurrina, mai grigia da sasso), granulosa da vicino e sbriciolata sul bordo; di notte buia come il resto. */
export function materiaZolle({ sforma = 0 } = {}) { // sforma: quanto ogni zolla è diversa dalle altre, partendo dalla stessa maglia (solo per i disegni a istanze)
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, envMapIntensity: 1.15, emissive: 0x2c4468, emissiveIntensity: 0.42 })
  m.customProgramCacheKey = () => `zolle${sforma}`; m.onBeforeCompile = (s) => {
    s.uniforms.uGrigio = LUCE.uGrigio
    if (sforma) s.defines = { ...s.defines, SFORMA: sforma.toFixed(2) }
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vGrana, vFine; varying mat3 vGiro; float gonfio=1.; ${RUMORE}`).replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      #if defined(USE_INSTANCING) && defined(SFORMA)
        { vec3 l=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)); vec3 seme=fract(l.xyz/max(l.x+l.y+l.z,1e-5)*31.)*17., d=normalize(position); // il seme viene dalle proporzioni: non cambia mentre rotola
          vec4 a=nG(d*1.5+seme), b=nG(d*3.7+seme.zxy); gonfio=1.+SFORMA*(1.5*(a.w-.5)+.62*(b.w-.5)); vec3 g=SFORMA*(2.25*a.xyz+2.3*b.xyz); objectNormal=normalize(objectNormal-.8*(g-d*dot(g,d))); }
      #endif`).replace('#include <begin_vertex>', `#include <begin_vertex>
      transformed*=gonfio;
      #ifdef USE_INSTANCING
        transformed*=smoothstep(.9,2.6,distance((modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz,cameraPosition)); // un blocco a un palmo dall'obiettivo coprirebbe tutto
      #endif
      #ifdef USE_INSTANCING
        { vec3 l3=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)); float l=(l3.x+l3.y+l3.z)/3.; vGrana=transformed*clamp(l*13.,2.4,10.)+fract(l3/max(l,1e-4)*10.3)*5.; vFine=transformed*l*150.+fract(l3/max(l,1e-4)*7.1)*40.; vGiro=normalMatrix*mat3(instanceMatrix)/max(l,1e-4); }
      #else
        vGrana=position*3.; vFine=position*length(modelMatrix[0].xyz)*150.; vGiro=normalMatrix/max(length(normalMatrix[0]),1e-4); // la grana non dipende da quanto è grande la cosa
      #endif`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform float uGrigio; varying vec3 vGrana, vFine; varying mat3 vGiro; ${RUMORE}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float passo=length(fwidth(vGrana)), l1=1.-smoothstep(.3,.9,passo), l2=1.-smoothstep(.12,.36,passo); vec4 g1=nG(vGrana), g2=nG(vGrana*2.7+4.); // lontano la grana sparisce, non sfarfalla
        // i grani veri, di sei millimetri e di due, uguali su una briciola e su un blocco: è da questi che si capisce che è neve e non gesso
        float pf=length(fwidth(vFine)), l3=1.-smoothstep(.35,1.1,pf), l4=1.-smoothstep(.12,.4,pf); vec4 g3=l3>0.?nG(vFine):vec4(0.,0.,0.,.5), g4=l4>0.?nG(vFine*2.9+7.):vec4(0.,0.,0.,.5); float fossa=1.-smoothstep(.12,.55,g3.w);
        normal=normalize(normal-vGiro*(g1.xyz*.3*l1+g2.xyz*.2*l2+g3.xyz*.42*l3+g4.xyz*.26*l4)); diffuseColor.rgb*=1.-.13*l1*(1.-smoothstep(.1,.6,g1.w))-.08*l2*(1.-g2.w)-l3*fossa*vec3(.24,.19,.12)-l4*(1.-g4.w)*.1;
        #ifdef FLAT_SHADED
          vec3 vNormal=nonPerturbedNormal;
        #endif
        float bordo=dot(normalize(vNormal),normalize(vViewPosition)); if(bordo<.1*g2.w*l2+.3*l3*max(0.,g3.w-.35)+.16*l4*g4.w) discard; // il contorno è sbriciolato
        normal=normalize(normal+(viewMatrix*vec4(0.,1.,0.,0.)).xyz*.9*uGrigio); // col cielo coperto la luce arriva da tutte le parti: una zolla è chiara come la neve attorno, non un sasso
        #if NUM_DIR_LIGHTS > 0
          vec3 sole=directionalLights[0].direction; normal=normalize(normal+sole*.5); // la neve non ha un lato nero: il sole ci entra e gira intorno
          totalEmissiveRadiance+=diffuseColor.rgb*directionalLights[0].color*(.012+.08*pow(max(0.,dot(-normalize(vViewPosition),sole)),2.)*(1.-.6*bordo)); // controsole il bordo si accende
        #endif
      }`)
      .replace('#include <opaque_fragment>', `outgoingLight=mix(outgoingLight,vec3(dot(outgoingLight,vec3(.2126,.7152,.0722)))*vec3(1.42,1.45,1.5),.85*uGrigio);
      #include <opaque_fragment>`)
  }
  return m
}

export class Zolle {
  /** quota(x, z): la neve com'è disegnata. n: quante al massimo; o: { geometria, ombra, sp }. sp (spruzzi.js): le zolle perdono farina in volo e si sbriciolano quando battono. */
  constructor(scena, quota, n = 150, o = {}) {
    Object.assign(this, { quota, n, usa: n, sp: o.sp }); this.f = new Float32Array(n * 3); this.s = new Float32Array(n * STATO); this.q = new Float32Array(n * 4); this.i = 0; this.vive = 0
    this.m = new THREE.InstancedMesh(o.geometria ?? pezzo(3, ZOLLE.grosse, 20), materiaZolle({ sforma: o.geometria ? 0 : 0.34 }), n); this.m.frustumCulled = false; this.m.count = 0; this.m.receiveShadow = true; this.m.castShadow = o.ombra ?? false; this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    this.m.userData.senzaPiede = true; this.m.onBeforeRender = (_, __, c) => { this.occhio = (this.occhio ?? new THREE.Vector3()).setFromMatrixPosition(c.matrixWorld) }; scena.add(this.m)
    if (!o.geometria) { const b = this.b = new THREE.InstancedMesh(pezzo(8, ZOLLE.piccole, 13), this.m.material, n); b.frustumCulled = false; b.count = 0; b.receiveShadow = true; b.instanceMatrix.setUsage(THREE.DynamicDrawUsage); b.userData.senzaPiede = true; scena.add(b) } // le briciole: stessa neve, forma leggera
  }
  lunga(n) { this.usa = Math.min(this.n, Math.max(8, n | 0)) }
  azzera() { this.s.fill(0); this.vive = 0; this.m.count = 0; if (this.b) this.b.count = 0 }

  /** Una zolla da (x, y, z) con la sua velocità; r: mezzo lato in metri; vita: secondi prima che la neve la ricopra. */
  lancia(x, y, z, vx, vy, vz, r = 0.05, vita = 9) {
    const i = this.i = (this.i + 1) % this.usa, k = i * STATO, s = this.s
    s[k] = x; s[k + 1] = y; s[k + 2] = z; s[k + 3] = vx; s[k + 4] = vy; s[k + 5] = vz; s[k + 6] = r * tra(0.65, 1.35); s[k + 7] = 0; s[k + 8] = vita * tra(0.8, 1.2); s[k + 9] = tra(-9, 9); s[k + 10] = tra(-5, 5); s[k + 11] = tra(-9, 9); s[k + 12] = 0
    Q.setFromEuler(new THREE.Euler(tra(0, 6), tra(0, 6), tra(0, 6))); this.q.set([Q.x, Q.y, Q.z, Q.w], i * 4); this.f.set([tra(0.8, 1.35), tra(0.55, 1), tra(0.75, 1.2)], i * 3); if (this.vive < i + 1) this.vive = i + 1
  }

  /** soffice 0..1: nella farina si fermano subito e affondano. toccata(x, z, r, v): ogni volta che una batte forte. */
  aggiorna(dt, soffice = 0, toccata = null) {
    if (!this.vive) return; const s = this.s, h = Math.min(dt, 0.05); let ultima = 0, c = 0, cb = 0; const sp = this.sp, rotte = this.rotte ??= []; rotte.length = 0
    for (let i = 0; i < this.vive; i++) {
      const k = i * STATO, r = s[k + 6]; if (!r) continue
      const eta = (s[k + 7] += h), resta = s[k + 8] - eta; if (resta <= 0) { s[k + 6] = 0; continue }
      ultima = i + 1
      if (s[k + 12] < 0.4) { // ancora in moto
        s[k + 4] -= 9.8 * h; s[k] += s[k + 3] * h; s[k + 1] += s[k + 4] * h; s[k + 2] += s[k + 5] * h
        if (sp && r > 0.022 && eta < 1.2 && Math.random() < h * 26 * Math.min(1, r * 14)) sp.lancia(s[k] + tra(-r, r), s[k + 1] + tra(-r, r), s[k + 2] + tra(-r, r), s[k + 3] * 0.7, s[k + 4] * 0.6, s[k + 5] * 0.7, tra(0.008, 0.02), 0, s[k + 1] - 3, 0.9, 1.6) // perde farina
        const x = s[k], z = s[k + 2], y = this.quota(x, z) + r * (0.42 - 0.17 * soffice)
        if (s[k + 1] < y) {
          const e = Math.max(0.25, r), gx = (this.quota(x + e, z) - this.quota(x - e, z)) / (2 * e), gz = (this.quota(x, z + e) - this.quota(x, z - e)) / (2 * e), l = 1 / Math.hypot(gx, 1, gz), vn = (-gx * s[k + 3] + s[k + 4] - gz * s[k + 5]) * l
          s[k + 1] = y
          if (vn < 0) { const rimbalzo = vn < -1 ? 1.28 - 0.2 * soffice : 1; s[k + 3] += gx * l * vn * rimbalzo; s[k + 4] -= l * vn * rimbalzo; s[k + 5] += gz * l * vn * rimbalzo; if (vn < -2.2) toccata?.(x, z, r, -vn); if (sp && vn < -1.3 && r > 0.02 && rotte.length < 40) rotte.push(i, x, y, z, -vn) }
          // rotola: le grosse vanno più lontano, la farina le frena
          const f = Math.exp(-h * (1.5 + 0.16 / Math.max(0.03, r) + 5 * soffice)); s[k + 3] *= f; s[k + 5] *= f
          s[k + 9] = s[k + 5] / r * 0.8; s[k + 10] *= f; s[k + 11] = -s[k + 3] / r * 0.8
          s[k + 12] = Math.hypot(s[k + 3], s[k + 5]) < 0.35 ? s[k + 12] + h : 0
        }
        A.set(s[k + 9], s[k + 10], s[k + 11]); const w = A.length(); Q.fromArray(this.q, i * 4); if (w > 0.01) { QG.setFromAxisAngle(A.divideScalar(w), Math.min(w * h, 1.2)); Q.premultiply(QG); Q.toArray(this.q, i * 4) }
      } else Q.fromArray(this.q, i * 4)
      const E = this.occhio, vede = E && r > 0.25 ? limita((Math.hypot(s[k] - E.x, s[k + 1] - E.y, s[k + 2] - E.z) - r - 1.7) / 2.6, 0, 1) : 1, via = limita(resta / 1.6, 0, 1) * vede, piu = limita(eta / 0.05, 0.3, 1); if (!vede) continue // niente macigni davanti agli occhi
      const g = s[k + 6] * piu * (0.55 + 0.45 * via) * Math.min(1, vede * 2), F = this.f
      P.set(s[k], s[k + 1] - (1 - via) * r * 1.3, s[k + 2]); S.set(g * F[i * 3], g * F[i * 3 + 1], g * F[i * 3 + 2]); M.compose(P, Q, S); if (this.b && (r < 0.034 || E && (s[k] - E.x) ** 2 + (s[k + 2] - E.z) ** 2 > (r * 260) ** 2)) this.b.setMatrixAt(cb++, M); else this.m.setMatrixAt(c++, M)
    }
    this.vive = ultima; this.scrivi(this.m, c); if (this.b) this.scrivi(this.b, cb)
    for (let q = 0; q < rotte.length; q += 5) this.rompi(rotte[q], rotte[q + 1], rotte[q + 2], rotte[q + 3], rotte[q + 4], soffice)
  }
  scrivi(m, c) { m.count = c; const b = m.instanceMatrix; b.clearUpdateRanges(); if (c) { b.addUpdateRange(0, c * 16); b.needsUpdate = true } }
  /** È neve, non un sasso: quando batte si spacca in briciole e lascia uno sbuffo; nella farina ci si infila e basta. */
  rompi(i, x, y, z, v, soffice) {
    const s = this.s, k = i * STATO, r = s[k + 6], forte = limita((v - 1) / 5, 0.15, 1), n = r < 0.03 ? 0 : Math.min(4, Math.round((1 - 0.7 * soffice) * tra(1, 4) * forte + 0.4)), sp = this.sp, vx = s[k + 3], vz = s[k + 5]
    if (r > 0.028) sp.lancia(x, y + r * 0.4, z, vx * 0.3, 0.5 * forte, vz * 0.3, r * tra(1.3, 2.1), 1, y - r, 0.55 * forte + 0.2, 1.1)
    for (let q = 2 + Math.round(5 * forte * Math.min(1, r * 16)); q > 0; q--) sp.lancia(x, y, z, vx * 0.6 + tra(-0.8, 0.8), tra(0.3, 1.5) * (0.5 + forte), vz * 0.6 + tra(-0.8, 0.8), tra(0.007, 0.018), 0, y - 0.05, 0.95, 1.3)
    if (!n) return; s[k + 6] = r * (1 - 0.1 * n); this.f[i * 3 + (n & 1) * 2] *= 0.82
    for (let q = 0; q < n; q++) this.lancia(x + tra(-r, r), y + r * 0.5, z + tra(-r, r), vx * tra(0.5, 1.1) + tra(-0.9, 0.9), tra(0.3, 1.3) * (0.5 + forte), vz * tra(0.5, 1.1) + tra(-0.9, 0.9), Math.max(0.007, r * tra(0.18, 0.42)), Math.max(3, s[k + 8] - s[k + 7]))
  }
}
