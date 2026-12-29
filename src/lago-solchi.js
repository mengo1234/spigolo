// I segni sul ghiaccio: quelli che lasciano le lame e le crepe che corrono. Ognuno è un disegno solo.
//   solchi.lama(prima, ora, gratta, rotta)   un tratto di lama da un punto all'altro; di traverso è una striscia grattata, larga quanto la lama
//   crepe.corre(x, z, verso, lunga, forza)   una crepa che parte da lì e corre: 60–140 metri al secondo, coi rami
import * as THREE from 'three'
import { limita } from './corpo.js'
import { perLivello } from './qualita.js'

const MIE = { tratti: 9000, crepe: 10 }
perLivello(MIE, { leggera: { tratti: 2200, crepe: 5 }, media: { tratti: 5000 }, ultra: { tratti: 16000, crepe: 16 } })
const caso = (a, b) => a + Math.random() * (b - a)
/** Ghiaccio inciso: bianco, più ruvido, un filo più alto della lastra; da lontano svanisce invece di sfarfallare. */
const materiale = (codice, extra = {}) => { const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.62, metalness: 0, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, ...extra }); m.onBeforeCompile = (s) => { Object.assign(s.uniforms, m.userData.u ?? {}); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 segno; varying vec4 vS; varying vec2 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS=segno; vP=position.xz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vS; varying vec2 vP; uniform float uOra; float hS(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }').replace('#include <color_fragment>', '#include <color_fragment>\n' + codice) }; return m }

export class Solchi {
  constructor(scena, livello) {
    const n = this.n = MIE.tratti, g = new THREE.BufferGeometry(), I = new Uint32Array(n * 6); for (let i = 0; i < n; i++) I.set([0, 1, 2, 2, 1, 3].map((q) => q + i * 4), i * 6)
    this.P = new THREE.BufferAttribute(new Float32Array(n * 12), 3); this.S = new THREE.BufferAttribute(new Float32Array(n * 16), 4); const N = new Float32Array(n * 12); for (let i = 1; i < N.length; i += 3) N[i] = 1; for (const a of [this.P, this.S]) a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', this.P); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('segno', this.S); g.setIndex(new THREE.BufferAttribute(I, 1)); g.setDrawRange(0, 0)
    this.y = livello + 0.006; this.k = 0; this.pieno = 0; this.da = 1e9; this.a = -1; this.ora = { value: 0 }
    // segno: di lato −1…1 · quanto è profondo · quanto è grattato · quando è nato
    const m = materiale('{ float eta=uOra-vS.w, l=abs(vS.x), px=fwidth(vS.x); float filo=1.-smoothstep(.55-min(.5,px),1.,l), strie=.45+.55*hS(floor(vec2(vS.x*24.,(vP.x+vP.y)*13.))); float q=mix(filo,(1.-smoothstep(.8,1.,l))*strie,vS.z); diffuseColor=vec4(mix(vec3(.80,.88,.93),vec3(.90,.94,.97),vS.z),q*vS.y*(1.-smoothstep(420.,600.,eta))*min(1.,1.6/max(1.,px*1.2))); }'); m.userData.u = { uOra: this.ora }
    this.o = new THREE.Mesh(g, m); this.o.frustumCulled = false; this.o.receiveShadow = true; this.o.renderOrder = 3 /* dopo la lastra, che è trasparente e sta a 1 (acqua.js) */; this.o.visible = false; scena.add(this.o)
  }
  /** Un tratto. e: { x, z } di un attimo prima (o null). */
  lama(e, q, gratta = 0, rotta = 0) {
    if (!e) return { x: q.x, z: q.z, wx: 0, wz: 0, tr: 0, f: 0 }; const dx = q.x - e.x, dz = q.z - e.z, l = Math.hypot(dx, dz); if (l < 0.012) return e; if (l > 1.2) return { x: q.x, z: q.z, wx: 0, wz: 0, tr: 0, f: 0 }; const tr = e.tr + (limita(gratta / 3, 0, 1) - e.tr) * (1 - Math.exp(-l * 9)) // il graffio nasce e finisce in pochi centimetri, non a scatti
    // dritta è un filo di 9 mm (la lama ne fa 3, il ghiaccio attorno si sbianca); di traverso è larga quanto la lama vista da chi scivola
    let wx = -dz / l, wz = dx / l, w = 0.0105; if (tr > 0.05) { const a = Math.sin(rotta), b = -Math.cos(rotta), s = Math.abs(a * wx + b * wz); w = Math.max(w, 0.15 * s * tr); wx = wx * (1 - tr) + a * tr * Math.sign(a * wx + b * wz || 1); wz = wz * (1 - tr) + b * tr * Math.sign(a * wx + b * wz || 1); const m = Math.hypot(wx, wz) || 1; wx /= m; wz /= m }
    wx *= w; wz *= w; const f = Math.min(0.95, e.f + l * 6), gira = e.wx * wx + e.wz * wz < 0 ? -1 : 1; this.tratto(e.x, e.z, q.x, q.z, wx, wz, f, tr, e.f ? e.wx * gira : wx, e.f ? e.wz * gira : wz, e.f, e.tr); return { x: q.x, z: q.z, wx, wz, tr, f }
  }
  tratto(x0, z0, x1, z1, wx, wz, forte, tr, ax = wx, az = wz, forte0 = forte, tr0 = tr) { // ogni tratto comincia largo e forte come finiva quello prima: il segno è un nastro solo
    const i = this.k, p = this.P.array, s = this.S.array, y = this.y; this.k = (i + 1) % this.n; this.pieno = Math.max(this.pieno, i + 1)
    p.set([x0 - ax, y, z0 - az, x0 + ax, y, z0 + az, x1 - wx, y, z1 - wz, x1 + wx, y, z1 + wz], i * 12); for (let j = 0; j < 4; j++) { const a = i * 16 + j * 4; s[a] = j & 1 ? 1 : -1; s[a + 1] = j < 2 ? forte0 : forte; s[a + 2] = j < 2 ? tr0 : tr; s[a + 3] = this.ora.value } this.da = Math.min(this.da, i); this.a = Math.max(this.a, i)
  }
  passo(dt) {
    this.ora.value += dt; if (this.a < 0) return; for (const [A, k] of [[this.P, 12], [this.S, 16]]) { A.clearUpdateRanges(); A.addUpdateRange(this.da * k, (this.a - this.da + 1) * k); A.needsUpdate = true } this.da = 1e9; this.a = -1; this.o.geometry.setDrawRange(0, this.pieno * 6); this.o.visible = true
  }
  togli() { this.o.removeFromParent(); this.o.geometry.dispose(); this.o.material.dispose() }
}

const TRATTI = 220 // per crepa, rami compresi
export class Crepe {
  constructor(scena, livello, dove) { this.scena = scena; this.y = livello + 0.008; this.dove = dove; this.L = []; this.i = 0; this.ora = { value: 0 } }
  /** dove(x, z) vero se lì c'è ghiaccio. Torna quanto è lunga davvero. */
  corre(x, z, verso, lunga = 14, forza = 1, rami = 2) {
    let C = this.L[this.i]; if (!C) C = this.L[this.i] = this.nuova(); this.i = (this.i + 1) % MIE.crepe; const p = C.P.array, s = C.S.array; let k = 0, fine = 0
    const linea = (x, z, a, l, w, da) => { let f = 0, px = x, pz = z, wx = 0, wz = 0, primo = true; const A = a; while (f < l && k < TRATTI) { const q = caso(0.12, 0.42) * (0.5 + 0.5 * Math.min(1, l / 8)); a = A + (a - A) * 0.82 + caso(-0.42, 0.42); const nx = px + Math.sin(a) * q, nz = pz - Math.cos(a) * q; if (!this.dove(nx, nz)) break; const t = w * (1 - 0.8 * (f + q) / l) * caso(0.6, 1.3), ux = Math.cos(a) * t, uz = Math.sin(a) * t; if (primo) { wx = ux; wz = uz; primo = false }
      p.set([px - wx, this.y, pz - wz, px + wx, this.y, pz + wz, nx - ux, this.y, nz - uz, nx + ux, this.y, nz + uz], k * 12); for (let j = 0; j < 4; j++) { const b = k * 16 + j * 4; s[b] = j & 1 ? 1 : -1; s[b + 1] = da + f + (j > 1 ? q : 0); s[b + 2] = forza; s[b + 3] = Math.random() } k++; wx = ux; wz = uz; px = nx; pz = nz; f += q; if (da === 0 && rami > 0 && l > 1.2 && Math.random() < q * rami / l * 1.6) linea(px, pz, a + (Math.random() < 0.5 ? 1 : -1) * caso(0.4, 1), l * caso(0.12, 0.35), w * 0.55, da + f) } fine = Math.max(fine, da + f); return f }
    const l = linea(x, z, verso, lunga, 0.011 + 0.008 * forza, 0); C.o.geometry.setDrawRange(0, k * 6); C.P.needsUpdate = C.S.needsUpdate = true; Object.assign(C, { t: 0, fine, v: caso(60, 140), forza }); C.o.visible = k > 0; return l
  }
  /** Sotto i piedi, dove è sottile: una stella che si allarga con lo sforzo. */
  stella(x, z, r, forza = 1) { const n = 5 + (Math.random() * 3 | 0), a = caso(0, 6); for (let i = 0; i < Math.min(n, MIE.crepe); i++) this.corre(x, z, a + i / n * 6.283 + caso(-0.3, 0.3), r * caso(0.6, 1.2), forza, 1) }
  nuova() {
    const g = new THREE.BufferGeometry(), P = new THREE.BufferAttribute(new Float32Array(TRATTI * 12), 3), S = new THREE.BufferAttribute(new Float32Array(TRATTI * 16), 4), N = new Float32Array(TRATTI * 12), I = new Uint16Array(TRATTI * 6); for (let i = 1; i < N.length; i += 3) N[i] = 1; for (let i = 0; i < TRATTI; i++) I.set([0, 1, 2, 2, 1, 3].map((q) => q + i * 4), i * 6)
    g.setAttribute('position', P); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('segno', S); g.setIndex(new THREE.BufferAttribute(I, 1)); const u = { uFin: { value: 0 }, uEta: { value: 0 }, uOra: this.ora }
    // segno: di lato · metri dall'inizio · forza · caso. Il fronte corre; appena passato la crepa è più bianca, poi si richiude piano
    const m = materiale('{ if(vS.y>uFin) discard; float l=abs(vS.x), px=fwidth(vS.x), nata=exp(-max(0.,uFin-vS.y)*.05-uEta*1.4); diffuseColor=vec4(mix(vec3(.72,.83,.89),vec3(1.),nata),(1.-smoothstep(.35,1.,l))*(.62+.38*nata)*vS.z*(.7+.3*vS.w)*(1.-smoothstep(150.,240.,uEta))*min(1.,2./max(1.,px))); }', { roughness: 0.4 }); m.userData.u = u; const era = m.onBeforeCompile; m.onBeforeCompile = (s) => { era(s); s.fragmentShader = s.fragmentShader.replace('uniform float uOra;', 'uniform float uOra, uFin, uEta;') }; m.customProgramCacheKey = () => 'crepa del lago'
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.visible = false; o.renderOrder = 4; this.scena.add(o); return { o, P, S, u, t: 0, fine: 0, v: 100 }
  }
  passo(dt) { for (const C of this.L) { if (!C.o.visible) continue; C.t += dt; C.u.uFin.value = Math.min(C.fine + 1, C.t * C.v); C.u.uEta.value = Math.max(0, C.t - C.fine / C.v); if (C.u.uEta.value > 240) C.o.visible = false } }
  togli() { for (const C of this.L) { C.o.removeFromParent(); C.o.geometry.dispose(); C.o.material.dispose() } this.L = [] }
}
