// Com'è fatto dentro quello che si rompe: la grana del laterizio coi pori e i granelli, la fibra del legno strappato, la ghiaia nell'asfalto, i cristalli della pietra.
// Un materiale solo (GRANA dice quale materia, vertice per vertice) e le forme dei bordi rotti: mai un taglio dritto, mai una faccia liscia.
import * as THREE from 'three'

export const GRANA = { legno: 0, mattone: 1, pietra: 2, intonaco: 3, asfalto: 4, metallo: 5, terra: 6 }
const fatti = new Map()
/** sopra: disegnato appena davanti al muro o alla strada su cui sta. */
export function spaccato(sopra = false) {
  if (fatti.has(sopra)) return fatti.get(sopra)
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide, ...(sopra && { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -14 }) }); m.userData.insieme = [1, 0]
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 grana; varying vec4 vGr; varying vec3 vSp;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vGr=grana; vSp=position;
      #ifdef USE_INSTANCING
      vSp=vSp*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz))+float(gl_InstanceID)*vec3(.37,.83,.59); // in metri veri: un sassolino ha la stessa grana di un masso
      #endif`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vGr; varying vec3 vSp;
      float sph(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
      float spn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(mix(sph(i),sph(i+vec3(1,0,0)),f.x),mix(sph(i+vec3(0,1,0)),sph(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(sph(i+vec3(0,0,1)),sph(i+vec3(1,0,1)),f.x),mix(sph(i+vec3(0,1,1)),sph(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        int gen=int(vGr.w+.5); float vic=1.-smoothstep(5.,16.,length(vViewPosition)), ruv=0., met=0.; vec3 f=normalize(vGr.xyz+1e-4), P=vSp+3.7, mosso=vec3(0.);
        float largo=spn(P*8.), medio=spn(P*31.);
        if(gen==0){ // legno strappato: fibre lunghe, fessure scure, qualche filo chiaro
          vec3 q=P-f*dot(P,f)*.95; float a=spn(q*46.), b=mix(.5,spn(q*170.),vic), c=spn(q*95.+7.); float vena=a*.5+b*.5;
          diffuseColor.rgb*=.5+.95*vena; diffuseColor.rgb*=1.-.6*smoothstep(.34,.2,c)*vic; diffuseColor.rgb*=.86+.28*largo; mosso=cross(f,normalize(vNormal))*(b-.5)*1.5+(a-.5)*.4; ruv=-.08*a;
        } else if(gen==5){ // lamiera: vernice via dalle pieghe, graffi
          float g=mix(.5,spn(P*vec3(12.,160.,160.)),vic), r=smoothstep(.6,.8,spn(P*23.+4.)); diffuseColor.rgb*=.75+.5*g; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.085,.045),r*.35); met=.75*(1.-r); ruv=-.52+.25*g; mosso=vec3(medio-.5)*.35;
        } else {
          float g=mix(.5,spn(P*105.),vic), h=mix(.5,spn(P*230.),vic); vec3 st=vec3(g,spn(P.zxy*105.+9.),spn(P.yzx*105.+17.))-.5; mosso=(st*(gen==3?.55:1.05)+(vec3(medio,spn(P.zxy*31.+5.),spn(P.yzx*31.+8.))-.5)*.7)*(.35+.65*vic);
          if(gen==1){ float poro=smoothstep(.70,.82,spn(P*64.+3.))*vic, sabbia=smoothstep(.74,.84,spn(P*83.+11.))*vic; diffuseColor.rgb*=(.66+.4*largo+.3*medio)*(.8+.4*h); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.40,.29),sabbia*.6)*(1.-.62*poro); }
          else if(gen==2){ float vena=1.-smoothstep(.0,.06,abs(spn(P*vec3(9.,21.,9.))-.5)), brilla=smoothstep(.8,.92,h); diffuseColor.rgb*=(.58+.5*largo+.36*medio)*(.76+.48*g); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.6,.56),vena*.22+brilla*.3); ruv=-.2*brilla; }
          else if(gen==3){ diffuseColor.rgb*=(.84+.2*largo)*(.8+.38*g)*(.9+.2*h); }
          else if(gen==4){ float ciot=smoothstep(.55,.62,mix(.45,spn(P*88.+2.),vic)), tono=spn(P*37.+21.); diffuseColor.rgb=mix(diffuseColor.rgb*(.55+.6*g),mix(vec3(.13,.125,.12),vec3(.34,.31,.27),tono),ciot*.8); ruv=-.15*(1.-ciot); }
          else { float zolla=smoothstep(.3,.7,medio); diffuseColor.rgb*=(.55+.5*zolla+.3*largo)*(.7+.6*g); }
        }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+ruv,.08,1.);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=met;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(normal+mosso);')
  }
  m.customProgramCacheKey = () => 'spaccato'; fatti.set(sopra, m); return m
}
/** Due maglie da niente, invisibili: così i programmi sono pronti prima del primo botto. Devono avere gli stessi attributi degli orli e dei pezzi veri (niente uv), se no per guardia.js sono un altro materiale e il muro rotto resta di carta per qualche fotogramma. */
export function provino() { const g = new THREE.BoxGeometry(0.01, 0.01, 0.01), n = g.attributes.position.count; g.deleteAttribute('uv'); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); g.setAttribute('grana', new THREE.BufferAttribute(new Float32Array(n * 4), 4)); const G = new THREE.Group(); for (const sopra of [false, true]) { const o = new THREE.Mesh(g, spaccato(sopra)); o.castShadow = o.receiveShadow = true; o.visible = false; G.add(o) } return G }

