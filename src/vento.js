// Il vento: una brezza che c'è sempre e folate che arrivano da ponente, attraversano la pista e passano oltre.
// La neve corre rasoterra a lingue (veli sovrapposti che seguono il terreno), la folata ne stacca sbuffi e cristalli, ogni tanto un mulinello;
// sotto la brezza resta un filo di nebbiolina. Quanto tira lo decide il tempo che fa (cielo.js).
//   VENTO.qui      0..1 quanta folata c'è adesso attorno alla macchina da presa (la usano suono e fiocchi)
//   vento.folata(1) ne fa partire una subito
import * as THREE from 'three'
import { GLSL_ARIA } from './luce.js'
import { ARIA_VIVA, GRANELLO, NUVOLA, VELO, SCURO } from './spruzzi.js'
import { ARIA_BOSCO } from './alberi.js'
import { NATURA } from './natura.js'
import { qualita } from './qualita.js'

export const VENTO = { x: 0.8, z: -0.6, qui: 0, brezza: 0.3 }
const LATO = 41, MAGLIA = 2.5, VEL = 13, tra = (a, b) => a + (b - a) * Math.random(), limita = (v, a, b) => Math.min(b, Math.max(a, v))

/** Rumore morbido che si ripete senza bordi, calcolato una volta: R a macchie larghe, G fine. */
function trama(L = 128) {
  const caso = (a, b, s) => { const n = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n) }, d = new Uint8Array(L * L * 4)
  const g = (x, y, n, s) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), c = (p, q) => caso(p % n, q % n, s); return (c(i, j) * (1 - a) + c(i + 1, j) * a) * (1 - b) + (c(i, j + 1) * (1 - a) + c(i + 1, j + 1) * a) * b }
  const f = (u, v, n, s) => g(u * n, v * n, n, s) * 0.55 + g(u * n * 2, v * n * 2, n * 2, s + 1) * 0.29 + g(u * n * 4, v * n * 4, n * 4, s + 2) * 0.16
  for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) { const k = (j * L + i) * 4; d[k] = 255 * f(i / L, j / L, 5, 1); d[k + 1] = 255 * f(i / L, j / L, 9, 7); d[k + 3] = 255 }
  const t = new THREE.DataTexture(d, L, L); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t
}

