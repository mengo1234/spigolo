// Dove può andare chi cammina: pavimenti, gradini, muri e ringhiere sono i triangoli veri degli edifici attorno, non piante disegnate a parte.
// Una finestra di pochi metri segue chi cammina e si prepara un po' per fotogramma; finché non è pronta valgono i muri di sempre.
//   piano(x, z, y)  → { y, di } il pavimento più alto su cui da y si riesce a salire, o null
//   spingi(p, y)    → porta p = { x, z } fuori da muri e ringhiere
//   nastro(x, z, y) → la scala mobile sotto i piedi: { y, vx, vz }
import * as THREE from 'three'
import { RAMPE, LATO as MEZZA, N, PEDATA, Z0, quotaScala } from './scala-mobile.js'
import { SCALA } from './tettoia-valle.js'
import { ferme } from './appoggi.js'

export const ALZATA = 0.42, RAGGIO = 0.25 // il gradino più alto che si sale senza saltare; quanto è largo chi cammina
const CASELLA = 0.5, FINESTRA = 8.5, SPOSTA = 3, RITMO = 0.5 / Math.hypot((6.2 - 0.24) / (N - 6), PEDATA), ALTEZZE = [0.68, 1.08, 1.5]
const limita = (v, a, b) => Math.min(b, Math.max(a, v)), chiave = (i, j) => i * 100003 + j

/** Il punto del triangolo (T da o) più vicino a (x, y, z). */
const P = [0, 0, 0]
function vicino(T, o, x, y, z) {
  const ax = T[o], ay = T[o + 1], az = T[o + 2], ux = T[o + 3] - ax, uy = T[o + 4] - ay, uz = T[o + 5] - az, vx = T[o + 6] - ax, vy = T[o + 7] - ay, vz = T[o + 8] - az, px = x - ax, py = y - ay, pz = z - az
  const d1 = ux * px + uy * py + uz * pz, d2 = vx * px + vy * py + vz * pz, metti = (s, t) => { P[0] = ax + ux * s + vx * t; P[1] = ay + uy * s + vy * t; P[2] = az + uz * s + vz * t; return P }
  if (d1 <= 0 && d2 <= 0) return metti(0, 0); const uu = ux * ux + uy * uy + uz * uz, uv = ux * vx + uy * vy + uz * vz, vv = vx * vx + vy * vy + vz * vz, d3 = d1 - uu, d4 = d2 - uv; if (d3 >= 0 && d4 <= d3) return metti(1, 0)
  const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) return metti(d1 / (d1 - d3), 0); const d5 = d1 - uv, d6 = d2 - vv; if (d6 >= 0 && d5 <= d6) return metti(0, 1)
  const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) return metti(0, d2 / (d2 - d6)); const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + d5 - d6); return metti(1 - w, w) }
  const k = 1 / (va + vb + vc); return metti(vb * k, vc * k)
}