const caso = (n) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v) }, tra = (a, b) => a + (b - a) * Math.random()
/** Quanto e dove si sposta un punto della rottura: conchiglie larghe, spigoli, e il minuto. Vale per tutti i pezzi, così gli orli combaciano. */
const onda = (x, y, z) => Math.abs(Math.sin(x * 17 + 1.6 * Math.sin(y * 13 + z * 9))) * 0.6 + Math.abs(Math.sin(y * 41 + z * 37 + 1.3 * Math.sin(x * 33))) * 0.28 + Math.abs(Math.sin(z * 97 + x * 83 - y * 71)) * 0.16 - 0.5

/** Raccoglie facce coi loro vertici in comune (ombre morbide), poi ne fa una maglia. */
export class Rotto {
  constructor() { this.p = []; this.c = []; this.g = []; this.i = []; this.noti = new Map() }
  v(x, y, z, col, t, gen, f = null) { this.p.push(x, y, z); this.c.push(col[0] * t, col[1] * t, col[2] * t); this.g.push(...(f ?? [1, 0, 0]), gen); return this.p.length / 3 - 1 }
  quad(a, b, c, d) { this.i.push(a, b, c, a, c, d) }
  get vuoto() { return !this.i.length }
  chiudi(sopra = false, dove = null) { const g = new THREE.BufferGeometry(); if (dove) for (let i = 0; i < this.p.length; i += 3) { const q = dove([this.p[i], this.p[i + 1], this.p[i + 2]]); this.p[i] = q[0]; this.p[i + 1] = q[1]; this.p[i + 2] = q[2] } g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('grana', new THREE.Float32BufferAttribute(this.g, 4)); g.setIndex(this.i); g.computeVertexNormals(); g.computeBoundingSphere(); const o = new THREE.Mesh(g, spaccato(sopra)); o.receiveShadow = true; return o }

