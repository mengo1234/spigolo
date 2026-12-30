// I vestiti veri di chi serve al banco: camicetta a sbuffo, corpetto allacciato e grembiule; per gli osti colletto, abbottonatura, bretelle di cuoio, grembiule blu e polsini.
// La stoffa è tagliata sul corpo di ciascuno a riposo (già con la sua corporatura), poi segue le stesse ossa della sua maglia: si attacca dove si attacca un vestito.
//   const A = new Abito(spec, ABITI[n]); for (const _ of A.cuce()) await …   → lo cuce a fettine, prima che la persona nasca
//   A.indossa(p) appena nasce (prima della sua maglia da vicino), A.passo() a ogni quadro, A.via()
import * as THREE from 'three'
import { LUCE_STOFFA } from './luce-stoffa.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { caso, nuvole, velo, tornio, filo } from './scultura.js'
import { cuci, scheletro, comune, tingi, INDICE, POSTO } from './persone-corpo.js'

const PI = Math.PI, TAU = PI * 2, S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, C = (x, c, l) => Math.exp(-(((x - c) / l) ** 2))
const meno = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], più = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], croce = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], uni = (v) => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l] }
const lin = (c) => { if (Array.isArray(c)) return c; const q = new THREE.Color(c); return [q.r, q.g, q.b] }, per = (c, k) => c.map((x) => x * k)
/** Una fila di pieghe: dossi tondi e valli strette, ognuna alta a modo suo. */
const piega = (x) => { const i = Math.floor(x); return (Math.abs(Math.sin(PI * x)) ** 0.62 - 0.55) * (0.4 + 0.6 * caso(i * 3.7 + 2)) }
export const PANNO = { lino: 0, loden: 1, cuoio: 2, velluto: 3, metallo: 4 }

// ───────── Una forma di punti saldati, da infittire, tagliare e alzare
function forma(g) {
  const p = g.attributes.position, M = new Map(), P = [], T = [], q = []; for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)], k = v.map((x) => Math.round(x * 3000)).join(); if (!M.has(k)) { M.set(k, P.length); P.push(v) } q.push(M.get(k)) }
  const I = g.index.array; for (let k = 0; k < I.length; k += 3) { const [a, b, c] = [q[I[k]], q[I[k + 1]], q[I[k + 2]]]; if (a !== b && b !== c && a !== c) T.push(a, b, c) } return { P, T }
}
function normali(M) { const N = M.P.map(() => [0, 0, 0]); for (let k = 0; k < M.T.length; k += 3) { const [a, b, c] = [M.T[k], M.T[k + 1], M.T[k + 2]], f = croce(meno(M.P[b], M.P[a]), meno(M.P[c], M.P[a])); for (const i of [a, b, c]) { N[i][0] += f[0]; N[i][1] += f[1]; N[i][2] += f[2] } } return (M.N = N.map(uni)) }
function infittisci(M) {
  const N = normali(M), E = new Map(), P = [...M.P], T = [], mezzo = (a, b) => { const k = a < b ? a * 1e6 + b : b * 1e6 + a; let i = E.get(k); if (i !== undefined) return i; const m = M.P[a].map((x, j) => (x + M.P[b][j]) / 2), da = dot(N[a], meno(m, M.P[a])), db = dot(N[b], meno(m, M.P[b])); i = P.length; P.push(m.map((x, j) => x - (da * N[a][j] + db * N[b][j]) / 4)); E.set(k, i); return i }
  for (let k = 0; k < M.T.length; k += 3) { const [a, b, c] = [M.T[k], M.T[k + 1], M.T[k + 2]], x = mezzo(a, b), y = mezzo(b, c), z = mezzo(c, a); T.push(a, x, z, x, b, y, z, y, c, x, y, z) } return { P, T }
}
/** Tiene solo la parte dove f(p) > 0, col bordo pulito lungo f = 0. */
function ritaglia(M, f) {
  const F = M.P.map(f), P = [], N = [], m = new Map(), E = new Map(), T = [], v = (i) => { if (!m.has(i)) { m.set(i, P.length); P.push(M.P[i]); N.push(M.N[i]) } return m.get(i) }
  const e = (a, b) => { const k = a < b ? a * 1e6 + b : b * 1e6 + a; if (!E.has(k)) { const t = F[a] / (F[a] - F[b]); E.set(k, P.length); P.push(M.P[a].map((x, j) => x + (M.P[b][j] - x) * t)); N.push(uni(M.N[a].map((x, j) => x + (M.N[b][j] - x) * t))) } return E.get(k) }
  for (let k = 0; k < M.T.length; k += 3) { const q = [M.T[k], M.T[k + 1], M.T[k + 2]], d = q.filter((i) => F[i] > 0).length; if (d === 3) T.push(...q.map(v)); else if (d) { let s = 0; while (!(F[q[s]] > 0) === (d === 1) ) s++; const [a, b, c] = [q[s], q[(s + 1) % 3], q[(s + 2) % 3]]; if (d === 1) T.push(v(a), e(a, b), e(a, c)); else T.push(e(a, b), v(b), v(c), e(a, b), v(c), e(a, c)) } }
  return { P, N, T }
}
/** I bordi della stoffa, in fila: ogni giro è una lista di { p, n, f }, con f che esce dalla stoffa. */
function bordi(M, minimo = 8) {
  const E = new Map(), k = (a, b) => a * 1e6 + b; for (let i = 0; i < M.T.length; i++) { const a = M.T[i], b = M.T[i - i % 3 + (i + 1) % 3]; E.set(k(a, b), [a, b]) } const dopo = new Map(); for (const [a, b] of E.values()) if (!E.has(k(b, a))) dopo.set(a, b)
  const giri = []; while (dopo.size) { let a = dopo.keys().next().value; const L = []; while (dopo.has(a)) { const b = dopo.get(a); dopo.delete(a); L.push(a); a = b } if (L.length > minimo) giri.push(L) }
  return giri.map((L) => L.map((i, j) => { const t = uni(meno(M.P[L[(j + 1) % L.length]], M.P[L[(j + L.length - 1) % L.length]])), n = M.N[i]; return { i, p: M.P[i], n, f: uni(croce(t, n)) } }))
}
/** Un giro a passo costante, addolcito. */
function passi(L, passo, chiuso = true) {
  let P = L; for (let r = 0; r < 4; r++) P = P.map((q, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length]; if (!chiuso && (i === 0 || i === P.length - 1)) return q; const m = (k) => q[k].map((x, j) => x * 0.5 + (a[k][j] + b[k][j]) * 0.25); return { p: m('p'), n: uni(m('n')), f: uni(m('f')) } })
  const Q = chiuso ? [...P, P[0]] : P, l = [0]; for (let i = 1; i < Q.length; i++) l.push(l[i - 1] + Math.hypot(...meno(Q[i].p, Q[i - 1].p))); const tot = l.at(-1), n = Math.max(8, Math.round(tot / passo)), R = []; let j = 0
  for (let i = 0; i <= n; i++) { const s = tot * i / n; while (j < l.length - 2 && l[j + 1] < s) j++; const t = (s - l[j]) / (l[j + 1] - l[j] || 1), m = (k) => Q[j][k].map((x, a) => x + (Q[j + 1][k][a] - x) * t); R.push({ p: m('p'), n: uni(m('n')), f: uni(m('f')), s }) } R.lungo = tot; return R
}
/** Una striscia lungo un giro: prof(v, s) → [verso fuori, in alto] in metri. */
const nastro = (R, righe, prof) => { const k = R.length - 1; return velo((u, v) => { const q = R[Math.min(k, Math.round(u * k))], [a, b] = prof(v, q.s); return più(più(q.p, q.f, a), q.n, b) }, k, righe, false) }
const cordino = (R, r, a = 0, b = 0, lati = 6) => { const k = R.length - 1; return velo((u, v) => { const q = R[Math.min(k, Math.round(u * k))], w = -v * TAU; return più(più(q.p, q.f, a + r * Math.cos(w)), q.n, b + r * Math.sin(w)) }, k, lati, false) }
const geo = (M) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(M.P.flat(), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(M.N.flat(), 3)); g.setIndex(M.T); return g }

