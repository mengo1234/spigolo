// Quanto cielo vede ogni punto di un edificio, calcolato fuori dal filo principale. Entrano i pezzi (vertici e posizione),
// escono gli stessi pezzi con la maglia più fitta e un numero in più per vertice: `ao`.
import { magrezza, perOmbra, pronta, TELEFONO } from './magrezza.js'
const LATO = 0.7
const DIREZIONI = Array.from({ length: 11 }, (_, i) => { const y = 0.18 + 0.82 * (i + 0.5) / 11, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r] })

/** Il pezzo in numeri sciolti: una riga per vertice con tutti i suoi attributi, più posizione e normale nell'edificio. */
function righe({ a, indice, m }) {
  const larga = a.reduce((x, q) => x + q.passo, 0), dove = {}; let o = 0; for (const q of a) { dove[q.nome] = o; o += q.passo }
  const n = a.find((q) => q.nome === 'position').v.length / 3, V0 = []
  for (let i = 0; i < n; i++) { const r = new Float64Array(larga); let k = 0; for (const q of a) for (let j = 0; j < q.passo; j++) r[k++] = q.v[i * q.passo + j]; V0.push(r) }
  // le normali con la matrice dei cofattori: va bene anche se il pezzo è scalato
  const c = [m[5] * m[10] - m[6] * m[9], m[6] * m[8] - m[4] * m[10], m[4] * m[9] - m[5] * m[8], m[2] * m[9] - m[1] * m[10], m[0] * m[10] - m[2] * m[8], m[1] * m[8] - m[0] * m[9], m[1] * m[6] - m[2] * m[5], m[2] * m[4] - m[0] * m[6], m[0] * m[5] - m[1] * m[4]]
  const ip = dove.position, iN = dove.normal
  return {
    larga, ordine: indice ?? Uint32Array.from({ length: n }, (_, i) => i), V0,
    mondo(r) { const x = r[ip], y = r[ip + 1], z = r[ip + 2], u = r[iN], v = r[iN + 1], w = r[iN + 2], q = [0, 0, 0, 0, 0, 0]; let l = 0; for (let k = 0; k < 3; k++) { q[k] = m[k] * x + m[4 + k] * y + m[8 + k] * z + m[12 + k]; q[3 + k] = c[k] * u + c[3 + k] * v + c[6 + k] * w; l += q[3 + k] ** 2 } l = Math.sqrt(l) || 1; q[3] /= l; q[4] /= l; q[5] /= l; return q },
  }
}
const meta = (a, b) => a.map((x, k) => (x + b[k]) / 2)
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])

/** Toglie i vertici doppi e li scrive in pochi byte: metà memoria sul telefono. */
function stringi(forma, fuori, ao) {
  const noti = new Map(), primi = [], idx = new Uint32Array(fuori.length)
  fuori.forEach((q, i) => { let k = Math.round(ao[i] * 100) + ''; for (const x of q) k += ',' + Math.round(x * 500); let n = noti.get(k); if (n === undefined) { noti.set(k, (n = primi.length)); primi.push(i) } idx[i] = n })
  const TIPI = { normal: [Int8Array, 127, 4], color: [Uint8Array, 255, 4], mat: [Uint8Array, 255, 4], fibra: [Int8Array, 127, 4], bordo: [Uint16Array, 65535 / 64, 4] }, n = primi.length; let o = 0
  const vertici = forma.map(({ nome, passo }) => {
    const [T, m, s] = TIPI[nome] ?? [Float32Array, 1, passo], v = new T(n * s)
    primi.forEach((i, q) => { for (let j = 0; j < s; j++) { const x = j < passo ? fuori[i][o + j] : nome === 'color' ? 1 : 0; v[q * s + j] = m === 1 ? x : nome === 'bordo' ? Math.round(Math.max(0, Math.min(64, x)) * m) : Math.round(Math.max(-1, Math.min(1, x)) * m) } })
    o += passo; return { nome, passo: s, v, norma: m !== 1 }
  })
  vertici.push({ nome: 'ao', passo: 1, v: Float32Array.from(primi, (i) => ao[i]) })
  return { vertici, indice: n < 65535 ? Uint16Array.from(idx) : idx }
}

