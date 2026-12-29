// Disegna in Node, senza browser né scheda video, le maglie vere del gioco: posa, taglia, attrezzi e ossa sono quelle; luce e colori sono semplici.
// Serve a guardare i movimenti dove il browser non si può aprire. Non dice niente su materiali, ombre morbide e resa finale.
import { deflateSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'
import { Matrix4, Vector3, Color } from 'three'

const SOLE = new Vector3(-.45, .78, .42).normalize(), M = new Matrix4(), B = new Matrix4()
/** I vertici di una maglia nel mondo, con forme e ossa. */
export function vertici(o) {
  const g = o.geometry, p = g.attributes.position, n = p.count, V = new Float32Array(n * 3), e = o.matrixWorld.elements
  const forme = g.morphAttributes.position, w = o.morphTargetInfluences, rel = g.morphTargetsRelative
  for (let i = 0; i < n; i++) { V[i * 3] = p.getX(i); V[i * 3 + 1] = p.getY(i); V[i * 3 + 2] = p.getZ(i) }
  if (forme && w) forme.forEach((f, k) => { if (w[k]) for (let i = 0; i < n; i++) { V[i * 3] += w[k] * (f.getX(i) - (rel ? 0 : p.getX(i))); V[i * 3 + 1] += w[k] * (f.getY(i) - (rel ? 0 : p.getY(i))); V[i * 3 + 2] += w[k] * (f.getZ(i) - (rel ? 0 : p.getZ(i))) } })
  if (o.isSkinnedMesh) {
    const S = o.skeleton, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, A = S.bones.map((b, j) => new Matrix4().multiplyMatrices(b.matrixWorld, S.boneInverses[j]).premultiply(o.bindMatrixInverse).multiply(o.bindMatrix).elements)
    for (let i = 0; i < n; i++) {
      const x = V[i * 3], y = V[i * 3 + 1], z = V[i * 3 + 2]; let X = 0, Y = 0, Z = 0, W = 0
      for (let c = 0; c < 4; c++) { const q = sw.getComponent(i, c); if (!q) continue; const a = A[si.getComponent(i, c)]; if (!a) continue; W += q; X += q * (a[0] * x + a[4] * y + a[8] * z + a[12]); Y += q * (a[1] * x + a[5] * y + a[9] * z + a[13]); Z += q * (a[2] * x + a[6] * y + a[10] * z + a[14]) }
      if (W) { V[i * 3] = X / W; V[i * 3 + 1] = Y / W; V[i * 3 + 2] = Z / W }
    }
  }
  for (let i = 0; i < n; i++) { const x = V[i * 3], y = V[i * 3 + 1], z = V[i * 3 + 2]; V[i * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; V[i * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; V[i * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14] }
  return V
}
const visto = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true }
/** Le maglie visibili di un gruppo: [{ V, I, colore(i) }]. `tinta(o)` dà il colore di una maglia o una funzione per vertice. */
export function maglie(gruppo, tinta) {
  gruppo.updateMatrixWorld(true); const L = []
  gruppo.traverse((o) => { if (!o.isMesh || !visto(o) || o.material.type === 'MeshBasicMaterial') return; o.skeleton?.update(); const c = tinta(o); if (c) L.push({ V: vertici(o), I: o.geometry.index?.array, da: o.geometry.drawRange.start, quanti: o.geometry.drawRange.count, c }) })
  return L
}
/** Un quadro: camera in `da` che guarda `a`; la neve è il piano y = pend·z, con una riga ogni mezzo metro ferma nel mondo. */
export function quadro(L, { da, a, w = 480, h = 420, fov = 36, pend = 0 }) {
  const W = w * 2, H = h * 2, z = new Float32Array(W * H).fill(1e9), px = new Float32Array(W * H * 3), f = H / 2 / Math.tan(fov * Math.PI / 360)
  const av = a.clone().sub(da).normalize(), ds = new Vector3().crossVectors(av, new Vector3(0, 1, 0)).normalize(), su = new Vector3().crossVectors(ds, av), N = new Vector3(0, 1, -pend).normalize()
  const ombra = new Uint8Array(W * H), P = (V, n, o) => { const S = o.length === n * 3 ? o : new Float32Array(n * 3); for (let i = 0; i < n; i++) { const x = V[i * 3] - da.x, y = V[i * 3 + 1] - da.y, q = V[i * 3 + 2] - da.z, d = x * av.x + y * av.y + q * av.z; S[i * 3] = W / 2 + f * (x * ds.x + y * ds.y + q * ds.z) / d; S[i * 3 + 1] = H / 2 - f * (x * su.x + y * su.y + q * su.z) / d; S[i * 3 + 2] = d } return S }
  const riempi = (S, a, b, c, fa) => {
    const ax = S[a * 3], ay = S[a * 3 + 1], bx = S[b * 3], by = S[b * 3 + 1], cx = S[c * 3], cy = S[c * 3 + 1], ar = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
    if (!(Math.abs(ar) > 1e-9) || S[a * 3 + 2] < .05 || S[b * 3 + 2] < .05 || S[c * 3 + 2] < .05) return
    const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - .5)), x1 = Math.min(W - 1, Math.floor(Math.max(ax, bx, cx) - .5)), y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - .5)), y1 = Math.min(H - 1, Math.floor(Math.max(ay, by, cy) - .5))
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x + .5, Y = y + .5, u = ((bx - X) * (cy - Y) - (cx - X) * (by - Y)) / ar, v = ((cx - X) * (ay - Y) - (ax - X) * (cy - Y)) / ar, t = 1 - u - v; if (u < 0 || v < 0 || t < 0) continue; fa(y * W + x, u, v, t) }
  }
  for (const m of L) {
    const n = m.V.length / 3, S = P(m.V, n, []), I = m.I, fine = Math.min(I ? I.length : n, m.da + m.quanti), O = new Float32Array(n * 3), k = SOLE.dot(N)
    for (let i = 0; i < n; i++) { const d = (m.V[i * 3] * N.x + m.V[i * 3 + 1] * N.y + m.V[i * 3 + 2] * N.z) / k; for (let j = 0; j < 3; j++) O[i * 3 + j] = m.V[i * 3 + j] - SOLE.getComponent(j) * Math.max(0, d) }
    const T = P(O, n, []), V = m.V, fc = typeof m.c === 'function'
    for (let j = m.da; j < fine; j += 3) {
      const a = I ? I[j] : j, b = I ? I[j + 1] : j + 1, c = I ? I[j + 2] : j + 2
      const C = fc ? m.c(a) : m.c; if (!C) continue
      riempi(T, a, b, c, (q) => { ombra[q] = 1 })
      const ux = V[b * 3] - V[a * 3], uy = V[b * 3 + 1] - V[a * 3 + 1], uz = V[b * 3 + 2] - V[a * 3 + 2], vx = V[c * 3] - V[a * 3], vy = V[c * 3 + 1] - V[a * 3 + 1], vz = V[c * 3 + 2] - V[a * 3 + 2]
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz); if (!l) continue; nx /= l; ny /= l; nz /= l
      if (nx * (V[a * 3] - da.x) + ny * (V[a * 3 + 1] - da.y) + nz * (V[a * 3 + 2] - da.z) > 0) { nx = -nx; ny = -ny; nz = -nz }
      const luce = .34 + .16 * ny + .72 * Math.max(0, nx * SOLE.x + ny * SOLE.y + nz * SOLE.z)
      riempi(S, a, b, c, (q, u, v, t) => { const d = 1 / (u / S[a * 3 + 2] + v / S[b * 3 + 2] + t / S[c * 3 + 2]); if (d < z[q]) { z[q] = d; px[q * 3] = C[0] * luce; px[q * 3 + 1] = C[1] * luce; px[q * 3 + 2] = C[2] * luce } })
    }
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const q = y * W + x, X = (x + .5 - W / 2) / f, Y = (H / 2 - y - .5) / f, rx = av.x + ds.x * X + su.x * Y, ry = av.y + ds.y * X + su.y * Y, rz = av.z + ds.z * X + su.z * Y, s = rx * N.x + ry * N.y + rz * N.z, d = -(da.x * N.x + da.y * N.y + da.z * N.z) / s
    if (s < 0 && d > 0 && d < z[q]) {
      const gx = da.x + rx * d, gz = da.z + rz * d, riga = Math.min(Math.abs(gx * 2 - Math.round(gx * 2)), Math.abs(gz * 2 - Math.round(gz * 2))) / 2 < .006 + d * .0006, l = (ombra[q] ? .56 : .9) * (riga ? .86 : 1), sotto = z[q] < 1e8 && z[q] - d > .02
      px[q * 3] = l * .94; px[q * 3 + 1] = l * .97; px[q * 3 + 2] = l * 1.04; if (sotto) px[q * 3] = Math.min(1, l * 1.0)
    } else if (z[q] > 1e8) { const t = y / H; px[q * 3] = .50 + .22 * t; px[q * 3 + 1] = .66 + .16 * t; px[q * 3 + 2] = .86 + .06 * t }
  }
  const out = new Uint8Array(w * h * 3); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) { let s = 0; for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) s += px[((y * 2 + j) * W + x * 2 + i) * 3 + c]; out[(y * w + x) * 3 + c] = 255 * Math.min(1, s / 4) ** (1 / 1.25) }
  return out
}
const T = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0 }), crc = (b) => { let c = ~0; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0 }
export function png(file, px, w, h) {
  const r = Buffer.alloc((w * 3 + 1) * h); for (let y = 0; y < h; y++) Buffer.from(px.buffer, px.byteOffset + y * w * 3, w * 3).copy(r, y * (w * 3 + 1) + 1)
  const pezzo = (n, d) => { const b = Buffer.concat([Buffer.from(n), d]), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(crc(b)); return Buffer.concat([l, b, c]) }, H = Buffer.alloc(13); H.writeUInt32BE(w); H.writeUInt32BE(h, 4); H[8] = 8; H[9] = 2
  writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), pezzo('IHDR', H), pezzo('IDAT', deflateSync(r)), pezzo('IEND', Buffer.alloc(0))]))
}
export const rgb = (esa) => new Color(esa).toArray()