/** La pelle o il vestito sotto: ci si appoggia sopra sparando un raggio da dentro. */
class Sotto {
  constructor(M) {
    this.M = M
    const t = this.t = new Float32Array(M.T.length*3)
    this.fasce = new Map()
    for (let i=0; i<M.T.length; i+=3) {
      const a = M.P[M.T[i]], b = M.P[M.T[i+1]], c = M.P[M.T[i+2]], k = i*3
      t.set(a,k)
      t.set(meno(b,a),k+3)
      t.set(meno(c,a),k+6)
      // I raggi del corpetto sono quasi tutti orizzontali. Indicizziamo
      // le facce per fasce di 2 cm, con lo stesso margine baricentrico
      // della prova d'intersezione anche ai bordi e sulle cuciture.
      const y = t[k+1], dy = t[k+4], ey = t[k+7]
      const margine = .002*(Math.abs(dy)+Math.abs(ey)) + 1e-6
      const basso = Math.floor((y + Math.min(0,dy,ey) - margine)*50)
      const alto = Math.floor((y + Math.max(0,dy,ey) + margine)*50)
      for (let f=basso; f<=alto; ++f) {
        const lista = this.fasce.get(f)
        if (lista) lista.push(k)
        else this.fasce.set(f,[k])
      }
    }
  }
  /** Quanto è lontana la superficie più esterna da o verso d, entro max. */
  raggio(o, d, max = 9) {
    const t = this.t, fascia = d[1] === 0 ? this.fasce.get(Math.floor(o[1]*50)) : null
    if (fascia === undefined) return -1
    const n = fascia ? fascia.length : t.length/9
    let r = -1
    for (let i=0; i<n; ++i) {
      const k = fascia ? fascia[i] : i*9
      const ax = t[k + 3], ay = t[k + 4], az = t[k + 5], bx = t[k + 6], by = t[k + 7], bz = t[k + 8], hx = d[1] * bz - d[2] * by, hy = d[2] * bx - d[0] * bz, hz = d[0] * by - d[1] * bx, e = ax * hx + ay * hy + az * hz; if (e > -1e-12 && e < 1e-12) continue
      const f = 1 / e, sx = o[0] - t[k], sy = o[1] - t[k + 1], sz = o[2] - t[k + 2], u = f * (sx * hx + sy * hy + sz * hz); if (u < -0.001 || u > 1.001) continue; const qx = sy * az - sz * ay, qy = sz * ax - sx * az, qz = sx * ay - sy * ax, v = f * (d[0] * qx + d[1] * qy + d[2] * qz); if (v < -0.001 || u + v > 1.001) continue; const l = f * (bx * qx + by * qy + bz * qz); if (l > r && l < max) r = l } return r }
}
/** Il giro del corpo a ogni altezza, teso come una stoffa: niente conche. Torna r(angolo, y), con l'angolo 0 davanti e + verso x. */
function* giro(sotto, y0, y1, righe, max, teso = 1) {
  const n = 72, R = []; for (let j = 0; j <= righe; j++) { const y = y0 + (y1 - y0) * j / righe, r = Array.from({ length: n }, (_, i) => sotto.raggio([0, y, 0], [Math.sin(i / n * TAU), 0, Math.cos(i / n * TAU)], Math.abs(Math.sin(i / n * TAU)) < 0.72 ? 0.5 : max)); for (let i = 0; i < n; i++) if (r[i] < 0) { let a = 1; while (a < n && r[(i + a) % n] < 0 && r[(i - a + n) % n] < 0) a++; r[i] = Math.max(r[(i + a) % n], r[(i - a + n) % n], 0.05) }
    if (teso) { const P = r.map((q, i) => [q * Math.sin(i / n * TAU), q * Math.cos(i / n * TAU)]), t = r.slice(); for (let i = 0; i < n; i++) { const d = [Math.sin(i / n * TAU), Math.cos(i / n * TAU)]; for (let a = 1; a < 14; a++) for (let b = 1; b < 14; b++) { const A = P[(i - a + n) % n], B = P[(i + b) % n], ex = B[0] - A[0], ez = B[1] - A[1], den = d[0] * ez - d[1] * ex; if (Math.abs(den) < 1e-9) continue; const l = (A[0] * ez - A[1] * ex) / den; if (l > t[i] && l < 1) t[i] = l } } R.push(t) } else R.push(r); yield }
  return (an, y) => { const a = ((an / TAU % 1) + 1) % 1 * n, j = Math.min(righe - 1e-6, Math.max(0, (y - y0) / (y1 - y0) * righe)), i = Math.floor(a), k = Math.floor(j), t = a - i, u = j - k, L = (q) => R[q][i % n] * (1 - t) + R[q][(i + 1) % n] * t; return L(k) * (1 - u) + L(k + 1) * u }
}

