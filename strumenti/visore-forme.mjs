// Le forme degli oggetti senza browser, per lavorare alla sagoma: node strumenti/visore-forme.mjs uscita.ppm "modulo:generatore[:json opzioni]" "az,alzo,dist,x,y,z[,fov] | …" [grado]
// Solo geometria, normali e colore di base con un sole: niente trame, stampe, ombre. Il voto si dà sulle foto in partita, non qui.
// modulo: un file di src senza .js; il generatore riceve un Banco, oppure restituisce una BufferGeometry (coi colori ai vertici).
import { readFileSync, writeFileSync } from 'node:fs'
import * as THREE from 'three'
const penna = new Proxy({ measureText: () => ({ width: 80 }) }, { get: (o, k) => o[k] ?? (() => ({ addColorStop() {} })), set: () => true })
globalThis.document ??= { createElement: () => ({ getContext: () => penna, style: {} }), body: { dataset: {} }, documentElement: { style: {} } }; globalThis.Path2D ??= class {}
const [uscita, pezzo, viste, grado = '2'] = process.argv.slice(2), [modulo, nome, ...o] = pezzo.split(':'), opz = o.length ? JSON.parse(o.join(':')) : undefined
const { Banco } = await import('../src/banco.js'), f = (await import(`../src/${modulo}.js`))[nome]
let P, N, C, I, n
// rocce:maglieRocce:[forma, livello] — le pietre scolpite di public/rocce, col bianco dove il gioco mette la neve piana
function roccia(f, k = 0, l = 0) { const D = new URL('../public/rocce/', import.meta.url), b = readFileSync(new URL('rocce.bin', D)), g = f({ J: JSON.parse(readFileSync(new URL('rocce.json', D), 'utf8')), b: b.buffer.slice(b.byteOffset, b.byteOffset + b.length) })[k][l], m = g.attributes.normal, c = new Float32Array(m.count * 3); for (let i = 0; i < m.count; i++) { const v = Math.min(1, Math.max(0, (m.getY(i) - 0.6) / 0.15)); c.set([0.2 + 0.6 * v, 0.18 + 0.66 * v, 0.16 + 0.72 * v], i * 3) } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g }
{ const B = new Banco(+grado, (x, z) => x * (+process.env.PENDENZA || 0)) /* PENDENZA=-0.2: il suolo scende verso x */, a = Array.isArray(opz) ? opz : [opz], tenta = nome === 'maglieRocce' ? roccia(f, ...a) : modulo.startsWith('pezzi-') ? f(...a) : f(B, ...a); if (tenta?.next) for (const _ of tenta) void _
  if (tenta?.isBufferGeometry) { const g = tenta; P = g.attributes.position.array; N = g.attributes.normal.array; const c = g.attributes.color, k = c?.itemSize; n = P.length / 3; C = new Float32Array(n * 3).fill(0.6); if (c) for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) C[i * 3 + j] = c.normalized ? c.array[i * k + j] / 255 : c.array[i * k + j]; I = g.index?.array ?? Uint32Array.from({ length: n }, (_, i) => i) }
  else { n = B.n; P = B.P; I = B.I.subarray(0, B.k); N = new Float32Array(n * 3); C = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { N[i * 3 + j] = B.N[i * 4 + j] / 127; C[i * 3 + j] = B.C[i * 4 + j] / 255 } } }
