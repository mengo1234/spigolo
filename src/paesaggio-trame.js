// Le trame del paesaggio, disegnate da noi all'avvio (si ripetono senza cuciture): roccia, rumore e chiome viste da lontano.
import * as THREE from 'three'
import { nitida } from './aspetto.js'

const caso = (i, j, s) => { const n = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n) }
/** Rumore che si ripete ogni (px, py) celle; u e v vanno da 0 a 1. */
function reticolo(px, py, seme) {
  const g = new Float32Array(px * py); for (let j = 0; j < py; j++) for (let i = 0; i < px; i++) g[j * px + i] = caso(i, j, seme)
  return (u, v) => {
    const x = ((u % 1) + 1) % 1 * px, y = ((v % 1) + 1) % 1 * py, i = x | 0, j = y | 0, a = x - i, b = y - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b), i1 = (i + 1) % px, j1 = (j + 1) % py
    return (g[j * px + i] * (1 - s) + g[j * px + i1] * s) * (1 - t) + (g[j1 * px + i] * (1 - s) + g[j1 * px + i1] * s) * t
  }
}
const frattale = (px, py, seme, giri) => {
  const R = Array.from({ length: giri }, (_, k) => reticolo(px << k, py << k, seme + k * 13))
  return (u, v) => { let s = 0, a = 0.5, n = 0; for (const r of R) { s += a * r(u, v); n += a; a *= 0.55 } return s / n }
}
function trama(n, dati) {
  const t = new THREE.DataTexture(dati, n, n, THREE.RGBAFormat)
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; nitida(t); t.needsUpdate = true
  return t
}
const b8 = (x) => Math.max(0, Math.min(255, Math.round(x * 255)))

/** R: chiaro/scuro della pietra · G, B: pendenza della superficie (rilievo finto) · A: dove si ferma la neve (cenge e canalini). */
export function tramaRoccia(n = 512) {
  // blocchi: celle di Voronoi schiacciate (strati orizzontali) con fessure fra l'una e l'altra
  const GX = 7, GY = 12, semi = []
  for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) semi.push([i + 0.15 + 0.7 * caso(i, j, 1), j + 0.15 + 0.7 * caso(i, j, 2), caso(i, j, 3), (caso(i, j, 4) - 0.5) * 1.2, (caso(i, j, 5) - 0.5) * 1.6])
  const piega = frattale(4, 4, 21, 3), piega2 = frattale(4, 4, 57, 3), grana = frattale(24, 24, 5, 4), crepe = frattale(11, 4, 9, 4), macchie = frattale(5, 7, 31, 4)
  const h = new Float32Array(n * n), tono = new Float32Array(n * n), fessura = new Float32Array(n * n)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n, v = y / n, X = u * GX + (piega(u, v) - 0.5) * 2.4, Y = v * GY + (piega2(u, v) - 0.5) * 2.2, I = Math.floor(X), J = Math.floor(Y)
    let d1 = 1e9, d2 = 1e9, c = null, cx = 0, cy = 0
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const i = I + a, j = J + b, s = semi[(((j % GY) + GY) % GY) * GX + (((i % GX) + GX) % GX)], dx = X - (s[0] + i - (((i % GX) + GX) % GX)), dy = (Y - (s[1] + j - (((j % GY) + GY) % GY))) * 1.25, d = dx * dx + dy * dy
      if (d < d1) { d2 = d1; d1 = d; c = s; cx = dx; cy = dy } else if (d < d2) d2 = d
    }
    const bordo = Math.min(1, (Math.sqrt(d2) - Math.sqrt(d1)) * 3.2), r = 1 - Math.abs(crepe(u, v) * 2 - 1), crepa = Math.max(0, (r - 0.86) / 0.14), k = y * n + x
    h[k] = 0.55 * (c[2] + c[3] * cx * 0.5 + c[4] * cy * 0.5) * Math.min(1, bordo * 1.6) + 0.2 * bordo + 0.32 * grana(u, v) - 0.22 * crepa
    fessura[k] = Math.max(1 - bordo, crepa); tono[k] = 0.52 + (c[2] - 0.5) * 0.26 + (grana(u, v) - 0.5) * 0.38 + (macchie(u, v) - 0.5) * 0.45 - 0.17 * fessura[k]
  }
  const d = new Uint8Array(n * n * 4), neve = frattale(5, 9, 77, 4)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const k = y * n + x, a = h[y * n + ((x + n - 2) % n)], b = h[y * n + ((x + 2) % n)], c = h[((y + n - 2) % n) * n + x], e = h[((y + 2) % n) * n + x]
    // v cresce verso l'alto: dove salendo la roccia rientra (h cala) c'è un gradino su cui la neve si posa
    const cengia = Math.max(0, (c - e) * 2.6), u = x / n, v = y / n
    d[k * 4] = b8(tono[k]); d[k * 4 + 1] = b8(0.5 + (a - b) * 1.1); d[k * 4 + 2] = b8(0.5 + (c - e) * 1.1); d[k * 4 + 3] = b8(0.5 + (neve(u, v) - 0.5) * 1.5 + Math.min(0.32, cengia) + fessura[k] * 0.16 - 0.06)
  }
  return trama(n, d)
}

