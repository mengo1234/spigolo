// Il vento: una brezza che c'è sempre (rami, bandiere, suono) e folate che arrivano da ponente, attraversano la pista e passano oltre.
// La neve che solleva si vede poco e di rado: una foschia bassa, larga e morbida che scivola sulle dorsali più esposte per qualche decina di secondi,
// poi minuti d'aria pulita. Niente lingue, niente fronti. Solo in bufera si alza ovunque, e resta foschia. Quanto tira lo decide il tempo che fa (cielo.js).
//   VENTO.qui      0..1 quanta folata c'è adesso attorno alla macchina da presa (la usano suono e fiocchi)
//   VENTO.vela     0..1 quanta neve sollevata si vede adesso (0 quasi sempre)
//   vento.folata(1) ne fa partire una subito
import * as THREE from 'three'
import { GLSL_ARIA } from './luce.js'
import { ARIA_VIVA, GRANELLO, VELO, SCURO } from './spruzzi.js'
import { Aria } from './flusso.js'
import { ARIA_BOSCO } from './alberi.js'
import { NATURA } from './natura.js'
import { qualita } from './qualita.js'

export const VENTO = { x: 0.8, z: -0.6, qui: 0, brezza: 0.3, vela: 0 }
const LATO = 41, MAGLIA = 2.5, VEL = 13, tra = (a, b) => a + (b - a) * Math.random(), limita = (v, a, b) => Math.min(b, Math.max(a, v)), liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }

/** Rumore morbido che si ripete senza bordi, calcolato una volta: R a macchie larghe, G fine. */
function trama(L = 128) {
  const caso = (a, b, s) => { const n = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n) }, d = new Uint8Array(L * L * 4)
  const g = (x, y, n, s) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), c = (p, q) => caso(p % n, q % n, s); return (c(i, j) * (1 - a) + c(i + 1, j) * a) * (1 - b) + (c(i, j + 1) * (1 - a) + c(i + 1, j + 1) * a) * b }
  const f = (u, v, n, s) => g(u * n, v * n, n, s) * 0.55 + g(u * n * 2, v * n * 2, n * 2, s + 1) * 0.29 + g(u * n * 4, v * n * 4, n * 4, s + 2) * 0.16
  for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) { const k = (j * L + i) * 4; d[k] = 255 * f(i / L, j / L, 5, 1); d[k + 1] = 255 * f(i / L, j / L, 9, 7); d[k + 3] = 255 }
  const t = new THREE.DataTexture(d, L, L); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t
}