  /** Un pezzo di muro, pietra, cemento o asfalto: i fianchi e il dietro. poly: contorno antiorario nel piano; w0: la faccia davanti; T: { gen, col, pelle, amp }. */
  masso(poly, w0, spesso, centro, T, tono = 1, passo = 0.045) {
    const P = []; poly.forEach(([a, b], i) => { const [c, d] = poly[(i + 1) % poly.length], n = Math.max(1, Math.round(Math.hypot(c - a, d - b) / passo)); for (let k = 0; k < n; k++) P.push([a + (c - a) * k / n, b + (d - b) * k / n]) })
    const m = [0, 1].map((k) => P.reduce((s, q) => s + q[k], 0) / P.length), n = P.length, A = Math.min(T.amp, spesso * 0.45), pelle = T.pelle && spesso > 0.05, D = [0, ...(pelle ? [0.011, 0.017] : [0.012])], base = D.at(-1), strati = Math.max(1, Math.round((spesso - base) / passo)); for (let k = 1; k <= strati; k++) D.push(base + (spesso - base) * k / strati)
    const punto = (u, v, d, k = 1) => { const r = Math.min(1, d / 0.02), x = m[0] + (u - m[0]) * k, y = m[1] + (v - m[1]) * k, o1 = onda(x, y, d), o2 = onda(y + 5, d, x), o3 = onda(d + 2, x, y), l = Math.hypot(u - m[0], v - m[1]) || 1, spinta = r * A * (0.35 + 0.9 * o1) * k; const fuori = pelle && d < 0.014
      return this.v(x + (u - m[0]) / l * spinta + r * A * 0.4 * o2 - centro[0], y + (v - m[1]) / l * spinta + r * A * 0.4 * o3 - centro[1], w0 - d - (d >= spesso ? A * (0.9 * o3 + 0.5 * o1) * (1.3 - 0.3 * k) : 0) - centro[2], fuori ? T.pelle : T.col, tono * (0.82 + 0.4 * (o1 + 0.5)), fuori ? GRANA.intonaco : T.gen) }
    const righe = D.map((d) => P.map(([u, v]) => punto(u, v, d))); for (let j = 0; j + 1 < righe.length; j++) for (let i = 0; i < n; i++) { const q = (i + 1) % n; this.quad(righe[j][i], righe[j + 1][i], righe[j + 1][q], righe[j][q]) }
    let R = righe.at(-1); for (const k of n > 9 ? [0.74, 0.45] : [0.55]) { const S = P.map(([u, v]) => punto(u, v, spesso, k)); for (let i = 0; i < n; i++) { const q = (i + 1) % n; this.quad(R[i], S[i], S[q], R[q]) } R = S }
    const c = punto(...m, spesso, 0.0001); for (let i = 0; i < n; i++) this.i.push(R[i], c, R[(i + 1) % n])
  }
  /** L'orlo di quello che resta in piedi, un tratto per volta [A, B] (antiorario visto dal pezzo che manca): sporge dentro il buco come capita. */
  labbro(A, B, w0, spesso, nx, ny, T, tono = 1) {
    const D = T.pelle ? [0, 0.011, 0.017, 0.4, 1] : [0, 0.012, 0.35, 0.7, 1], amp = Math.min(T.amp, spesso * 0.45) * 1.25
    const punto = (q, k) => { const d = k > 0.02 ? spesso * k : k, chiave = `${Math.round(q[0] * 500)},${Math.round(q[1] * 500)},${Math.round((w0 - d) * 500)}`, c = this.noti.get(chiave); if (c !== undefined) return c; const r = Math.min(1, d / 0.02), o = onda(q[0] + 11, q[1], d), e = onda(q[1] + 3, d, q[0]), s = r * amp * (0.35 + 0.9 * o), pelle = T.pelle && d < 0.014, i = this.v(q[0] - nx * s + r * amp * 0.3 * e, q[1] - ny * s, w0 - d, pelle ? T.pelle : T.col, tono * (0.8 + 0.4 * (o + 0.5)), pelle ? GRANA.intonaco : T.gen); this.noti.set(chiave, i); return i }
    const a = D.map((d) => punto(A, d)), b = D.map((d) => punto(B, d)); for (let j = 0; j + 1 < D.length; j++) this.quad(a[j], b[j], b[j + 1], a[j + 1])
  }
  /** Il capo di un'asse spezzata: decine di fibre che finiscono in punta, a ciuffi, lunghe e corte. Da A a B, verso (nx, ny). */
  fibre(A, B, w0, spesso, nx, ny, centro, col, tono = 1, lunga = 0.17, fitte = 0.0105) {
    const l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(2, Math.round(l / fitte)), tx = (B[0] - A[0]) / l, ty = (B[1] - A[1]) / l, f1 = Math.random() * 9
    for (let k = 0; k < n; k++) {
      const s = (k + tra(0.1, 0.9)) / n * l, ciuffo = 0.25 + 0.75 * Math.abs(Math.sin(s * 23 + f1)), L = (0.012 + lunga * Math.random() ** 1.9) * ciuffo, a = tra(0.0045, 0.012), b = Math.min(spesso * 0.3, tra(0.003, 0.009)), d = tra(b, Math.max(b, spesso - b)), storta = tra(-0.09, 0.09) * L, alza = tra(-0.12, 0.12) * L, t = tono * tra(0.72, 1.25), R = []
      for (const [q, g] of [[-0.02 / L, 1.1], [0.3, 1], [0.68, 0.62], [1, 0.05]]) { const e = q * L, u = A[0] + tx * (s + storta * q * q) + nx * e, v = A[1] + ty * (s + storta * q * q) + ny * e, w = w0 - d + alza * q * q; R.push([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => this.v(u + tx * x * a * g - centro[0], v + ty * x * a * g - centro[1], w + y * b * g - centro[2], col, t * (0.85 + 0.3 * Math.max(0, q)), GRANA.legno, [nx, ny, 0]))) }
      for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const q = (i + 1) % 4; this.quad(R[j][i], R[j][q], R[j + 1][q], R[j + 1][i]) }
    }
  }
}
/** Mette la grana su una geometria intera: colore a tre, materia e verso della fibra. */
export function granula(g, gen, f = [1, 0, 0]) { const n = g.attributes.position.count, a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a.set([...f, gen], i * 4); g.setAttribute('grana', new THREE.BufferAttribute(a, 4)); return g }
export { onda, caso }