let min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9]; for (let i = 0; i < n * 3; i++) { min[i % 3] = Math.min(min[i % 3], P[i]); max[i % 3] = Math.max(max[i % 3], P[i]) }
console.log(nome, I.length / 3, 'triangoli', min.map((v) => v.toFixed(2)).join(' '), '…', max.map((v) => v.toFixed(2)).join(' '))
const V = viste.split('|').map((v) => v.split(',').map(Number)), K = 2, W = 640 * K, H = 460 * K, col = Math.min(2, V.length), rig = Math.ceil(V.length / col), w = W / K, h = H / K, T = Buffer.alloc(w * col * h * rig * 3)
const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l) }, x3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sole = unit([0.55, 0.75, -0.45])
V.forEach(([az, alzo, dist, cx, cy, cz, fov = 40], q) => {
  const a = az * Math.PI / 180, e = alzo * Math.PI / 180, d = [Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)], occhio = [cx + d[0] * dist, cy + d[1] * dist, cz + d[2] * dist], R = unit(x3([0, 1, 0], d)), U = x3(d, R), F = H / 2 / Math.tan(fov * Math.PI / 360)
  const Z = new Float32Array(W * H).fill(1e9), Q = new Float32Array(W * H * 3); for (let i = 0; i < W * H; i++) { const t = (i / W | 0) / H; Q[i * 3] = 0.42 + 0.3 * t; Q[i * 3 + 1] = 0.56 + 0.22 * t; Q[i * 3 + 2] = 0.75 + 0.1 * t }
  const S = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const p = [P[i * 3] - occhio[0], P[i * 3 + 1] - occhio[1], P[i * 3 + 2] - occhio[2]], z = -(p[0] * d[0] + p[1] * d[1] + p[2] * d[2]); S[i * 3] = W / 2 + F * (p[0] * R[0] + p[1] * R[1] + p[2] * R[2]) / z; S[i * 3 + 1] = H / 2 - F * (p[0] * U[0] + p[1] * U[1] + p[2] * U[2]) / z; S[i * 3 + 2] = z }
  for (let t = 0; t < I.length; t += 3) {
    const A = I[t] * 3, B = I[t + 1] * 3, D = I[t + 2] * 3; if (S[A + 2] < 0.02 || S[B + 2] < 0.02 || S[D + 2] < 0.02) continue
    const ar = (S[B] - S[A]) * (S[D + 1] - S[A + 1]) - (S[B + 1] - S[A + 1]) * (S[D] - S[A]); if (ar >= 0) continue // solo le facce davanti, come nel gioco
    const x0 = Math.max(0, Math.floor(Math.min(S[A], S[B], S[D]))), x1 = Math.min(W - 1, Math.ceil(Math.max(S[A], S[B], S[D]))), y0 = Math.max(0, Math.floor(Math.min(S[A + 1], S[B + 1], S[D + 1]))), y1 = Math.min(H - 1, Math.ceil(Math.max(S[A + 1], S[B + 1], S[D + 1])))
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const X = x + 0.5, Y = y + 0.5, u = ((S[B] - X) * (S[D + 1] - Y) - (S[B + 1] - Y) * (S[D] - X)) / ar, v = ((S[D] - X) * (S[A + 1] - Y) - (S[D + 1] - Y) * (S[A] - X)) / ar, s = 1 - u - v; if (u < 0 || v < 0 || s < 0) continue
      const z = 1 / (u / S[A + 2] + v / S[B + 2] + s / S[D + 2]), i = y * W + x; if (z >= Z[i]) continue; Z[i] = z
      const m = [0, 1, 2].map((j) => u * N[A + j] + v * N[B + j] + s * N[D + j]), l = Math.hypot(...m) || 1, L = Math.max(0, (m[0] * sole[0] + m[1] * sole[1] + m[2] * sole[2]) / l), hv = unit([d[0] + sole[0], d[1] + sole[1], d[2] + sole[2]]), sp = Math.max(0, (m[0] * hv[0] + m[1] * hv[1] + m[2] * hv[2]) / l) ** 40 * 0.25, amb = 0.32 + 0.16 * m[1] / l
      for (let j = 0; j < 3; j++) Q[i * 3 + j] = Math.min(1, (u * C[A + j] + v * C[B + j] + s * C[D + j]) * (amb + 0.95 * L) + sp) ** (1 / 2.2)
    }
  }
  const ox = (q % col) * w, oy = (q / col | 0) * h; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let j = 0; j < 3; j++) { let v = 0; for (let b = 0; b < K; b++) for (let c = 0; c < K; c++) v += Q[((y * K + b) * W + x * K + c) * 3 + j]; T[((oy + y) * w * col + ox + x) * 3 + j] = v / K / K * 255 }
})
writeFileSync(uscita, Buffer.concat([Buffer.from(`P6 ${w * col} ${h * rig} 255\n`), T]))
process.exit(0) // le trame dei disegni ripartirebbero da un timer, e qui non servono
