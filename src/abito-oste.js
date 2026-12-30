// I vestiti veri di chi serve al banco: camicetta a sbuffo, corpetto allacciato e grembiule; per gli osti colletto, abbottonatura, bretelle di cuoio, grembiule blu e polsini.
// La stoffa è tagliata sul corpo di ciascuno a riposo (già con la sua corporatura), poi segue le stesse ossa della sua maglia: si attacca dove si attacca un vestito.
//   const A = new Abito(spec, ABITI[n]); for (const _ of A.cuce()) await …   → lo cuce a fettine, prima che la persona nasca
//   A.indossa(p) appena nasce (prima della sua maglia da vicino), A.passo() a ogni quadro, A.via()
import * as THREE from 'three'
import { LUCE_STOFFA } from './luce-stoffa.js'
import { GIUNTI, PANNO } from './abito-taglio.js'
import { tagliaFuori } from './abito-fuori.js'
import { cuci, scheletro, comune, tingi, INDICE, POSTO } from './persone-corpo.js'

<<<<<<< HEAD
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
  g.setAttribute('color', new THREE.BufferAttribute(X, 3)); g.setAttribute('grana', new THREE.BufferAttribute(G, 4)); g.setAttribute('ossa4', new THREE.BufferAttribute(O, 4, true)); g.setAttribute('pesi4', new THREE.BufferAttribute(W, 4, true)); for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'color', 'grana', 'ossa4', 'pesi4'].includes(a)) g.deleteAttribute(a); return g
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
=======
>>>>>>> origin/main
const SEGUE = /* glsl */`
attribute vec4 ossa4; attribute vec4 pesi4; uniform highp sampler2D ossaT; uniform int uRiga; vec4 oA, oB, oC;
void ossi(){ oA = oB = oC = vec4(0.); for (int k = 0; k < 4; k++) if (pesi4[k] > .003) { int o = int(ossa4[k] * 255. + .5) * 3; /* normalizzate: interi() in persone-corpo.js */ oA += pesi4[k] * texelFetch(ossaT, ivec2(o, uRiga), 0); oB += pesi4[k] * texelFetch(ossaT, ivec2(o + 1, uRiga), 0); oC += pesi4[k] * texelFetch(ossaT, ivec2(o + 2, uRiga), 0); } }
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

export { PANNO }

// ───────── I vestiti
const pezzo1 = (n, f, extra = {}) => cuci([{ capi: [{ n, posto: 0, disegno: 0, ...extra }], forma: f, riga: 0 }], 0)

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
    const { forma: f, capi, donna } = this.spec, pezzi = [], sk = scheletro(f), giunti = Object.fromEntries(GIUNTI.map((n) => [n, [...sk.slice(INDICE[n] * 3, INDICE[n] * 3 + 3)]]))
    for (const [n, extra] of [['busto'], ['braccia'], [capi.find((c) => c.n.startsWith('testa')).n], donna ? ['dirndl'] : ['cuoio', { ...capi.find((c) => c.n === 'cuoio'), posto: 0, disegno: 0 }]]) { pezzi.push(pezzo1(n, f, extra)); yield }
    const g = yield* tagliaFuori({ donna: !!donna, st: this.st, giunti, pezzi }); yield
    this.mesh = new THREE.Mesh(g, panno(0)); this.mesh.customDepthMaterial = buio(0); this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.name = 'abito'
  }
  /** La persona è nata: da vicino il vestito è questo. Del vecchio resta la gonna, e la pelle non porta i laccetti del costume da bagno. */
  indossa(p) {
    this.p = p; p.veste = this.mesh; for (const m of [this.mesh.material, this.mesh.customDepthMaterial]) m.userData.riga.value = p.riga
    if (p.spec.donna) { for (const c of p.spec.capi) { if (c.n === 'dirndl') c.taglia = 1.018; if (c.n === 'busto') c.sfila = 1.3 } for (let k = 0; k < 2; k++) tingi(p.riga, POSTO.costume + k, 0, 0); const g = parseInt((this.st.gonna ?? this.st.corpo).slice(1), 16); for (let k = 0; k < 3; k++) tingi(p.riga, POSTO.sopra + k, g, 0.85) } else { tingi(p.riga, POSTO.sopra + 3, 0, 0) }
  }
  /** Una volta per quadro: segue la persona a ogni distanza, non solo la maglia da vicino. Sotto non c'è altro vestito: senza, da qualche metro si vedeva il corpo nudo. */
  passo() { const P = this.p, m = this.mesh, G = P?.gruppo?.G; if (!G || !m) return; if (m.parent !== G) G.add(m); m.visible = P.davanti && P.riga >= 0 }
  via() { const m = this.mesh; if (this.p) this.p.veste = null; if (m) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); m.customDepthMaterial.dispose() } this.mesh = this.p = null }
}
