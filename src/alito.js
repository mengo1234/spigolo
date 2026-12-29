// Il fiato che si vede al freddo: una nuvoletta piccola davanti alla bocca, quando il petto si sgonfia e quando si parla. Le nuvole della neve (spruzzi.js) svaniscono
// vicino all'obiettivo, apposta: il fiato si guarda proprio da lì, quindi ha le sue. Una sola chiamata di disegno, e solo quando qualcuno respira vicino.
import * as THREE from 'three'
import { SCURO, ARIA_VIVA } from './spruzzi.js'
import { LUCE, GLSL_ARIA } from './luce.js'
const P = new THREE.Vector3(), Q = new THREE.Vector3(), N = 72, S = 8 // x y z · vx vy vz · età · seme
export class Alito {
  constructor(scena) {
    this.s = new Float32Array(N * S); this.i = 0; for (let k = 0; k < N; k++) this.s[k * S + 6] = 9
    const g = this.g = new THREE.BufferGeometry(); this.p = new THREE.BufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage); this.a = new THREE.BufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', this.p); g.setAttribute('dati', this.a); g.setDrawRange(0, 0)
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uAlto: { value: 800 }, uScuro: SCURO, uLineare: LUCE.uLineare },
      vertexShader: 'attribute vec3 dati; uniform float uAlto; varying vec2 vD; void main(){ vec4 q=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*q; gl_PointSize=min(uAlto*.4,dati.x*projectionMatrix[1][1]*uAlto/max(.05,-q.z)); vD=dati.yz; }',
      fragmentShader: GLSL_ARIA + 'uniform vec3 uScuro; varying vec2 vD; void main(){ vec2 p=gl_PointCoord*2.-1.; float r=dot(p,p); if(r>1.) discard; float c=cos(vD.y*6.28),s=sin(vD.y*6.28); vec2 q=mat2(c,s,-s,c)*p*2.6+vD.y*9.; float n=.5+.25*sin(q.x*2.1+1.7*sin(q.y*1.3))+.25*sin(q.y*2.7+1.3*sin(q.x*1.9)); float a=vD.x*(1.-r)*(1.-r)*(.35+.9*n); if(uLineare<.5) a=min(.75,a*1.9); if(a<.004) discard; gl_FragColor=vec4(ariaNeve(vec3(.90,.94,1.)*uScuro),a); }' })
    this.m = new THREE.Points(g, m); this.m.frustumCulled = false; this.m.renderOrder = 5; this.m.visible = false; this.m.name = 'alito'; scena.add(this.m)
    this.m.onBeforeRender = (r) => { const t = r.getRenderTarget(); m.uniforms.uAlto.value = t ? t.height : r.domElement.height }
  }
  /** Qualcuno espira. testa: l'osso o il gruppo della testa, che guarda verso −z. chi: { fiato 0..1 } di volto-vivo.js. */
  da(testa, chi, gelo, dt) {
    if (gelo < 0.12) return; const f = chi.fiato; chi.resto = f > 0.1 ? Math.min(2, (chi.resto ?? 0) + dt * (4 + 14 * f)) : 0
    if (chi.resto < 1) return; testa.updateWorldMatrix(true, false); testa.localToWorld(P.set(0, -0.105, -0.135)); testa.localToWorld(Q.set(0, -0.135, -0.235)).sub(P).normalize()
    while (chi.resto >= 1) { chi.resto--; const k = this.i * S, s = this.s, v = 0.45 + 0.6 * f * Math.random(), c = () => (Math.random() - 0.5) * 0.12; this.i = (this.i + 1) % N; s[k] = P.x; s[k + 1] = P.y; s[k + 2] = P.z; s[k + 3] = Q.x * v + c(); s[k + 4] = Q.y * v + 0.05 + c() * 0.5; s[k + 5] = Q.z * v + c(); s[k + 6] = 0; s[k + 7] = Math.floor(Math.random() * 97) + Math.min(0.99, (0.35 + 0.65 * f) * (0.35 + 0.65 * gelo)) }
  }
  passo(dt) {
    const s = this.s, p = this.p.array, a = this.a.array, e = Math.exp(-dt * 2.4); let n = 0
    for (let i = 0; i < N; i++) { const k = i * S; if (s[k + 6] >= 1) continue; s[k + 6] += dt / 1.25; const t = s[k + 6]; if (t >= 1) continue
      s[k + 3] = ARIA_VIVA.x * 0.25 + (s[k + 3] - ARIA_VIVA.x * 0.25) * e; s[k + 5] = ARIA_VIVA.z * 0.25 + (s[k + 5] - ARIA_VIVA.z * 0.25) * e; s[k + 4] = 0.09 + (s[k + 4] - 0.09) * e; for (let j = 0; j < 3; j++) p[n * 3 + j] = s[k + j] += s[k + 3 + j] * dt
      const forte = s[k + 7] % 1; a[n * 3] = 0.045 + 0.17 * Math.sqrt(t); a[n * 3 + 1] = 0.30 * forte * Math.min(1, t * 4) * (1 - t) ** 1.6; a[n * 3 + 2] = Math.floor(s[k + 7]) / 97; n++ }
    this.g.setDrawRange(0, n); this.m.visible = n > 0; if (n) this.p.needsUpdate = this.a.needsUpdate = true
  }
}
