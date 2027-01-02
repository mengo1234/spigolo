// Il vetro visto da dentro: i fiocchi ci si posano, si sciolgono in gocce, i tergicristalli li spazzano, ai lati la neve si accumula, i bordi si appannano e il sole ci accende la polvere.
// È una pelle sola sull'interno dei vetri, che esiste solo mentre si guarda da dentro. Niente memoria sulla scheda: per ogni punto si calcola da quanto è passata la spazzola,
// perché il movimento ha una formula (Tergi), e da lì quali fiocchi ci sono già caduti.
// Coordinate del vetro davanti: x di lato (+ a sinistra di chi guida), s metri lungo il vetro dal suo piede.
import * as THREE from 'three'
import { GLSL_ARIA, LUCE } from './luce.js'
import { limita } from './corpo.js'

const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3(), W = new THREE.Vector3(), INV = new THREE.Matrix4()
export const TERGE = { da: 0.05, a: 1.98, dura: 0.62, forte: 0.42 } // radianti fra riposo e fine corsa, secondi di una passata piano e forte
const PASSO = 0.085 // il lato dei triangolini su cui si misura la distanza dal bordo

/** I vetri del mezzo come triangoli { P: Float32Array, N } nelle coordinate del telaio, e il parabrezza misurato. Null se il mezzo non ha cabina. */
export function misuraVetro(q) {
  if (q.auto) {
    const g = q.m.livelli[0], F = g.attributes.fatto, I = g.index.array, r = g.groups.find((o) => o.materialIndex === 1); if (!r) return null; const T = []
    for (let i = r.start; i < r.start + r.count; i += 3) if (F.getX(I[i]) === 1 && F.getX(I[i + 1]) === 1 && F.getX(I[i + 2]) === 1) T.push(I[i], I[i + 1], I[i + 2])
    return vetro(T, g, 1, q.m.dentro.parabrezza[1] - 0.07) // il vetro dei fanali sta più in basso: non è il parabrezza
  }
  if (q.T.di !== 'gatto') return null; const o = q.visto.telaio.children[1]?.children[0]; if (!o?.geometry) return null; const g = q.visto.portiere?.F?.intere.vetri ?? o.geometry; return vetro(g.index ? g.index.array : Array.from({ length: g.attributes.position.count }, (_, i) => i), g, 0.93)
}
function vetro(I, g, largo, basso = -9) {
  const P = g.attributes.position, M = g.attributes.normal, tri = []; let y0 = 1e9, y1 = -1e9, z0 = 0, z1 = 0, w = 0
  for (let i = 0; i < I.length; i += 3) {
    A.fromBufferAttribute(P, I[i]); B.fromBufferAttribute(P, I[i + 1]); C.fromBufferAttribute(P, I[i + 2]); N.crossVectors(W.subVectors(B, A), new THREE.Vector3().subVectors(C, A)); const area = N.length(); if (area < 1e-8) continue; N.divideScalar(area)
    W.set(M.getX(I[i]), M.getY(I[i]), M.getZ(I[i])); if (N.dot(W) < 0) N.negate(); const davanti = N.z > 0.25 && Math.abs(N.x) < 0.62 && (A.z + B.z + C.z) > 0 && Math.min(A.y, B.y, C.y) > basso
    tri.push({ v: [A.toArray(), B.toArray(), C.toArray()], n: N.toArray(), davanti }); if (davanti) for (const p of [A, B, C]) { if (p.y < y0) { y0 = p.y; z0 = p.z } if (p.y > y1) { y1 = p.y; z1 = p.z } w = Math.max(w, Math.abs(p.x)) }
  }
  { // agli angoli il parabrezza gira di lato: si segue il vetro da un triangolo al vicino, finché guarda ancora avanti
    const lato = (p, q) => { const a = p.map((v) => Math.round(v * 400)).join(), b = q.map((v) => Math.round(v * 400)).join(); return a < b ? a + '|' + b : b + '|' + a }, di = new Map(); for (const t of tri) for (let i = 0; i < 3; i++) { const k = lato(t.v[i], t.v[(i + 1) % 3]); di.has(k) ? di.get(k).push(t) : di.set(k, [t]) }
    const pila = tri.filter((t) => t.davanti); while (pila.length) { const t = pila.pop(); for (let i = 0; i < 3; i++) for (const o of di.get(lato(t.v[i], t.v[(i + 1) % 3]))) if (!o.davanti && o.n[2] > 0.12 && o.v[0][2] + o.v[1][2] + o.v[2][2] > 0 && Math.min(o.v[0][1], o.v[1][1], o.v[2][1]) > basso) { o.davanti = true; pila.push(o) } } }
  if (!(y1 > y0)) return null; const D = tri.filter((t) => t.davanti); { let b = 0, n = 0; for (const t of D) for (const p of t.v) if (p[1] < y0 + 0.05) { b = n++ ? Math.max(b, p[2]) : p[2] } z0 = b } w *= largo
  return { tri, y0, y1, z0, z1, w, k: Math.hypot(y1 - y0, z1 - z0) / (y1 - y0), perni: [w * 0.52, -w * 0.12], r: Math.min(w * 0.86, Math.hypot(y1 - y0, z1 - z0) * 0.96), davanti: D }
}
/** La z del parabrezza (da fuori) in un punto x, y; null se lì non c'è vetro. */
export function sulVetro(m, x, y) {
  let z = null; for (const { v: [a, b, c] } of m.davanti) { const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(d) < 1e-9) continue; const u = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / d, t = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / d; if (u < -0.001 || t < -0.001 || u + t > 1.001) continue; const q = u * a[2] + t * b[2] + (1 - u - t) * c[2]; if (z === null || q > z) z = q } return z
}
/** L'angolo della spazzola a un tempo 0–1 della passata, e il contrario. Parte e arriva piano. */
export const angolo = (t) => TERGE.da + (TERGE.a - TERGE.da) * (0.5 - 0.5 * Math.cos(Math.PI * limita(t, 0, 1)))
export const quandoPassa = (a) => Math.acos(limita(1 - 2 * (a - TERGE.da) / (TERGE.a - TERGE.da), -1, 1)) / Math.PI

