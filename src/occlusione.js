// La luce che non arriva negli angoli degli edifici, calcolata fuori dalla pagina (fabbrica.worker.js): numeri e basta, niente three.
// Un vertice della base sono 13 numeri: posizione 3, normale 3, disegno 2, colore 4 (l'ultimo è la neve che ci si posa), strato 1.
export const PASSO = 13

/** Spezza i triangoli grandi (l'ombra sta sui vertici) e toglie i doppioni: { v, n, i }. Con `cielo` un lato si spezza solo dove l'ombra cambia
 *  davvero, da `lato` metri in su: un muro libero resta in due triangoli, sotto la gronda si infittisce. `muri` = metri fra due punti sulle pareti grandi:
 *  lì i triangoli lunghi fra una finestra e l'altra disegnavano spicchi chiari e scuri. */
export function infittisci(v, lato, cielo = null, soglia = 0.13, massimo = 2.4, muri = 0) {
  const buio = new Map(), chi = (x, y, z, a, b, c) => ((Math.round(x * 50) * 73856093) ^ (Math.round(y * 50) * 19349663) ^ (Math.round(z * 50) * 83492791)) * 8 + (a > 0.5 ? 1 : a < -0.5 ? 2 : b > 0.5 ? 3 : b < -0.5 ? 4 : c > 0 ? 5 : 6)
  const ombra = (x, y, z, a, b, c) => { const l = Math.hypot(a, b, c) || 1; a /= l; b /= l; c /= l; const k = chi(x, y, z, a, b, c); let o = buio.get(k); if (o === undefined) buio.set(k, (o = cielo(x, y, z, a, b, c))); return o }
  let parete = false
  const serve = (p, q, d) => { if (parete) return d > muri // l'ombra a metà del lato è diversa da quella che verrebbe fra i due capi?
    if (d <= lato) return false; if (!cielo) return true; if (d > massimo) return true
    const a = p * PASSO, b = q * PASSO, N = [V[a + 3] + V[b + 3], V[a + 4] + V[b + 4], V[a + 5] + V[b + 5]]
    return Math.abs(ombra(V[a], V[a + 1], V[a + 2], V[a + 3], V[a + 4], V[a + 5]) + ombra(V[b], V[b + 1], V[b + 2], V[b + 3], V[b + 4], V[b + 5]) - 2 * ombra((V[a] + V[b]) / 2, (V[a + 1] + V[b + 1]) / 2, (V[a + 2] + V[b + 2]) / 2, ...N)) > soglia
  }
  let n = v.length / PASSO, V = new Float32Array(Math.max(PASSO * 64, v.length * 2)); V.set(v); const idx = []
  const dist = (a, b) => Math.hypot(V[a * PASSO] - V[b * PASSO], V[a * PASSO + 1] - V[b * PASSO + 1], V[a * PASSO + 2] - V[b * PASSO + 2])
  const mezzo = (a, b) => { if ((n + 1) * PASSO > V.length) { const W = new Float32Array(V.length * 2); W.set(V); V = W } for (let k = 0; k < PASSO; k++) V[n * PASSO + k] = (V[a * PASSO + k] + V[b * PASSO + k]) / 2; return n++ }
  const spezza = (a, b, c, giro) => {
    let ab = dist(a, b), bc = dist(b, c), ca = dist(c, a); if (!serve(a, b, ab)) ab = 0; if (!serve(b, c, bc)) bc = 0; if (!serve(c, a, ca)) ca = 0; const L = Math.max(ab, bc, ca)
    if (!L || giro > 12) { idx.push(a, b, c); return }
    if (L !== ab) [a, b, c] = L === bc ? [b, c, a] : [c, a, b]
    const m = mezzo(a, b); spezza(a, m, c, giro + 1); spezza(m, b, c, giro + 1)
  }
  const grande = (i) => { // una parete: in piedi, più di mezzo metro quadro e larga almeno un palmo
    const a = i * PASSO, b = a + PASSO, c = b + PASSO, ux = V[b] - V[a], uy = V[b + 1] - V[a + 1], uz = V[b + 2] - V[a + 2], wx = V[c] - V[a], wy = V[c + 1] - V[a + 1], wz = V[c + 2] - V[a + 2], X = uy * wz - uz * wy, Y = uz * wx - ux * wz, Z = ux * wy - uy * wx, A = Math.hypot(X, Y, Z)
    return A > 1 && Math.abs(Y) < 0.2 * A && A / Math.max(dist(i, i + 1), dist(i + 1, i + 2), dist(i + 2, i)) > 0.25
  }
  for (let i = 0, q = n; i < q; i += 3) { parete = muri > 0 && grande(i); spezza(i, i + 1, i + 2, 0) }
  // doppioni: tabella aperta sui valori arrotondati
  let T = 1; while (T < idx.length * 1.6) T *= 2
  const tab = new Int32Array(T).fill(-1), nuovo = new Int32Array(n).fill(-1), Q = new Int32Array(n * PASSO), out = new Float32Array(n * PASSO); let m = 0
  for (let k = 0; k < n * PASSO; k++) Q[k] = Math.round(V[k] * 500)
  const I = new Uint32Array(idx.length)
  for (let k = 0; k < idx.length; k++) {
    const a = idx[k]; let r = nuovo[a]
    if (r < 0) {
      let h = 17; for (let j = 0; j < PASSO; j++) h = Math.imul(h ^ Q[a * PASSO + j], 0x01000193) ^ (h >>> 13)
      let p = (h >>> 0) & (T - 1)
      for (;;) { const s = tab[p]; if (s < 0) { tab[p] = a; r = m++; nuovo[a] = r; for (let j = 0; j < PASSO; j++) out[r * PASSO + j] = V[a * PASSO + j]; break } let pari = true; for (let j = 0; j < PASSO; j++) if (Q[s * PASSO + j] !== Q[a * PASSO + j]) { pari = false; break } if (pari) { r = nuovo[a] = nuovo[s]; break } p = (p + 1) & (T - 1) }
    }
    I[k] = r
  }
  return { v: out.subarray(0, m * PASSO), n: m, i: I }
}

