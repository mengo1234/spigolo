// Quello che si vede delle sfide: il fumetto di chi provoca, la riga colorata da seguire (come l'azzurro dei tracciati di gara), le sue palle di neve.
// Una maglia sola per la riga, una per le palle; niente si crea mentre si scia.
import * as THREE from 'three'
import { dice } from './gente-pista.js'
import { fumetto } from './fumetto.js'
import { materiaNeve, pallaPigiata } from './palle-neve.js'

const N = 440, LARGA = 0.17, C1 = new THREE.Color(), SI = new THREE.Color('#1fbf6a'), NO = new THREE.Color('#6d7a8c')
export class DisegnoSfide {
  constructor({ scena, altezza, cubi, compagnia, camera }) {
    Object.assign(this, { scena, altezza, cubi, compagnia, camera }); this.dice = (n, t) => dice(n, t, 2.2)
    const g = this.g = new THREE.BufferGeometry(), idx = []; this.P = new THREE.BufferAttribute(new Float32Array(N * 6), 3).setUsage(THREE.DynamicDrawUsage); this.K = new THREE.BufferAttribute(new Float32Array(N * 8), 4).setUsage(THREE.DynamicDrawUsage)
    for (let i = 0; i < N - 1; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) } g.setIndex(idx); g.setAttribute('position', this.P); g.setAttribute('color', this.K); g.setDrawRange(0, 0)
    const U = new Float32Array(N * 2); for (let i = 0; i < N; i++) U[i * 2 + 1] = 1; g.setAttribute('lato', new THREE.BufferAttribute(U, 1))
    this.mat = new THREE.ShaderMaterial({ // vernice sulla neve: la tinge e lascia vedere le righe del gatto, coi bordi sbavati
      transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { k: { value: 1 } },
      vertexShader: 'attribute vec4 color; attribute float lato; varying vec4 C; varying vec3 P; varying float D; void main(){ C=color; P=vec3(lato,position.xz); vec4 p=modelViewMatrix*vec4(position,1.); D=-p.z; gl_Position=projectionMatrix*p; }',
      fragmentShader: `varying vec4 C; varying vec3 P; varying float D; uniform float k;
        float c(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); } float r(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(c(i),c(i+vec2(1,0)),f.x),mix(c(i+vec2(0,1)),c(i+vec2(1,1)),f.x),f.y); }
        void main(){ float n=r(P.yz*9.)*.6+r(P.yz*31.)*.4, e=1.-abs(P.x*2.-1.), a=smoothstep(.0,.42,e-.34*n*smoothstep(30.,8.,D)+.12)*(.78+.22*n)*C.a*k*(1.-smoothstep(120.,220.,D)); gl_FragColor=vec4(mix(vec3(1.),C.rgb,a),1.); }` }); this.nastro = new THREE.Mesh(g, this.mat); this.nastro.frustumCulled = false; this.nastro.renderOrder = 2; this.nastro.visible = false
    this.palle = new THREE.InstancedMesh(pallaPigiata(0.6).scale(0.11, 0.11, 0.11), materiaNeve(), 4); this.palle.frustumCulled = false; this.palle.castShadow = true; this.palle.count = 0; this.palle.visible = false; this.o = new THREE.Object3D(); this.n = 0; scena.add(this.nastro, this.palle)
  }
  /** Il corpo a cui si attacca la neve; se non è ancora disegnato, un segnaposto nello stesso punto. */
  corpo(C) { const g = this.compagnia()?.attori.get(C.chi.id)?.s.gruppo; if (g?.visible) return g; const f = this.finto ??= new THREE.Group(); if (!f.parent) this.scena.add(f); f.position.set(C.x, this.altezza(C.x, C.z), C.z); f.rotation.y = -C.rotta; f.updateMatrixWorld(); return f }
  sbuffo(x, y, z, f) { this.cubi?.sbuffo(x, y, z, f) }
  fumetto(C, testo, nome = '', voce = false) { this.zitto(); const s = this.f = fumetto(testo, { nome, tono: nome ? 'amico' : 'piano', peso: 3 }); s.di = C; s.t = 0; s.detto = C.detto; s.dura = C.detto?.dura; if (voce) s.userData.voce = { attesa: performance.now() + 700 }; this.scena.add(s) }
  zitto() { if (!this.f) return; this.f.removeFromParent(); this.f = null }

  // ── la riga: un pezzo per metro
  riga(q) {
    if (q.s === undefined || this.n >= N) return; const i = q.i = this.n++; if (!i) { this.nastro.visible = true; this.mat.uniforms.k.value = 1; this.spenta = 0 }
    const p = this.prima ?? { x: q.x, z: q.z - 1 }, dx = q.x - p.x, dz = q.z - p.z, L = Math.hypot(dx, dz) || 1; this.prima = q
    for (const l of [0, 1]) { const u = (l ? 1 : -1) * LARGA, x = q.x - dz / L * u, z = q.z + dx / L * u; this.P.setXYZ(i * 2 + l, x, this.altezza(x, z) + 0.07, z) }
    this.tingi(i, C1.set(this.tinta ?? '#2a6fd0'), i < 3 ? 0 : 0.8); this.P.needsUpdate = true; this.g.setDrawRange(0, Math.max(0, i) * 6)
  }
  nuova(tinta) { this.n = 0; this.prima = null; this.spenta = 0; this.tinta = tinta; this.g.setDrawRange(0, 0) }
  tingi(i, c, a) { this.K.setXYZW(i * 2, c.r, c.g, c.b, a); this.K.setXYZW(i * 2 + 1, c.r, c.g, c.b, a); this.K.needsUpdate = true }
  /** Il pezzo appena passato: verde se c'eri sopra, spento se no. */
  segna(q) { if (q.i !== undefined) this.tingi(q.i, q.ok > 0 ? SI : NO, q.ok > 0 ? 0.95 : 0.35) }
  sfuma() { if (this.n) this.spenta = 0.001 }
  pulisci() { this.zitto(); this.sfuma(); this.palle.count = 0; this.palle.visible = false }

  passo(dt, F) {
    const f = this.f; if (f) { f.t += dt; const C = f.di; const D = f.detto, fine = f.suona ? Math.max(3.4, f.suona + 0.3) : 3.4; if (D && !f.suona && D.dura !== f.dura) { f.suona = f.t + D.dura - D.t; f.userData.voce = { da: performance.now(), dura: (D.dura - D.t) * 1000 } } /* la registrazione è partita */ f.visible = f.t < fine && C.visibile; if (f.t > fine) this.zitto(); else { f.position.set(C.x, (C.y ?? this.altezza(C.x, C.z)) + 2.45 * (C.chi.statura ?? 1), C.z) } }
    if (this.spenta) { this.spenta += dt; this.mat.uniforms.k.value = Math.max(0, 1 - this.spenta / 2.5); if (this.spenta > 2.5) { this.n = 0; this.prima = null; this.spenta = 0; this.g.setDrawRange(0, 0); this.nastro.visible = false } }
    const P = F.palle, o = this.o; if (P.length || this.palle.count) { this.palle.count = Math.min(4, P.length); this.palle.visible = P.length > 0; for (let i = 0; i < this.palle.count; i++) { o.position.set(P[i].x, P[i].y, P[i].z); o.rotation.set(P[i].t * 9, P[i].t * 6, 0); o.updateMatrix(); this.palle.setMatrixAt(i, o.matrix) } this.palle.instanceMatrix.needsUpdate = true }
  }
}