// ───────── La stoffa addosso: colore, trama e ossa
/** Veste una forma: colore (testo o f(p, n)), che panno è, e le ossa prese dai punti del corpo più vicini. dove: 'braccio' | 'busto' | null. fisso: tutta insieme (fibbie, ganci). */
function addosso(g, colore, tipo, ossa, { ruvido = 0.85, dove = null, fisso = false, trama = null, luce = null } = {}) {
  const p = g.attributes.position, n = g.attributes.normal, N = p.count, X = new Float32Array(N * 3), G = new Float32Array(N * 4), O = new Uint8Array(N * 4), W = new Uint8Array(N * 4), c = typeof colore === 'function' ? null : lin(colore); if (!g.index) g.setIndex(Array.from({ length: N }, (_, i) => i)); let uno = null
  if (fisso) { g.computeBoundingSphere(); const b = g.boundingSphere.center; uno = ossa.pesi([b.x, b.y, b.z], dove) }
  for (let i = 0; i < N; i++) { const q = [p.getX(i), p.getY(i), p.getZ(i)], m = [n.getX(i), n.getY(i), n.getZ(i)], k = c ?? colore(q, m), l = luce ? luce(q, m) : 1; X.set([k[0] * l, k[1] * l, k[2] * l], i * 3); const t = trama ? trama(q) : [Math.atan2(q[0], q[2]) * 0.165, q[1]]; G.set([t[0], t[1], tipo, ruvido], i * 4); const w = uno ?? ossa.pesi(q, dove); O.set(w[0], i * 4); W.set(w[1], i * 4) }
  g.setAttribute('color', new THREE.BufferAttribute(X, 3)); g.setAttribute('grana', new THREE.BufferAttribute(G, 4)); g.setAttribute('ossa4', new THREE.BufferAttribute(O, 4)); g.setAttribute('pesi4', new THREE.BufferAttribute(W, 4, true)); for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'color', 'grana', 'ossa4', 'pesi4'].includes(a)) g.deleteAttribute(a); return g
}
class Ossa { // i pesi del corpo, per vicinanza
  constructor(geometrie) { this.vicini = new Map(); this.c = new Map(); for (const [g, dove] of geometrie) { const p = g.attributes.position, o = g.attributes.ossa4.array, w = g.attributes.pesi4.array; for (let i = 0; i < p.count; i++) { const v = { p: [p.getX(i), p.getY(i), p.getZ(i)], o: o.slice(i * 4, i * 4 + 4), w: w.slice(i * 4, i * 4 + 4), dove }; const k = this.chiave(v.p); this.c.has(k) ? this.c.get(k).push(v) : this.c.set(k, [v]) } } }
  // Un corpo è largo meno di due metri. Per ciascun asse riserviamo
  // 256 celle da 5 cm, incluso il margine per la ricerca.
  chiave(p) {
    return Math.floor(p[0]/.05)*65536 + Math.floor(p[1]/.05)*256 + Math.floor(p[2]/.05)
  }
  candidati(p,dove) {
    // Solo la distanza cambia fra punti della stessa cella e dello stesso
    // capo. Conserviamo l'ordine di visita anche fra vertici coincidenti.
    let lista = this.vicini.get(dove)
    if (!lista) this.vicini.set(dove, lista = new Map())
    const q = this.chiave(p)
    let vicini = lista.get(q)
    if (vicini) return vicini
    vicini = []
    for (let r=1; r<6 && vicini.length<4; r++) {
      vicini.length = 0
      for (let i=-r; i<=r; i++) for (let j=-r; j<=r; j++) for (let k=-r; k<=r; k++) {
        const cella = this.c.get(q + i*65536 + j*256 + k)
        if (cella) for (const v of cella) if (!dove || v.dove === dove) vicini.push(v)
      }
    }
    lista.set(q,vicini)
    return vicini
  }
  pesi(p, dove) {
    const V = []
    for (const v of this.candidati(p,dove)) {
      const d = (v.p[0]-p[0])**2 + (v.p[1]-p[1])**2 + (v.p[2]-p[2])**2
      if (V.length === 6 && d >= V[5][0]) continue
      let n = Math.min(5,V.length)
      while (n && V[n-1][0] > d) { V[n]=V[n-1]; n-- }
      V[n]=[d,v]
    }
    const M = new Map(); for (const [d, v] of V) for (let a = 0; a < 4; a++) if (v.w[a]) M.set(v.o[a], (M.get(v.o[a]) ?? 0) + v.w[a] / (d + 2e-5)); const L = [...M].sort((a, b) => b[1] - a[1]).slice(0, 4), s = L.reduce((x, y) => x + y[1], 0) || 1; while (L.length < 4) L.push([0, 0]); const w = L.map((x) => Math.round(255 * x[1] / s)); w[0] += 255 - w.reduce((x, y) => x + y, 0); return [L.map((x) => x[0]), w] }
}
const SEGUE = /* glsl */`
attribute vec4 ossa4; attribute vec4 pesi4; uniform highp sampler2D ossaT; uniform int uRiga; vec4 oA, oB, oC;
void ossi(){ oA = oB = oC = vec4(0.); for (int k = 0; k < 4; k++) if (pesi4[k] > .003) { int o = int(ossa4[k] + .5) * 3; oA += pesi4[k] * texelFetch(ossaT, ivec2(o, uRiga), 0); oB += pesi4[k] * texelFetch(ossaT, ivec2(o + 1, uRiga), 0); oC += pesi4[k] * texelFetch(ossaT, ivec2(o + 2, uRiga), 0); } }
`
function panno(riga) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, side: THREE.DoubleSide, envMapIntensity: 1 }), u = { value: riga }; m.userData.riga = u
  m.onBeforeCompile = (s) => {
    s.uniforms.ossaT = comune.ossaT; s.uniforms.uRiga = u
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${SEGUE}attribute vec4 grana; varying vec4 vGr;`).replace('#include <beginnormal_vertex>', 'ossi(); vGr = grana; vec3 objectNormal = vec3(dot(oA.xyz, normal), dot(oB.xyz, normal), dot(oC.xyz, normal));').replace('#include <begin_vertex>', 'vec4 q4 = vec4(position, 1.); vec3 transformed = vec3(dot(oA, q4), dot(oB, q4), dot(oC, q4));')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${LUCE_STOFFA}\nvarying vec4 vGr; float gT;
      float hc(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); } float on(vec2 p){ vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(hc(i), hc(i + vec2(1, 0)), f.x), mix(hc(i + vec2(0, 1)), hc(i + 1.), f.x), f.y); }
      // l'altezza della trama: tela a fili incrociati, loden infeltrito, cuoio a pori, velluto
      float alto(vec2 p){ float t = vGr.z; if (t < .5) { vec2 q = p * 1150.; float a = sin(q.x * 3.14159) * sin(q.y * 3.14159); return .5 + .32 * a + .3 * on(p * vec2(1150., 90.)) ; } if (t < 1.5) return on(p * vec2(900., 420.)) * .55 + on(p * 230.) * .45; if (t < 2.5) return .4 + .6 * smoothstep(.2, .7, on(p * 700.)) * on(p * 170.); if (t < 3.5) return on(p * vec2(1500., 260.)); return .5; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { float fit = max(length(dFdx(vGr.xy)), length(dFdy(vGr.xy))) * 1150.; gT = (1. - smoothstep(.35, 1.1, fit)) * step(vGr.z, 3.5); float a = alto(vGr.xy); diffuseColor.rgb *= mix(1., .74 + .42 * a, gT * (vGr.z < .5 ? .5 : 1.)) * (vGr.z < .5 ? .97 + .05 * on(vGr.xy * 30.) : .88 + .2 * on(vGr.xy * 46.)); if (!gl_FrontFacing) diffuseColor.rgb *= .55; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vGr.w;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = step(3.5, vGr.z);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      vec2 gx = dFdx(vGr.xy), gy = dFdy(vGr.xy); vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition);
      if (gT > .01) { float k = (vGr.z < .5 ? .00016 : vGr.z < 1.5 ? .00045 : .0004) * gT, h0 = alto(vGr.xy), hx = (alto(vGr.xy + gx) - h0) * k, hy = (alto(vGr.xy + gy) - h0) * k; vec3 r1 = cross(py, normal), r2 = cross(normal, px); float det = dot(px, r1) * faceDirection; normal = normalize(abs(det) * normal - sign(det) * (hx * r1 + hy * r2)); }`)
      // La lana e il velluto raccolgono la luce laterale. In ombra la
      // trama resta leggibile senza un alone fisso al girare della camera.
      // Cuoio, bottoni e catenine conservano la risposta dei propri materiali.
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      {
        float loden = step(.5,vGr.z) * step(vGr.z,1.5);
        float velluto = step(2.5,vGr.z) * step(vGr.z,3.5);
        float copertura = step(vGr.z,.5) + loden + velluto;
        luceStoffa(reflectedLight,normal,vViewPosition,copertura,roughnessFactor,.1 + .68*loden + 1.24*velluto);
      }`)
  }
  m.customProgramCacheKey = () => 'panno-oste-2'; return m
}
function buio(riga) { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }), u = { value: riga }; m.userData.riga = u; m.onBeforeCompile = (s) => { s.uniforms.ossaT = comune.ossaT; s.uniforms.uRiga = u; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${SEGUE}`).replace('#include <begin_vertex>', 'ossi(); vec4 q4 = vec4(position, 1.); vec3 transformed = vec3(dot(oA, q4), dot(oB, q4), dot(oC, q4));') }; m.customProgramCacheKey = () => 'panno-oste-ombra'; return m }

// ───────── I vestiti
const pezzo1 = (n, f, extra = {}) => cuci([{ capi: [{ n, posto: 0, disegno: 0, ...extra }], forma: f, riga: 0 }], 0)

/** Il corpo nudo saldato e infittito, con le braccia e gli attrezzi per tagliarci sopra la stoffa. */
function* corpoDi(f, gB, gA) {
  const intero = (() => { const a = forma(gB), b = forma(gA), orlo = (M) => { M.N = M.P; return [...new Set(bordi(M).flat().map((q) => q.i))] }, oA = orlo(a), oB = orlo(b); for (const i of oB) { let m = 0.009, k = -1; for (const j of oA) { const d = Math.hypot(...meno(a.P[j], b.P[i])); if (d < m) { m = d; k = j } } if (k >= 0) b.P[i] = a.P[k] } const P = [...a.P, ...b.P], T = [...a.T, ...b.T.map((i) => i + a.P.length)]; let M = forma(geo({ P, N: P, T })); M.N = M.P; // i punti d'orlo vicini diventano uno solo, e le fessure rimaste si chiudono
    { const O = [...new Set(bordi(M, 1).flat().map((q) => q.i))], va = new Map(); for (let x = 0; x < O.length; x++) { if (va.has(O[x])) continue; for (let y = x + 1; y < O.length; y++) if (!va.has(O[y]) && Math.hypot(...meno(M.P[O[x]], M.P[O[y]])) < 0.0045) va.set(O[y], O[x]) } const T2 = []; for (let k = 0; k < M.T.length; k += 3) { const q = [0, 1, 2].map((j) => va.get(M.T[k + j]) ?? M.T[k + j]); if (q[0] !== q[1] && q[1] !== q[2] && q[0] !== q[2]) T2.push(...q) } M = { P: M.P, N: M.P, T: T2 } }
    for (const L of bordi(M, 2)) if (L.length < 16 && [0, 1, 2].every((a) => Math.max(...L.map((q) => q.p[a])) - Math.min(...L.map((q) => q.p[a])) < 0.07)) for (let k = 1; k < L.length - 1; k++) M.T.push(L[0].i, L[k + 1].i, L[k].i); return M })(); let pelle = infittisci(intero); yield; pelle = infittisci(pelle); normali(pelle); yield
  if (pelle.P.reduce((s, q, i) => s + (Math.abs(q[0]) < 0.12 ? q[2] * pelle.N[i][2] : 0), 0) < 0) { for (let k = 0; k < pelle.T.length; k += 3) [pelle.T[k], pelle.T[k + 1]] = [pelle.T[k + 1], pelle.T[k]]; normali(pelle) }
  const sk = scheletro(f), oss = (n) => [...sk.slice(INDICE[n] * 3, INDICE[n] * 3 + 3)], braccia = ['L', 'R'].map((l) => { const a = oss(l + '_UpperArm'), b = oss(l + '_Forearm'), m = oss(l + '_Hand'), d = uni(meno(b, a)), s = a[0] < 0 ? -1 : 1; return { a, b, m, d, d2: uni(meno(m, b)), s, su: uni(croce([0, 0, s], d)), z: null } }); for (const b of braccia) { if (b.su[1] < 0) b.su = per(b.su, -1); b.z = croce(b.d, b.su); if (b.z[2] < 0) b.z = per(b.z, -1) }
  const quale = (q) => braccia.find((x) => x.s === (q[0] < 0 ? -1 : 1)), lungo = (q) => { const b = quale(q), r = meno(q, b.a), l = dot(r, b.d); return [l, Math.hypot(...più(r, b.d, -l))] }; return { intero, pelle, braccia, quale, lungo }
}
/** Alza la stoffa di h(p, n), la spiana `giri` volte, e non la lascia mai a meno di `minimo` dalla pelle. */
function alza(M, h, giri, minimo) { let P = M.P.map((q, i) => più(q, M.N[i], h(q, M.N[i]))); const V = M.P.map(() => new Set()); for (let k = 0; k < M.T.length; k++) { const a = M.T[k], b = M.T[k - k % 3 + (k + 1) % 3]; V[a].add(b); V[b].add(a) } const orlo = new Set(bordi(M).flat().map((q) => q.i)); for (let r = 0; r < giri; r++) P = P.map((q, i) => { const L = [...V[i]].filter((j) => !orlo.has(i) || orlo.has(j)); if (L.length < 2) return q; const m = [0, 0, 0]; for (const j of L) for (let a = 0; a < 3; a++) m[a] += P[j][a] / L.length; const z = q.map((x, a) => x * 0.45 + m[a] * 0.55), d = dot(meno(z, M.P[i]), M.N[i]); return d < minimo ? più(z, M.N[i], minimo - d) : z }); return { P, T: M.T, N: normali({ P, T: M.T }) } }

