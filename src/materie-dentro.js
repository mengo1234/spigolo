// Pelle, plastica morbida e metallo satinato da vicino: una trama sola che si ripete (le pieghe della pelle e la grana della plastica) e un materiale solo per i pezzi rifiniti della cabina.
//   grana()                 → la trama: nei canali xy la pendenza della pelle, in zw quella della plastica. 8 cm per lato.
//   Bozza                   → raccoglie superfici con colore e sostanza e ne fa una maglia sola
//   materiaFine(u)          → il materiale; u viene da luceCabina(d, alto): dentro la cabina arriva il sole solo dai vetri e il cielo solo in parte
import * as THREE from 'three'
import { rumore, VISSUTO, RILIEVO_VISSUTO } from './vissuto.js'
import { FINESTRE, finestre } from './abitacolo.js'
import { tutto, aPassi } from './a-passi.js'

let T = null
/** Celle irregolari che si richiudono ai bordi: pianori morbidi divisi da solchi. */
function* celle(n, lato, seme, orlo) {
  const caso = (i, j, k) => { const s = Math.sin((((i % n) + n) % n) * 127.1 + (((j % n) + n) % n) * 311.7 + k * 74.7 + seme) * 43758.5453; return s - Math.floor(s) }, P = new Float32Array(n * n * 2), H = new Float32Array(lato * lato)
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { P[(j * n + i) * 2] = 0.12 + 0.76 * caso(i, j, 0); P[(j * n + i) * 2 + 1] = 0.12 + 0.76 * caso(i, j, 1) }
  for (let y = 0; y < lato; y++) { if (y % 16 === 0) yield; for (let x = 0; x < lato; x++) { const u = x / lato * n, v = y / lato * n, i = u | 0, j = v | 0; let a = 9, b = 9; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const c = (((j + q + n) % n) * n + (i + p + n) % n) * 2, d = (i + p + P[c] - u) ** 2 + (j + q + P[c + 1] - v) ** 2; if (d < a) { b = a; a = d } else if (d < b) b = d } const k = Math.min(1, (Math.sqrt(b) - Math.sqrt(a)) / orlo); H[y * lato + x] = k * (2 - k) - 0.25 * a } }
  return H
}
export function* tesseGrana() {
  const L = 512, A = yield* celle(38, L, 3, 0.42), B = yield* celle(84, L, 11, 0.7), D = new Uint8Array(L * L * 4)
  for (let y = 0; y < L; y++) { if (y % 32 === 0) yield; for (let x = 0; x < L; x++) { const o = (y * L + x) * 4, xp = y * L + (x + 1) % L, xm = y * L + (x + L - 1) % L, yp = ((y + 1) % L) * L + x, ym = ((y + L - 1) % L) * L + x, m = (v, k) => Math.max(0, Math.min(255, 127.5 + v * k)); D[o] = m(A[xm] - A[xp], 190); D[o + 1] = m(A[ym] - A[yp], 190); D[o + 2] = m(B[xm] - B[xp], 170); D[o + 3] = m(B[ym] - B[yp], 170) } }
  if (T) return T; T = new THREE.DataTexture(D, L, L); T.wrapS = T.wrapT = THREE.RepeatWrapping; T.magFilter = THREE.LinearFilter; T.minFilter = THREE.LinearMipmapLinearFilter; T.generateMipmaps = true; T.anisotropy = 8; T.needsUpdate = true; return T
}
export const grana = () => T ?? tutto(tesseGrana())
/** La stessa trama preparata a passi: in un colpo solo sono un decimo di secondo di gioco fermo. */
export const preparaGrana = async () => T ?? aPassi(tesseGrana())

