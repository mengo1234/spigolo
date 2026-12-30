// Le foto della pelle compresse per la scheda grafica (BC7, modo 6): un byte a punto invece di quattro, con la stessa misura e senza macchie visibili.
// Si comprimono qui, a partire dal jpg: nel progetto non entrano file in più. Funzioni pure: le usano l'operaio (bc7.worker.js) e la prova (prove/bc7-conti.mjs).
const W4 = [0, 4, 9, 13, 17, 21, 26, 30, 34, 38, 43, 47, 51, 55, 60, 64]

/** px: RGBA a byte, w e h multipli di 4 (o 1, 2). Il quarto canale non conta: vale sempre pieno. Torna i blocchi da 16 byte. */
export function blocchi(px, w, h) {
  const bw = Math.max(1, w + 3 >> 2), bh = Math.max(1, h + 3 >> 2), out = new Uint8Array(bw * bh * 16), P = new Float32Array(48), I = new Uint8Array(16), E = new Uint8Array(6), F = new Uint8Array(6), J = new Uint8Array(16)
  /** Gli indici migliori fra due estremi: torna l'errore. e: sei numeri di 7 bit (l'ottavo è sempre 1, così il quarto canale è 255). */
  const prova = (e, idx) => {
    const a0 = e[0] * 2 + 1, a1 = e[1] * 2 + 1, a2 = e[2] * 2 + 1, d0 = e[3] * 2 + 1 - a0, d1 = e[4] * 2 + 1 - a1, d2 = e[5] * 2 + 1 - a2, q = d0 * d0 + d1 * d1 + d2 * d2; let err = 0
    for (let i = 0; i < 16; i++) { const r = P[i * 3] - a0, g = P[i * 3 + 1] - a1, b = P[i * 3 + 2] - a2; let k = q ? Math.round((r * d0 + g * d1 + b * d2) / q * 15) : 0; k = k < 0 ? 0 : k > 15 ? 15 : k; idx[i] = k; const t = W4[k] / 64, x = r - d0 * t, y = g - d1 * t, z = b - d2 * t; err += x * x + y * y + z * z }
    return err
  }
  const sette = (x) => { const v = Math.round((x - 1) / 2); return v < 0 ? 0 : v > 127 ? 127 : v }
  for (let by = 0; by < bh; by++) for (let bx = 0; bx < bw; bx++) {
    let mr = 0, mg = 0, mb = 0
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const o = (Math.min(h - 1, by * 4 + y) * w + Math.min(w - 1, bx * 4 + x)) * 4, i = (y * 4 + x) * 3; mr += P[i] = px[o]; mg += P[i + 1] = px[o + 1]; mb += P[i + 2] = px[o + 2] }
    mr /= 16; mg /= 16; mb /= 16; let rr = 0, rg = 0, rb = 0, gg = 0, gb = 0, bb = 0
    for (let i = 0; i < 48; i += 3) { const r = P[i] - mr, g = P[i + 1] - mg, b = P[i + 2] - mb; rr += r * r; rg += r * g; rb += r * b; gg += g * g; gb += g * b; bb += b * b }
    // la riga che passa meglio fra i sedici colori
    let x = rr + 1e-3, y = rg + rg + gg + 1e-3, z = rb + bb + 1e-3; for (let k = 0; k < 5; k++) { const a = rr * x + rg * y + rb * z, b = rg * x + gg * y + gb * z, c = rb * x + gb * y + bb * z, l = Math.hypot(a, b, c); if (l < 1e-6) break; x = a / l; y = b / l; z = c / l }
    { const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l } let lo = 1e9, hi = -1e9; for (let i = 0; i < 48; i += 3) { const t = (P[i] - mr) * x + (P[i + 1] - mg) * y + (P[i + 2] - mb) * z; if (t < lo) lo = t; if (t > hi) hi = t }
    E[0] = sette(mr + x * lo); E[1] = sette(mg + y * lo); E[2] = sette(mb + z * lo); E[3] = sette(mr + x * hi); E[4] = sette(mg + y * hi); E[5] = sette(mb + z * hi); let err = prova(E, I)
    // poi gli estremi che con quegli indici sbagliano di meno
    for (let giro = 0; giro < 2 && err > 6; giro++) {
      let aa = 0, ab = 0, cc = 0; const A = [0, 0, 0], B = [0, 0, 0]; for (let i = 0; i < 16; i++) { const t = W4[I[i]] / 64, s = 1 - t; aa += s * s; ab += s * t; cc += t * t; for (let k = 0; k < 3; k++) { A[k] += s * P[i * 3 + k]; B[k] += t * P[i * 3 + k] } }
      const det = aa * cc - ab * ab; if (Math.abs(det) < 1e-4) break; for (let k = 0; k < 3; k++) { F[k] = sette((A[k] * cc - B[k] * ab) / det); F[k + 3] = sette((B[k] * aa - A[k] * ab) / det) }
      const e2 = prova(F, J); if (e2 >= err) break; err = e2; E.set(F); I.set(J)
    }
    if (I[0] > 7) { for (let k = 0; k < 3; k++) { const t = E[k]; E[k] = E[k + 3]; E[k + 3] = t } for (let i = 0; i < 16; i++) I[i] = 15 - I[i] } // il primo indice ha solo tre bit
    let o = (by * bw + bx) * 16, bit = 0, acc = 0; const metti = (v, n) => { acc += v * 2 ** bit; bit += n; while (bit >= 8) { out[o++] = acc % 256; acc = Math.floor(acc / 256); bit -= 8 } }
    metti(64, 7); for (let k = 0; k < 3; k++) { metti(E[k], 7); metti(E[k + 3], 7) } metti(127, 7); metti(127, 7); metti(1, 1); metti(1, 1); metti(I[0], 3); for (let i = 1; i < 16; i++) metti(I[i], 4)
  }
  return out
}