function* donna(p, st, Z) {
  const f = p.spec.forma, gB = pezzo1('busto', f), gA = pezzo1('braccia', f), gG = pezzo1('dirndl', f), gT = pezzo1(p.spec.capi.find((c) => c.n.startsWith('testa')).n, f), ossa = new Ossa([[gB, 'busto'], [gA, 'braccio'], [gG, 'gonna'], [gT, 'testa']]); yield
  const { intero, pelle, braccia, lungo } = yield* corpoDi(f, gB, gA)
  const bianco = lin(st.camicia ?? '#f1ece0'), corpo = lin(st.corpo), filoC = lin(st.filo), scollo = (giu, dietro, w) => (q) => { const y0 = dietro + (giu - dietro) * S(-0.03, 0.05, q[2]), t = 1.515; return ((Math.abs(q[0] / w) ** 2.6 + Math.max(0, (t - q[1]) / (t - y0)) ** 2.6) ** (1 / 2.6) - 1) * 0.1 }

  // la camicetta: il busto sotto il corpetto, con lo scollo tondo e la balza
  const fT = scollo(st.corpetto ?? 1.335, 1.40, 0.112), fB = (q) => { const x = Math.abs(q[0]), y = q[1], xa = 0.153 + 0.004 * S(1.43, 1.36, y) + 0.103 * S(1.345, 1.262, y), [l, r] = lungo(q); return Math.min(fT(q), xa - x, Math.max(0.03 - l, r - 0.075), y - 0.998) }
  const fC = scollo(st.scollo ?? 1.378, 1.432, 0.094); let M = ritaglia(pelle, (q) => { const [l, r] = lungo(q); return Math.min(fC(q), Math.max(0.022 - l, r - 0.082), q[1] - 1.2) }); const cam = alza(M, (q) => 0.0042 + 0.0022 * (nuvole(q[0] * 26 + 4, q[1] * 9, q[2] * 26, 3) - 0.3) + 0.0014 * piega(Math.atan2(q[0], q[2]) * 9.5) * S(1.2, 1.4, q[1]), 2, 0.0028); yield
  const collo = bordi(cam).filter((L) => L.reduce((s, q) => s + q.p[1], 0) / L.length > 1.36 && L.reduce((s, q) => s + Math.abs(q.p[0]), 0) / L.length < 0.115).sort((a, b) => b.length - a.length)[0]
  // sotto il corpetto la camicetta non c'è, resta un dito di orlo che si muove con lui: così a braccio alzato non lo buca
  { const fuori = ritaglia(cam, (q) => 0.013 - fB(q)), orlo = ritaglia(fuori, (q) => fB(q) + 0.022), resto = ritaglia(fuori, (q) => -0.022 - fB(q)); Z.push(addosso(geo(orlo), bianco, PANNO.lino, ossa, { dove: 'busto', ruvido: 0.9 })); if (resto.T.length) Z.push(addosso(geo(resto), bianco, PANNO.lino, ossa, { dove: null, ruvido: 0.9 })) } yield
  if (collo) { const R = passi(collo, 0.0024), k = Math.round(R.lungo / 0.0125), o = (s) => Math.sin(s / R.lungo * TAU * k), w = (s) => 1 + 0.12 * Math.abs(Math.sin(s / R.lungo * PI * k * 2))
    Z.push(addosso(nastro(R, 5, (v, s) => [-0.011 + 0.021 * v * w(s), 0.0024 + 0.0034 * Math.sin(PI * v) * 0.5 + 0.0026 * o(s) * v ** 0.7]), (q) => bianco, PANNO.lino, ossa, { dove: 'busto', ruvido: 0.92 }), addosso(nastro(R, 4, (v, s) => [-0.0105 - 0.0085 * v * w(s), 0.0036 + 0.0014 * o(s + 0.002) * v ** 0.7]), bianco, PANNO.lino, ossa, { dove: 'busto', ruvido: 0.92 }), addosso(cordino(R, 0.0021, -0.0105, 0.0042), filoC, PANNO.velluto, ossa, { dove: 'busto', ruvido: 0.7 })) } yield

  // le maniche a sbuffo: arricciate all'attaccatura e all'elastico, con la balza sotto
  const sB = new Sotto(intero); for (const b of braccia) {
    const lunga = st.manica ?? 0.18, n = 40, RB = Array.from({ length: 13 }, (_, j) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, d = più(per(b.su, Math.cos(a)), b.z, Math.sin(a)), r = sB.raggio(più(b.a, b.d, -0.02 + j * 0.02), d, 0.075); return r < 0 ? 0.058 : Math.min(r, 0.064) })); yield
    const base = (l, a) => { const j = Math.min(11.999, Math.max(0, (l + 0.02) / 0.02)), i = ((a / TAU % 1) + 1) % 1 * n, J = Math.floor(j), I = Math.floor(i), t = j - J, u = i - I, q = (x) => RB[x][I] * (1 - u) + RB[x][(I + 1) % n] * u; return q(J) * (1 - t) + q(J + 1) * t }, s = b.s * 5 + (st.seme ?? 1), pun = (l, a, r) => più(più(b.a, b.d, l), più(per(b.su, Math.cos(a)), b.z, Math.sin(a)), r), verso = b.s * dot(croce(b.su, b.z), b.d) * b.s > 0 ? -1 : 1
    const g = velo((u, v) => { const a = verso * u * TAU, t = v * 1.0, l = -0.014 + (lunga + 0.014) * t, bo = Math.sin(PI * Math.min(1, Math.max(0, t)) ** 0.8) ** 0.75, or = Math.exp(-t / 0.13) + Math.exp(-(1 - t) / 0.11), n1 = nuvole(Math.cos(a) * 2 + s, t * 3, Math.sin(a) * 2, 2) - 0.5; return pun(l - 0.012 * bo * Math.max(0, -Math.cos(a)), a, base(l, a) + (t < 0.1 ? -0.004 * (1 - t / 0.1) : 0) + 0.0035 + bo * (0.027 + 0.011 * Math.cos(a) + 0.012 * n1) + 0.0046 * Math.min(1, or) * S(0, 0.05, t) * piega(a * 23 / TAU + n1 * 0.7) + 0.0062 * bo * piega(a * 9 / TAU + n1 * 1.6 + 0.5 * t) + 0.0025 * bo * (nuvole(Math.cos(a) * 7 + s, t * 9, Math.sin(a) * 7, 2) - 0.5)) }, 150, 34)
    const tr = (q) => { const r = meno(q, b.a); return [Math.atan2(dot(r, b.z), dot(r, b.su)) * 0.07, dot(r, b.d)] }, K = { dove: 'braccio', ruvido: 0.9, trama: tr }; Z.push(addosso(g, bianco, PANNO.lino, ossa, K)); yield
    const fascia = velo((u, v) => { const a = verso * u * TAU; return pun(lunga - 0.004 + 0.016 * v, a, base(lunga, a) + 0.004 + 0.0022 * Math.sin(PI * v) ** 0.5) }, 64, 5), balza = velo((u, v) => { const a = verso * u * TAU; return pun(lunga + 0.011 + 0.019 * v * (1 + 0.1 * Math.abs(Math.sin(a * 17))), a, base(lunga + 0.01 * v, a) + 0.004 + 0.005 * v + 0.0032 * v ** 0.7 * Math.sin(a * 26 + s)) }, 156, 4)
    Z.push(addosso(fascia, st.fascia ? lin(st.fascia) : filoC, PANNO.velluto, ossa, K), addosso(balza, bianco, PANNO.lino, ossa, K)); yield }

  // il corpetto: teso, con le spalline, i bordi col cordino e le cuciture
  M = ritaglia(pelle, fB); yield; const cucito = (q) => { const x = Math.abs(q[0]); return q[2] > 0 ? Math.min(Math.abs(x - 0.068 - 0.03 * S(1.12, 1.36, q[1])), Math.abs(x - 0.0285)) : Math.min(Math.abs(x - 0.05 - 0.04 * S(1.1, 1.36, q[1])), x) }
  const cor = alza(M, () => 0.0085, 9, 0.0072), cre = cor.P.map((q, i) => più(q, cor.N[i], -0.0011 * Math.exp(-((cucito(q) / 0.0022) ** 2)) + 0.0011 * piega(q[1] / 0.021 + nuvole(q[0] * 20, q[1] * 6, 3, 2)) * C(q[1], 1.09, 0.045) * S(0.05, 0.12, Math.abs(q[0])))); cor.P = cre; normali(cor)
  const lato = ritaglia(cor, (q) => (q[2] > 0 ? Math.abs(q[0]) - 0.0285 : 0.05)), mezzo = ritaglia(cor, (q) => (q[2] > 0 ? 0.0300 - Math.abs(q[0]) : -0.05)); mezzo.P = mezzo.P.map((q, i) => più(q, mezzo.N[i], -0.0018)); const PA = PANNO[st.panno ?? 'loden'], rP = 0.9
  Z.push(addosso(geo(lato), corpo, PA, ossa, { dove: 'busto', ruvido: rP }), addosso(geo(mezzo), lin(st.pettorina), PANNO.lino, ossa, { dove: 'busto', ruvido: 0.8 })); yield
  { const s = new Sotto(cor), cuci1 = (f, dietro) => { for (const l of [-1, 1]) { const L = []; for (let y = 1.03; y < 1.42; y += 0.011) { const x = l * f(y), r = s.raggio([x, y, 0], [0, 0, dietro ? -1 : 1], 0.3); if (r < 0) continue; const q = [x, y, (dietro ? -1 : 1) * (r + 0.0002)]; if (fB(q) > 0.004) L.push(q) } if (L.length > 6) Z.push(addosso(filo(L, 0.0009, 5, L.length * 2), per(corpo, 0.42), PANNO.lino, ossa, { dove: 'busto' })) } }; cuci1((y) => 0.074 + 0.026 * S(1.12, 1.34, y)); cuci1((y) => 0.052 + 0.036 * S(1.1, 1.36, y), true) } yield
  for (const L of [...bordi(cor), ...bordi(lato)]) { const R = passi(L, 0.0035); Z.push(addosso(cordino(R, 0.0023, 0.0006, -0.0002), filoC, PANNO.velluto, ossa, { dove: 'busto', ruvido: 0.65 }), addosso(nastro(R, 2, (v) => [0.0005 - 0.006 * v, -0.001 - 0.007 * v]), per(corpo, 0.5), PANNO.lino, ossa, { dove: 'busto' })) } yield
  // davanti: i ganci d'argento e il laccio a zig zag
  { const s = new Sotto({ P: cor.P, T: cor.T }), su = (x, y, h) => { const r = s.raggio([x, y, 0], [0, 0, 1], 0.4); return r < 0 ? null : [x, y, r + h] }, righe = 6, y0 = 1.055, y1 = (st.corpetto ?? 1.335) - 0.022, A = lin('#cfd2d6'), P = []; for (let i = 0; i < righe; i++) { const y = y0 + (y1 - y0) * i / (righe - 1); for (const l of i & 1 ? [1, -1] : [-1, 1]) { const q = su(l * 0.0345, y, 0.002); if (!q) continue; const b = tornio([[0.0002, 0.0022], [0.003, 0.002], [0.0052, 0.001], [0.0058, 0], [0.005, -0.001]], { lati: 18, giri: 12, storto: (a, v, r) => r * (1 + 0.12 * Math.sin(a * 6)) }).rotateX(PI / 2).translate(...q); Z.push(addosso(b, A, PANNO.metallo, ossa, { dove: 'busto', fisso: true, ruvido: 0.28 })); const u = su(l * 0.0275, y, 0.0036); if (u) P.push(u) } }
    for (const s0 of [1, -1]) { const Q = []; for (let i = 0; i < righe; i++) { const l = (i & 1 ? -1 : 1) * s0, y = y0 + (y1 - y0) * i / (righe - 1), q = su(l * 0.0315, y, 0.0040); if (!q) continue; const o = Q.at(-1); if (o) for (const t of [0.25, 0.5, 0.75]) { const m = su(o[0] + (q[0] - o[0]) * t, o[1] + (q[1] - o[1]) * t, s0 > 0 ? 0.0034 : 0.0016); m && Q.push(m) } Q.push(q) } if (Q.length > 5) Z.push(addosso(filo(Q, 0.0014, 6, Q.length * 3), filoC, PANNO.velluto, ossa, { dove: 'busto', ruvido: 0.6 })) }
    if (P.length) { const c = P.at(-1), fio = (dx, dy, l) => filo([[c[0] * 0.2, c[1], c[2] + 0.001], [dx * 0.5, c[1] + dy * 0.7, c[2] + 0.006], [dx, c[1] + dy * 0.2, c[2] + 0.004], [dx * 0.4, c[1] - 0.002, c[2] + 0.003], ...(l ? [[dx * 0.5, c[1] - 0.03, c[2] + 0.002], [dx * 0.7, c[1] - l, c[2] + 0.001]] : [])], 0.0015, 8, 40); Z.push(...[fio(0.022, 0.014, 0.055), fio(-0.022, 0.012, 0.062)].map((g) => addosso(g, filoC, PANNO.velluto, ossa, { dove: 'busto', fisso: true, ruvido: 0.6 }))) } } yield

  // il grembiule: la fascia in vita, il telo che scende sulla gonna, il fiocco
  const gonna = forma(gG), R1 = yield* giro(new Sotto(cor), 1.036, 1.076, 3, 0.4), R2 = yield* giro(new Sotto(gonna), 0.5, 1.02, 24, 0.5), R = (a, y) => { const k = S(1.045, 1.0, y); return R1(a, Math.max(1.036, y)) * (1 - k) + (R2(a, Math.min(1.02, y)) + 0.003 + 0.004 * C(y, 1.01, 0.03)) * k }; grembiule(st, R, 1.052, 0.56, 1.02, Z, ossa); yield
  // al collo: il nastro di velluto con la medaglia, o la catenina
  const te = forma(gT), nudo = new Sotto({ P: [...intero.P, ...te.P], T: [...intero.T, ...te.T.map((i) => i + intero.P.length)] }); if (st.collo) { const y = st.collo === 'nastro' ? 1.522 : 1.47, k = 90, P = []; for (let i = 0; i < k; i++) { const a = i / k * TAU, h = y - (st.collo === 'nastro' ? 0.012 : 0.034) * Math.cos(a), o = [0, h, -0.012], d = [Math.sin(a), 0, Math.cos(a)], r = nudo.raggio(o, d, 0.13); P.push({ p: più(o, d, (r < 0 ? 0.06 : r) + 0.0012), n: d, f: [0, 1, 0] }) }
    const Q = passi(P, 0.0025); Z.push(st.collo === 'nastro' ? addosso(nastro(Q, 5, (v) => [-0.006 + 0.012 * v, 0.0012 * Math.sin(PI * v)]), '#17130f', PANNO.velluto, ossa, { ruvido: 0.6 }) : addosso(cordino(Q, 0.0011, 0, 0.0006, 6), '#d9b25a', PANNO.metallo, ossa, { ruvido: 0.25 })); const d = Q[0]; Z.push(addosso(tornio([[0.0002, 0.0025], [0.004, 0.0024], [0.0075, 0.001], [0.0085, 0], [0.0075, -0.001]], { lati: 24, giri: 14, storto: (a, v, r) => r * (1 + 0.1 * Math.cos(a * 8)) }).rotateX(PI / 2).translate(d.p[0], d.p[1] - 0.0135, d.p[2] + 0.0035), st.collo === 'nastro' ? '#d6d9dc' : '#d9b25a', PANNO.metallo, ossa, { fisso: true, ruvido: 0.22 })) }
}
/** Il grembiule su un giro R(angolo, y): fascia, telo arricciato con l'orlo, tasca e fiocco sul fianco. */
function grembiule(st, R, alto, basso, mezzo, Z, ossa, bavero = null) {
  const c = lin(st.grembiule), riga = st.righe ? lin(st.righe) : null, col = (q) => { const a = Math.atan2(q[0], q[2]); if (riga && (q[1] - basso > 0.03 && q[1] - basso < 0.042 || q[1] - basso > 0.05 && q[1] - basso < 0.055)) return riga; return c }, v3 = (a, y, h) => { const r = R(a, y) + h; return [Math.sin(a) * r, y, Math.cos(a) * r] }
  Z.push(addosso(velo((u, v) => { const y = alto - 0.012 + (basso - alto + 0.012) * v, w = mezzo * (1 + 0.12 * v), a = (u - 0.5) * 2 * w, b = S(0, 0.5, v); return v3(a, y, 0.0072 + 0.008 * S(0, 0.25, v) + 0.0042 * Math.exp(-v / 0.1) * piega(a * 13) + 0.011 * b * (piega(a * 3.4 + 0.6 * nuvole(a * 2, v * 2, 3, 2)) + 0.45) + (Math.abs(u - 0.5) > 0.488 ? 0.0012 : 0)) }, 110, 30, false), col, PANNO.lino, ossa, { ruvido: 0.88 }))
  Z.push(addosso(velo((u, v) => { const w = -u * TAU, y = alto + 0.004 + 0.002 * Math.cos(w) - 0.017 + 0.034 * v; return v3(w, y, 0.0066 + 0.0016 * Math.sin(PI * v) ** 0.4) }, 110, 8), c, PANNO.lino, ossa, { ruvido: 0.88 })); for (const h of [-0.013, 0.013]) Z.push(addosso(filo(Array.from({ length: 73 }, (_, i) => { const w = i / 72 * TAU; return v3(w, alto + 0.004 + 0.002 * Math.cos(w) + h, 0.0084) }), 0.0008, 5, 150), per(c, 0.66), PANNO.lino, ossa))
  if (st.fiocco !== undefined) { const a0 = st.fiocco, o = v3(a0, alto + 0.004, 0.014), n = [Math.sin(a0), 0, Math.cos(a0)], t = [Math.cos(a0), 0, -Math.sin(a0)], q = (x, y, z) => più(più(più(o, t, x), [0, 1, 0], y), n, z), G = []
    for (const l of [-1, 1]) { G.push(velo((u, v) => { const k = u * TAU, x = l * 0.062 * (0.5 - 0.5 * Math.cos(k)), w = 0.013 + 0.012 * (x * l / 0.062); return q(x, (v - 0.5) * 2 * w + 0.012 * Math.sin(k / 2) - 0.2 * x * l, 0.004 + 0.013 * Math.sin(k) * (0.6 + 0.4 * Math.cos((v - 0.5) * PI)) + 0.0022 * Math.sin(v * 13) * (1 - x * l / 0.075)) }, 40, 14, false)); G.push(velo((u, v) => { const w = 0.012 + 0.010 * u; return q(l * (0.008 + 0.03 * u + 0.012 * Math.sin(u * 3)) + (v - 0.5) * 2 * w, -0.005 - 0.19 * u * (l > 0 ? 1 : 0.86) - (v - 0.5) * 0.02 * u * l, 0.003 + 0.004 * Math.sin(u * 7 + v * 5 + l)) }, 40, 12, false)) } G.push(tornio([[0.0002, -0.013], [0.009, -0.011], [0.0105, 0], [0.009, 0.011], [0.0002, 0.013]], { lati: 20, giri: 18, storto: (a, v, r) => r * (1 + 0.07 * Math.sin(a * 5)) }).translate(...q(0, 0, 0.007))); for (const g of G) Z.push(addosso(g, c, PANNO.lino, ossa, { fisso: true, ruvido: 0.88 })) }
}