export class Calpestio {
  constructor(mondo) { this.M = mondo; this.ora = null; this.dopo = null; this.esito = { y: 0, di: '' }; this.moto = { y: 0, vx: 0, vz: 0 } }
  get pronto() { return !!this.ora }
  /** Gli edifici montati la cui sagoma arriva fin qui, o null se ce n'è uno ancora da montare. */
  attorno(x, z) {
    const M = this.M, L = []
    for (const c of M.case ?? []) if (Math.hypot(c.p[0] - x, c.p[1] - z) < 60) { if (!c.o) return null; L.push(c.o.children[0]) }
    for (const q of M.paese?.quartiere?.lista ?? []) if (Math.hypot(q.x - x, q.z - z) - q.r < FINESTRA + 4) { if (!q.pronto) return null; L.push(q.G) }
    for (const q of M.festa?.posti ?? []) if (q.casaPedana && Math.hypot(q.x - x, q.z - z) < 26) L.push(q.casaPedana)
    for (const R of M.krampus?.children ?? []) if (Math.hypot(R.position.x - x, R.position.z - z) < 45) L.push(R)
    for (const o of M.stazioni ?? []) if (Math.hypot(o.position.x - x, o.position.z - z) < 60) L.push(o)
    return L
  }
  maglie(R) { if (R.userData.terra) return ferme(R); const L = []; R.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && o.geometry.attributes.position && !o.material?.transparent && !o.userData.senzaUrto && !o.morphTargetInfluences) L.push(o) }); return L }
  *raccogli(L, x, z, y) {
    const F = [], di = [], da = [], celle = new Map(), v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], S = new THREE.Sphere(); let n = 0, conta = 0
    for (const R of L) { R.updateWorldMatrix(true, false); for (const o of this.maglie(R)) {
      if (o.morphTargetInfluences) continue; o.updateMatrix(); if (o.parent !== R) o.parent.updateWorldMatrix(true, false); const m = o.parent.matrixWorld.clone().multiply(o.matrix), G = o.geometry; if (!G.boundingSphere) G.computeBoundingSphere(); S.copy(G.boundingSphere).applyMatrix4(m); if (Math.hypot(S.center.x - x, S.center.z - z) > S.radius + FINESTRA) continue
      const A = G.attributes.position, I = (G.userData.vero ? G.index.array.subarray(0, G.userData.vero) : G.index?.array) ?? (G.userData.fila ??= Uint32Array.from({ length: A.count }, (_, i) => i)), che = /legno|asse|assi/.test(o.userData.tipo ?? '') ? 'legno' : /metallo|lamiera|ferro|lucido/.test(o.userData.tipo ?? '') ? 'metallo' : 'pietra'
      for (let i = 0; i < I.length; i += 3) {
        if (++conta % 500 === 0) yield; const a = I[i], b = I[i + 1], c = I[i + 2]; if (a === b || b === c) continue
        v[0].fromBufferAttribute(A, a).applyMatrix4(m); v[1].fromBufferAttribute(A, b).applyMatrix4(m); v[2].fromBufferAttribute(A, c).applyMatrix4(m)
        const x0 = Math.min(v[0].x, v[1].x, v[2].x), x1 = Math.max(v[0].x, v[1].x, v[2].x), z0 = Math.min(v[0].z, v[1].z, v[2].z), z1 = Math.max(v[0].z, v[1].z, v[2].z); if (x1 < x - FINESTRA || x0 > x + FINESTRA || z1 < z - FINESTRA || z0 > z + FINESTRA) continue
        const y0 = Math.min(v[0].y, v[1].y, v[2].y), y1 = Math.max(v[0].y, v[1].y, v[2].y); if (y0 > y + 8 || y1 < y - 8 || Math.max(x1 - x0, z1 - z0, y1 - y0) < 0.07) continue // le viti e le minuzie non fermano nessuno
        const ex = v[1].x - v[0].x, ey = v[1].y - v[0].y, ez = v[1].z - v[0].z, fx = v[2].x - v[0].x, fy = v[2].y - v[0].y, fz = v[2].z - v[0].z; let nx = ey * fz - ez * fy, ny = ez * fx - ex * fz, nz = ex * fy - ey * fx; const l = Math.hypot(nx, ny, nz); if (l < 1e-6) continue; nx /= l; ny /= l; nz /= l
        const k = n++; F.push(v[0].x, v[0].y, v[0].z, v[1].x, v[1].y, v[1].z, v[2].x, v[2].y, v[2].z, nx, ny, nz, y0, y1); di.push(che); da.push([I, i]); const g = RAGGIO + 0.1, muro = Math.abs(ny) < 0.6
        for (let p = Math.floor(Math.max(x0 - g, x - FINESTRA) / CASELLA), P1 = Math.floor(Math.min(x1 + g, x + FINESTRA) / CASELLA); p <= P1; p++) for (let q = Math.floor(Math.max(z0 - g, z - FINESTRA) / CASELLA), Q1 = Math.floor(Math.min(z1 + g, z + FINESTRA) / CASELLA); q <= Q1; q++) {
          if (muro && Math.abs(((p + 0.5) * CASELLA - v[0].x) * nx + ((q + 0.5) * CASELLA - v[0].z) * nz) > 0.36 + g + Math.abs(ny) * (y1 - y0)) continue; const h = chiave(p, q), C = celle.get(h); if (C) C.push(k); else celle.set(h, [k])
        }
      }
    } }
    return { x, z, y, T: Float32Array.from(F), di, da, celle }
  }
  /** Un passo di lavoro: `ms` a disposizione. */
  passo(x, z, y, vx = 0, vz = 0, ms = 1.6) {
    const via = this.ora ? Math.hypot(this.ora.x - x, this.ora.z - z) : 0; if (via > FINESTRA) this.ora = null; else if (via > SPOSTA) ms += Math.min(8, (via - SPOSTA) ** 2 * 0.9) // chi corre verso il bordo non deve arrivarci prima dei pavimenti nuovi
    if (!this.dopo) {
      const O = this.ora, fermo = O && Math.hypot(O.x - x, O.z - z) < SPOSTA && Math.abs(O.y - y) < 3; if ((this.riposa = (this.riposa ?? 0) - 1) > 0 && (fermo || !O)) return
      this.riposa = 24; const L = this.attorno(x, z); if (!L) return; if (!L.length) { this.ora = null; return }
      let firma = 0; for (const R of L) { const m = this.maglie(R); if (!m.length && R.userData.terra) return; for (const o of m) firma = (firma * 31 + o.geometry.id) % 1e9 } // un edificio si monta un pezzo per volta: quando ne arriva un altro si rifà
      if (fermo && O.firma === firma) return; this.dopo = this.raccogli(L, x + vx * 0.7, z + vz * 0.7, y); this.firma = firma; if (!O) ms = Math.max(ms, 6)
    }
    const t = performance.now(); for (;;) { const q = this.dopo.next(); if (q.done) { this.ora = q.value; this.ora.firma = this.firma; this.dopo = null; return } if (performance.now() - t > ms) return }
  }
  vivo(k) { const [I, i] = this.ora.da[k]; return I[i] !== I[i + 1] }
  cella(x, z) { return this.ora?.celle.get(chiave(Math.floor(x / CASELLA), Math.floor(z / CASELLA))) }
  piano(x, z, y, sale = ALZATA) {
    const L = this.cella(x, z); if (!L) return null; const T = this.ora.T; let m = -1e9, che = ''
    for (const k of L) {
      const o = k * 14, ny = T[o + 10]; if (Math.abs(ny) < 0.6 || T[o + 12] > y + sale || T[o + 13] <= m) continue
      const h = T[o + 1] - ((x - T[o]) * T[o + 9] + (z - T[o + 2]) * T[o + 11]) / ny; if (h > y + sale || h <= m) continue; const c = vicino(T, o, x, h, z); if (Math.hypot(c[0] - x, c[2] - z) > 0.03 || !this.vivo(k)) continue; m = h; che = this.ora.di[k] // tre centimetri: le fessure fra un'asse e l'altra non sono buchi
    }
    if (m < -1e8) return null; this.esito.y = m; this.esito.di = che; return this.esito
  }
  /** Tre palle una sopra l'altra, dal ginocchio alla testa. Torna vero se ha toccato. */
  spingi(p, y, r = RAGGIO, alt = ALTEZZE) {
    let preso = false; const O = this.ora; if (!O) return false; const T = O.T
    for (let giro = 0; giro < 3; giro++) {
      const L = this.cella(p.x, p.z); if (!L) break; let q = 0, qx = 0, qz = 0
      for (const k of L) { const o = k * 14; if (T[o + 13] < y + alt[0] - r + 0.02 || T[o + 12] > y + alt[alt.length - 1] + r) continue
        for (const a of alt) { const c = vicino(T, o, p.x, y + a, p.z), dx = p.x - c[0], dz = p.z - c[2], dy = y + a - c[1], l = Math.hypot(dx, dz), R = Math.sqrt(Math.max(0, r * r - dy * dy)); if (l >= R || R - l <= q || !this.vivo(k)) continue
          q = R - l; if (l > 1e-4) { qx = dx / l; qz = dz / l } else { const s = Math.hypot(T[o + 9], T[o + 11]) || 1; qx = T[o + 9] / s; qz = T[o + 11] / s } } }
      if (q < 1e-4) break; p.x += qx * (q + 1e-4); p.z += qz * (q + 1e-4); preso = true
    }
    return preso
  }
  /** Una palla che incontra qualcosa di pieno: la camera ci si ferma davanti. */
  tocca(x, y, z, r = 0.16) { const L = this.cella(x, z); if (!L) return false; const T = this.ora.T; for (const k of L) { const o = k * 14; if (T[o + 12] > y + r || T[o + 13] < y - r) continue; const c = vicino(T, o, x, y, z); if ((c[0] - x) ** 2 + (c[1] - y) ** 2 + (c[2] - z) ** 2 < r * r && Math.max(Math.abs(T[o] - T[o + 3]), Math.abs(T[o + 2] - T[o + 5]), T[o + 13] - T[o + 12]) > 0.3 && this.vivo(k)) return true } return false }
  /** Le due scale mobili della stazione a valle: dove sono, nel mondo. */
  get scale() {
    if (this.poste) return this.poste; const Q = this.M.paese?.quartiere?.lista, imp = this.M.impianti?.find((i) => i.nome === 'Racines-Giovo'); if (!Q || !imp) return []; const L = []
    for (const q of Q) for (const { c, che } of q.case) if (che === 'biglietteria') L.push({ x: c.x, y: c.y, z: c.z, c: Math.cos(c.giro), s: Math.sin(c.giro), imp }); else if (che === 'tettoia') { const k = Math.cos(c.giro), s = Math.sin(c.giro); L.push({ x: c.x + SCALA.x * k + SCALA.z * s, y: c.y + SCALA.y, z: c.z - SCALA.x * s + SCALA.z * k, c: k, s, imp }) }
    return (this.poste = L)
  }
  nastro(x, z, y, sale = ALZATA) {
    for (const E of this.scale) {
      const dx = x - E.x, dz = z - E.z; if (Math.abs(dx) > 22 || Math.abs(dz) > 22) continue; const u = dx * E.c - dz * E.s, v = dx * E.s + dz * E.c, k = (Z0 - v) / PEDATA; if (k < 0 || k > N) continue
      const i = RAMPE.findIndex((r) => Math.abs(u - r) < MEZZA); if (i < 0) continue; const f = RITMO * (E.imp.tPrima ?? 0), quota = f - Math.floor(f), s = i ? Math.round(k - quota) + quota : Math.round(k - 1 + quota) + 1 - quota, h = E.y + quotaScala(limita(s, 0, N)); if (h > y + sale || h < y - 0.6) continue
      const w = (i ? -1 : 1) * RITMO * PEDATA; this.moto.y = h; this.moto.vx = E.s * w; this.moto.vz = E.c * w; this.moto.su = i === 1; return this.moto
    }
    return null
  }
}
