// Come gli edifici poggiano a terra: la neve attorno ai muri (piatta sotto, ammucchiata contro le pareti, scavata davanti
// alle porte), la scarpata che scende dove il pendio cala, i vialetti pestati e l'ombra morbida al piede dei muri.
import * as THREE from 'three'
import { materiale } from './fabbrica.js'

const PI = Math.PI, liscio = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
/** Distanza (negativa dentro) da un rettangolo girato { x, z, w, d, g }: w e d sono i mezzi lati. */
export function dalMuro(r, x, z) {
  const c = Math.cos(r.g), s = Math.sin(r.g), dx = x - r.x, dz = z - r.z, u = Math.abs(dx * c - dz * s) - r.w, v = Math.abs(dx * s + dz * c) - r.d
  return u > 0 && v > 0 ? Math.hypot(u, v) : Math.max(u, v)
}
function dalSegmento(p, x, z) {
  let m = 1e9
  for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], [bx, bz] = p[i], ux = bx - ax, uz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1))); m = Math.min(m, Math.hypot(x - ax - ux * t, z - az - uz * t)) }
  return m
}
/** La quota del terreno com'è disegnato (la maglia fine dei tasselli, 2,5 m, tagliata lungo la stessa diagonale). */
function disegnato(ap) {
  const passo = 2.5, noti = new Map(), nodo = (i, j) => { const k = i * 65536 + j; let h = noti.get(k); if (h === undefined) noti.set(k, (h = ap.altezza(ap.min[0] + i * passo, ap.min[1] + j * passo))); return h }
  return (x, z) => { const u = (x - ap.min[0]) / passo, v = (z - ap.min[1]) / passo, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; return a + b < 1 ? nodo(i, j) * (1 - a - b) + nodo(i + 1, j) * a + nodo(i, j + 1) * b : nodo(i + 1, j + 1) * (a + b - 1) + nodo(i, j + 1) * (1 - a) + nodo(i + 1, j) * (1 - b) }
}
/** Lo stesso manto del terreno, con l'ombra ai piedi dei muri nei vertici e i bordi che sfumano. */
function neveAttorno(ap) {
  if (ap.matAttorno) return ap.matAttorno
  const m = ap.materialeNeve(); m.vertexColors = true; m.transparent = true; m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -2
  // nella neve portata dal vento non spuntano né sassi né erba: solo dove il manto sfuma in quello del pendio
  const prima = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { prima?.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', '{ float ap_=diffuseColor.a, sf_=texture2D(uRumore,vM.xz/1.9).g*.6+texture2D(uRumore,vM.zx/.47).r*.4; diffuseColor.a=clamp(ap_+(sf_-.5)*4.4*ap_*(1.-ap_),0.,1.); }\n#include <roughnessmap_fragment>') // il bordo si sfrangia, non segue i triangoli
    s.fragmentShader = s.fragmentShader.replace('if(roccia>.004){', 'float fresca=smoothstep(.25,.8,vColor.a); roccia*=1.-fresca;\n          if(roccia>.004){').replace('float dosso=', 'float dosso=(1.-smoothstep(.25,.8,vColor.a))*') }
  m.customProgramCacheKey = () => 'neveAttorno'; return (ap.matAttorno = m)
}