const DIREZIONI = Array.from({ length: 11 }, (_, i) => { const y = 0.18 + 0.82 * (i + 0.5) / 11, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r] })
/** I voxel pieni di un edificio e, da un punto con la sua normale, quanto cielo si vede (0,34–1). */
export function volume(maglie, V, suolo) {
  const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]
  for (const { v } of maglie) for (let i = 0; i < v.length; i += PASSO) for (let k = 0; k < 3; k++) { if (v[i + k] < b[k]) b[k] = v[i + k]; if (v[i + k] > b[k + 3]) b[k + 3] = v[i + k] }
  const x0 = b[0] - 0.6, y0 = b[1] - 0.6, z0 = b[2] - 0.6, nx = Math.ceil((b[3] - x0 + 0.6) / V), ny = Math.ceil((b[4] - y0 + 0.6) / V), nz = Math.ceil((b[5] - z0 + 0.6) / V), pieni = new Uint8Array(Math.max(1, nx * ny * nz))
  const cella = (x, y, z) => { const i = Math.floor((x - x0) / V), j = Math.floor((y - y0) / V), k = Math.floor((z - z0) / V); return i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz ? -1 : (k * ny + j) * nx + i }
  for (const { v } of maglie) for (let a = 0; a < v.length; a += 3 * PASSO) {
    const p = a + PASSO, q = p + PASSO, ax = v[a], ay = v[a + 1], az = v[a + 2], bx = v[p] - ax, by = v[p + 1] - ay, bz = v[p + 2] - az, cx = v[q] - ax, cy = v[q + 1] - ay, cz = v[q + 2] - az
    const n = Math.min(90, Math.ceil(Math.max(Math.hypot(bx, by, bz), Math.hypot(cx, cy, cz)) / (V * 0.7)) || 1)
    for (let u = 0; u <= n; u++) for (let w = 0; w <= n - u; w++) { const k = cella(ax + (bx * u + cx * w) / n, ay + (by * u + cy * w) / n, az + (bz * u + cz * w) / n); if (k >= 0) pieni[k] = 1 }
  }
  const cielo = (x, y, z, nx_, ny_, nz_) => {
    // due assi di traverso alla normale
    let tx = ny_ * 0 - nz_ * 1, ty = 0, tz = nx_ * 1; if (Math.abs(ny_) >= 0.9) { tx = 0; ty = nz_; tz = -ny_ } const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l
    const sx = ny_ * tz - nz_ * ty, sy = nz_ * tx - nx_ * tz, sz = nx_ * ty - ny_ * tx; let chiuso = 0; const o = V * 0.58; x += nx_ * o; y += ny_ * o; z += nz_ * o
    for (const [dx, dy, dz] of DIREZIONI) {
      const ex = tx * dx + nx_ * dy + sx * dz, ey = ty * dx + ny_ * dy + sy * dz, ez = tz * dx + nz_ * dy + sz * dz
      for (let d = V * 1.75; d < 2.6; d += V * 1.085) { const Y = y + ey * d; if (Y < suolo) { chiuso += 1 - d / 3.2; break } const k = cella(x + ex * d, Y, z + ez * d); if (k >= 0 && pieni[k]) { chiuso += 1 - d / 3.2; break } }
    }
    return Math.max(0.34, 1 - 0.9 * chiuso / DIREZIONI.length)
  }
  return { cielo, box: b }
}
/** L'ombra di ogni vertice di una maglia. `morbido` = sulle pareti si fa la media con quattro punti attorno, a quei metri: i cubetti del volume non si contano più. */
export function ombreggia({ v, n }, cielo, morbido = 0) {
  const ao = new Uint8Array(n)
  for (let k = 0, i = 0; k < n; k++, i += PASSO) {
    const l = Math.hypot(v[i + 3], v[i + 4], v[i + 5]) || 1, a = v[i + 3] / l, b = v[i + 4] / l, c = v[i + 5] / l; let o = cielo(v[i], v[i + 1], v[i + 2], a, b, c)
    if (morbido && Math.abs(b) < 0.2) { o *= 2; for (const [s, t] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) o += cielo(v[i] + c * s * morbido, v[i + 1] + t * morbido, v[i + 2] - a * s * morbido, a, b, c); o /= 6 }
    ao[k] = Math.round(255 * o)
  }
  return ao
}
/** I tredici numeri di ogni vertice nei pochi byte che vanno alla scheda grafica. */
export function stringi({ v, n, i }, ao) {
  const p = new Float32Array(n * 3), u = new Float32Array(n * 2), nn = new Int8Array(n * 4), c = new Uint8Array(n * 4), s = new Uint8Array(n * 4), q = (x) => Math.max(0, Math.min(255, Math.round(x * 255)))
  for (let k = 0, a = 0; k < n; k++, a += PASSO) {
    p[k * 3] = v[a]; p[k * 3 + 1] = v[a + 1]; p[k * 3 + 2] = v[a + 2]; for (let j = 0; j < 3; j++) nn[k * 4 + j] = Math.max(-127, Math.min(127, Math.round(v[a + 3 + j] * 127)))
    u[k * 2] = v[a + 6]; u[k * 2 + 1] = v[a + 7]; for (let j = 0; j < 4; j++) c[k * 4 + j] = q(v[a + 8 + j]); s[k * 4] = v[a + 12]; s[k * 4 + 1] = ao ? ao[k] : 255
  }
  return { p, n: nn, u, c, s, i: n < 65536 ? new Uint16Array(i) : new Uint32Array(i) }
}