export class Vento {
  /** quota(x, z): la neve com'è disegnata. spruzzi: quelli della scena. */
  constructor(scena, sole, spruzzi, mondo, quota) {
    Object.assign(this, { sp: spruzzi, mondo, quota: quota ?? ((x, z) => mondo.altezza(x, z)) }); this.attesa = 5; this.f = null; this.av = new THREE.Vector3(); this.centro = [1e9, 1e9]
    const g = this.g = new THREE.InstancedBufferGeometry(), n = LATO * LATO, I = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage))
    for (let j = 0; j < LATO - 1; j++) for (let i = 0; i < LATO - 1; i++) { const k = j * LATO + i; I.push(k, k + LATO, k + 1, k + 1, k + LATO, k + LATO + 1) } g.setIndex(I) // la stessa diagonale del terreno: i veli non lo bucano
    g.setAttribute('strato', new THREE.InstancedBufferAttribute(new Float32Array([0.1, 0, 0.42, 0, 1.5, 1, 0.9, 0, 1.6, 0, 2.5, 0]), 2)); g.instanceCount = 6 // quota sopra la neve, 1 = nebbiolina
    this.u = { uTempo: { value: 0 }, uFronte: { value: new THREE.Vector3(0, 0, 18) }, uBrezza: { value: 0.3 }, uCentro: { value: new THREE.Vector3() }, uSole: { value: sole }, uScuro: SCURO, trama: { value: trama() } }
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.u,
      vertexShader: 'attribute vec2 strato; varying vec3 vP; varying vec2 vS; void main(){ vP=position+vec3(0.,strato.x,0.); vS=strato; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }',
      fragmentShader: /* glsl */`${GLSL_ARIA}
      uniform float uTempo, uBrezza; uniform vec3 uFronte, uCentro, uSole, uScuro; uniform sampler2D trama; varying vec3 vP; varying vec2 vS;
      void main(){
        float t=uTempo, u=dot(vP.xz,vec2(.8,-.6)), v=dot(vP.xz,vec2(.6,.8)), d=distance(vP,cameraPosition), r=distance(vP.xz,uCentro.xz);
        float onda=(u-uFronte.x+7.*sin(v*.07)+4.*sin(v*.19+1.))/uFronte.z, R=uFronte.y*exp(-onda*onda), a, k, bordo=1.-smoothstep(30.,48.,r);
        if(vS.y>.5){ // la nebbiolina: larga, lenta, appena
          k=texture2D(trama,vec2((u-2.2*t)*.011,(v+3.*sin(u*.05+t*.1))*.017)).r*.65+texture2D(trama,vec2((u-3.4*t)*.027,v*.04+.3)).g*.35;
          a=smoothstep(.42,.72,k)*(.07+.13*uBrezza+.16*R)*smoothstep(5.,16.,d);
        } else {
          float m=v+sin(u*.11+t*.7)*.8+sin(u*.33-t*1.3)*.22, s=vS.x, f=uBrezza*.55*exp(-2.*s)+R;
          k=texture2D(trama,vec2((u-8.*t)*.03+s*.37,m*.13+s*.21)).r*.58+texture2D(trama,vec2((u-12.5*t)*.075+s*.71,m*.5)).g*.42; // lingue lunghe nel verso del vento
          a=smoothstep(.7-.27*f,.92-.2*f,k)*min(1.,.25+f)*(.85*exp(-.55*s))*smoothstep(1.2,4.5,d);
        }
        a*=bordo; if(a<.012) discard;
        float contro=pow(max(0.,dot(normalize(vP-cameraPosition),normalize(uSole))),5.); vec3 c=mix(vec3(.74,.81,.93),vec3(1.,.99,.97),smoothstep(.35,.75,k)); c+=vec3(1.,.86,.62)*contro*.5;
        gl_FragColor=vec4(ariaNeve(c*uScuro),min(a,.8));
      }` })
    this.m = new THREE.Mesh(g, m); this.m.frustumCulled = false; this.m.renderOrder = 3; this.m.matrixAutoUpdate = false; scena.add(this.m)
  }
  /** Fa partire una folata: forza 0..1.3. */
  folata(forza = 1) { this.f = { forza, da: -58, largo: tra(13, 24), mulinello: Math.random() < 0.4 ? { d: tra(24, 42), l: tra(-8, 8), t: 0 } : null } }
  /** Quanta folata c'è in un punto, 0..1.3. */
  in(x, z) { const F = this.u.uFronte.value, u = x * 0.8 - z * 0.6, v = x * 0.6 + z * 0.8, o = (u - F.x + 7 * Math.sin(v * 0.07) + 4 * Math.sin(v * 0.19 + 1)) / F.z; return F.y * Math.exp(-o * o) }

  aggiorna(dt, camera, t) {
    const p = camera.position, tira = limita(this.mondo.cielo?.T?.vento ?? 1, 0.1, 2.6), p01 = Math.min(1.1, qualita.ora.particelle ?? 1), av = camera.getWorldDirection(this.av), l = Math.hypot(av.x, av.z) || 1; av.x /= l; av.z /= l
    this.u.uTempo.value = t % 4000; this.g.instanceCount = Math.min(this.f ? 6 : 3, p01 < 0.6 ? 2 : p01 < 0.9 ? 5 : 6) // i veli alti servono solo nella folata
    VENTO.brezza = this.u.uBrezza.value = limita((0.36 + 0.16 * Math.sin(t * 0.21) + 0.1 * Math.sin(t * 0.53 + 2)) * tira, 0.05, 1.1)
    // ───── la folata nasce sopravento, ci passa addosso e se ne va
    const F = this.u.uFronte.value, u0 = p.x * 0.8 - p.z * 0.6
    if (!this.f && (this.attesa -= dt * tira) < 0) { this.folata(tra(0.55, 1.15) * Math.min(1.2, 0.6 + 0.4 * tira)); this.attesa = tra(6, 15); this.f.c = u0 + this.f.da }
    if (this.f) { const f = this.f; f.c ??= u0 + f.da; f.c += VEL * dt; F.set(f.c, f.forza, f.largo); if (f.c > u0 + 75 || f.c < u0 - 140) { this.f = null; F.y = 0 } } else F.y = 0
    const qui = Math.min(1, this.in(p.x + av.x * 6, p.z + av.z * 6)); VENTO.qui += (qui - VENTO.qui) * (1 - Math.exp(-dt * 4))
    { const w = 1.1 * VENTO.brezza + 7.5 * VENTO.qui; ARIA_VIVA.x = VENTO.x * w; ARIA_VIVA.z = VENTO.z * w; ARIA_VIVA.forza = VENTO.qui }
    ARIA_BOSCO.uVento.value = NATURA.vento * (0.7 + 0.4 * tira + 2.2 * VENTO.qui)
    // ───── i veli seguono il terreno, a passi della sua maglia
    const X0 = this.mondo.min?.[0] ?? 0, Z0 = this.mondo.min?.[1] ?? 0, ci = Math.round((p.x + av.x * 20 - X0) / MAGLIA), cj = Math.round((p.z + av.z * 20 - Z0) / MAGLIA)
    if (Math.abs(ci - this.centro[0]) > 2 || Math.abs(cj - this.centro[1]) > 2) {
      this.centro = [ci, cj]; const P = this.g.attributes.position, A = P.array, h = LATO >> 1; let k = 0
      for (let j = -h; j <= h; j++) for (let i = -h; i <= h; i++) { const x = X0 + (ci + i) * MAGLIA, z = Z0 + (cj + j) * MAGLIA; A[k++] = x; A[k++] = this.quota(x + 1e-3, z + 1e-3); A[k++] = z }
      P.needsUpdate = true; this.u.uCentro.value.set(X0 + ci * MAGLIA, 0, Z0 + cj * MAGLIA)
    }
    if (!this.f) return
    // ───── quello che la folata stacca: lembi, cristalli che filano via, qualche sbuffo dai dossi
    for (let n = Math.floor(300 * dt * p01 + Math.random()); n > 0; n--) {
      const d = tra(7, 38), q = tra(-0.62, 0.62) * (d + 6), x = p.x + av.x * d - av.z * q, z = p.z + av.z * d + av.x * q, R = this.in(x, z); if (Math.random() > R) continue
      const y = this.quota(x, z), w = tra(6, 12) * (0.6 + 0.4 * R), vx = 0.8 * w + tra(-1, 1), vz = -0.6 * w + tra(-1, 1), su = (this.quota(x + vx * 0.4, z + vz * 0.4) - y) / 0.4, c = Math.random()
      if (c < 0.5) this.sp.lancia(x, y + tra(0.1, 0.7), z, vx, su + 0.3, vz, tra(0.7, 2), VELO, y - 1.5, 1.7, 1.3)
      else if (c < 0.86) this.sp.lancia(x, y + tra(0.1, 1.6), z, vx, Math.max(0, su) + tra(1.5, 3.4), vz, tra(0.012, 0.03), GRANELLO, y - 2, 0.8, 0.9)
      else this.sp.lancia(x, y + 0.2, z, vx * 1.3, su + tra(0.8, 2), vz * 1.3, tra(0.5, 1.2), NUVOLA, y - 1, 0.75, 0.7)
    }
    // ───── il mulinello: una colonna di neve che gira e scappa col vento
    const M = this.f.mulinello
    if (M) {
      if (M.x === undefined) { if (VENTO.qui > 0.35) { M.x = p.x + av.x * M.d - av.z * M.l; M.z = p.z + av.z * M.d + av.x * M.l } } else if ((M.t += dt) < 4.5) {
        const k = Math.min(1, M.t / 0.8, (4.5 - M.t) / 1.2), y = this.quota(M.x, M.z); M.x += 0.8 * 3.4 * dt; M.z -= 0.6 * 3.4 * dt; M.a = (M.a ?? 0) + dt * 7
        for (let n = Math.floor(95 * dt * p01 * k + Math.random()); n > 0; n--) { const h = 5 * Math.random() ** 1.3 * k, r = 0.3 + 0.26 * h, vela = Math.random() < 0.45, a = M.a + h * 1.5 + (Math.random() < 0.5 ? 0 : 3.14) + tra(-0.5, 0.5), w = 4.5
          this.sp.lancia(M.x + Math.cos(a) * r, y + h + 0.1, M.z + Math.sin(a) * r, -Math.sin(a) * w + 2.7, 1.4, Math.cos(a) * w - 2, vela ? tra(0.4, 0.8) : tra(0.14, 0.3) + 0.03 * h, vela ? VELO : NUVOLA, y - 0.3, vela ? 2.2 : 1.1, vela ? 2.4 : 1.7) }
      }
    }
    // i rami battuti dalla folata si scaricano
    if (VENTO.qui > 0.45 && (this.colpo = (this.colpo ?? 0) - dt) < 0) { this.colpo = 0.55; const d = tra(8, 34), q = tra(-14, 14), x = p.x + av.x * d - av.z * q, z = p.z + av.z * d + av.x * q; this.mondo.boschi?.scrolla?.(x, this.quota(x, z), z, 9, 0.4 * VENTO.qui, null, 1) }
  }
}