/** Quattro rumori morbidi indipendenti (R, G, B, A). */
export function tramaRumore(n = 256) {
  const F = [frattale(8, 8, 101, 4), frattale(8, 8, 202, 4), frattale(16, 16, 303, 3), frattale(32, 32, 404, 3)], d = new Uint8Array(n * n * 4)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let c = 0; c < 4; c++) d[(y * n + x) * 4 + c] = b8((F[c](x / n, y / n) - 0.5) * 1.5 + 0.5)
  return trama(n, d)
}

/** Le file di abeti lontane: quattro disegni affiancati (tre file piene e un gruppetto). R luce, G neve sui rami, B verso (0 sinistra, 1 destra), A sagoma. */
export function tramaFilari(L = 512) {
  const w = L / 4, h = L / 4, d = new Uint8Array(L * h * 4)
  for (let v = 0; v < 4; v++) {
    const alberi = [], n = v < 3 ? 9 : 4
    for (let k = 0; k < n; k++) { const f = k % 2, x = v < 3 ? (k + 0.5 + 0.8 * (caso(k, v, 3) - 0.5)) / n : 0.2 + 0.19 * k + 0.06 * caso(k, v, 3); alberi.push([x, 0.46 + 0.52 * caso(k, v, 5 + (v === 3)), (v < 3 ? 0.085 : 0.15) * (0.75 + 0.5 * caso(k, v, 8)), f, 0.75 + 0.5 * caso(k, v, 9)]) }
    alberi.sort((a, b) => a[3] - b[3]) // prima quelli dietro
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const X = (x + 0.5) / w, Y = (y + 0.5) / h, o = (y * L + v * w + x) * 4; let c = null, u = 0, giu = 0
      for (const a of alberi) {
        const t = Y / a[1]; if (t >= 1) continue
        const palchi = t * 13 + a[0] * 7, dente = palchi - Math.floor(palchi), largo = a[2] * (0.45 + 0.55 * a[1]) * Math.pow(1 - t, 0.85) * (1.12 - 0.42 * dente) + 0.004, e = (X - a[0]) / largo // i rami scendono a palchi
        if (Math.abs(e) < 1) { c = a; u = e; giu = dente }
      }
      const pieno = v < 3 && Y < 0.2 + 0.16 * caso(x >> 2, v, 4) // fra un tronco e l'altro si vede altro bosco, scuro
      if (c) {
        const t = Y / c[1], g = caso(x, y, v); d[o] = b8((0.26 + 0.6 * Math.min(1, t * 1.15)) * c[4] * (0.62 + 0.5 * (1 - giu)) * (0.75 + 0.5 * g)); d[o + 1] = b8((giu < 0.42 ? 0.9 : 0.15) * (0.4 + 0.9 * caso(x >> 1, y >> 1, 12)) * (0.6 + 0.4 * t)); d[o + 2] = b8(0.5 + 0.5 * u); d[o + 3] = 255
      } else { d[o] = pieno ? 42 : 60; d[o + 1] = 0; d[o + 2] = 128; d[o + 3] = pieno ? 255 : 0 }
    }
  }
  const t = new THREE.DataTexture(d, L, h, THREE.RGBAFormat); t.wrapS = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; nitida(t); t.needsUpdate = true
  return t
}

/** Il bosco visto da lontano: R quanto si è dentro una chioma, G il lato al sole. Un riquadro = 128 m, 16 abeti per lato. */
export function tramaChiome(n = 256) {
  const G = 16, d = new Uint8Array(n * n * 4)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const X = x / n * G, Y = y / n * G, I = Math.floor(X), J = Math.floor(Y); let m = 0, sole = 0.5
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const i = I + a, j = J + b, ii = (i + G) % G, jj = (j + G) % G, cx = i + 0.15 + 0.7 * caso(ii, jj, 7), cy = j + 0.15 + 0.7 * caso(ii, jj, 8), r = 0.55 + 0.45 * caso(ii, jj, 9), dx = (X - cx) / r, dy = (Y - cy) / r, v = 1 - Math.hypot(dx, dy)
      if (v > m) { m = v; sole = 0.5 - dx * 0.45 + dy * 0.45 } // il sole viene da sud-ovest (x negativa, z positiva)
    }
    const k = (y * n + x) * 4; d[k] = b8(m); d[k + 1] = b8(sole); d[k + 2] = 0; d[k + 3] = 255
  }
  return trama(n, d)
}