export class Vento {
  /** quota(x, z): la neve com'è disegnata. nodo(x, z): lo stesso, ma solo nei punti della maglia (quattro volte meno conti). spruzzi: quelli della scena. */
  constructor(scena, sole, spruzzi, mondo, quota, nodo = quota) {
    Object.assign(this, { sp: spruzzi, mondo, quota: quota ?? ((x, z) => mondo.altezza(x, z)) }); this.nodo = nodo ?? this.quota; this.attesa = 5; this.f = null; this.av = new THREE.Vector3(); this.centro = [1e9, 1e9]
    const g = this.g = new THREE.InstancedBufferGeometry(), n = LATO * LATO, I = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage))
    for (let j = 0; j < LATO - 1; j++) for (let i = 0; i < LATO - 1; i++) { const k = j * LATO + i; I.push(k, k + LATO, k + 1, k + 1, k + LATO, k + LATO + 1) } g.setIndex(I) // la stessa diagonale del terreno: i veli non lo bucano
    this.aria = new Aria(mondo, LATO, MAGLIA); this.aria.eroe = spruzzi?.eroe; g.setAttribute('aria', new THREE.BufferAttribute(this.aria.dati, 3).setUsage(THREE.DynamicDrawUsage)) // corsa, neve portata, riparo: la fisica sta in flusso.js
    this.folataIn = (x, z) => this.in(x, z)
    g.setAttribute('strato', new THREE.InstancedBufferAttribute(new Float32Array([0.35, 0, 1.0, 0.5, 2.0, 1]), 2)); g.instanceCount = 3 // quota sopra la neve · 0 rasoterra, 1 il velo più alto e più largo
    this.u = { uTempo: { value: 0 }, uFronte: { value: new THREE.Vector3(0, 0, 18) }, uVela: { value: 0 }, uCentro: { value: new THREE.Vector3() }, uSole: { value: sole }, uScuro: SCURO, trama: { value: trama() } }
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.u,
      vertexShader: 'attribute vec2 strato; attribute vec3 aria; varying vec3 vA; varying vec3 vP; varying vec2 vS; void main(){ vA=aria; vP=position+vec3(0.,strato.x*(1.+.4*aria.y+.4*aria.z),0.); vS=strato; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }',
      fragmentShader: /* glsl */`${GLSL_ARIA}
      uniform float uTempo, uVela; uniform vec3 uFronte, uCentro, uSole, uScuro; uniform sampler2D trama; varying vec3 vA, vP; varying vec2 vS;
      // foschia: macchie larghe appena allungate nel verso del vento, che si sciolgono una nell'altra. Mai un bordo netto.
      void main(){
        float t=uTempo, u=dot(vP.xz,vec2(.8,-.6)), v=dot(vP.xz,vec2(.6,.8)), d=distance(vP,cameraPosition), r=distance(vP.xz,uCentro.xz);
        float onda=(u-uFronte.x+7.*sin(v*.07)+4.*sin(v*.19+1.))/(uFronte.z*1.5), R=uFronte.y*exp(-onda*onda), s=vS.y;
        float m=v+(texture2D(trama,vec2((u-3.*t)*.009,v*.02+s*.3)).r-.5)*14.;
        float k=texture2D(trama,vec2((u-(6.-2.*s)*t)*.010+s*.37,m*.022)).r*.62+texture2D(trama,vec2((u-(8.-2.*s)*t)*.026,m*.055+.3+s*.2)).g*.38;
        float a=smoothstep(.34,.78,k)*(.10+.12*R)*uVela*mix(1.,.62,s);
        a*=mix(1.,smoothstep(.02,.6,vA.y)*.7+.3,1.-s)*smoothstep(3.,14.,d)*(1.-smoothstep(24.,48.,r)); // nasce lontano dagli occhi e si perde prima del bordo
        a*=smoothstep(0.,.16,abs(normalize(vP-cameraPosition).y)+.05); // di taglio non diventa una riga
        if(a<.004) discard;
        float contro=pow(max(0.,dot(normalize(vP-cameraPosition),normalize(uSole))),5.); vec3 c=mix(vec3(.80,.85,.93),vec3(.93,.94,.95),smoothstep(.4,.8,k))+vec3(1.,.86,.62)*contro*.22;
        gl_FragColor=vec4(ariaNeve(c*uScuro),min(a,.24));
      }` })
    this.m = new THREE.Mesh(g, m); this.m.frustumCulled = false; this.m.renderOrder = 3; this.m.matrixAutoUpdate = false; scena.add(this.m)
  }
  /** Fa partire una folata: forza 0..1.3. */
  folata(forza = 1) { this.f = { forza, da: -58, largo: tra(16, 30) } }
  /** Quanta folata c'è in un punto, 0..1.3. */
  in(x, z) { const F = this.u.uFronte.value, u = x * 0.8 - z * 0.6, v = x * 0.6 + z * 0.8, o = (u - F.x + 7 * Math.sin(v * 0.07) + 4 * Math.sin(v * 0.19 + 1)) / F.z; return F.y * Math.exp(-o * o) }

  aggiorna(dt, camera, t) {
    const p = camera.position, tira = limita(this.mondo.cielo?.T?.vento ?? 1, 0.1, 2.6), p01 = Math.min(1.1, qualita.ora.particelle ?? 1), av = camera.getWorldDirection(this.av), l = Math.hypot(av.x, av.z) || 1; av.x /= l; av.z /= l
    this.u.uTempo.value = t % 4000; this.g.instanceCount = p01 < 0.6 ? 1 : p01 < 0.9 ? 2 : 3
    // ───── non tira dappertutto né sempre: conta il posto (flusso.js) e in mezzo ci sono minuti di calma; in bufera si sente ovunque
    this.qui ??= 0.6; this.meta ??= 0.6; this.qui += (this.meta - this.qui) * (1 - Math.exp(-dt * 0.7))
    const posto = this.qui + (1 - this.qui) * limita((tira - 1.1) / 1.5, 0, 0.75), onda = limita(0.55 + 0.75 * Math.sin(t * 0.075 + 1) + 0.2 * Math.sin(t * 0.19), 0, 1); VENTO.posto = posto
    VENTO.brezza = limita((0.56 + 0.12 * Math.sin(t * 0.21) + 0.1 * Math.sin(t * 0.53 + 2)) * tira * (0.45 + 0.55 * posto) * (0.4 + 0.6 * onda), 0, 1.1) // mai ferma del tutto: un filo d'aria c'è sempre, e i rami lo dicono
    // ───── la neve che si alza: solo sulle dorsali scoperte, e per poco; fra una volta e l'altra passano minuti. In bufera dappertutto
    const forte = liscio(1.4, 2.4, tira), quando = liscio(0.62, 0.95, 0.5 + 0.5 * Math.sin(t * 0.017 + 0.6) * (0.75 + 0.25 * Math.sin(t * 0.0071 + 2))), vuole = Math.max(forte, 0.55 * liscio(0.72, 1, this.qui) * quando * Math.min(1, tira))
    VENTO.vela += (vuole - VENTO.vela) * (1 - Math.exp(-dt * 0.35)); const vela = this.u.uVela.value = VENTO.vela < 0.01 ? 0 : VENTO.vela * (1 + 0.8 * forte); this.m.visible = vela > 0
    // ───── la folata nasce sopravento, ci passa addosso e se ne va
    const F = this.u.uFronte.value, u0 = p.x * 0.8 - p.z * 0.6
    if (!this.f && (this.attesa -= dt * tira * limita(posto * 1.6, 0.15, 1)) < 0) { this.folata(tra(0.55, 1.15) * Math.min(1.2, 0.6 + 0.4 * tira)); this.attesa = tra(26, 60) - 16 * forte; this.f.c = u0 + this.f.da }
    if (this.f) { const f = this.f; f.c ??= u0 + f.da; f.c += VEL * dt; F.set(f.c, f.forza * limita(posto * 1.3, 0, 1), f.largo); if (f.c > u0 + 75 || f.c < u0 - 140) { this.f = null; F.y = 0 } } else F.y = 0
    const qui = Math.min(1, this.in(p.x + av.x * 6, p.z + av.z * 6)); VENTO.qui += (qui - VENTO.qui) * (1 - Math.exp(-dt * 4))
    this.aria.passo(dt, t, VENTO.brezza, this.folataIn, p); ARIA_VIVA.campo = this.aria.pronta ? this.aria : null
    { const w = 1.1 * VENTO.brezza + 7.5 * VENTO.qui; ARIA_VIVA.x = VENTO.x * w; ARIA_VIVA.z = VENTO.z * w; ARIA_VIVA.forza = VENTO.qui }
    ARIA_BOSCO.uVento.value = NATURA.vento * (0.7 + 0.4 * tira + 2.2 * VENTO.qui)
    // ───── i veli seguono il terreno, a passi della sua maglia
    const X0 = this.mondo.min?.[0] ?? 0, Z0 = this.mondo.min?.[1] ?? 0, ci = Math.round((p.x + av.x * 20 - X0) / MAGLIA), cj = Math.round((p.z + av.z * 20 - Z0) / MAGLIA)
    if (Math.abs(ci - this.centro[0]) > 2 || Math.abs(cj - this.centro[1]) > 2) {
      this.centro = [ci, cj]; const P = this.g.attributes.position, A = P.array, h = LATO >> 1; let k = 0
      for (let j = -h; j <= h; j++) for (let i = -h; i <= h; i++) { const x = X0 + (ci + i) * MAGLIA, z = Z0 + (cj + j) * MAGLIA; A[k++] = x; A[k++] = this.nodo(x, z); A[k++] = z }
      this.aria.rifai(A); this.meta = this.aria.esposto(p.x, p.z, this.quota); this.g.attributes.aria.needsUpdate = true; P.needsUpdate = true; this.u.uCentro.value.set(X0 + ci * MAGLIA, 0, Z0 + cj * MAGLIA)
    }
    const quante = (n) => Math.floor(n * dt * p01 + Math.random()), B = VENTO.brezza
    const W = this.aria, sciame = (n, da, cosa) => { for (; n > 0; n--) { const c = da[Math.random() * da.length | 0], x = c.x + tra(-1.4, 1.4), z = c.z + tra(-1.4, 1.4); cosa(c, x, this.quota(x, z), z, this.in(x, z)) } }
    // ───── i grani che saltellano: bassi, a sciami, veloci quanto l'aria in quel punto, e solo dove c'è neve da staccare
    for (let n = quante((40 * B + 70 * VENTO.qui) * vela); n > 0; n--) {
      const d = 2.5 + 15 * Math.random() ** 1.4, q = tra(-0.75, 0.75) * (d + 2), x = p.x + av.x * d - av.z * q, z = p.z + av.z * d + av.x * q, R = this.in(x, z), k = W.dove(x, z)
      if (k < 0 || Math.random() > W.carico[k] || Math.sin(x * 0.7 + z * 1.1 - t * 3) + Math.sin(x * 0.31 - z * 0.53 + t) < 0.4 - 2 * R) continue
      const y = this.quota(x, z), h = tra(0.015, 0.12 + 0.3 * R), o = W.soffio(x, z, h), g = tra(1.2, 1.9)
      this.sp.lancia(x, y + h, z, o[0] * g, o[1] * g + tra(0.35, 1.3 + R), o[2] * g, tra(0.004, 0.009), GRANELLO, y - 1.2, 0.5, 1.5)
    }
    // ───── creste e dossi fumano: la neve parte dal ciglio, sale appena e si stende sottovento
    if (W.creste.length) sciame(quante(Math.min(16, W.creste.length) * (0.3 * B + 0.7 * VENTO.qui) * vela), W.creste, (c, x, y, z, R) => {
      const k = c.c * (0.4 * B + R); if (Math.random() > 0.2 + k) return; const o = W.soffio(x, z, 0.3), g = tra(0.8, 1.3)
      this.sp.lancia(x, y + tra(0.05, 0.25), z, o[0] * g, o[1] * g + tra(0.1, 0.7) + 0.6 * R, o[2] * g, tra(1.1, 2.2 + k), VELO, y - 3, 0.22 + 0.2 * Math.min(1, k), 0.8)
    })
    // ───── dove l'aria si calma la neve ricade: una pioggerella di grani che si posa
    if (W.posa.length) sciame(quante(Math.min(24, W.posa.length) * (0.4 * B + VENTO.qui) * vela), W.posa, (c, x, y, z) => { if (Math.random() > c.c * 1.4) return; const h = tra(0.3, 1.1), o = W.soffio(x, z, h); this.sp.lancia(x, y + h, z, o[0], -0.2, o[2], tra(0.006, 0.016), GRANELLO, y - 0.02, 0.8, 0.9) })
    if (!this.f) return
    // ───── quello che la folata porta con sé: veli larghi e quasi trasparenti, che passano e si sciolgono
    for (let n = quante(26 * vela); n > 0; n--) {
      const d = tra(9, 38), q = tra(-0.62, 0.62) * (d + 6), x = p.x + av.x * d - av.z * q, z = p.z + av.z * d + av.x * q, R = this.in(x, z); if (Math.random() > R) continue
      const y = this.quota(x, z), w = tra(4, 8) * (0.6 + 0.4 * R), vx = 0.8 * w, vz = -0.6 * w, su = (this.quota(x + vx * 0.4, z + vz * 0.4) - y) / 0.4
      this.sp.lancia(x, y + tra(0.3, 1.2), z, vx, su + 0.2, vz, tra(1.4, 2.8), VELO, y - 3, 0.24, 0.9)
    }
    // i rami battuti dalla folata si scaricano
    if (VENTO.qui > 0.45 && (this.colpo = (this.colpo ?? 0) - dt) < 0) { this.colpo = 0.55; const d = tra(8, 34), q = tra(-14, 14), x = p.x + av.x * d - av.z * q, z = p.z + av.z * d + av.x * q; this.mondo.boschi?.scrolla?.(x, this.quota(x, z), z, 9, 0.4 * VENTO.qui, null, 1) }
  }
}
