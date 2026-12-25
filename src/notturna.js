// La discesa di notte: luna sulla neve, lampada frontale morbida col suo cono di fiocchi, torce che scaldano la neve attorno.
// L'interruttore è uno solo. Se il mondo ha un cielo che sa che ora è (mondo.cielo.ora, src/cielo.js) si chiede a lui la notte e qui restano
// solo la lampada e le torce; se no si abbassa la luce che c'è e si accendono le stelle. A fine missione torna tutto com'era.
import * as THREE from 'three'
import { SCURO } from './spruzzi.js'

const ORA = 21.6, ESPOSTA = 0.19, V = new THREE.Vector3(), AVANTI = new THREE.Vector3()
/** Una luce che cala col quadrato della distanza e finisce senza bordo. */
const chiarore = () => { const n = 128, D = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const r = Math.min(1, Math.hypot(x + 0.5 - n / 2, y + 0.5 - n / 2) / (n / 2)), v = (1 - r * r) ** 2 / (1 + r * r * 14), k = (y * n + x) * 4; D[k] = D[k + 1] = D[k + 2] = 255 * v; D[k + 3] = 255 } const t = new THREE.DataTexture(D, n, n); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t }

export class Notturna {
  constructor(mondo) { this.mondo = mondo; this.prima = null; this.tinte = [] }
  /** Il chiarore sulla neve attorno a una torcia: segue le gobbe del terreno. Torna la maglia, da mettere nel mondo. */
  pozza(x, z, raggio = 6.5) {
    const M = this.mondo, n = 9, p = new Float32Array(n * n * 3), u = new Float32Array(n * n * 2), I = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = (i / (n - 1) * 2 - 1) * raggio, b = (j / (n - 1) * 2 - 1) * raggio, k = j * n + i; p.set([a, M.altezza(x + a, z + b) + 0.05, b], k * 3); u.set([i / (n - 1), j / (n - 1)], k * 2); if (i < n - 1 && j < n - 1) I.push(k, k + n, k + 1, k + 1, k + n, k + n + 1) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.setIndex(I)
    const m = new THREE.Mesh(g, this.matPozza ??= this.tinta(new THREE.MeshBasicMaterial({ map: this.carta ??= chiarore(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), 1, 0.5, 0.18, 0.5)); m.position.set(x, 0, z); return m
  }
  /** Le cose che fanno luce da sole tengono la stessa forza qualunque sia l'esposizione della notte. */
  tinta(m, r, g, b, forza) { this.tinte.push([m, new THREE.Color(r, g, b).multiplyScalar(forza)]); this.regola(m, this.tinte.at(-1)[1]); return m }
  regola(m, c) { m.color.copy(c).multiplyScalar(1 / (this.esposta || ESPOSTA)) }

  accendi(k, r, camera, d, occhi, t = 0) {
    const M = this.mondo, C = typeof M.cielo?.ora === 'function' ? M.cielo : null
    if (k && !this.prima) {
      this.prima = { e: r.toneMappingExposure, c: M.sole.color.clone(), i: M.sole.intensity, a: M.scena.environmentIntensity, ora: C?.ora() }
      if (!this.lampada) { this.lampada = new THREE.SpotLight(new THREE.Color(1, 0.93, 0.8), 0, 130, 1.12, 1, 0.55); this.lampada.castShadow = false; this.cono = this.fiocchi(); if (!C) this.stelle = this.cielo() }
      M.scena.add(this.lampada, this.lampada.target, this.cono); if (this.stelle) M.scena.add(this.stelle); C?.ora(ORA); if (!C) SCURO.value.setRGB(0.36, 0.45, 0.66)
    } else if (!k && this.prima) {
      const P = this.prima; if (C) C.ora(P.ora); else { r.toneMappingExposure = P.e; M.sole.color.copy(P.c); M.sole.intensity = P.i; M.scena.environmentIntensity = P.a; SCURO.value.setRGB(1, 1, 1) }
      M.scena.remove(this.lampada, this.lampada.target, this.cono); if (this.stelle) M.scena.remove(this.stelle); this.prima = null
    }
    if (!k) return
    if (!C) { r.toneMappingExposure = this.prima.e * ESPOSTA; M.sole.color.setRGB(0.55, 0.72, 1); M.sole.intensity = this.prima.i * 0.6; M.scena.environmentIntensity = this.prima.a * 0.9 }
    const e = C?.esposizione ?? r.toneMappingExposure; if (Math.abs(e - (this.esposta ?? 0)) > 1e-4) { this.esposta = e; for (const [m, c] of this.tinte) this.regola(m, c) }
    const L = this.lampada, s = Math.sin(d.rotta), c = -Math.cos(d.rotta), x = d.x + s * 24, z = d.z + c * 24; L.intensity = 15 / e
    L.position.set(occhi.x + s * 0.25, occhi.y + 0.25, occhi.z + c * 0.25); L.target.position.set(x, M.altezza(x, z) + 0.6, z)
    const u = this.cono.material.uniforms; u.uDa.value.copy(L.position); u.uVerso.value.copy(AVANTI.copy(L.target.position).sub(L.position).normalize()); u.uCentro.value.copy(L.position).addScaledVector(AVANTI, 9); u.uTempo.value = t; u.uForza.value = 1 / e
    this.stelle?.position.copy(camera.position)
  }
  /** Fiocchi radi che si accendono solo dentro il cono della lampada: una chiamata sola, fermi nel mondo, li muove la scheda grafica. */
  fiocchi(n = 520) {
    const g = new THREE.InstancedBufferGeometry(), S = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) S[i] = Math.random()
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('seme', new THREE.InstancedBufferAttribute(S, 4)); g.instanceCount = n
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTempo: { value: 0 }, uForza: { value: 1 }, uDa: { value: V.clone() }, uVerso: { value: V.clone() }, uCentro: { value: V.clone() } },
      vertexShader: /* glsl */`attribute vec4 seme; uniform float uTempo; uniform vec3 uDa,uVerso,uCentro; varying vec2 v; varying float vL;
      void main(){ v=position.xy; vec3 S=vec3(22.,12.,22.), p=seme.xyz*S; p.y-=uTempo*(.7+.5*seme.w); p.x+=.5*sin(uTempo*.8+seme.w*40.)+uTempo*.35; p.z+=.4*cos(uTempo*.7+seme.x*30.);
        p=mod(p-uCentro,S)-S*.5+uCentro; vec3 q=p-uDa; float d=length(q), c=dot(q/d,uVerso); vL=smoothstep(.76,.97,c)*smoothstep(.6,2.5,d)*(1.-smoothstep(12.,19.,d))/(1.+d*.16);
        vec4 mv=viewMatrix*vec4(p,1.); float r=(.006+.011*seme.w)*max(1.,-mv.z*.11); gl_Position=projectionMatrix*(mv+vec4(position.xy*r*step(.01,vL),0.,0.)); }`,
      fragmentShader: /* glsl */`uniform float uForza; varying vec2 v; varying float vL; void main(){ float k=1.-dot(v,v); if(k<0.) discard; gl_FragColor=vec4(vec3(1.,.95,.86)*uForza*k*k*vL*2.2,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 5; return o
  }
  cielo() { const n = 900, p = new Float32Array(n * 3), k = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, h = 0.06 + 0.94 * Math.random() ** 1.4, r = Math.sqrt(1 - h * h) * 9000, f = 6 + 26 * Math.random() ** 4; p.set([Math.cos(a) * r, h * 9000, Math.sin(a) * r], i * 3); k.set([f, f * 0.96, f * 1.1], i * 3) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(k, 3)); const o = new THREE.Points(g, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, fog: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); o.frustumCulled = false; o.renderOrder = 1001; return o }
}