function* uomo(p, st, Z) {
  const f = p.spec.forma, gB = pezzo1('busto', f), gA = pezzo1('braccia', f), gT = pezzo1(p.spec.capi.find((c) => c.n.startsWith('testa')).n, f), gC = pezzo1('cuoio', f, { ...p.spec.capi.find((c) => c.n === 'cuoio'), posto: 0, disegno: 0 }), ossa = new Ossa([[gB, 'busto'], [gA, 'braccio'], [gC, 'gambe'], [gT, 'testa']]), cam = lin(st.camicia); yield
  const { pelle, quale, lungo } = yield* corpoDi(f, gB, gA), cal = forma(gC)
  // la camicia: larga, tirata dalle ascelle, seduta sopra la cintura, coi gomiti e i polsi a fisarmonica
  const coll = (q) => (q[1] < 1.38 ? 1 : (Math.hypot(q[0] / 0.076, (q[2] + 0.016) / 0.080) - 1) * 0.07), M = ritaglia(pelle, (q) => { const b = quale(q); return Math.min(coll(q), q[1] - (Math.abs(q[0]) < 0.24 ? 1.0 : 0), -0.018 - dot(meno(q, b.m), b.d2)) }); yield
  const mag = alza(M, (q) => { const [l, r] = lungo(q), b = quale(q), br = S(0.0, 0.07, l) * (1 - S(0.075, 0.1, r)), n = nuvole(q[0] * 7 + (st.seme ?? 0), q[1] * 7, q[2] * 7, 3) - 0.5, y = q[1], a = Math.atan2(q[0], q[2]); let h = 0.0115
    if (br > 0) { const g = meno(q, b.a), an = Math.atan2(dot(g, b.z), dot(g, b.su)), L = Math.hypot(...meno(b.b, b.a)), den = 0.5 - 0.5 * Math.cos(an), po = -dot(meno(q, b.m), b.d2); h += br * (0.007 + 0.016 * C(l, L, 0.075) * (0.25 + 0.75 * den) * piega(l / 0.031 + 0.5 * Math.sin(an) + n) + 0.011 * C(l, 0.09, 0.07) * piega(l / 0.046 + 0.35 * an + n * 1.4) + 0.010 * C(po, 0.06, 0.035) * (0.5 + piega(an * 14 / TAU + n * 0.8)) + 0.010 * piega(l / 0.06 + 0.6 * Math.sin(an + 1) + n * 2) * C(l, L + 0.13, 0.08)) }
    const x = Math.abs(q[0]), d = Math.hypot(0.16 - x, y - 1.33), an = Math.atan2(y - 1.33, 0.16 - x), fuori = Math.exp(-((x / 0.03) ** 2)) * (q[2] > 0 ? 1 : 0); h += (1 - br) * (1 - 0.8 * fuori) * (0.012 * S(0.02, 0.06, d) * C(d, 0.08, 0.09) * C(an, -0.35, 0.75) * piega(an * 1.1 + d * 5 + n) /* due o tre tiranti dall'ascella verso il petto: per tutto il giro facevano una stella */ + 0.0125 * C(y, 1.05, 0.045) + 0.013 * C(y, 1.075, 0.07) * piega(a * 5.5 + n * 1.5) + 0.010 * C(y, 1.2, 0.09) * piega(a * 2.6 + n * 2 + (y - 1.2) * 3)); return h }, 2, 0.006), sM = new Sotto(mag), sotto = new Sotto({ P: [...mag.P, ...cal.P], T: [...mag.T, ...cal.T.map((i) => i + mag.P.length)] }); yield
  Z.push(addosso(geo(mag), cam, PANNO.lino, ossa, { ruvido: 0.88 })); yield
  // la cucitura della spalla
  for (const l of [-1, 1]) { const b = quale([l, 0, 0]), L = []; for (let i = 0; i <= 40; i++) { const w = i / 40 * TAU, d = più(per(b.su, Math.cos(w)), b.z, Math.sin(w)), r = sM.raggio(più(b.a, b.d, 0.012), d, 0.1); if (r > 0) L.push(più(più(b.a, b.d, 0.012), d, r + 0.0001)) } if (L.length > 12) Z.push(addosso(filo(L, 0.0009, 5, 90), per(cam, 0.62), PANNO.lino, ossa)) }
  // il colletto: la fascetta sale lungo il collo, il risvolto ricade sulla spalla e fa le punte davanti
  const alti = (() => { const T = []; for (let k = 0; k < mag.T.length; k += 3) if (mag.P[mag.T[k]][1] > 1.33) T.push(mag.T[k], mag.T[k + 1], mag.T[k + 2]); return new Sotto({ P: mag.P, T }) })(), K = 64, ap = 0.13, CO = []
  const collo = bordi(mag).map((L) => passi(L, 0.004)).filter((L) => L.every((q) => q.p[1] > 1.36 && Math.abs(q.p[0]) < 0.15)).sort((a, b) => b.length - a.length)[0] ?? [], ang = (q) => (Math.atan2(q[0], q[2] + 0.014) + TAU) % TAU
  if (collo.length) for (let i = 0; i <= K; i++) { const u = i / K, a = ap + (TAU - 2 * ap) * u, dir = [Math.sin(a), 0, Math.cos(a)], q0 = collo.reduce((m, q) => (Math.abs(ang(q.p) - a) < Math.abs(ang(m.p) - a) ? q : m)).p, c0 = [0, 1.36, -0.014], L = [{ p: q0, d: dir }], w0 = Math.atan2(q0[1] - 1.36, Math.hypot(q0[0], q0[2] + 0.014)) / PI * 180; for (let e = w0 - 3; e > w0 - 75; e -= 3) { const w = e / 180 * PI, d = [dir[0] * Math.cos(w), Math.sin(w), dir[2] * Math.cos(w)], r = alti.raggio(c0, d, 0.3); if (r > 0) L.push({ p: più(c0, d, r), d }) }
    const pu = Math.max(0, 1 - Math.min(u, 1 - u) / 0.13), lar = 0.036 + 0.030 * pu ** 1.3; let s = 0, E = L[0]; for (let j = 1; j < L.length; j++) { const l = Math.hypot(...meno(L[j].p, L[j - 1].p)); if (s + l >= lar) { const k = (lar - s) / l; E = { p: L[j - 1].p.map((x, m) => x + (L[j].p[m] - x) * k), d: L[j].d }; break } s += l; E = L[j] } CO.push({ a, dir, base: più(più(q0, dir, -0.003), [0, 1, 0], -0.006), cima: più(più(q0, [0, 1, 0], 0.030), dir, -0.004), giu: più(E.p, E.d, 0.0075), pu }); if (i % 10 === 0) yield }
  for (let g = 0; g < 10; g++) for (const k of ['base', 'cima', 'giu']) { const P = CO.map((q) => q[k]); CO.forEach((q, i) => { if (i && i < CO.length - 1 && !(k === 'giu' && (i < 5 || i > CO.length - 6) && g > 2)) q[k] = P[i].map((x, m) => x * 0.5 + (P[i - 1][m] + P[i + 1][m]) * 0.25) }) }
  const kC = CO.length - 1, colle = (u, v) => { const q = CO[Math.round(u * kC)]; if (v < 0.35) { const t = v / 0.35; return q.base.map((x, i) => x + (q.cima[i] - x) * t) } const t = (v - 0.35) / 0.65, o = q.cima.map((x, i) => x + (q.giu[i] - x) * t); return più(più(o, q.dir, 0.0065 * Math.sin(PI * Math.min(1, t * 1.6 + 0.12)) + 0.003 * S(0, 0.15, t)), [0, 1, 0], 0.0045 * Math.sin(PI * Math.min(1, t * 2.4))) }
  if (kC > 20) { Z.push(addosso(velo(colle, kC, 26, false), cam, PANNO.lino, ossa, { ruvido: 0.86 })); Z.push(addosso(filo(Array.from({ length: kC + 1 }, (_, i) => più(colle(i / kC, 0.92), CO[i].dir, 0.0008)), 0.0007, 5, kC * 2), per(cam, 0.68), PANNO.lino, ossa)) } yield
  // l'abbottonatura coi bottoni di corno
  const dav = (x, y, h) => { const r = sotto.raggio([x, y, 0], [0, 0, 1], 0.4); return r < 0 ? null : [x, y, r + h] }, L = []; for (let y = 1.0; y < 1.462; y += 0.012) { const r = sM.raggio([0, y, 0], [0, 0, 1], 0.4); r > 0 && L.push({ p: [0, y, r + 0.0012], n: [0, 0, 1], f: [1, 0, 0] }) }
  if (L.length > 9) { const R = passi(L, 0.006, false); Z.push(addosso(nastro(R, 8, (v) => [-0.0155 + 0.031 * v, 0.0018 * Math.min(1, 6 * Math.min(v, 1 - v))]), cam, PANNO.lino, ossa, { ruvido: 0.88 })); for (const x of [-0.0125, 0.0125]) Z.push(addosso(filo(R.map((q) => più(più(q.p, q.f, x), q.n, 0.0018)), 0.0006, 4, R.length), per(cam, 0.65), PANNO.lino, ossa)); for (let i = 0; i < 6; i++) { const y = 1.06 + i * 0.075; if (st.traversa && Math.abs(y - 1.285) < 0.034) continue; const q = dav(0, y, 0.0040); if (q) Z.push(addosso(tornio([[0.0002, 0.0008], [0.0032, 0.0007], [0.0045, 0.0018], [0.0058, 0.0015], [0.006, 0.0002], [0.005, -0.0012]], { lati: 22, giri: 16 }).rotateX(PI / 2).translate(...q), (z) => { const d = Math.hypot(z[0] - q[0], z[1] - q[1]); return per([0.34, 0.2, 0.1], d < 0.003 ? 0.6 : 1) }, PANNO.lino, ossa, { fisso: true, ruvido: 0.3 })) } } yield
  // le bretelle di cuoio, sopra le spalle e incrociate dietro
  if (st.bretelle) { const cu = lin(st.bretelle), punto = (l, t, dx) => { const fi = -1.0 + 5.25 * t, x = l * (0.082 - 0.062 * S(0.6, 0.95, t)) + dx, o = [x, 1.24, 0], d = [0, Math.sin(fi), Math.cos(fi)], r = sotto.raggio(o, d, 0.45); return r < 0 ? null : { p: più(o, d, r), n: d } }
    for (const l of [-1, 1]) { const k = 130, C5 = []; for (let i = 0; i <= k; i++) { const r = [-0.016, -0.008, 0, 0.008, 0.016].map((dx) => punto(l, i / k, dx)); if (r.every(Boolean)) C5.push(r.map((q) => q.p)); if (i % 20 === 0) yield } for (let g = 0; g < 5; g++) for (let i = 1; i < C5.length - 1; i++) for (let j = 0; j < 5; j++) C5[i][j] = C5[i][j].map((x, a) => x * 0.5 + (C5[i - 1][j][a] + C5[i + 1][j][a]) * 0.25)
      const n = C5.length - 1, at = (i, v) => { const r = C5[i], w = v * 4, j = Math.min(3, Math.floor(w)), t = w - j; return r[j].map((x, a) => x + (r[j + 1][a] - x) * t) }, no = (i) => { const a = uni(meno(C5[Math.min(n, i + 1)][2], C5[Math.max(0, i - 1)][2])), b = uni(meno(C5[i][4], C5[i][0])); let m = uni(croce(a, b)); const c = meno(C5[i][2], [C5[i][2][0], 1.24, 0]); return dot(m, c) < 0 ? per(m, -1) : m }
      Z.push(addosso(velo((u, v) => { const i = Math.round(u * n); return più(at(i, v), no(i), 0.0052 * Math.min(1, 9 * Math.min(v, 1 - v)) ** 0.5 + 0.0006) }, n, 16, false), (q) => cu, PANNO.cuoio, ossa, { ruvido: 0.55, trama: (q) => [q[0], q[1] + q[2]] })); for (const v of [0.1, 0.9]) Z.push(addosso(filo(Array.from({ length: n + 1 }, (_, i) => più(at(i, v), no(i), 0.0056)), 0.0007, 5, n * 2), '#c9a878', PANNO.lino, ossa)); yield
      const y = 1.105, z = dav(l * 0.082, y, 0.0075); if (z) Z.push(addosso(filo([[-0.02, -0.015, 0], [0, -0.0155, 0], [0.02, -0.015, 0], [0.0205, 0, 0], [0.02, 0.015, 0], [0, 0.0155, 0], [-0.02, 0.015, 0], [-0.0205, 0, 0], [-0.02, -0.015, 0]], 0.0017, 8, 80).translate(...z), '#c9a050', PANNO.metallo, ossa, { fisso: true, ruvido: 0.3 }), addosso(filo([[-0.02, 0, 0.001], [0, 0, 0.0025], [0.02, 0, 0.001]], 0.0013, 8, 12).translate(...z), '#c9a050', PANNO.metallo, ossa, { fisso: true, ruvido: 0.3 })) }
    // la traversa sul petto, col cuore di feltro
    if (st.traversa) { const R = []; for (let i = 0; i <= 40; i++) { const x = -0.082 + 0.164 * i / 40, q = dav(x, 1.285, 0.0068); q && R.push({ p: q, n: [0, 0, 1], f: [0, 1, 0] }) } const T = passi(R, 0.005, false); Z.push(addosso(nastro(T, 12, (v, s) => [-0.024 + 0.048 * v + 0.004 * Math.sin(s / T.lungo * PI) * (v - 0.5) * 2, 0.0028 * Math.min(1, 8 * Math.min(v, 1 - v)) ** 0.5]), cu, PANNO.cuoio, ossa, { ruvido: 0.55, trama: (q) => [q[0], q[1]] })); const h = new THREE.Shape(), k = 0.0135; h.moveTo(0, -k); h.bezierCurveTo(-k * 0.3, -k * 0.6, -k * 1.2, -k * 0.1, -k, k * 0.45); h.bezierCurveTo(-k * 0.8, k, -k * 0.15, k * 0.9, 0, k * 0.4); h.bezierCurveTo(k * 0.15, k * 0.9, k * 0.8, k, k, k * 0.45); h.bezierCurveTo(k * 1.2, -k * 0.1, k * 0.3, -k * 0.6, 0, -k); const z = dav(0, 1.285, 0.0098); if (z) { const g = new THREE.ExtrudeGeometry(h, { depth: 0.0008, bevelEnabled: true, bevelSize: 0.0008, bevelThickness: 0.0008, bevelSegments: 2, curveSegments: 10 }).translate(...z); g.deleteAttribute('uv'); Z.push(addosso(g, st.cuore ?? '#8c1c1e', PANNO.loden, ossa, { fisso: true, ruvido: 0.9, trama: (q) => [q[0], q[1]] })) } } } yield
  // il grembiule blu da oste, col pettorale e il laccio al collo
  if (st.grembiule) { const R0 = yield* giro(sotto, 0.55, 1.34, 17, 0.27), R = (a, y) => (y > 0.95 ? R0(a, y) : Math.max(R0(a, y), R0(a, 0.95) - 0.004)), c = lin(st.grembiule)
    grembiule(st, R, 1.03, 0.58, 1.15, Z, ossa); const petto = (u, v, h = 0) => { const y = 1.028 + 0.262 * v, w = 0.155 - 0.052 * S(0.05, 1, v), x = (u - 0.5) * 2 * w; let a = Math.asin(Math.min(0.95, x / 0.17)); for (let i = 0; i < 3; i++) a = Math.asin(Math.min(0.97, Math.max(-0.97, x / R(a, y)))); const r = R(a, y) + 0.0105 + h + 0.006 * C(y, 1.035, 0.02) + 0.0016 * piega(y / 0.05 + x * 5) * (1 - v); return [Math.sin(a) * r, y - 0.006 * (1 - (2 * u - 1) ** 2) * v, Math.cos(a) * r] }
    Z.push(addosso(velo((u, v) => petto(u, v, v > 0.93 || Math.abs(u - 0.5) > 0.465 ? 0.0012 : 0), 80, 60, false), (q) => c, PANNO.lino, ossa, { ruvido: 0.88 })); yield
    for (const l of [0, 1]) { const P = [petto(l ? 0.94 : 0.06, 0.97, 0.004)]; for (let i = 1; i <= 16; i++) { const t = i / 16, x = (l ? 1 : -1) * (0.093 - 0.045 * S(0.3, 1, t)), fi = 0.42 + 1.55 * t, r = sM.raggio([x, 1.24, -0.01], [0, Math.sin(fi), Math.cos(fi)], 0.4); if (r > 0) P.push([x, 1.24 + Math.sin(fi) * (r + 0.006), -0.01 + Math.cos(fi) * (r + 0.006)]) } const k = P.length - 1, cu = new THREE.CatmullRomCurve3(P.map((q) => new THREE.Vector3(...q))); Z.push(addosso(velo((u, v) => { const q = cu.getPoint(u); return [q.x + (v - 0.5) * 0.017, q.y, q.z + 0.0004 * Math.sin(v * PI)] }, k * 7, 4, false), per(c, 0.9), PANNO.lino, ossa)) } yield }
}

