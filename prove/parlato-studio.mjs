// Le teste vere del gioco disegnate da riga di comando, senza browser né scheda grafica: per guardare la bocca da vicino e per misurarla.
//   node prove/parlato-studio.mjs cartella [persona] [chiave della battuta]  → una striscia di fotogrammi della battuta, di fronte e di tre quarti
import * as THREE from 'three'
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { deflateSync } from 'node:zlib'
import { join } from 'node:path'
const argomenti = process.argv.splice(2); const { attore, modelli, cast } = await import('./volti-modello.mjs'); process.argv.push(...argomenti)
import { conBocca, MOSSE } from '../src/volti.js'
export { attore, modelli, cast, MOSSE }
const PELLE = {}
const pelle = (base) => PELLE[base] ??= execFileSync('ffmpeg', ['-loglevel', 'error', '-i', `public/atleti/${base}_tc.jpg`, '-vf', 'scale=1024:1024', '-f', 'rawvideo', '-pix_fmt', 'rgb24', 'pipe:1'], { maxBuffer: 1 << 26 })
/** La testa di chi gioca, montata come fa src/viso-mio.js. */
export function giocatore(base = 'tu') { const gruppo = new THREE.Group(), o = modelli[base].clone(); o.material = o.material.clone(); gruppo.add(o); return conBocca({ atleta: { gruppo } }, base) }
/** I vertici di una maglia coi pesi di adesso, nello spazio della testa. */
export function piegata(o) {
  const g = o.geometry, P = g.attributes.position, M = g.morphAttributes.position ?? [], w = o.morphTargetInfluences ?? [], V = Float32Array.from(P.array)
  for (let k = 0; k < M.length; k++) if (w[k]) { const A = M[k].array, q = w[k]; for (let i = 0; i < V.length; i++) V[i] += A[i] * q } return V
}
/** Disegna: 1 pelle, 2 occhi, 3 denti, 4 bocca, 5 lingua in `parte`. dist in metri, rot in radianti, mira = altezza inquadrata. */
export function disegna(teste, base, { W = 320, H = 320, rot = 0, su = 0, dist = 0.4, campo = 22, mira = 1.625, fuori = 1, colori = true } = {}) {
  const Z = new Float32Array(W * H).fill(-1e9), parte = new Uint8Array(W * H), pix = colori ? Buffer.alloc(W * H * 3, 24) : null, tex = colori ? pelle(base) : null, f = H / 2 / Math.tan(campo * Math.PI / 360), sx = Math.sin(rot), cx = Math.cos(rot), sy = Math.sin(su), cy = Math.cos(su)
  teste.forEach((o, j) => {
    if (o.material?.name === 'pelo' || j > 1 && o.name !== 'lingua') return
    const g = o.geometry, I = g.index.array, U = g.attributes.uv, C = g.attributes.color, V = piegata(o), n = V.length / 3, S = new Float32Array(n * 3), N = new Float32Array(n * 3), tipo = o.name === 'lingua' ? 5 : j
    for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ux = V[b] - V[a], uy = V[b + 1] - V[a + 1], uz = V[b + 2] - V[a + 2], vx = V[c] - V[a], vy = V[c + 1] - V[a + 1], vz = V[c + 2] - V[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; for (const k of [a, b, c]) { N[k] += nx; N[k + 1] += ny; N[k + 2] += nz } }
    for (let i = 0; i < n; i++) { const x = V[i * 3], y = V[i * 3 + 1] - mira, z = V[i * 3 + 2] - 0.1, X = x * cx - z * sx, z1 = z * cx + x * sx, Y = y * cy - z1 * sy, Zc = z1 * cy + y * sy, q = f / (dist - Zc); S[i * 3] = W / 2 + X * q; S[i * 3 + 1] = H / 2 - Y * q; S[i * 3 + 2] = Zc }
    for (let i = 0; i < I.length; i += 3) {
      const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, D = (S[b] - S[a]) * (S[c + 1] - S[a + 1]) - (S[b + 1] - S[a + 1]) * (S[c] - S[a]); if (!D || (!j && D > 0)) continue
      const x0 = Math.max(0, Math.ceil(Math.min(S[a], S[b], S[c]))), x1 = Math.min(W - 1, Math.max(S[a], S[b], S[c])), y0 = Math.max(0, Math.ceil(Math.min(S[a + 1], S[b + 1], S[c + 1]))), y1 = Math.min(H - 1, Math.max(S[a + 1], S[b + 1], S[c + 1]))
      for (let Y = y0; Y <= y1; Y++) for (let X = x0; X <= x1; X++) {
        const t = ((X - S[a]) * (S[c + 1] - S[a + 1]) - (Y - S[a + 1]) * (S[c] - S[a])) / D, r = ((Y - S[a + 1]) * (S[b] - S[a]) - (X - S[a]) * (S[b + 1] - S[a + 1])) / D, s = 1 - r - t; if (s < 0 || t < 0 || r < 0) continue
        const k = Y * W + X, z = S[a + 2] * s + S[b + 2] * t + S[c + 2] * r; if (z <= Z[k]) continue
        let u = 0, v = 0; if (U && !j) { u = (U.getX(I[i]) * s + U.getX(I[i + 1]) * t + U.getX(I[i + 2]) * r) * 1024; v = (U.getY(I[i]) * s + U.getY(I[i + 1]) * t + U.getY(I[i + 2]) * r) * 1024; if (u < 200.7 && v > 614) continue }
        Z[k] = z; const verde = C ? C.getY(I[i]) : 0; parte[k] = tipo === 5 ? 5 : j ? (C.getX(I[i]) + verde + C.getX(I[i + 1]) + C.getY(I[i + 1]) > 1.1 ? 3 : 4) : u > 205 && u < 370 && v > 825 ? 2 : 1
        if (!pix) continue
        let nx = N[a] * s + N[b] * t + N[c] * r, ny = N[a + 1] * s + N[b + 1] * t + N[c + 1] * r, nz = N[a + 2] * s + N[b + 2] * t + N[c + 2] * r; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; if (j && nz < 0) { nx = -nx; ny = -ny; nz = -nz }
        let luce = 0.34 + 0.62 * Math.max(0, 0.35 * nx + 0.6 * ny + 0.72 * nz) + 0.16 * Math.max(0, -ny); if (j) { const d = Math.min(1, Math.max(0, (V[a + 2] - 0.062) / 0.0595)), e = d * d * (3 - 2 * d); luce *= 0.05 + (0.42 + 0.44 * fuori - 0.05) * e * e }
        const o3 = (Math.min(1023, u | 0) + 1024 * Math.min(1023, v | 0)) * 3
        for (let ch = 0; ch < 3; ch++) { const alb = j ? [C.getX, C.getY, C.getZ][ch].call(C, I[i]) * s + [C.getX, C.getY, C.getZ][ch].call(C, I[i + 1]) * t + [C.getX, C.getY, C.getZ][ch].call(C, I[i + 2]) * r : (tex[o3 + ch] / 255) ** 2.2; pix[k * 3 + ch] = 255 * Math.min(1, alb * luce * 1.35) ** (1 / 2.2) }
      }
    }
  }); return { W, H, pix, parte }
}
const CRC = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n }), crc = (b) => { let c = -1; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0 }
export function png(file, W, H, pix) { const pezzo = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(8 + d.length + 4); o.writeUInt32BE(d.length); b.copy(o, 4); o.writeUInt32BE(crc(b), 8 + d.length); return o }, r = Buffer.alloc(H * (W * 3 + 1)); for (let y = 0; y < H; y++) pix.copy(r, y * (W * 3 + 1) + 1, y * W * 3, (y + 1) * W * 3); const h = Buffer.alloc(13); h.writeUInt32BE(W); h.writeUInt32BE(H, 4); h[8] = 8; h[9] = 2; writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), pezzo('IHDR', h), pezzo('IDAT', deflateSync(r)), pezzo('IEND', Buffer.alloc(0))])) }
/** Una griglia di immagini tutte uguali. */
export function foglio(file, L, colonne) { const { W, H } = L[0], R = Math.ceil(L.length / colonne), T = Buffer.alloc(W * colonne * H * R * 3); L.forEach((q, i) => { const X = i % colonne * W, Y = (i / colonne | 0) * H; for (let y = 0; y < H; y++) q.pix.copy(T, ((Y + y) * W * colonne + X) * 3, y * W * 3, (y + 1) * W * 3) }); png(file, W * colonne, H * R, T) }