function calcola(pezzi, suolo, V = 0.24) {
  const R = pezzi.map(righe), box = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]
  for (const r of R) { r.W = r.V0.map(r.mondo); for (const w of r.W) for (let k = 0; k < 3; k++) { if (w[k] < box[k]) box[k] = w[k]; if (w[k] > box[3 + k]) box[3 + k] = w[k] } }
  const x0 = box[0] - 0.6, y0 = box[1] - 0.6, z0 = box[2] - 0.6, nx = Math.ceil((box[3] + 0.6 - x0) / V), ny = Math.ceil((box[4] + 0.6 - y0) / V), nz = Math.ceil((box[5] + 0.6 - z0) / V)
  const pieni = new Uint8Array(nx * ny * nz)
  const cella = (x, y, z) => { const i = Math.floor((x - x0) / V), j = Math.floor((y - y0) / V), k = Math.floor((z - z0) / V); return i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz ? -1 : (k * ny + j) * nx + i }
  for (const { W, ordine } of R) for (let i = 0; i < ordine.length; i += 3) {
    const [ax, ay, az] = W[ordine[i]], B = W[ordine[i + 1]], C = W[ordine[i + 2]], bx = B[0] - ax, by = B[1] - ay, bz = B[2] - az, cx = C[0] - ax, cy = C[1] - ay, cz = C[2] - az
    const q = Math.min(160, Math.ceil(Math.max(Math.hypot(bx, by, bz), Math.hypot(cx, cy, cz)) / (V * 0.7)) || 1)
    for (let u = 0; u <= q; u++) for (let v = 0; v <= q - u; v++) { const k = cella(ax + (bx * u + cx * v) / q, ay + (by * u + cy * v) / q, az + (bz * u + cz * v) / q); if (k >= 0) pieni[k] = 1 }
  }
  const noti = new Map()
  const cielo = ([x, y, z, nX, nY, nZ]) => {
    const chiave = `${Math.round(x * 12)},${Math.round(y * 12)},${Math.round(z * 12)},${Math.round(nX * 1.5)},${Math.round(nY * 1.5)},${Math.round(nZ * 1.5)}`
    let v = noti.get(chiave); if (v !== undefined) return v
    // due assi di traverso alla normale
    let tx, ty, tz; if (Math.abs(nY) < 0.9) { tx = nZ; ty = 0; tz = -nX } else { tx = 0; ty = -nZ; tz = nY }
    const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l
    const sx = nY * tz - nZ * ty, sy = nZ * tx - nX * tz, sz = nX * ty - nY * tx
    let chiuso = 0
    for (const [dx, dy, dz] of DIREZIONI) {
      const ex = tx * dx + nX * dy + sx * dz, ey = ty * dx + nY * dy + sy * dz, ez = tz * dx + nZ * dy + sz * dz
      for (let d = V * 1.75; d < 2.6; d += V * 1.085) {
        const o = V * 0.58, Y = y + nY * o + ey * d, k = cella(x + nX * o + ex * d, Y, z + nZ * o + ez * d)
        if (Y < suolo || (k >= 0 && pieni[k])) { chiuso += 1 - d / 3.2; break }
      }
    }
    v = Math.max(0.34, 1 - 0.9 * chiuso / DIREZIONI.length); noti.set(chiave, v); return v
  }
  return R.map((r, k) => {
    const fuori = [], ao = [], lato = Math.max(LATO, pezzi[k].lato ?? 0)
    // si spezza solo dove l'ombra cambia: su una parete liscia restano pochi triangoli grandi
    const spezza = (A, B, C, giro) => {
      const ab = dist(A.w, B.w), bc = dist(B.w, C.w), ca = dist(C.w, A.w), L = Math.max(ab, bc, ca)
      if (L > lato && giro < 11) {
        if (L !== ab) [A, B, C] = L === bc ? [B, C, A] : [C, A, B]
        const M = { r: meta(A.r, B.r), w: meta(A.w, B.w) }; M.o = cielo(M.w)
        let cambia = L > 6 || Math.abs(M.o - (A.o + B.o) / 2) > 0.08
        if (!cambia) { const G = A.w.map((x, i) => (x + B.w[i] + C.w[i]) / 3); cambia = Math.abs(cielo(G) - (A.o + B.o + C.o) / 3) > 0.08 }
        if (cambia) { spezza(A, M, C, giro + 1); spezza(M, B, C, giro + 1); return }
      }
      fuori.push(A.r, B.r, C.r); ao.push(A.o, B.o, C.o)
    }
    const P = r.V0.map((q, i) => ({ r: q, w: r.W[i], o: cielo(r.W[i]) }))
    for (let i = 0; i < r.ordine.length; i += 3) spezza(P[r.ordine[i]], P[r.ordine[i + 1]], P[r.ordine[i + 2]], 0)
    return stringi(pezzi[k].a, fuori, ao)
  })
}

/** Gli elenchi corti per quando si vede da lontano (src/magri.js). */
function magra(q) {
  const di = (nome) => q.vertici.find((a) => a.nome === nome), tinta = (nome, peso) => { const a = di(nome); return a ? [[a.v, a.passo, Math.min(a.passo, 4), a.norma ? (a.v instanceof Int8Array ? 127 : 255) : 1, peso]] : [] }
  q.magri = magrezza(di('position').v, [...tinta('normal', 0.2), ...tinta('color', 0.3), ...tinta('mat', 0.5)], q.indice); if (TELEFONO) q.ombra = perOmbra(di('position').v, q.indice); return q
}
onmessage = async ({ data }) => { const pezzi = calcola(data.pezzi, data.suolo, data.voxel); await pronta.catch(() => {}); try { pezzi.forEach(magra) } catch { /* senza elenchi corti si disegna sempre intero */ } postMessage({ id: data.id, pezzi }, pezzi.flatMap((q) => [...q.vertici.map((a) => a.v.buffer), q.indice.buffer, ...(q.magri ?? []).map((m) => m[1].buffer), ...(q.ombra ? [q.ombra.buffer] : [])])) }
