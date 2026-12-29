// Gli specchietti, solo da dentro: una ripresa piccola di quello che c'è dietro il mezzo, letta da ogni specchio con la direzione giusta per l'occhio che lo guarda.
// Se ti sposti cambia quello che ci vedi, e nello specchio di mezzo si vede il lunotto col suo bordo e i poggiatesta. Una ripresa sola per tutti e tre, un fotogramma ogni pochi.
import * as THREE from 'three'
import { LUCE } from './luce.js'

export const RIPRESA = { w: 640, h: 192, campo: 34, ogni: 3, lontano: 6000 }
const Q = new THREE.Quaternion(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3(), M3 = new THREE.Matrix4()
const VERT = 'attribute float curvo; varying vec3 vP, vN; varying float vC; varying vec4 vE; uniform mat4 uCasa; void main(){ vP=position; vN=normal; vC=curvo; vE=uCasa*vec4(cameraPosition,1.); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }'
const FRAG = /* glsl */`uniform sampler2D tDietro; uniform vec4 uLunotto, uCampo; uniform float uPronto, uFianco; varying vec3 vP, vN; varying float vC; varying vec4 vE;
  void main(){ vec3 n=normalize(vN), v=normalize(vP-vE.xyz), d=reflect(v,n); vec3 c=vec3(0.); float vede=1.;
    if(vC<.5&&uLunotto.w>0.){ // quello di mezzo guarda attraverso l'abitacolo: conta solo il buco del lunotto
      vec2 g=normalize(vec2(uLunotto.w-uLunotto.y,uLunotto.z-uLunotto.x)); float t=0.; vec2 da=vec2(vP.y,vP.z), di=vec2(d.y,d.z), p0=vec2(uLunotto.y,uLunotto.x), nn=vec2(-g.y,g.x); t=dot(p0-da,nn)/dot(di,nn); vec3 h=vP+d*t; float s=dot(vec2(h.y,h.z)-p0,g), l=length(vec2(uLunotto.w-uLunotto.y,uLunotto.z-uLunotto.x));
      vede=t>0. ? smoothstep(0.,.03,s)*smoothstep(l,l-.03,s)*smoothstep(uFianco,uFianco-.05,abs(h.x)) : 0.;
      vec3 k=vP+d*((uLunotto.x*.45-vP.z)/min(d.z,-.001)); vec2 o=vec2(abs(k.x)-uFianco*.52,k.y-uLunotto.y-.02); float te=smoothstep(.012,-.012,length(max(abs(o)-vec2(.085,.045),0.))-.045); vede*=1.-te; }
    vec2 u=vec2(d.x/max(-d.z,.05)/uCampo.x,(d.y+uCampo.z*-d.z)/max(-d.z,.05)/uCampo.y); vec2 q=clamp(u*.5+.5,vec2(.004),vec2(.996));
    vec3 r=texture2D(tDietro,q).rgb; float luce=dot(r,vec3(.3,.5,.2)); c=mix(vec3(.05,.052,.055)*mix(.25,luce,.5),r*.86,vede); c=mix(vec3(.10),c,uPronto);
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`
/** Le facce degli specchi nelle coordinate del telaio: { P, N, curvo }. */
export function specchiDi(q) {
  const P = [], NO = [], K = []
  if (q.auto) {
    const g = q.m.dentro.g, X = g.attributes.position, CH = g.attributes.che, NN = g.attributes.normal, I = g.index.array, cinta = q.m.dentro.cintura
    for (let i = 0; i < I.length; i += 3) { const t = [I[i], I[i + 1], I[i + 2]]; if (!t.every((v) => CH.getX(v) === 5)) continue; const p = t.map((v) => [X.getX(v) * 1e-4, X.getY(v) * 1e-4, X.getZ(v) * 1e-4]), lato = Math.abs(p[0][0]) > 0.45; if (!lato && p[0][1] < cinta + 0.1) continue
      t.forEach((v, j) => { N.set(NN.getX(v), NN.getY(v), NN.getZ(v)).normalize(); P.push(p[j][0] + N.x * 0.0015, p[j][1] + N.y * 0.0015, p[j][2] + N.z * 0.0015); NO.push(N.x, N.y, N.z); K.push(lato ? 1 : 0) }) }
  } else {
    const L = q.T.di === 'gatto' ? [1, -1].map((l) => [0.168, 0.315, [l * 1.163, 2.26, 1.3155], [-0.10, l * -0.34, 0], [0, l * 0.18, 0]]) : q.nome === 'motoslitta' ? [1, -1].map((l) => [0.13, 0.064, [l * 0.425, 1.07, 0.248], [0, l * -0.10, 0], [0.05, l * 0.14, l * 0.05]]) : []
    for (const [w, h, [x, y, z], mira, giro] of L) { const g = new THREE.PlaneGeometry(w, h, 6, 6).rotateY(Math.PI).toNonIndexed(), m = M3.compose(A.set(x, y, z), Q.setFromEuler(new THREE.Euler(...giro, 'YXZ')), B.set(1, 1, 1)); g.applyMatrix4(m); const X = g.attributes.position; N.set(0, 0, -1).applyEuler(new THREE.Euler(...mira, 'YXZ')); for (let i = 0; i < X.count; i++) { P.push(X.getX(i), X.getY(i), X.getZ(i)); C.set((X.getX(i) - x) * 0.55, (X.getY(i) - y) * 0.55, 0).add(N).normalize(); NO.push(C.x, C.y, C.z); K.push(1) } } // regolati verso chi guida e un filo bombati
  }
  if (!P.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(NO, 3)); g.setAttribute('curvo', new THREE.Float32BufferAttribute(K, 1)); return g
}
let bersaglio = null, occhio = null
export class Specchietti {
  constructor(q, casa) {
    this.q = q; this.n = 0; const g = specchiDi(q); if (!g) return; const t = Math.tan(RIPRESA.campo * Math.PI / 360), d = q.auto ? q.m.dentro : null
    if (!bersaglio) { bersaglio = new THREE.WebGLRenderTarget(RIPRESA.w, RIPRESA.h, { type: THREE.HalfFloatType, generateMipmaps: false }); bersaglio.texture.colorSpace = THREE.SRGBColorSpace; bersaglio.isXRRenderTarget = true /* gli stessi programmi dello schermo, come in fabbrica.js */; occhio = new THREE.PerspectiveCamera(RIPRESA.campo, RIPRESA.w / RIPRESA.h, 0.4, RIPRESA.lontano); occhio.userData.occhio = true }
    this.u = { tDietro: { value: bersaglio.texture }, uCasa: { value: new THREE.Matrix4() }, uPronto: { value: 0 }, uCampo: { value: new THREE.Vector4(t * RIPRESA.w / RIPRESA.h, t, 0.06, 0) }, uLunotto: { value: d && d.coda !== 'cabina' ? new THREE.Vector4(d.lunotto[0], d.lunotto[1], d.lunotto[2], d.lunotto[3]) : new THREE.Vector4() }, uFianco: { value: (d?.fianco ?? 1) * 0.86 } }
    this.o = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide })); this.o.name = 'specchietti'; this.o.frustumCulled = false; this.o.userData.senzaPiede = true; casa.add(this.o); this.casa = casa
    this.da = q.auto ? [0, d.tetto * 0.82, -q.m.lungo / 2 + 0.1] : q.T.di === 'gatto' ? [0, 2.3, -3.2] : [0, 1.15, -1.5]
  }
  passo(sc, scena) {
    if (!this.o) return; this.casa.updateWorldMatrix(true, false); this.u.uCasa.value.copy(this.casa.matrixWorld).invert(); if (this.n++ % RIPRESA.ogni) return
    const r = sc.r, T = this.casa.matrixWorld, spenti = [], via = (o) => { if (o?.visible) { o.visible = false; spenti.push(o) } }
    occhio.position.set(...this.da).applyMatrix4(T); this.casa.getWorldQuaternion(occhio.quaternion).multiply(Q.setFromEuler(new THREE.Euler(-0.06, 0, 0))); occhio.updateMatrixWorld(true) // il mezzo guarda +z e una camera −z: senza girarla guarda già dietro
    const prima = r.getRenderTarget(), tono = LUCE.uLineare.value, ombra = r.shadowMap.autoUpdate, chiede = r.shadowMap.needsUpdate, passi = scena.matrixWorldAutoUpdate, info = r.info.autoReset
    via(this.q.visto.g); via(sc.tu.gruppo); scena.traverseVisible((o) => { if (o.userData.fino || o.userData.vetro || o.userData.gruppo === 1 || o.isSprite) spenti.push(o) }); for (const o of spenti) o.visible = false
    LUCE.uLineare.value = 1; r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = false; scena.matrixWorldAutoUpdate = false; r.info.autoReset = false
    try { r.setRenderTarget(bersaglio); r.render(scena, occhio); this.u.uPronto.value = 1 } finally { r.setRenderTarget(prima); for (const o of spenti) o.visible = true; LUCE.uLineare.value = tono; r.shadowMap.autoUpdate = ombra; r.shadowMap.needsUpdate = chiede; scena.matrixWorldAutoUpdate = passi; r.info.autoReset = info }
  }
  togli() { this.o?.removeFromParent(); this.o?.geometry.dispose(); this.o?.material.dispose() }
}
