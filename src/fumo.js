// Fumo, fuoco e scintille: quadrati sempre rivolti a te, un solo disegno per tutti. Il fumo copre, il fuoco si somma alla luce.
import * as THREE from 'three'
import { GLSL_ARIA } from './luce.js'
const N = 420, S = 13 // x y z vx vy vz vita durata dim r g b tipo
export const FUMO = 0, FUOCO = 1, SCINTILLA = 2
function batuffolo() {
  const L = 128, d = new Uint8Array(L * L * 4), h = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n) }, r = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b }
  const A = (x, y) => { const q = Math.hypot(x, y), n = r(x * 3 + 7, y * 3) * 0.55 + r(x * 6.4, y * 6.4 + 3) * 0.3 + r(x * 13, y * 13) * 0.15; return Math.max(0, Math.min(1, ((1 - q) * 1.5 + (n - 0.55) * 1.5))) * Math.min(1, Math.max(0, (1 - q) * 6)) }
  for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) { const x = (i + 0.5) / L * 2 - 1, y = (j + 0.5) / L * 2 - 1, e = 0.06, a = A(x, y), k = (j * L + i) * 4; d[k] = 127.5 + 127 * Math.max(-1, Math.min(1, (A(x - e, y) - A(x + e, y)) * 1.5 + x * 0.6)); d[k + 1] = 127.5 + 127 * Math.max(-1, Math.min(1, (A(x, y - e) - A(x, y + e)) * 1.5 + y * 0.6)); d[k + 2] = 0; d[k + 3] = a * 255 }
  const t = new THREE.DataTexture(d, L, L); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t
}
export class Fumo {
  constructor(scena) {
    this.s = new Float32Array(N * S); this.i = 0; this.vivi = 0
    const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = 0
    const a = (n, m) => { const q = new THREE.InstancedBufferAttribute(new Float32Array(N * m), m); q.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, q); return q }; this.P = a('posto', 4); this.C = a('tinta', 4); this.D = a('come', 4)
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { uF: { value: batuffolo() }, uSole: { value: new THREE.Vector3(-0.56, 0.47, 0.68).normalize() } },
      vertexShader: 'attribute vec4 posto,tinta,come; uniform vec3 uSole; varying vec2 vU; varying vec4 vT; varying vec3 vL,vK; void main(){ vT=tinta; float c=cos(come.y),s=sin(come.y); vK=vec3(come.x,c,s); vec4 p=viewMatrix*vec4(posto.xyz,1.); vec2 q=position.xy; if(come.x>1.5){ /* la scintilla si allunga lungo la corsa */ vec2 v=(mat3(viewMatrix)*come.yzw).xy; float l=length(v); v=l>.05?v/l:vec2(1.,0.); q=v*q.x*(1.+min(4.,l*.22))+vec2(-v.y,v.x)*q.y; } else q=vec2(q.x*c-q.y*s,q.x*s+q.y*c); vU=position.xy*.5+.5; p.xy+=q*posto.w; vL=normalize(mat3(viewMatrix)*uSole); gl_Position=projectionMatrix*p; }',
      fragmentShader: `${GLSL_ARIA} varying vec2 vU; varying vec4 vT; varying vec3 vL,vK; uniform sampler2D uF; void main(){
        if(vK.x>1.5){ float r=length(vU*2.-1.), a=exp(-r*r*9.)+.30*exp(-r*r*2.6)-.025; if(a<=0.) discard; /* di giorno, contro il cielo chiaro, il colore deve coprire: solo il cuore è bianco */ gl_FragColor=vec4((vT.rgb*1.5+vec3(1.1)*exp(-r*r*55.))*a*vT.a,min(1.,a*1.3)*vT.a); return; }
        vec4 t=texture2D(uF,vU); vec2 g=t.rg*2.-1.; g=vec2(g.x*vK.y-g.y*vK.z,g.x*vK.z+g.y*vK.y); float l=clamp(dot(vec3(g,sqrt(max(.05,1.-dot(g,g)))),vL)*.6+.5,0.,1.), a=t.a*vT.a;
        if(vK.x>.5){ float k=smoothstep(.15,.9,t.a*vT.a*1.25); gl_FragColor=vec4(mix(vT.rgb,vec3(1.,.90,.62),k*k)*a,a*.8); } else gl_FragColor=vec4(ariaNeve(vT.rgb*mix(vec3(.5,.56,.7),vec3(1.12,1.06,.98),l))*a,a); /* di notte il fumo si spegne con la neve */ }` })); this.m.frustumCulled = false; this.m.renderOrder = 5; this.m.visible = false; scena.add(this.m)
  }
  lancia(tipo, x, y, z, vx, vy, vz, dim, dura, r = 0.3, g = r, b = r, dopo = 0) { const k = (this.i = (this.i + 1) % N) * S; this.s.set([x, y, z, vx, vy, vz, dura + dopo, dura, dim, r, g, b, tipo], k); this.vivi = Math.max(this.vivi, this.i + 1) }
  passo(dt) {
    this.passi = (this.passi ?? 0) + 1; const s = this.s; let n = 0, ultimo = 0; const L = this.ord ??= []; L.length = 0
    for (let i = 0; i < this.vivi; i++) {
      const k = i * S; if (s[k + 6] <= 0) continue; s[k + 6] -= dt; if (s[k + 6] <= 0) continue; ultimo = i + 1; if (s[k + 6] > s[k + 7]) continue; // parte più tardi
      const t = s[k + 12], f = Math.exp(-dt * (t === 2 ? 0.9 : 2.1)); s[k + 3] *= f; s[k + 5] *= f; s[k + 4] = s[k + 4] * f + (t === 2 ? -4.5 : 0.7) * dt; s[k] += s[k + 3] * dt; s[k + 1] += s[k + 4] * dt; s[k + 2] += s[k + 5] * dt
      const e = 1 - s[k + 6] / s[k + 7], m = t === 2 ? 1 - e * 0.6 : 0.5 + 1.5 * Math.sqrt(e), a = t === 2 ? (1 - e) ** 0.6 * (e > 0.6 ? 0.6 + 0.4 * Math.sin(i * 9 + e * 90) : 1) : t === 1 ? (1 - e) ** 1.4 : Math.min(1, e * 9) * (1 - e) ** 1.3 * 0.85
      this.P.setXYZW(n, s[k], s[k + 1], s[k + 2], s[k + 8] * m); const c = t === 1 ? 1 - e * 0.75 : 1; this.C.setXYZW(n, s[k + 9] * c, s[k + 10] * c * c, s[k + 11] * c * c, a); if (t === 2) this.D.setXYZW(n++, t, s[k + 3], s[k + 4], s[k + 5]); else this.D.setXYZW(n++, t, i * 1.7 + e * (i % 2 ? 0.8 : -0.8), 0, 0)
    }
    this.vivi = ultimo; this.g.instanceCount = n; this.m.visible = n > 0; if (n) for (const a of [this.P, this.C, this.D]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * 4); a.needsUpdate = true }
  }
}