/** I tergicristalli: due bracci veri che stanno sul vetro, con le passate che partono da sole quando nevica. */
export class Tergi {
  constructor(m, q) {
    this.m = m; this.q = q; this.a = TERGE.da; this.ora = 0; this.sosta = 1; this.passate = [[-1e3, 1, 1], [-1e3, -1, 1], [-1e3, 1, 1]] // [quando è partita, verso, quanto dura], dalla più nuova
    const z = this.griglia = { nx: 33, ny: 17, v: [] }; for (let j = 0; j < z.ny; j++) for (let i = 0; i < z.nx; i++) z.v.push(sulVetro(m, (i / (z.nx - 1) * 2 - 1) * m.w * 1.05, m.y0 + (m.y1 - m.y0) * j / (z.ny - 1)))
    const dy = (m.y1 - m.y0) / (z.ny - 1), pende = (m.z1 - m.z0) / (m.y1 - m.y0), colonna = (i) => Array.from({ length: z.ny }, (_, j) => z.v[j * z.nx + i]), centro = (z.nx - 1) / 2 // dove il vetro finisce si va avanti con la sua pendenza
    for (let d = 0; d <= centro; d++) for (const i of d ? [centro - d, centro + d] : [centro]) { let c = colonna(i); if (c.every((v) => v === null)) c = colonna(i < centro ? i + 1 : i - 1); const c0 = [...c]; for (let j = 0; j < z.ny; j++) { if (c0[j] === null) { let e = null; for (let k = 1; k < z.ny && e === null; k++) for (const h of [j - k, j + k]) if (e === null && c0[h] !== null && c0[h] !== undefined) e = c0[h] + (j - h) * dy * pende; c[j] = e } z.v[j * z.nx + i] = c[j] } }
    const n = this.n = 14, g = new THREE.BufferGeometry(), I = []; this.P = new Float32Array(2 * 2 * (n + 1) * 4 * 3); let k = 0; for (let s = 0; s < 4; s++) for (let i = 0; i <= n; i++, k += 4) if (i < n) for (let e = 0; e < 4; e++) { const a = k + e, b = k + (e + 1) % 4; I.push(a, b, a + 4, b, b + 4, a + 4) }
    g.setAttribute('position', new THREE.BufferAttribute(this.P, 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(I); this.o = new THREE.Mesh(g, (Tergi.materia ??= new THREE.MeshStandardMaterial({ color: 0x0c0d0f, roughness: 0.55, metalness: 0.1, side: THREE.DoubleSide, flatShading: true }))); this.o.name = 'tergicristalli'; this.o.frustumCulled = false; this.o.userData.senzaPiede = true; this.disponi()
  }
  z(x, y) { const { nx, ny, v } = this.griglia, m = this.m, a = limita((x / (m.w * 1.05) + 1) / 2, 0, 1) * (nx - 1.001), b = limita((y - m.y0) / (m.y1 - m.y0), 0, 1) * (ny - 1.001), i = Math.floor(a), j = Math.floor(b), u = a - i, t = b - j, q = (c, d) => v[d * nx + c]; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - t) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * t }
  /** Un punto a r metri dal perno p lungo il braccio, con l'angolo di adesso. */
  punto(p, r, fuori, out) { const m = this.m, x = m.perni[p] - Math.cos(this.a) * r, s = Math.sin(this.a) * r + 0.012, y = m.y0 + s / m.k; return out.set(x, y + fuori * 0.5, this.z(x, y) + fuori * 0.85) }
  disponi() {
    const P = this.P, m = this.m; let k = 0; const co = Math.cos(this.a), si = Math.sin(this.a)
    for (const p of [0, 1]) for (const [r0, r1, l, alto, basso] of [[0.17, 1, 0.0045, 0.020, 0.003], [-0.02, 0.62, 0.008, 0.034, 0.022]]) for (let i = 0; i <= this.n; i++) { // la gomma, poi il braccio che la tiene
      const t = r0 + (r1 - r0) * i / this.n, w = l * (1 - 0.35 * t); this.punto(p, t * m.r, 0, A); for (const [e, h] of [[-1, basso], [1, basso], [1, alto], [-1, alto]]) { P[k++] = A.x + e * w * si; P[k++] = A.y + e * w * co / m.k + h * 0.45; P[k++] = A.z + h * 0.85 - e * w * co * (m.z0 - m.z1) / Math.max(0.05, (m.y1 - m.y0) * m.k) } }
    this.o.geometry.attributes.position.needsUpdate = true
  }
  /** Una passata nuova: verso 1 sale, −1 torna. */
  parte(verso, dura) { this.passate.pop(); this.passate.unshift([this.ora, verso, dura]) }
  passo(dt, cade, acceso, v) {
    this.ora += dt; const [da, verso, dura] = this.passate[0], t = (this.ora - da) / dura, corre = t < 1; const a = corre ? angolo(verso > 0 ? t : 1 - t) : verso > 0 ? TERGE.a : TERGE.da
    if (!corre) { if (verso > 0) this.parte(-1, dura); else { const forte = limita(cade * 1.1 + v * cade * 0.02, 0, 1); this.sosta -= dt; if (acceso && (cade > 0.04 || this.chiesto) && this.sosta <= 0) { this.parte(1, TERGE.dura + (TERGE.forte - TERGE.dura) * forte); this.sosta = 3.6 * (1 - forte) ** 1.6 + 0.12; this.chiesto = false } } }
    if (Math.abs(a - this.a) > 1e-4) { this.a = a; this.disponi() } this.o.visible = this.q.T.di === 'gatto' || corre || cade > 0.04
  }
  togli() { this.o.removeFromParent(); this.o.geometry.dispose() }
}

/** La fascia nera smaltata attorno al parabrezza: una curva morbida che sta sempre dentro il vetro vero, così gli spigoli della carrozzeria finiscono sul nero e non sul cielo.
 *  { lato: [a, b, c] metà larghezza a + b t + c t² (t: 0 al piede, 1 in cima), cima: [d, e] quota d + e x², entra: quanto mangia al massimo }. */
export function smalto(m) {
  const H = m.y1 - m.y0, n = 40, largo = [1, -1].map(() => new Float64Array(n).fill(-1)), alto = new Float64Array(n).fill(-1)
  for (const { v } of m.davanti) for (let i = 0; i < 3; i++) { const a = v[i], b = v[(i + 1) % 3]; for (let k = 0; k <= 60; k++) { const x = a[0] + (b[0] - a[0]) * k / 60, y = a[1] + (b[1] - a[1]) * k / 60, j = Math.min(n - 1, Math.floor((y - m.y0) / H * n)), q = Math.min(n - 1, Math.floor(Math.abs(x) / m.w * n)); if (j >= 0) { const L = largo[x > 0 ? 0 : 1]; L[j] = Math.max(L[j], Math.abs(x)) } if (q >= 0) alto[q] = Math.max(alto[q], y) } }
  // minimi quadrati, poi la curva scende finché non sta tutta sul vetro
  const adatta = (X, Y, basi) => { const k = basi.length, A = Array.from({ length: k }, () => new Float64Array(k + 1)); X.forEach((x, i) => { const f = basi.map((g) => g(x)); for (let a = 0; a < k; a++) { for (let b = 0; b < k; b++) A[a][b] += f[a] * f[b]; A[a][k] += f[a] * Y[i] } }); for (let a = 0; a < k; a++) { let p = a; for (let b = a + 1; b < k; b++) if (Math.abs(A[b][a]) > Math.abs(A[p][a])) p = b; [A[a], A[p]] = [A[p], A[a]]; if (Math.abs(A[a][a]) < 1e-12) return null; for (let b = 0; b < k; b++) if (b !== a) { const u = A[b][a] / A[a][a]; for (let c = a; c <= k; c++) A[b][c] -= u * A[a][c] } } const C = A.map((q, a) => q[k] / q[a]); let giu = 0, su = 0; X.forEach((x, i) => { const e = basi.reduce((o, g, a) => o + C[a] * g(x), 0) - Y[i]; giu = Math.max(giu, e); su = Math.max(su, -e) }); C[0] -= giu; return { C, entra: giu + su } }
  const X = [], Y = []; for (let j = 1; j < n * 0.86; j++) { const w = Math.min(largo[0][j], largo[1][j]); if (w > m.w * 0.4) { X.push((j + 0.5) / n); Y.push(w) } } const U = [], Z = []; for (let j = 0; j < n * 0.7; j++) if (alto[j] > m.y0 + H * 0.6) { U.push((j + 0.5) / n * m.w); Z.push(alto[j]) }
  const l = X.length > 6 && adatta(X, Y, [() => 1, (t) => t, (t) => t * t]), c = U.length > 6 && adatta(U, Z, [() => 1, (x) => x * x]); if (l && l.entra > 0.008) { l.C[0] -= 0.022; l.entra += 0.022 } // bordo a spigoli (compatta): la fascia si allarga finché non li inghiotte
  return l && c ? { lato: [...l.C], cima: [...c.C], entra: Math.max(l.entra, c.entra) } : null
}
/** Triangoli piccoli con la distanza dal bordo del loro vetro. */
function pelle(m) {
  const P = [], D = [], NO = [], lati = new Map(), ch = (p) => p.map((v) => Math.round(v * 400)).join()
  for (const t of m.tri) for (let i = 0; i < 3; i++) { const a = t.v[i], b = t.v[(i + 1) % 3], x = ch(a), y = ch(b); if (x === y) continue; const k = (x < y ? x + '|' + y : y + '|' + x) + (t.davanti ? 'd' : 'l'), q = lati.get(k); if (q) q.n++; else lati.set(k, { a, b, n: 1, d: t.davanti }) }
  const orli = [...lati.values()].filter((q) => q.n === 1), dist = (p, d) => { let min = 9; for (const { a, b, d: e } of orli) { if (e !== d) continue; const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], l = x * x + y * y + z * z, u = l ? limita(((p[0] - a[0]) * x + (p[1] - a[1]) * y + (p[2] - a[2]) * z) / l, 0, 1) : 0; min = Math.min(min, Math.hypot(p[0] - a[0] - x * u, p[1] - a[1] - y * u, p[2] - a[2] - z * u)) } return min }
  const memoria = new Map(), quanto = (p, d) => { const k = ch(p) + d; let v = memoria.get(k); if (v === undefined) memoria.set(k, (v = dist(p, d))); return v }, mezzo = (a, b) => a.map((v, i) => (v + b[i]) / 2), lungo = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
  // si rientra lungo la normale media del punto, la stessa per tutti i triangoli che ci arrivano: ognuno per la sua, la pelle si accavallava e sul vetro si leggevano le righe dei triangoli
  const medie = new Map(); for (const t of m.tri) for (const p of t.v) { const k = ch(p) + t.davanti, q = medie.get(k); if (q) for (let i = 0; i < 3; i++) q[i] += t.n[i]; else medie.set(k, [...t.n]) } for (const q of medie.values()) { const l = Math.hypot(...q) || 1; for (let i = 0; i < 3; i++) q[i] /= l }
  for (const t of m.tri) { const pila = [t.v.map((p) => [...p, ...medie.get(ch(p) + t.davanti)])]; while (pila.length) { const [a, b, c] = pila.pop(), l = [lungo(a, b), lungo(b, c), lungo(c, a)], M = Math.max(...l); if (M > PASSO && D.length < 60000) { const i = l.indexOf(M), [p, q, r] = i === 0 ? [a, b, c] : i === 1 ? [b, c, a] : [c, a, b], h = mezzo(p, q); pila.push([p, h, r], [h, q, r]); continue } for (const p of [a, b, c]) { P.push(p[0] - p[3] * 0.006, p[1] - p[4] * 0.006, p[2] - p[5] * 0.006); NO.push(p[3], p[4], p[5]); D.push(t.davanti ? 1 : 0, quanto(p, t.davanti)) } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(NO, 3)); g.setAttribute('orlo', new THREE.Float32BufferAttribute(D, 2)); return g
}
const VERTICE = 'attribute vec2 orlo; varying vec3 vP, vV; varying vec2 vO; void main(){ vP=position; vO=orlo; vec4 w=modelMatrix*vec4(position,1.); vV=w.xyz-cameraPosition; gl_Position=projectionMatrix*viewMatrix*w; if(orlo.x<.5){ /* di lato la profondità è quella di un vetro 16 cm più in fuori, presa lungo lo sguardo: la manica gonfia che lo sfiora non si prende i fiocchi addosso */ float lontanoV=abs(dot(vV,normalize(mat3(modelMatrix)*normal))); vec4 e=viewMatrix*w; e.xyz*=1.+.16/max(.05,lontanoV); vec4 f=projectionMatrix*e; if(f.w>.02&&gl_Position.w>.02) gl_Position.z=f.z/f.w*gl_Position.w; } }'
const DISEGNO = GLSL_ARIA + /* glsl */`
  uniform vec4 uPerni, uStato, uAngoli; uniform vec3 uPassate[3], uSoleV, uLato, uCima; uniform float uR, uTempo, uLargo, uSalta; varying vec3 vP, vV; varying vec2 vO;
  float cA(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
  vec3 cB(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yxz+33.33); return fract((q.xxy+q.yzz)*q.zyx); }
  float nu(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(cA(i),cA(i+vec2(1,0)),f.x),mix(cA(i+vec2(0,1)),cA(i+vec2(1,1)),f.x),f.y); }
  vec4 T_; // il colore fin qui, moltiplicato
  void sopra(vec3 c,float a){ T_=vec4(mix(T_.rgb,c,a),T_.a+(1.-T_.a)*a); }
  // da quanti secondi la spazzola col perno in p è passata di qui (999: mai)
  float quando(vec2 q,float px){ vec2 d=vec2(px-q.x,q.y); float r=length(d); if(r>uR||r<uR*.17) return 999.; float a=atan(d.y,d.x); if(a<uAngoli.x||a>uAngoli.y) return 999.;
    float t=acos(clamp(1.-2.*(a-uAngoli.x)/(uAngoli.y-uAngoli.x),-1.,1.))/3.14159265, m=999.; for(int i=0;i<3;i++){ float e=uPassate[i].x-(uPassate[i].y>0. ? t : 1.-t)*uPassate[i].z; if(e>=0.) m=min(m,e); } return m; }
  // i fiocchi: ogni casella ne riceve uno ogni tanto, bianco appena caduto e poi goccia
  vec2 fiocchi(vec2 p,float l,float periodo,float eta,float caldo,float seme){
    vec2 i=floor(p/l); vec3 h=cB(i+seme); float t=uTempo+h.z*periodo, a=mod(t,periodo), giro=floor(t/periodo); if(a>eta) return vec2(0.); vec3 g=cB(i*1.7+giro*13.1+seme); if(fract(g.x*7.3+g.y*3.1)<.38) return vec2(0.); // qualche casella resta vuota
    vec2 o=(p-(i+.5+(g.xy-.5)*.62)*l)/(l*(.13+.27*g.z*g.z*g.z)); float an=atan(o.y,o.x)+h.x*6., d=length(o)*(1.+.16*sin(an*6.)*(1.-smoothstep(.5,2.2,a))), k=smoothstep(1.,.45,d), via=smoothstep(.7,2.8+2.*h.y,a)*caldo;
    float bordo=smoothstep(.55,.95,d)*smoothstep(1.08,.95,d); return vec2(k*(1.-via)*.94, via*(bordo*.5+smoothstep(.5,0.,length(o-vec2(-.25,.3)))*.6)*step(d,1.08)*smoothstep(periodo,periodo*.6,a)); }
  void main(){
    float cade=uStato.x, posata=uStato.y, appanna=uStato.z, buio=uStato.w, davanti=step(.5,vO.x), b=vO.y; vec2 q=vec2(vP.x,(vP.y-uPerni.x)*uPerni.y); if(davanti<.5) q=vec2(vP.z+vP.x*.37,vP.y*1.02); float fitti=davanti>.5?1.:1.9; /* il finestrino è a due spanne dall'occhio */
    T_=vec4(0.); float ru=nu(q*7.)*.55+nu(q*23.)*.3+nu(q*71.)*.15, eta=999.; if(davanti>.5) eta=min(quando(q,uPerni.z),quando(q,uPerni.w)); bool arco=eta<900.; vec3 neve=vec3(.93,.95,.985), goccia=mix(vec3(.80,.87,.94),vec3(.62,.68,.75),buio);
    // polvere e sale asciutti: quasi niente, ma col sole in faccia si accendono
    vec3 v=normalize(vV); float sole=max(0.,dot(v,uSoleV))*(1.-buio); float velo=(arco ? .35 : 1.)*(.4+.9*ru); sopra(vec3(1.,.96,.88),clamp(velo*(.012+.10*pow(sole,7.)+.26*pow(sole,60.)),0.,.5)*(davanti>.5?1.:.7));
    if(arco){ float r=min(abs(length(q-vec2(uPerni.z,0.))),9.); sopra(vec3(.9),.016*smoothstep(.55,.95,nu(vec2(r*260.,4.)))); }
    if(cade>.01||posata>.01){
      float e=min(eta,uSalta), per=mix(34.,6.5,cade)*(davanti>.5?1.:3.2), caldo=arco?1.:.35;
      if(cade>.01){ vec2 w=q+(vec2(nu(q*21.),nu(q*21.+7.7))-.5)*.013; w*=fitti; /* ogni strato è girato per conto suo e un filo storto: se no le caselle si leggono come una rete */ vec2 f=fiocchi(mat2(.81,.59,-.59,.81)*w,.021,per,e,caldo,0.)+fiocchi(mat2(.33,.94,-.94,.33)*w+.37,.013,per*1.25,e,caldo,19.)+fiocchi(mat2(-.45,.89,-.89,-.45)*w+.71,.034,per*1.6,e,caldo,47.); sopra(goccia,min(.55,f.y)); sopra(neve*(.93+.07*ru),min(.95,f.x)); }
      if(arco&&eta<.35) sopra(goccia,.13*(1.-eta/.35)*smoothstep(.35,.8,nu(vec2(atan(q.y,q.x-uPerni.z)*3.,length(q-vec2(uPerni.z,0.))*190.)))); // il velo d'acqua dietro la gomma
      if(posata>.01){ // dove la spazzola non arriva la neve resta, e all'orlo dell'arco si ammucchia
        float ra=min(abs(length(q-vec2(uPerni.z,0.))-uR),abs(length(q-vec2(uPerni.w,0.))-uR)), orlo=davanti>.5?smoothstep(.05,0.,ra)*.32+smoothstep(.10,0.,q.y)*.5:0.; float s=(ru-.5)*.9+.5*(1.-smoothstep(0.,.16,b))+orlo, m=smoothstep(.86-posata*.95,1.02-posata*.95,s)*(arco?(eta>900.?1.:smoothstep(20.,60.,min(eta,uSalta))):1.)*(davanti>.5?1.:.8);
        float luce=.80+.26*clamp((nu(q*23.+vec2(0.,.35))-nu(q*23.))*2.+.5,0.,1.); sopra(neve*luce,m*.96); }
    }
    // il fiato: ai bordi, a dita, e si ritira quando il riscaldamento lavora
    float largo=appanna*(davanti>.5?.15:.21)*(.65+.7*nu(q*5.+3.)), nebbia=smoothstep(largo,0.,b)*appanna*(davanti>.5?.62:.74)*(.82+.25*nu(q*140.)); sopra(mix(vec3(.80,.84,.88),vec3(.55,.60,.66),buio),clamp(nebbia,0.,.85));
    // lo smalto nero, coi puntini che si diradano verso l'interno
    if(davanti>.5&&uCima.z>0.){ float t=(vP.y-uPerni.x)*uCima.z, lx=uLato.x+t*(uLato.y+t*uLato.z)-abs(vP.x), ly=(uCima.x+uCima.y*vP.x*vP.x-vP.y)*uPerni.y, R=.07, d=lx<R&&ly<R?R-length(vec2(R-lx,R-ly)):min(lx,ly), w=max(fwidth(d),1e-5), pieno=1.-smoothstep(-w,w,d-.013);
      vec2 c=(fract(mat2(.707,.707,-.707,.707)*vec2(vP.x,q.y)/.0042)-.5)*.0042; float r=.0021*sqrt(clamp(1.-(d-.013)/.015,0.,1.)), punti=d<.028?mix(1.-smoothstep(-w,w,length(c)-r),clamp(r*r*3.14/(.0042*.0042),0.,1.),smoothstep(.0012,.0035,w)):0.; sopra(vec3(.006,.0065,.0075),max(pieno,punti)*.985); }
    if(T_.a<.004) discard; gl_FragColor=vec4(ariaNeve(T_.rgb/max(T_.a,.001)),T_.a);
  }`
const PELLI = new Map()
export class Vetro {
  constructor(m, tergi, casa, q) {
    this.tergi = tergi; this.appanna = 0.6; this.posata = 0; this.tempo = 40; const k = q.auto ? q.m.nome : 'gatto'; let g = PELLI.get(k); if (!g) PELLI.set(k, (g = pelle(m)))
    const u = this.u = { uPerni: { value: new THREE.Vector4(m.y0, m.k, m.perni[0], m.perni[1]) }, uStato: { value: new THREE.Vector4() }, uAngoli: { value: new THREE.Vector4(TERGE.da, TERGE.a, 0, 0) }, uPassate: { value: [0, 1, 2].map(() => new THREE.Vector3(1e3, 1, 1)) }, uSoleV: LUCE.uSoleV, uLato: { value: new THREE.Vector3() }, uCima: { value: new THREE.Vector3() }, uR: { value: m.r }, uTempo: { value: 0 }, uLargo: { value: m.w }, uSalta: { value: 0 } }
    { const S = q.auto && smalto(m); if (S) { u.uLato.value.fromArray(S.lato); u.uCima.value.set(S.cima[0], S.cima[1], 1 / (m.y1 - m.y0)) } }
    this.o = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: u, vertexShader: VERTICE, fragmentShader: DISEGNO })); this.o.name = 'vetro-vivo'; this.o.renderOrder = 8; this.o.frustumCulled = false; this.o.userData.senzaPiede = this.o.userData.vetro = true; casa.add(this.o)
  }
  /** Appena ci si siede: il fiato è già sul vetro, e se nevica da un po' la neve c'è. */
  entra(q, cade) { this.appanna = Math.max(this.appanna, 0.75); this.posata = Math.max(this.posata, cade * 0.45, q.auto ? limita((q.posa?.neve ?? 0) * 0.5, 0, 0.5) : 0); this.su = this.posata > 0.05 ? 90 : 0; if (this.posata > 0.05) { this.tergi.chiesto = true; this.tergi.sosta = 0.5 } }
  passo(dt, cade, acceso) {
    const T = this.tergi, notte = LUCE.uGiorno.value.w; this.tempo = (this.tempo + dt) % 3600; this.su = cade > 0.01 || this.posata > 0.02 ? Math.min(90, (this.su ?? 0) + dt) : 0
    this.posata = limita(this.posata + dt * (cade > 0.01 ? cade / 130 : -1 / 240), 0, 0.62); const mira = (acceso ? 0.26 : 0.8) + 0.22 * cade + 0.10 * notte; this.appanna += (mira - this.appanna) * (1 - Math.exp(-dt / 28))
    this.u.uStato.value.set(cade, this.posata, this.appanna, notte); this.u.uTempo.value = this.tempo; this.u.uSalta.value = this.su; T.passate.forEach(([da, v, d], i) => this.u.uPassate.value[i].set(Math.min(1e3, T.ora - da), v, d))
  }
  togli() { this.o.removeFromParent(); this.o.material.dispose() }
}

/** I fiocchi e i cristalli vicini all'occhio stanno fuori: finché si è in cabina quelli entro qualche passo non si disegnano. */
export function fuoriDallaCabina(sc) {
  const M = sc?.meteoAp; for (const [m, era, ora] of [[M?.fiocchi?.m?.material, 'a=smoothstep(.25,.8,d)', 'a=smoothstep(.25+uCabina,.8+uCabina,d)'], [M?.m?.material, 'a=smoothstep(.8,3.,d)', 'a=smoothstep(.8+uCabina*.6,3.,d)']]) {
    if (!m || m.uniforms.uCabina || !m.vertexShader.includes(era)) continue; m.uniforms.uCabina = fuoriDallaCabina.metri; m.vertexShader = 'uniform float uCabina;\n' + m.vertexShader.replace(era, ora); m.customProgramCacheKey = () => 'cabina' /* lo dice alla guardia: senza, credeva pronto il programma di prima e lo cuoceva a metà disegno */; m.needsUpdate = true }
}
fuoriDallaCabina.metri = { value: 0 }