/** Sostanze: [ruvido, metallo, trama]. trama: 1 pelle, 2 pelle forata, 3 plastica morbida, 4 stampa, 5 lucina accesa, 0 liscio. Sotto l'intero, fino a −0,49, l'ombra cotta delle fessure. */
export const COSA = { pelle: [0.5, 0, 1], forata: [0.56, 0, 2], morbida: [0.7, 0, 3], nero: [0.13, 0, 0], satinato: [0.3, 1, 0], cromo: [0.12, 1, 0], filo: [0.75, 0, 0], gomma: [0.82, 0, 3], stampa: [0.45, 0, 4] }
export class Bozza {
  constructor() { this.P = []; this.N = []; this.K = []; this.C = []; this.U = []; this.I = [] }
  /** Una superficie f(u, v) → [x, y, z]; chiusa in u e/o in v; uv(u, v) in metri (o nel foglio, per le stampe); colore e cosa possono dipendere da u, v. */
  foglio(f, nu, nv, { colore = [0.03, 0.03, 0.032], cosa = COSA.morbida, uv = null, chiusa = [false, false], tagli = null, rovescia = false } = {}) {
    const us = tagli ?? Array.from({ length: nu + 1 }, (_, i) => i / nu), m = us.length, da = this.P.length / 3, Q = []; for (let j = 0; j <= nv; j++) for (let i = 0; i < m; i++) Q.push(f(us[i], j / nv))
    const q = (i, j) => { if (chiusa[0]) i = i < 0 ? i + m - 1 : i > m - 1 ? i - m + 1 : i; else i = Math.min(m - 1, Math.max(0, i)); if (chiusa[1]) j = j < 0 ? j + nv : j > nv ? j - nv : j; else j = Math.min(nv, Math.max(0, j)); return Q[j * m + i] }, meno = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
    for (let j = 0; j <= nv; j++) for (let i = 0; i < m; i++) { const a = meno(q(i + 1, j), q(i - 1, j)), b = meno(q(i, j + 1), q(i, j - 1)), n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = (rovescia ? -1 : 1) * (Math.hypot(...n) || 1); this.P.push(...q(i, j)); this.N.push(n[0] / l, n[1] / l, n[2] / l); const u = us[i], v = j / nv; this.K.push(...(typeof colore === 'function' ? colore(u, v) : colore)); this.C.push(...(typeof cosa === 'function' ? cosa(u, v) : cosa)); this.U.push(...(uv ? uv(u, v) : [q(i, j)[0], q(i, j)[1]])) }
    for (let j = 0; j < nv; j++) for (let i = 0; i < m - 1; i++) { const a = da + j * m + i, b = a + m; if (rovescia) this.I.push(a, b, a + 1, a + 1, b, b + 1); else this.I.push(a, a + 1, b, a + 1, b + 1, b) } return this
  }
  /** Un tubo lungo una linea: r numero o (t) → raggio; giù: di quanto è schiacciato lungo `asse`. */
  tubo(L, r, lati, o = {}) {
    const n = L.length, R = typeof r === 'function' ? r : () => r, giro = [], x = new THREE.Vector3(), t = new THREE.Vector3(), a = new THREE.Vector3(...(o.asse ?? [0, 0, 1])), b = new THREE.Vector3(), c = new THREE.Vector3()
    for (let i = 0; i < n; i++) { const p = L[Math.max(0, i - 1)], q = L[Math.min(n - 1, i + 1)]; t.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize(); b.crossVectors(a, t).normalize(); c.crossVectors(t, b); giro.push([b.clone(), c.clone()]) }
    this.foglio((u, v) => { const s = v * (n - 1), i = Math.min(n - 1, Math.round(s)), [B, C] = giro[i], g = R(i / (n - 1)), w = u * Math.PI * 2; x.set(...L[i]).addScaledVector(B, Math.cos(w) * g).addScaledVector(C, Math.sin(w) * g * (o.piatto ?? 1)); return [x.x, x.y, x.z] }, lati, n - 1, { ...o, chiusa: [true, false], uv: o.uv ?? ((u, v) => [u * 0.05, v * 0.1]) })
    if (o.tappi) for (const [i, s] of [[0, -1], [n - 1, 1]]) { const [B, C] = giro[i], g = R(i / (n - 1)), k = t.crossVectors(B, C).clone().multiplyScalar(s * g * 0.35); this.foglio((u, v) => { const w = u * Math.PI * 2, e = Math.cos(v * Math.PI / 2), h = Math.sin(v * Math.PI / 2); return [0, 1, 2].map((j) => L[i][j] + (B.getComponent(j) * Math.cos(w) + C.getComponent(j) * Math.sin(w) * (o.piatto ?? 1)) * g * e + k.getComponent(j) * h) }, lati, 4, { ...o, tappi: false, chiusa: [true, false], rovescia: s < 0 }) }
    return this
  }
  /** Una piastra dal contorno c(u) → [x, y], bombata: sale di `alto` e smussa in `orlo`. posa([x, y, z]) la mette al suo posto. */
  piastra(c, nu, { alto = 0.004, orlo = 0.002, bomba = 0, fondo = 0, giri = 5, cuore = 6, posa = (p) => p, centro = [0, 0], ...o } = {}) {
    const passi = giri + cuore; return this.foglio((u, v) => { const k = v * passi, [x, y] = c(u), dx = x - centro[0], dy = y - centro[1], l = Math.hypot(dx, dy) || 1; let s, z; if (k <= giri) { const w = k / giri * Math.PI / 2; s = 1 - orlo * (1 - Math.cos(w)) / l; z = k === 0 ? fondo : alto - orlo + orlo * Math.sin(w) } else { const w = 1 - (k - giri) / cuore; s = (1 - orlo / l) * w; z = alto + bomba * (1 - w * w) } return posa([centro[0] + dx * s, centro[1] + dy * s, z]) }, nu, passi, { ...o, chiusa: [true, false], uv: o.uv && ((u, v) => { const k = v * passi, [x, y] = c(u), w = k <= giri ? 1 : 1 - (k - giri) / cuore; return o.uv(centro[0] + (x - centro[0]) * w, centro[1] + (y - centro[1]) * w) }) })
  }
  maglia(materiale) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.K, 3)); g.setAttribute('cosa', new THREE.Float32BufferAttribute(this.C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.U, 2)); g.setIndex(this.I); const m = new THREE.Mesh(g, materiale); m.frustumCulled = false; m.receiveShadow = true; m.userData.senzaPiede = true; return m }
}