/** Metà misura. che: 'colore' fa la media nella luce e non nei numeri, 'rilievo' rifà le normali lunghe uno. */
export function meta(px, w, h, che) {
  const W = Math.max(1, w >> 1), H = Math.max(1, h >> 1), q = new Uint8Array(W * H * 4)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = (Math.min(h - 1, y * 2) * w + Math.min(w - 1, x * 2)) * 4, b = (Math.min(h - 1, y * 2) * w + Math.min(w - 1, x * 2 + 1)) * 4, c = (Math.min(h - 1, y * 2 + 1) * w + Math.min(w - 1, x * 2)) * 4, d = (Math.min(h - 1, y * 2 + 1) * w + Math.min(w - 1, x * 2 + 1)) * 4, o = (y * W + x) * 4
    if (che === 'colore') for (let k = 0; k < 3; k++) q[o + k] = Math.sqrt((px[a + k] ** 2 + px[b + k] ** 2 + px[c + k] ** 2 + px[d + k] ** 2) / 4) + .5
    else { const X = px[a] + px[b] + px[c] + px[d] - 510, Y = px[a + 1] + px[b + 1] + px[c + 1] + px[d + 1] - 510, Z = px[a + 2] + px[b + 2] + px[c + 2] + px[d + 2] - 510, l = Math.hypot(X, Y, Z) || 1; q[o] = X / l * 127.5 + 128; q[o + 1] = Y / l * 127.5 + 128; q[o + 2] = Z / l * 127.5 + 128 } q[o + 3] = 255 }
  return { px: q, w: W, h: H }
}
/** Tutte le misure, dalla piena a un punto. */
export function comprimi(px, w, h, che) { const M = []; for (;;) { M.push({ data: blocchi(px, w, h), width: w, height: h }); if (w === 1 && h === 1) return M; ({ px, w, h } = meta(px, w, h, che)) } }
/** Per la prova: torna i colori. */
export function apri(data, w, h) {
  const bw = w + 3 >> 2, q = new Uint8Array(w * h * 4); for (let b = 0; b < data.length / 16; b++) { let v = 0n; for (let i = 15; i >= 0; i--) v = v << 8n | BigInt(data[b * 16 + i]); const leggi = (n) => { const r = Number(v & (1n << BigInt(n)) - 1n); v >>= BigInt(n); return r }
    if (leggi(7) !== 64) throw new Error('non è il modo 6'); const E = Array.from({ length: 8 }, () => leggi(7)), p = [leggi(1), leggi(1)]; for (let i = 0; i < 16; i++) { const k = W4[leggi(i ? 4 : 3)], x = b % bw * 4 + i % 4, y = Math.floor(b / bw) * 4 + (i >> 2); if (x < w && y < h) for (let c = 0; c < 4; c++) q[(y * w + x) * 4 + c] = (64 - k) * (E[c * 2] * 2 + p[0]) + k * (E[c * 2 + 1] * 2 + p[1]) + 32 >> 6 } }
  return q
}