/** Tutta in una volta. */
export function appoggia(...a) { const g = appoggiaAPassi(...a); let q = g.next(); while (!q.done) q = g.next(); return q.value }
/** A passi di pochi millesimi, uno per fotogramma. La neve attorno a un edificio, già nelle coordinate del mondo. `o` = { x, y, z, rot }; terra = { muri, piani, sentieri, bordo, pend }. */
export function* appoggiaAPassi(ap, o, { muri, piani = [], sentieri = [], gocce = [], soglie = [], bordo = 1.1, pend = 0.62, taglio = false }, { passo = 0.42, orlo = 9, cumulo = 0.42, piano = 0.0 } = {}) {
  const G = new THREE.Group(), tutti = [...muri, ...piani], ck = Math.cos(o.rot), sk = Math.sin(o.rot), terreno = disegnato(ap), via = ap.paese?.asfalto, p = {}
  const mondo = (x, z) => [o.x + x * ck + z * sk, o.z - x * sk + z * ck]
  const vx = 0.8 * ck + 0.6 * sk, vz = 0.8 * sk - 0.6 * ck // il vento di qui (lo stesso di contatti.js), nelle coordinate dell'edificio
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9
  for (const r of tutti) { const c = Math.abs(Math.cos(r.g)), s = Math.abs(Math.sin(r.g)), a = r.w * c + r.d * s, b = r.w * s + r.d * c; x0 = Math.min(x0, r.x - a); x1 = Math.max(x1, r.x + a); z0 = Math.min(z0, r.z - b); z1 = Math.max(z1, r.z + b) }
  x0 -= orlo; x1 += orlo; z0 -= orlo; z1 += orlo
  const nx = Math.ceil((x1 - x0) / passo), nz = Math.ceil((z1 - z0) / passo), N = (nx + 1) * (nz + 1), P = new Float32Array(N * 3), C = new Float32Array(N * 4), D = new Float32Array(N * 3), tolto = new Uint8Array(N), I = []
  const davanti = (x, z) => { let m = 0; for (const [a, b, u, v, l] of soglie) { const dx = x - a, dz = z - b, f = dx * u + dz * v; if (f < -0.7 || f > 3) continue; m = Math.max(m, (1 - liscio(l + 0.15, l + 1.7, Math.abs(dx * v - dz * u))) * (1 - liscio(1.7, 3, f))) } return m } // spalato davanti alle porte
  // quanto un punto è chiuso fra i corpi: sul bordo di un muro vero metà attorno è libera; dove due corpi si toccano (il portico e la sua terrazza) no, e lì la neve non si ammucchia
  const chiuso = (x, z) => {
    const V = muri.filter((r) => dalMuro(r, x, z) < 0.9); let e = 0
    for (let k = 0; k < 12; k++) { const X = x + 0.8 * Math.cos(k * PI / 6), Z = z + 0.8 * Math.sin(k * PI / 6); let q = 1; for (const r of V) q = Math.min(q, dalMuro(r, X, Z)); e += 1 - liscio(-0.2, 0.2, q) }
    return e / 12
  }
  const forma = (x, z) => {
    const [X, Z] = mondo(x, z), h = terreno(X, Z) - o.y; let dm = 1e9, dp = 1e9; for (const r of muri) dm = Math.min(dm, dalMuro(r, x, z)); for (const r of piani) dp = Math.min(dp, dalMuro(r, x, z)); const dt = Math.min(dm, dp), dentro = liscio(-1.3, -0.45, dp) // sulle pedane la neve entra dal bordo e finisce in niente
    let ds = 1e9; for (const s of sentieri) ds = Math.min(ds, dalSegmento(s.p, x, z) - s.largo / 2)
    const onda = 0.55 + 0.45 * Math.sin(x * 0.7 + z * 0.31) * Math.sin(z * 0.53 - x * 0.23), pulito = dt < 3.4 ? davanti(x, z) : 0, pestata = Math.max(1 - liscio(-0.1, 0.9, ds), pulito)
    let spiazzo = -1e9; for (const r of tutti) { const q = Math.max(0, dalMuro(r, x, z) - bordo); spiazzo = Math.max(spiazzo, piano + r.y - q * (r.pend ?? pend) * liscio(0, 1.4, q)) }
    // il piano dello spiazzo, poi una scarpata che raggiunge il terreno
    const base = Math.max(h, spiazzo)
    // la neve portata dal vento: dietro la casa una duna lunga che sale sul muro, davanti il vento scava un fosso e lascia una cresta più in là
    let riparo = 0; if (dm < 4.5 && dm > -0.6) { let su = 1e9; for (const r of muri) su = Math.min(su, dalMuro(r, x - vx * 1.3, z - vz * 1.3)); riparo = Math.max(-1, Math.min(1, (dm - su) / 1.3)) }
    const a = Math.max(0, dm - 0.05), duna = riparo > 0 ? (1 + 1.15 * riparo) * Math.exp(-((a / (0.75 + 0.95 * riparo)) ** 1.35)) : (1 + 0.62 * riparo) * Math.exp(-a / 0.5) - 0.22 * riparo * Math.exp(-(((a - 1.5) / 0.5) ** 2))
    // ai lati di chi passa resta la neve spalata, a blocchi
    const spalata = ds > 0 && ds < 1.6 && dt > -0.2 ? 0.36 * Math.exp(-(((ds - 0.55) / 0.36) ** 2)) * (0.55 + 0.45 * Math.sin(x * 2.9 + z * 1.7) * Math.sin(z * 3.3 - x * 1.1)) : 0
    const mucchio = (dm < 4.5 ? cumulo * onda * duna * (1 - pestata) * dentro * (dm < 0.4 ? liscio(-1.2, -0.12, dm) * (1 - liscio(0.6, 0.9, chiuso(x, z))) : 1) : 0) + spalata * (1 - pulito), strada = dt > 0.35 && via?.has(Math.floor(X / 4) * 8192 + Math.floor(Z / 4)) // sulla pedana e contro il muro comanda la casa, non la strada
    return { X, Z, y: strada ? h - 0.8 : base + 0.02 + mucchio - 0.05 * pestata, dm, dt, pestata, strada, vale: Math.max(liscio(0.0, 0.07, base + mucchio - h), Math.exp(-Math.max(0, dm - 0.4) / 0.7), pestata * 0.7) * (1 - liscio(orlo - 2.2, orlo - 0.6, dt)) * dentro }
  }
  let ora = performance.now(); const basta = () => performance.now() - ora > 3
  for (let j = 0, k = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, k++) {
    if (!(i % 16) && basta()) { yield; ora = performance.now() }
    let x = x0 + i * passo, z = z0 + j * passo
    if (taglio) for (const r of piani) { const q = dalMuro(r, x, z); if (q > 0 && q < passo * 1.02) { const c = Math.cos(r.g), s = Math.sin(r.g), dx = x - r.x, dz = z - r.z, u = Math.max(-r.w, Math.min(r.w, dx * c - dz * s)), v = Math.max(-r.d, Math.min(r.d, dx * s + dz * c)); x = r.x + u * c + v * s; z = r.z - u * s + v * c } } // sul ciglio di un muro la neve finisce netta
    const f = forma(x, z); P[k * 3] = f.X; P[k * 3 + 1] = f.y + o.y; P[k * 3 + 2] = f.Z; tolto[k] = f.strada || f.vale < 0.01 || f.dt < -1.4 ? 1 : 0
    ap.piste.vicina(f.X, f.Z, p); D[k * 3] = p.lat; D[k * 3 + 1] = Math.max(-4, Math.min(4, p.margine))
    const b = 1 - 0.42 * Math.exp(-Math.max(0, f.dm) / 0.55), q = f.pestata * 0.12; C[k * 4] = b * (1 - q); C[k * 4 + 1] = b * (1 - q * 0.93); C[k * 4 + 2] = (b * 0.84 + 0.16) * (1 - q * 0.78); C[k * 4 + 3] = Math.min(1, f.vale)
  }
  for (let j = 0, k = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, k++) if (i < nx && j < nz) { if (!(i % 64) && basta()) { yield; ora = performance.now() } const a = k, b = k + nx + 1, c = b + 1, d = k + 1; if (taglio && Math.max(P[a * 3 + 1], P[b * 3 + 1], P[c * 3 + 1], P[d * 3 + 1]) - Math.min(P[a * 3 + 1], P[b * 3 + 1], P[c * 3 + 1], P[d * 3 + 1]) > 1.1) continue; if (!(tolto[a] && tolto[b] && tolto[c] && tolto[d])) I.push(a, b, d, d, b, c) }
  // la riga sotto la gronda: un solco bagnato con gli orli rialzati e gelati, mai dritto
  const p2 = [], c2 = [], d2 = []
  for (const [a, b] of gocce) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 0.22)), tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L; let prima = -1
    for (let i = 0; i <= n; i++) {
      if (basta()) { yield; ora = performance.now() }
      const s = L * i / n, sb = 0.07 * Math.sin(s * 1.9 + a[0]) + 0.035 * Math.sin(s * 5.3), f0 = forma(a[0] + tx * s - tz * sb, a[1] + tz * s + tx * sb), vale = f0.dt > 0.5 && !f0.strada ? Math.min(1, i / 3, (n - i) / 3) * (0.72 + 0.28 * Math.sin(s * 3.7 + a[1])) : 0
      if (vale <= 0.02) { prima = -1; continue }
      const q = N + p2.length / 3; for (const [o_, h, l, al] of [[-0.34, 0.02, 1, 0], [-0.15, 0.075, 0.97, 0.95], [-0.05, 0.028, 0.6, 1], [0.05, 0.026, 0.56, 1], [0.15, 0.07, 0.97, 0.95], [0.34, 0.02, 1, 0]]) { const u = o_ * (0.85 + 0.3 * Math.sin(s * 7.1 + o_ * 9)) + sb, f = forma(a[0] + tx * s - tz * u, a[1] + tz * s + tx * u), k = l + (1 - l) * 0.5 * (0.5 + 0.5 * Math.sin(s * 23.1)); p2.push(f.X, f.y + o.y + h, f.Z); c2.push(k * 0.97, k * 0.985, Math.min(1, k * 1.06), al * vale); ap.piste.vicina(f.X, f.Z, p); d2.push(p.lat, Math.max(-4, Math.min(4, p.margine)), 0) }
      if (prima >= 0) for (let k = 0; k < 5; k++) I.push(prima + k, q + k, prima + k + 1, prima + k + 1, q + k, q + k + 1); prima = q
    }
  }
  yield; const unisci = (A, b) => { if (!b.length) return A; const r = new Float32Array(A.length + b.length); r.set(A); r.set(b, A.length); return r }
  const g = new THREE.BufferGeometry(), pos = unisci(P, p2), nor = new Float32Array(pos.length), idx = pos.length < 196608 ? new Uint16Array(I) : new Uint32Array(I); g.setAttribute('color', new THREE.BufferAttribute(unisci(C, c2), 4)); g.setAttribute('dati', new THREE.BufferAttribute(unisci(D, d2), 3)); yield; ora = performance.now()
  for (let i = 0; i < idx.length; i += 3) { // le normali, anche loro a fettine
    if (!(i % 1536) && basta()) { yield; ora = performance.now() }
    const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3, ux = pos[c] - pos[b], uy = pos[c + 1] - pos[b + 1], uz = pos[c + 2] - pos[b + 2], vx_ = pos[a] - pos[b], vy_ = pos[a + 1] - pos[b + 1], vz_ = pos[a + 2] - pos[b + 2], X = uy * vz_ - uz * vy_, Y = uz * vx_ - ux * vz_, Z = ux * vy_ - uy * vx_
    for (const q of [a, b, c]) { nor[q] += X; nor[q + 1] += Y; nor[q + 2] += Z }
  }
  for (let i = 0; i < nor.length; i += 3) { if (!(i % 3072) && basta()) { yield; ora = performance.now() } const l = Math.hypot(nor[i], nor[i + 1], nor[i + 2]) || 1; nor[i] /= l; nor[i + 1] /= l; nor[i + 2] /= l }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1))
  yield; const M = new THREE.Mesh(g, neveAttorno(ap)); M.receiveShadow = true; M.renderOrder = -1; G.add(M)
  if (sentieri.length) { const s = vialetti(sentieri, (x, z) => forma(x, z).y); s.position.set(o.x, o.y, o.z); s.rotation.y = o.rot; G.add(s) }
  return G
}
/** Nastri con le impronte, stesi sulla neve. */
export function vialetti(sentieri, quota) {
  const p = [], u = [], c = [], I = []
  for (const { p: punti, largo } of sentieri) {
    const Q = []; let s = 0
    for (let i = 1; i < punti.length; i++) { const [a, b] = [punti[i - 1], punti[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 0.7)); for (let k = i === 1 ? 0 : 1; k <= n; k++) Q.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]) }
    const b0 = p.length / 3
    Q.forEach(([x, z], i) => { const [ax, az] = Q[Math.max(0, i - 1)], [bx, bz] = Q[Math.min(Q.length - 1, i + 1)], l = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / l, nz = (bx - ax) / l; if (i) s += Math.hypot(x - Q[i - 1][0], z - Q[i - 1][1]); for (let k = 0; k < 4; k++) { const t = (k / 3 - 0.5) * largo * 1.15, X = x + nx * t, Z = z + nz * t; p.push(X, quota(X, Z) + 0.03, Z); u.push(k / 3, s / 2.4); c.push(1, 1, 1, Math.min(1, i / 3, (Q.length - 1 - i) / 3)) } if (i) for (let k = 0; k < 3; k++) { const a = b0 + (i - 1) * 4 + k; I.push(a, a + 1, a + 5, a, a + 5, a + 4) } })
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); g.setIndex(I); g.computeVertexNormals()
  if (g.attributes.normal.getY(0) < 0) { for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; g.setIndex(I); g.computeVertexNormals() }
  const m = new THREE.Mesh(g, materiale('orme')); m.receiveShadow = true; m.renderOrder = 2; return m
}
/** Il punto da cui allontanarsi se (x, z) del mondo sta dentro i muri del rifugio `c` ({ p, rot, terra }). */
export function urtoMuri(c, x, z) {
  const dx = x - c.p[0], dz = z - c.p[1]; if (Math.abs(dx) > 55 || Math.abs(dz) > 55) return null
  if (!c.terra) return Math.hypot(dx, dz) < 7.5 ? c.p : null
  const k = Math.cos(c.rot), s = Math.sin(c.rot), u = dx * k - dz * s, v = dx * s + dz * k
  for (const r of c.terra.muri) {
    if (dalMuro(r, u, v) > 0.6) continue
    const g = Math.cos(r.g), h = Math.sin(r.g), a = (u - r.x) * g - (v - r.z) * h, b = (u - r.x) * h + (v - r.z) * g, A = Math.max(0, r.w - 1.5), B = Math.max(0, r.d - 1.5), ca = Math.max(-A, Math.min(A, a)), cb = Math.max(-B, Math.min(B, b))
    const U = r.x + ca * g + cb * h, W = r.z - ca * h + cb * g; return [c.p[0] + U * k + W * s, c.p[1] - U * s + W * k]
  }
  return null
}