if (process.argv[1]?.replaceAll('\\', '/').endsWith('/parlato-studio.mjs')) {
  const [dove = 'prove/uscite/parlato', chi = 'toni', testo = 'mbfv a e i o u l s sc'] = argomenti; mkdirSync(dove, { recursive: true })
  const { BoccaParla } = await import('../src/bocca-parla.js'), io = chi === 'bomba', teste = io ? giocatore('tu') : attore(chi), base = io ? 'tu' : cast[chi].base, b = new BoccaParla(teste, 3, io), v = new Float32Array(9)
  // le forme ferme, una per suono
  const { FORMA, forma } = await import('../src/visemi.js'), tutte = [...teste, b.lingua].filter(Boolean), L = []
  const ferma = (s) => forma([{ s, a: -1, b: 1, forte: 1 }], 0, FORMA())
  const nomi = '_paeioufslSrk'.split('')
  for (const rot of [0, 0.7]) for (const s of nomi) { v.fill(0); Object.assign(b.F, ferma(s)); b.arco = 0; b.chiude = 0; b.metti(v, {}, 1); L.push(disegna(tutte, base, { W: 220, H: 220, rot, dist: 0.4, campo: 15, mira: 1.612, fuori: b.uFuori.value })) }
  foglio(join(dove, `forme-${chi}.png`), L, nomi.length); console.log(join(dove, `forme-${chi}.png`), nomi.join(' '))
}
