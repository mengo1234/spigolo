// Una matita per guardare la stoffa senza browser: triangoli con profondità, luce di lato, png.
import { deflateSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'
export class Foglio {
  constructor(W, H) { this.W = W; this.H = H; this.img = new Uint8Array(W * H * 3).fill(238) }
  /** maglie: [{ pos, F, colore }]; giro in gradi attorno a y, centro nel mondo, alto = metri in verticale */
  disegna(x0, y0, w, h, maglie, giro, centro, alto) {
    const c = Math.cos(giro * Math.PI / 180), s = Math.sin(giro * Math.PI / 180), S = h / alto, z = new Float32Array(w * h).fill(-1e9)
    for (const { pos, F, colore } of maglie) {
      const n = pos.length / 3, N = new Float64Array(n * 3), q = new Float64Array(n * 3)
      for (let i = 0; i < n; i++) { const x = pos[i * 3] - centro[0], y = pos[i * 3 + 1] - centro[1], k = pos[i * 3 + 2] - centro[2]; q[i * 3] = (x * c - k * s) * S + w / 2; q[i * 3 + 1] = h / 2 - y * S; q[i * 3 + 2] = x * s + k * c }
      for (const [a, b, d] of F) { const u = [0, 1, 2].map((k) => pos[b * 3 + k] - pos[a * 3 + k]), t = [0, 1, 2].map((k) => pos[d * 3 + k] - pos[a * 3 + k]), m = [u[1] * t[2] - u[2] * t[1], u[2] * t[0] - u[0] * t[2], u[0] * t[1] - u[1] * t[0]]; for (const v of [a, b, d]) for (let k = 0; k < 3; k++) N[v * 3 + k] += m[k] }
      for (const [a, b, d] of F) {
        const x = [q[a * 3], q[b * 3], q[d * 3]], y = [q[a * 3 + 1], q[b * 3 + 1], q[d * 3 + 1]], ar = (x[1] - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (y[1] - y[0]); if (Math.abs(ar) < 1e-9) continue
        for (let py = Math.max(0, Math.ceil(Math.min(...y))); py <= Math.min(h - 1, Math.max(...y)); py++) for (let px = Math.max(0, Math.ceil(Math.min(...x))); px <= Math.min(w - 1, Math.max(...x)); px++) {
          const b1 = ((px - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (py - y[0])) / ar, b2 = ((x[1] - x[0]) * (py - y[0]) - (px - x[0]) * (y[1] - y[0])) / ar, b0 = 1 - b1 - b2; if (b0 < 0 || b1 < 0 || b2 < 0) continue
          const zz = b0 * q[a * 3 + 2] + b1 * q[b * 3 + 2] + b2 * q[d * 3 + 2], o = py * w + px; if (zz <= z[o]) continue; z[o] = zz
          const f = (k) => b0 * N[a * 3 + k] + b1 * N[b * 3 + k] + b2 * N[d * 3 + k]; let nx = f(0), ny = f(1), nz = f(2); const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l
          const X = nx * c - nz * s, Zz = nx * s + nz * c, dietro = ar > 0, L = dietro ? .16 : .16 + .84 * Math.max(0, X * -.62 + ny * .55 + Zz * .56), O = ((y0 + py) * this.W + x0 + px) * 3; for (let k = 0; k < 3; k++) this.img[O + k] = Math.min(255, (dietro ? 120 : colore[k]) * L)
        }
      }
    }
  }
  salva(file) { const { W, H, img } = this, crc = (b) => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 0xedb88320 : 0) } return ~c >>> 0 }, pezzo = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), e = Buffer.alloc(4); l.writeUInt32BE(d.length); e.writeUInt32BE(crc(b)); return Buffer.concat([l, b, e]) }, h = Buffer.alloc(13); h.writeUInt32BE(W); h.writeUInt32BE(H, 4); h[8] = 8; h[9] = 2; const r = Buffer.alloc(H * (W * 3 + 1)); for (let y = 0; y < H; y++) Buffer.from(img.buffer, y * W * 3, W * 3).copy(r, y * (W * 3 + 1) + 1); writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), pezzo('IHDR', h), pezzo('IDAT', deflateSync(r)), pezzo('IEND', Buffer.alloc(0))])) }
}