/** I guardaroba, uno per chi serve: stesso ordine di CHI in oste.js. */
export const ABITI = [
  { camicia: '#e6dfd0', grembiule: '#6b1d22', fiocco: -0.7, seme: 2 },
  { corpo: '#1f4a37', pettorina: '#7a1c22', filo: '#8e1f2c', grembiule: '#e4d9c0', righe: '#8e1f2c', fiocco: 0.62, collo: 'nastro', seme: 1 },
  { camicia: '#a9ad8c', bretelle: '#4a2c18', traversa: true, seme: 4 },
  { corpo: '#a8394a', pettorina: '#f0e4d6', filo: '#f0dfc0', grembiule: '#f4ece0', righe: '#c2475a', fiocco: 0.6, collo: 'catenina', scollo: 1.39, corpetto: 1.342, manica: 0.19, seme: 6 },
  { camicia: '#efe9dc', grembiule: '#a8621c', fiocco: 0.7, seme: 7 },
  { corpo: '#1d3557', pettorina: '#d8cfb8', filo: '#b9c6d6', grembiule: '#7d2f2a', righe: '#ecdcc0', fiocco: -0.62, collo: 'catenina', panno: 'velluto', scollo: 1.39, corpetto: 1.342, manica: 0.2, seme: 3 },
  { corpo: '#5f7488', pettorina: '#eef0f2', filo: '#e6ebf0', grembiule: '#e9edf0', righe: '#5f7488', fiocco: -0.6, collo: 'nastro', manica: 0.17, seme: 8 },
  { corpo: '#46305e', pettorina: '#e2d6c4', filo: '#d9b25a', grembiule: '#c9a25a', righe: '#46305e', fiocco: 0.62, collo: 'catenina', panno: 'velluto', scollo: 1.385, corpetto: 1.338, manica: 0.18, seme: 9 },
  { camicia: '#8c3630', bretelle: '#1f1a17', seme: 10 },
  { camicia: '#2b3038', grembiule: '#7c4c2c', fiocco: -0.65, seme: 11 },
  { camicia: '#d9cfb6', bretelle: '#2c4a34', traversa: true, seme: 12 },
  { camicia: '#ddd6c8', grembiule: '#a3242a', righe: '#f0ebe0', fiocco: 0.7, seme: 13 },
  { corpo: '#33472c', pettorina: '#b9a27a', filo: '#c9a86a', grembiule: '#8a6a45', righe: '#e0cfa6', fiocco: -0.62, collo: 'nastro', manica: 0.2, seme: 14 },
  { corpo: '#5a1a2c', pettorina: '#2a2226', filo: '#d8b25a', grembiule: '#4f6b57', righe: '#d8cfae', fiocco: 0.6, collo: 'catenina', scollo: 1.385, corpetto: 1.338, manica: 0.16, seme: 5 },
]