/** La luce che arriva in cabina: `casa` è il telaio (si aggiorna da sé a ogni fotogramma con .segui). */
export function luceCabina(d, alto) { const u = { ...finestre(d), uCasa: { value: new THREE.Matrix4() }, uCasaI: { value: new THREE.Matrix4() }, uAcceso: { value: 0 }, uFuori: { value: 0.62 }, tGrana: { value: grana() }, tStampe: { value: null } }; return { u, alto, segui(m) { u.uCasa.value.copy(m); u.uCasaI.value.copy(m).invert() } } }
export function materiaFine(L) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, side: THREE.DoubleSide, userData: { insieme: [1, 0, 0] } }) /* qui dentro non nevica */
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, L.u, { tRumV: { value: rumore() } })
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n attribute vec3 cosa; uniform mat4 uCasa, uCasaI; varying vec3 vCosa, vPd, vQui, vNl; varying vec2 vMt;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vCosa=cosa; vMt=uv; vPd=(uCasaI*modelMatrix*vec4(position,1.)).xyz; vQui=position; vNl=mat3(uCasaI)*mat3(modelMatrix)*normal;')
      // come l'abitacolo (src/abitacolo.js): l'ombra si legge appena sopra il tetto
      .replace('#include <shadowmap_vertex>', `#if defined(USE_SHADOWMAP)\nworldPosition=uCasa*vec4(vPd.x*.8,${(L.alto + 0.12).toFixed(3)},vPd.z*.8,1.);\n#endif\n#include <shadowmap_vertex>`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n ${FINESTRE} uniform mat4 uCasaI; uniform sampler2D tGrana, tStampe; uniform float uAcceso, uFuori; varying vec3 vCosa, vPd, vQui, vNl; varying vec2 vMt;
        ${VISSUTO}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float tr=floor(vCosa.z+.5), foro=0., ruv=vCosa.x, chiaro=clamp(1.+(vCosa.z-tr)/.49,0.,1.); if(tr==5.) chiaro=1.; vec3 brilla=vec3(0.); vec2 gr=vec2(0.);
        if(tr==1.||tr==2.){ gr=(texture2D(tGrana,vMt*12.5).xy-.5)*1.5; ruv+=.10*(texture2D(tGrana,vMt*2.1).x-.5); }
        else if(tr==3.) gr=(texture2D(tGrana,vMt*12.5).zw-.5)*.85;
        if(tr==2.){ vec2 q=vMt/.0021; q.x+=.5*mod(floor(q.y),2.); q=fract(q)-.5; float d=length(q), w=fwidth(vMt.x+vMt.y)/.0021; foro=smoothstep(.24+w,.20,d)*(1.-smoothstep(.45,1.1,w)); diffuseColor.rgb*=1.-.86*foro-.11*smoothstep(.45,1.1,w); gr+=q*smoothstep(.36,.24,d)*step(.18,d)*1.4*(1.-smoothstep(.45,1.1,w)); }
        if(tr==4.){ float a=texture2D(tStampe,vMt).r; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78),a); brilla=vec3(.95,.97,1.)*a*uAcceso*.55; }
        float vicV=1.-smoothstep(1.2,4.,length(vViewPosition)), altV=0., pxV=length(fwidth(vQui)); if(vicV>0.&&tr<3.5){ // l'uso di tutti i giorni (vissuto.js). Il volante si consuma dove si tiene, e il segno gira con lui
          vec3 nL_=normalize(vNl)*(gl_FrontFacing?1.:-1.), cV=diffuseColor.rgb; float rV=ruv, q_=tr==1.||tr==2.?3.:tr==3.?0.:(vCosa.y>.5||vCosa.x<.3)?2.:0.; bool giro_=length(vQui)<.27;
          altV=vissutoV(cV,rV,q_,vQui,nL_,max(0.,nL_.y),0.,vicV,pxV); if(giro_&&q_==3.){ float mani=smoothstep(.115,.165,abs(vQui.x))*smoothstep(-.10,-.02,vQui.y)*(.55+.45*nV(vQui*60.)); cV=mix(cV,cV*1.55+.014,mani*.6); rV=mix(rV,.24,mani*.75); gr*=1.-.65*mani; }
          diffuseColor.rgb=mix(diffuseColor.rgb,cV,vicV); ruv=mix(ruv,rV,vicV); }
        if(tr==5.) brilla=diffuseColor.rgb*(.35+.5*uAcceso);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(ruv+foro*.4,.05,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vCosa.y;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if(tr>.5&&tr<3.5){ vec3 q0=dFdx(-vViewPosition), q1=dFdy(-vViewPosition); vec2 s0=dFdx(vMt), s1=dFdy(vMt); vec3 a1=cross(q1,normal), a0=cross(normal,q0); vec3 TT=a1*s0.x+a0*s1.x, BB=a1*s0.y+a0*s1.y; float dm=max(dot(TT,TT),dot(BB,BB)); if(dm>0.) normal=normalize(normal+(TT*gr.x+BB*gr.y)*inversesqrt(dm)); }
        ${RILIEVO_VISSUTO('altV', 'vicV')}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=brilla+(diffuseColor.rgb+.012)*bagliore(vPd)*uAcceso;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        { float so=0.;
        #if NUM_DIR_LIGHTS > 0
          so=passaSole(vPd,normalize(mat3(uCasaI)*inverseTransformDirection(directionalLights[0].direction,viewMatrix)));
        #endif
        so*=smoothstep(.0,.55,chiaro); reflectedLight.directDiffuse*=so; reflectedLight.directSpecular*=so; reflectedLight.indirectDiffuse*=uFuori*chiaro*vec3(1.18,1.08,.94); reflectedLight.indirectSpecular*=mix(.55,.9,vCosa.y)*chiaro*chiaro; }`)
  }
  m.customProgramCacheKey = () => 'materia-fine-2'; return m
}