export class Abito {
  /** spec: quella che darà vesti() alla stessa persona. Si cuce prima che nasca, così nessuno la vede mai mezza svestita. */
  constructor(spec, st) { this.spec = spec; this.st = st; this.p = null; this.mesh = null }
  *cuce() {
    const Z = []; yield* (this.spec.donna ? donna : uomo)({ spec: this.spec }, this.st, Z); const g = mergeGeometries(Z); if (!g) throw new Error('abito: pezzi diversi'); yield
    this.mesh = new THREE.Mesh(g, panno(0)); this.mesh.customDepthMaterial = buio(0); this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.name = 'abito'
  }
  /** La persona è nata: da vicino il vestito è questo. Del vecchio resta la gonna, e la pelle non porta i laccetti del costume da bagno. */
  indossa(p) {
    this.p = p; p.veste = this.mesh; this.mesh.userData.corpi = () => (p.liv < 2 ? p.maglie : p.gruppo.maglia); /* la guardia non lo disegna finché non c'è chi lo porta */ for (const m of [this.mesh.material, this.mesh.customDepthMaterial]) m.userData.riga.value = p.riga
    if (p.spec.donna) { for (const c of p.spec.capi) { if (c.n === 'dirndl') c.taglia = 1.018; if (c.n === 'busto') c.sfila = 1.3 } for (let k = 0; k < 2; k++) tingi(p.riga, POSTO.costume + k, 0, 0); const g = parseInt((this.st.gonna ?? this.st.corpo).slice(1), 16); for (let k = 0; k < 3; k++) tingi(p.riga, POSTO.sopra + k, g, 0.85) } else { tingi(p.riga, POSTO.sopra + 3, 0, 0) }
  }
  /** Una volta per quadro: segue la persona a ogni distanza, non solo la maglia da vicino. Sotto non c'è altro vestito: senza, da qualche metro si vedeva il corpo nudo. */
  passo() { const P = this.p, m = this.mesh, G = P?.gruppo?.G; if (!G || !m) return; if (m.parent !== G) G.add(m); m.visible = P.davanti && P.riga >= 0; for (const o of P.gruppo.maglia) if (o) o.userData.veste = m.visible ? m : null /* anche la figura semplice di chi è lontano lo aspetta: se no si vedeva la testa da sola. È una maglia sola con chi sta al banco: se chi serve non c'è non si aspetta niente */ }
  via() { const m = this.mesh; if (this.p) { this.p.veste = null; for (const o of this.p.gruppo?.maglia ?? []) if (o) o.userData.veste = null } if (m) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); m.customDepthMaterial.dispose() } this.mesh = this.p = null }
}
