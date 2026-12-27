// Dove le cose si toccano davvero. Un oggetto che cade non conosce più solo il piano che ha sotto il centro: ogni suo punto sporgente (presi dalla maglia vera)
// guarda i triangoli veri di pedane, pali, muri, banconi e ringhiere, la neve sotto di sé, e gli altri oggetti caduti. Niente passa dentro niente.
//   forma(G, centro)  → { punti, pezzi }: i punti sporgenti e le scatole (una per asse, gamba, spicchio…) di un oggetto, rispetto al suo centro
//   Zuppa             → i triangoli fermi di un edificio attorno ai suoi mobili, a caselle
//   avanza(c, dt, A)  → un passo di un Corpo (urti-conti.js) in mezzo a tutto questo
import * as THREE from 'three'
import { STRATI } from './disegni-misure.js'

const limita = (v, a, b) => Math.min(b, Math.max(a, v)), LATO = 0.5, PIENO = 0.004
/** Direzioni sparse sulla sfera: in ognuna si prende il punto più lontano. */
const VERSI = (n) => Array.from({ length: n }, (_, i) => { const y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963; return [Math.cos(a) * r, y, Math.sin(a) * r] })
const SPARSE = VERSI(64)

/** Tutti i vertici di un oggetto fatto di più maglie, nelle sue coordinate: [x, y, z, …], tre per triangolo. */
export function triangoli(G) {
  const L = [], v = new THREE.Vector3(), giu = (o, m) => { if (o.isMesh) { const P = o.geometry.attributes.position, I = o.geometry.index, n = I ? I.count : P.count; for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, I ? I.getX(i) : i).applyMatrix4(m); L.push(v.x, v.y, v.z) } } for (const f of o.children) { f.updateMatrix(); giu(f, m.clone().multiply(f.matrix)) } }
  giu(G, new THREE.Matrix4()); return new Float32Array(L)
}
/** I punti più in fuori di una nuvola, in tutte le direzioni: quelli che toccano per primi. */
export function sporgenti(P) { const punti = []; for (const d of SPARSE) { let m = -1e9, q = null; for (const p of P) { const k = p[0] * d[0] + p[1] * d[1] + p[2] * d[2]; if (k > m) { m = k; q = p } } if (q && !punti.some((p) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 0.02)) punti.push(q) } return punti }
/** Una scatola sola, dritta: per gli oggetti semplici. */
export const intera = (m) => [{ A: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], m: [...m], c: [0, 0, 0] }]
/** La forma per gli urti. centro: dove sta il suo baricentro. */
export function forma(G, centro, quanti = 16) {
  const T = triangoli(G), n = T.length / 3, visti = new Map(), P = [], id = new Int32Array(n)
  for (let i = 0; i < n; i++) { T[i * 3] -= centro.x; T[i * 3 + 1] -= centro.y; T[i * 3 + 2] -= centro.z; const k = `${Math.round(T[i * 3] * 500)},${Math.round(T[i * 3 + 1] * 500)},${Math.round(T[i * 3 + 2] * 500)}`; let j = visti.get(k); if (j === undefined) { visti.set(k, (j = P.length)); P.push([T[i * 3], T[i * 3 + 1], T[i * 3 + 2]]) } id[i] = j }
  const punti = sporgenti(P)
  // le parti staccate fra loro (un'asse, una gamba, uno spicchio di tela): ognuna diventa una scatola, dritta o girata come viene più stretta
  const capo = Int32Array.from(P, (_, i) => i), su = (i) => { while (capo[i] !== i) i = capo[i] = capo[capo[i]]; return i }; for (let i = 0; i < n; i += 3) { capo[su(id[i])] = su(id[i + 1]); capo[su(id[i + 1])] = su(id[i + 2]) }
  const parti = new Map(); P.forEach((p, i) => { const k = su(i); (parti.get(k) ?? parti.set(k, []).get(k)).push(p) }); spicchi(parti, T, su, id, n)
  let pezzi = []; for (const L of parti.values()) { const a = scatola(L, [[1, 0, 0], [0, 1, 0], [0, 0, 1]]), b = L.length > 4 ? scatola(L, assi(L)) : a; pezzi.push(b.vol < a.vol * 0.7 ? b : a) }
  pezzi = pezzi.filter((p) => Math.hypot(...p.m) > 0.03).sort((a, b) => Math.hypot(...b.m) - Math.hypot(...a.m)).filter((p, i, L) => !L.slice(0, i).some((q) => sta(q, p))).slice(0, quanti)
  // un'asta sottile può saltare lo spigolo di un palo in un passo solo: anche i punti lungo di lei guardano se attraversano qualcosa
  for (const s of pezzi) { const i = s.m.indexOf(Math.max(...s.m)); if (s.m[i] < 0.3 || s.m.some((x, j) => j !== i && x > 0.05)) continue; const n = Math.min(24, Math.ceil(2 * s.m[i] / 0.12)); for (let k = 1; k < n; k++) punti.push(s.c.map((x, j) => x + s.A[i][j] * s.m[i] * (2 * k / n - 1))) }
  return { punti, pezzi, raggio: Math.max(0.01, ...punti.map((p) => Math.hypot(...p))) }
}
/** Una parte larga e vuota sotto (la tela di un ombrellone) non è una scatola: si divide in otto spicchi attorno al suo mezzo. */
function spicchi(parti, T, su, id, n) {
  for (const [k, L] of [...parti]) {
    if (L.length < 9) continue; const s = scatola(L, [[1, 0, 0], [0, 1, 0], [0, 0, 1]]); if (Math.min(...s.m) < 0.08 || Math.min(s.m[0], s.m[2]) < 0.5) continue
    const F = Array.from({ length: 8 }, () => []); for (let i = 0; i < n; i += 3) { if (su(id[i]) !== k) continue; const v = [0, 3, 6].map((o) => [T[i * 3 + o], T[i * 3 + o + 1], T[i * 3 + o + 2]]), a = Math.atan2((v[0][2] + v[1][2] + v[2][2]) / 3 - s.c[2], (v[0][0] + v[1][0] + v[2][0]) / 3 - s.c[0]); F[Math.floor((a / Math.PI + 1) * 3.9999)].push(...v) }
    parti.delete(k); F.forEach((q, i) => q.length && parti.set(`${k}/${i}`, q))
  }
}
const punto3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const sta = (q, p) => { const d = [p.c[0] - q.c[0], p.c[1] - q.c[1], p.c[2] - q.c[2]]; return q.A.every((a, i) => Math.abs(punto3(d, a)) + p.A.reduce((s, b, j) => s + Math.abs(punto3(a, b)) * p.m[j], 0) < q.m[i] + 0.004) }
function scatola(L, A) { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (const p of L) for (let i = 0; i < 3; i++) { const k = punto3(p, A[i]); if (k < a[i]) a[i] = k; if (k > b[i]) b[i] = k } const m = a.map((q, i) => Math.max(0.008, (b[i] - q) / 2)), h = a.map((q, i) => (q + b[i]) / 2); return { A, m, c: [0, 1, 2].map((k) => A[0][k] * h[0] + A[1][k] * h[1] + A[2][k] * h[2]), vol: m[0] * m[1] * m[2] } }
/** Gli assi propri di una nuvola di punti (Jacobi). */
function assi(L) {
  const c = [0, 0, 0]; for (const p of L) for (let i = 0; i < 3; i++) c[i] += p[i] / L.length; const S = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], V = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; for (const p of L) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) S[i][j] += (p[i] - c[i]) * (p[j] - c[j])
  for (let g = 0; g < 12; g++) for (const [p, q] of [[0, 1], [0, 2], [1, 2]]) { if (Math.abs(S[p][q]) < 1e-12) continue; const t = 0.5 * Math.atan2(2 * S[p][q], S[q][q] - S[p][p]), k = Math.cos(t), s = Math.sin(t); for (let i = 0; i < 3; i++) { const a = S[i][p], b = S[i][q]; S[i][p] = k * a - s * b; S[i][q] = s * a + k * b } for (let i = 0; i < 3; i++) { const a = S[p][i], b = S[q][i]; S[p][i] = k * a - s * b; S[q][i] = s * a + k * b } for (let i = 0; i < 3; i++) { const a = V[p][i], b = V[q][i]; V[p][i] = k * a - s * b; V[q][i] = s * a + k * b } }
  return V
}

/** Le maglie ferme di un edificio, comprese quelle montate accanto a lui che portano userData.urto. Le pietre fini, che vanno e vengono con la distanza, ripetono la muratura: non contano. */
export const ferme = (R) => { if (!R.children.some((o) => o.isMesh)) R = R.children.find((o) => o.isGroup && o.children.some((q) => q.isMesh)) ?? R /* qualche rifugio ha i suoi muri un piano più dentro */; const L = R.children.filter((o) => o.isMesh && !o.isInstancedMesh && o.geometry.index && o.geometry.attributes.position && !o.material?.transparent && !o.userData.fino && !o.userData.senzaUrto); for (const o of R.parent?.children ?? []) if (o !== R && o.userData.urto && o.isMesh) L.push(o); return L }
/** Un edificio si monta prima in fretta e poi finito: quando cambiano le maglie i triangoli vanno ripresi. */
export const firma = (R) => { let s = 0; for (const o of ferme(R)) s = (s * 31 + o.geometry.id) % 1e9; return s }
/** I triangoli fermi di un edificio, solo dove serve: vicino ai mobili e fino a poco sopra le teste. */
export class Zuppa {
  /** R: l'edificio montato; posti: [[x, z, raggio]] nel mondo; alto e basso: fra che quote. */
  constructor(R, posti, { basso, alto, piani = [] }) { Object.assign(this, { R, posti, basso, alto, piani, B: [], F: [], scatole: [], da: [], celle: new Map(), spigoli: new Map(), n: 0, pronta: false, firma: firma(R) }); this.lavoro = this.prepara() }
  /** Un po' per volta (millisecondi), o tutto insieme se serve subito. */
  avanti(ms = 1e9) { if (this.pronta) return true; const t = performance.now(); while (!this.lavoro.next().done) if (performance.now() - t > ms) return false; this.pronta = true; this.T = Float32Array.from(this.F); this.S = Float32Array.from(this.scatole); this.F = this.scatole = null; this.visti = new Uint32Array(this.n); this.giro = 0; this.pronti = new Map(); return true } // S, visti, pronti: per gusci.js
  *prepara() {
    const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], e = new THREE.Vector3(), f = new THREE.Vector3(), segni = new Map(), chiave = (p) => `${Math.round(p.x * 400)},${Math.round(p.y * 400)},${Math.round(p.z * 400)};`; this.R.updateWorldMatrix(true, false); let conta = 0
    for (const o of ferme(this.R)) for (let copia = 0; copia < (o.isInstancedMesh ? o.count : 1); copia++) {
      const P = o.geometry.attributes.position, I = o.geometry.index, G = o.geometry.attributes.strato; o.updateMatrix(); const m = o.parent.matrixWorld.clone().multiply(o.matrix); if (o.isInstancedMesh) m.multiply(new THREE.Matrix4().fromArray(o.instanceMatrix.array, copia * 16))
      for (let i = 0; i < I.count; i += 3) {
        if (++conta % 400 === 0) yield; const a = I.array[i], b = I.array[i + 1], c = I.array[i + 2]; if (a === b || b === c) continue
        v[0].fromBufferAttribute(P, a).applyMatrix4(m); if (v[0].y > this.alto + 6 || !this.vicino(v[0], 9)) continue; v[1].fromBufferAttribute(P, b).applyMatrix4(m); v[2].fromBufferAttribute(P, c).applyMatrix4(m)
        const x0 = Math.min(v[0].x, v[1].x, v[2].x), x1 = Math.max(v[0].x, v[1].x, v[2].x), z0 = Math.min(v[0].z, v[1].z, v[2].z), z1 = Math.max(v[0].z, v[1].z, v[2].z), y0 = Math.min(v[0].y, v[1].y, v[2].y), y1 = Math.max(v[0].y, v[1].y, v[2].y); if (y0 > this.alto || y1 < this.basso || this.asse(v, y0, y1)) continue
        if (G) { const s = G.getX(a); if (s === STRATI.pesta || s === STRATI.orme || s === STRATI.neve && y1 - y0 < 0.2) continue } // la neve posata cede: ferma solo un muro di neve
        e.subVectors(v[1], v[0]).cross(f.subVectors(v[2], v[0])); const l = e.length(); if (l < 2e-6) continue; e.divideScalar(l); const k = this.n++; this.F.push(v[0].x, v[0].y, v[0].z, v[1].x, v[1].y, v[1].z, v[2].x, v[2].y, v[2].z, e.x, e.y, e.z, y1); this.scatole.push(x0, y0, z0, x1, y1, z1); this.da.push([I.array, i])
        for (let q = Math.floor((x0 - 0.12) / LATO); q <= Math.floor((x1 + 0.12) / LATO); q++) for (let w = Math.floor((z0 - 0.12) / LATO); w <= Math.floor((z1 + 0.12) / LATO); w++) {
          const cx = (q + 0.5) * LATO, cz = (w + 0.5) * LATO; if (!this.posti.some((p) => Math.hypot(cx - p[0], cz - p[1]) < p[2])) continue
          if (x1 - x0 > 2 && z1 - z0 > 2 && Math.abs(e.y) < 0.97 && Math.abs((cx - v[0].x) * e.x + (cz - v[0].z) * e.z) > (0.5 * LATO * 1.42 + 0.12) + Math.abs(e.y) * (y1 - y0)) continue; const h = q * 100003 + w; (this.celle.get(h) ?? this.celle.set(h, []).get(h)).push(k)
        }
        // i bordi vivi, interi: per quando è un palo o una ringhiera a entrare nel mezzo di un tavolo. Quelli fra due facce in piano, o dentro il pavimento, non contano
        for (let j = 0; j < 3; j++) {
          const A = v[j], B = v[(j + 1) % 3]; if (Math.max(A.y, B.y) < this.basso || Math.min(A.y, B.y) > this.alto || this.piatto(A, B)) continue; const ka = chiave(A), kb = chiave(B); if (ka === kb) continue; const K = ka < kb ? ka + kb : kb + ka, gia = segni.get(K)
          if (gia) { if (gia.N.dot(e) > 0.985) gia.via = true; continue } segni.set(K, { a: A.toArray(), b: B.toArray(), N: e.clone(), k, via: false })
        }
      }
    }
    for (const q of segni.values()) { if (++conta % 200 === 0) yield; if (q.via) continue; const g = this.B.length, [ax, ay, az] = q.a, [bx, by, bz] = q.b, n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / (LATO * 0.5))), viste = new Set(); this.B.push([...q.a, ...q.b, q.k])
      for (let s = 0; s <= n; s++) { const x = ax + (bx - ax) * s / n, z = az + (bz - az) * s / n; if (!this.vicino({ x, z }, 0)) continue; const h = Math.floor(x / LATO) * 100003 + Math.floor(z / LATO); if (viste.has(h)) continue; viste.add(h); (this.spigoli.get(h) ?? this.spigoli.set(h, []).get(h)).push(g) } }
  }
  /** Tutto dentro il piano di una pedana (le fessure fra le assi)? */
  piatto(A, B) { for (const q of this.piani) { const t = q.inv, su = (p) => Math.abs(p.y - q.y) < 0.05 && Math.abs(t[0] * p.x + t[4] * p.y + t[8] * p.z + t[12]) < q.w / 2 - 0.04 && Math.abs(t[2] * p.x + t[6] * p.y + t[10] * p.z + t[14]) < q.d / 2 - 0.04; if (su(A) || su(B)) return Math.abs(A.y - q.y) < 0.05 && Math.abs(B.y - q.y) < 0.05 } return false }
  /** Una faccia delle assi di una pedana: ci pensa già il piano, liscio. Da sola fa inciampare le cose che strisciano nelle fessure. */
  asse(v, y0, y1) { const x = (v[0].x + v[1].x + v[2].x) / 3, y = (v[0].y + v[1].y + v[2].y) / 3, z = (v[0].z + v[1].z + v[2].z) / 3; for (const q of this.piani) { if (y1 > q.y + 0.02 || y0 < q.y - 0.3) continue; const t = q.inv; if (Math.abs(t[0] * x + t[4] * y + t[8] * z + t[12]) < q.w / 2 - 0.03 && Math.abs(t[2] * x + t[6] * y + t[10] * z + t[14]) < q.d / 2 - 0.03) return true } return false }
  vicino(p, r) { for (const q of this.posti) if (Math.hypot(p.x - q[0], p.z - q[1]) < q[2] + r) return true; return false }
  /** Il triangolo k c'è ancora? (il mobile di cui faceva parte può essere già partito) */
  vivo(k) { const [A, i] = this.da[k]; return A[i] !== A[i + 1] }
  casella(x, z) { return this.celle.get(Math.floor(x / LATO) * 100003 + Math.floor(z / LATO)) }
  /** Un punto va da q a p: chiama f(nx, ny, nz, quanto è entrato, k) per ogni faccia attraversata. ultimo: le facce che toccava già. */
  tocca(p, q, ultimo, f) {
    const L = this.casella(p[0], p[2]); if (!L) return; const T = this.T, stesso = (o) => ultimo.some((q) => { const u = q * 13; return o === u || T[o + 9] * T[u + 9] + T[o + 10] * T[u + 10] + T[o + 11] * T[u + 11] > 0.985 && Math.abs((T[o] - T[u]) * T[u + 9] + (T[o + 1] - T[u + 1]) * T[u + 10] + (T[o + 2] - T[u + 2]) * T[u + 11]) < 0.02 }) // anche il triangolo accanto, sullo stesso piano
    for (const k of L) {
      const o = k * 13, nx = T[o + 9], ny = T[o + 10], nz = T[o + 11], d = (p[0] - T[o]) * nx + (p[1] - T[o + 1]) * ny + (p[2] - T[o + 2]) * nz; if (d >= 0 || d < -0.5) continue
      const e = (q[0] - T[o]) * nx + (q[1] - T[o + 1]) * ny + (q[2] - T[o + 2]) * nz; if (e < -0.02 && (e < -0.3 || !stesso(o))) continue
      if (Math.abs(ny) < 0.5 && p[1] > T[o + 12] - 0.012) continue // il taglio fra un'asse e l'altra non ferma chi ci striscia sopra
      const t = e > 0 ? e / (e - d) : 1, h = e > 0 ? 0 : d, X = q[0] + (p[0] - q[0]) * t - nx * h, Y = q[1] + (p[1] - q[1]) * t - ny * h, W = q[2] + (p[2] - q[2]) * t - nz * h; if (!dentro(T, o, X, Y, W, 0.002) && !(Math.abs(ny) < 0.3 && dentro(T, o, X, Y + 0.035, W, 0.002))) continue // sotto un muro, fra lui e il pavimento, non ci si infila
      if (!this.vivo(k)) continue; f(nx, ny, nz, -d, k)
    }
  }
}
function dentro(T, o, x, y, z, e) {
  const ax = T[o + 3] - T[o], ay = T[o + 4] - T[o + 1], az = T[o + 5] - T[o + 2], bx = T[o + 6] - T[o], by = T[o + 7] - T[o + 1], bz = T[o + 8] - T[o + 2], cx = x - T[o], cy = y - T[o + 1], cz = z - T[o + 2]
  const aa = ax * ax + ay * ay + az * az, ab = ax * bx + ay * by + az * bz, bb = bx * bx + by * by + bz * bz, ca = cx * ax + cy * ay + cz * az, cb = cx * bx + cy * by + cz * bz, D = aa * bb - ab * ab; if (D < 1e-14) return false
  const u = (bb * ca - ab * cb) / D, v = (aa * cb - ab * ca) / D, g = e / Math.sqrt(Math.min(aa, bb) + 1e-9); return u > -g && v > -g && u + v < 1 + g
}

/** Un punto del mondo dentro le scatole di un corpo: [verso da cui esce (nel mondo), quanto], o null. du: da dove veniva, rispetto al corpo. */
function inScatole(c, S, x, y, z, ux, uy, uz) {
  const l = c.torna(x - c.p[0], y - c.p[1], z - c.p[2]); let w = null, meglio = null
  for (const s of S) {
    const d = [l[0] - s.c[0], l[1] - s.c[1], l[2] - s.c[2]], a = punto3(d, s.A[0]), b = punto3(d, s.A[1]), g = punto3(d, s.A[2]); if (Math.abs(a) > s.m[0] || Math.abs(b) > s.m[1] || Math.abs(g) > s.m[2]) continue; w ??= c.torna(ux, uy, uz)
    let q = 1e9, asse = 0, segno = 1; const P = [a, b, g]; for (let i = 0; i < 3; i++) { const prima = P[i] - punto3(w, s.A[i]), fuori = Math.abs(prima) > s.m[i], v = Math.sign(fuori ? prima : P[i]) || 1, k = s.m[i] - v * P[i], voto = fuori ? k - 10 : k; if (voto < q) { q = voto; asse = i; segno = v } }
    const k = s.m[asse] - segno * P[asse]; if (!meglio || k > meglio[1]) meglio = [s.A[asse].map((h) => h * segno), k]
  }
  if (!meglio) return null; meglio[0] = c.gira(...meglio[0]); return meglio
}

/** Un bordo (da a a b, nel mondo) che attraversa le scatole di un corpo: [dove, verso in cui il bordo deve uscire, quanto], o null. u: di quanto si è spostato, rispetto al corpo, dall'ultimo passo. */
function bordoIn(c, S, ax, ay, az, bx, by, bz, ux, uy, uz) {
  const a = c.torna(ax - c.p[0], ay - c.p[1], az - c.p[2]), b = c.torna(bx - c.p[0], by - c.p[1], bz - c.p[2]); let w = null, meglio = null
  for (const s of S) {
    const A = s.A, m = s.m, da = [a[0] - s.c[0], a[1] - s.c[1], a[2] - s.c[2]], db = [b[0] - s.c[0], b[1] - s.c[1], b[2] - s.c[2]], p = [punto3(da, A[0]), punto3(da, A[1]), punto3(da, A[2])], q = [punto3(db, A[0]), punto3(db, A[1]), punto3(db, A[2])]
    let t0 = 0, t1 = 1, fuori = false; for (let i = 0; i < 3 && !fuori; i++) { const d = q[i] - p[i]; if (Math.abs(d) < 1e-9) { if (Math.abs(p[i]) > m[i]) fuori = true; continue } let u = (-m[i] - p[i]) / d, v = (m[i] - p[i]) / d; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) fuori = true } if (fuori) continue
    if (!w) { const l = c.torna(ux, uy, uz); w = l } const W = [punto3(w, A[0]), punto3(w, A[1]), punto3(w, A[2])]; let voto = 1e9, asse = null, quanto = 0
    const prova = (n, basso, alto, R, sp) => { for (const v of [1, -1]) { const lo = v > 0 ? basso : -alto, k = R - lo, prima = lo - v * sp > R - 0.002, g = prima ? k - 10 : k; if (g < voto) { voto = g; asse = n.map((x) => x * v); quanto = k } } } // n nelle coordinate della scatola
    for (let i = 0; i < 3; i++) prova([+(i === 0), +(i === 1), +(i === 2)], Math.min(p[i], q[i]), Math.max(p[i], q[i]), m[i], W[i])
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]]; for (let i = 0; i < 3; i++) { const j = (i + 1) % 3, h = (i + 2) % 3, l = Math.hypot(d[j], d[h]); if (l < 1e-3 || l < 0.05 * Math.abs(d[i])) continue; const n = [0, 0, 0]; n[j] = d[h] / l; n[h] = -d[j] / l; const k = punto3(p, n); prova(n, k, k, Math.abs(n[j]) * m[j] + Math.abs(n[h]) * m[h], punto3(W, n)) }
    if (meglio && meglio[2] >= quanto) continue; const t = (t0 + t1) / 2; meglio = [[ax + (bx - ax) * t, ay + (by - ay) * t, az + (bz - az) * t], [0, 1, 2].map((k) => A[0][k] * asse[0] + A[1][k] * asse[1] + A[2][k] * asse[2]), quanto]
  }
  if (meglio) meglio[1] = c.gira(...meglio[1]); return meglio
}
/** I dodici bordi delle scatole di un corpo, nelle sue coordinate: coppie di punti. */
const LATI = []; for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) LATI.push([i, i | b])
const bordiDi = (s) => (s.bordi ??= [s].flatMap((s) => { const v = (i) => [0, 1, 2].map((k) => s.c[k] + A3(s, k, i)), A3 = (s, k, i) => (i & 1 ? 1 : -1) * s.m[0] * s.A[0][k] + (i & 2 ? 1 : -1) * s.m[1] * s.A[1][k] + (i & 4 ? 1 : -1) * s.m[2] * s.A[2][k]; return LATI.map(([a, b]) => [v(a), v(b)]) }))

/** Due corpi che si toccano in P: la spinta giusta conta quanto pesano e quanto possono girare tutti e due. B null: è fermo, e va a `vero`. */
function scambia(c, B, P, N, vero, molla, attrito) {
  const u = c.punto(...P), R = [u[0] - vero[0], u[1] - vero[1], u[2] - vero[2]], un = punto3(R, N); if (un >= 0) return; const quanto = (D) => c.leggero(P, D) + (B ? B.leggero(P, D) : 0), j = -(1 + molla) * un / quanto(N), J = [N[0] * j, N[1] * j, N[2] * j], T = [R[0] - un * N[0], R[1] - un * N[1], R[2] - un * N[2]], t = Math.hypot(...T)
  if (t > 1e-3) { const D = [T[0] / t, T[1] / t, T[2] / t], g = Math.min(attrito * j, 0.9 * t / quanto(D)); for (let i = 0; i < 3; i++) J[i] -= D[i] * g } c.spingi(J, ...P); if (B) B.spingi([-J[0], -J[1], -J[2]], ...P)
}

const PZ = [0, 0, 0], PR = [0, 0, 0]
/**
 * Un passo. A: { altezza(x, z), neve(x, z) 0..1, piani: [{ inv, w, d, y }] pedane, zuppe: [Zuppa], corpi: gli altri mobili per terra }
 * Lascia in c.botta quanto forte ha battuto e in c.suDuro se ha battuto su legno o pietra.
 */
export function avanza(c, dt, A) {
  if (c.dorme) return; dt = Math.min(dt, 0.05); const e = 0.35, { p, v, w, mezzi, m } = c, H0 = A.altezza, h = H0(p[0], p[2]), gx = (H0(p[0] + e, p[2]) - H0(p[0] - e, p[2])) / (2 * e), gz = (H0(p[0], p[2] + e) - H0(p[0], p[2] - e)) / (2 * e), Lg = Math.hypot(gx, 1, gz), N = [-gx / Lg, 1 / Lg, -gz / Lg], x0 = p[0], z0 = p[2]
  const L = c.punti ??= Array.from({ length: 8 }, (_, i) => [i & 1 ? mezzi[0] : -mezzi[0], i & 2 ? mezzi[1] : -mezzi[1], i & 4 ? mezzi[2] : -mezzi[2]]), np = L.length, svelto = Math.hypot(...v) + Math.hypot(...w) * Math.min(1, c.raggio), n = Math.max(1, Math.ceil(dt / 0.009), Math.min(9, Math.ceil(dt * svelto / 0.07))), H = dt / n
  // la neve sotto ogni punto, per i pezzi grandi: il terreno non è un piano
  const S = c.suoli ??= new Float32Array(np); if (c.raggio > 0.6) for (let i = 0; i < np; i++) { const r = c.gira(...L[i]); S[i] = H0(p[0] + r[0], p[2] + r[2]) - h - gx * r[0] - gz * r[2] } else S.fill(0)
  const soffice = limita(A.neve?.(p[0], p[2]) ?? 0, 0, 1), [M0, M1, M2] = [...mezzi].sort((a, b) => b - a), peso = c.massa * 9.81 / (4 * M0 * M1), posato = Math.min(0.75 * (M1 + M2), limita(peso / 45000, 0.004, 0.03) * (1 - soffice) + limita(peso / 4200, 0.03, 0.26) * soffice)
  c.scavo = c.scavo === undefined ? 0 : c.scavo + (posato - c.scavo) * Math.min(1, dt * (0.6 + 0.5 * Math.hypot(v[0], v[2]))); c.botta = 0; c.suDuro = false
  const Q = c.prima ??= new Float32Array(np * 3).fill(NaN), U = c.faccia ??= Array.from({ length: np }, () => []), R = c.raggio + 0.1
  const piani = A.piani.filter((q) => { const l = q.inv, x = l[0] * p[0] + l[8] * p[2] + l[12] + l[4] * p[1], z = l[2] * p[0] + l[10] * p[2] + l[14] + l[6] * p[1]; return Math.abs(x) < q.w / 2 + R && Math.abs(z) < q.d / 2 + R && Math.abs(p[1] - q.y) < R + 2 && !A.rotto?.(p[0], q.y, p[2]) })
  const altri = A.corpi.filter((q) => q !== c && q.pezzi && Math.hypot(q.p[0] - p[0], q.p[1] - p[1], q.p[2] - p[2]) < q.raggio + R + 0.3)
  // i bordi fermi che possono entrare in me: si cercano una volta per passo
  const bordi = [], coppie = [], gioco = 0.05 + svelto * dt; if (c.pezzi) for (const z of A.zuppe) { const visti = new Set(); for (let i = Math.floor((p[0] - R) / LATO); i <= Math.floor((p[0] + R) / LATO); i++) for (let j = Math.floor((p[2] - R) / LATO); j <= Math.floor((p[2] + R) / LATO); j++) for (const k of z.spigoli.get(i * 100003 + j) ?? []) {
    if (visti.has(k)) continue; visti.add(k); const b = z.B[k], dx = b[3] - b[0], dy = b[4] - b[1], dz = b[5] - b[2], t = limita(((p[0] - b[0]) * dx + (p[1] - b[1]) * dy + (p[2] - b[2]) * dz) / (dx * dx + dy * dy + dz * dz), 0, 1); if (Math.hypot(b[0] + dx * t - p[0], b[1] + dy * t - p[1], b[2] + dz * t - p[2]) < R && z.vivo(b[6])) { // solo le scatole che quel bordo può raggiungere in questo passo
      const f = c.torna(b[0] - p[0], b[1] - p[1], b[2] - p[2]), d = c.torna(dx, dy, dz), D = dx * dx + dy * dy + dz * dz, S = c.pezzi.filter((s) => { const t = limita(((s.c[0] - f[0]) * d[0] + (s.c[1] - f[1]) * d[1] + (s.c[2] - f[2]) * d[2]) / D, 0, 1); return Math.hypot(f[0] + d[0] * t - s.c[0], f[1] + d[1] * t - s.c[1], f[2] + d[2] * t - s.c[2]) < Math.hypot(...s.m) + gioco }); if (S.length) bordi.push([b, S]) } } }
  // chi parte già infilato in qualcosa (l'ombrellone nel foro del tavolo) si sfila: quel bordo conta solo da quando ne è uscito
  if (c.pezzi && (!c.esenti || c.esenti.size)) { const prima = c.esenti, E = (c.esenti = new Set()); for (const [b, S] of bordi) if (!prima || prima.has(b)) { const t = bordoIn(c, S, b[0], b[1], b[2], b[3], b[4], b[5], 0, 0, 0); if (t && t[2] > (prima ? 0.002 : 0.03)) E.add(b) } if (E.size) for (let i = bordi.length - 1; i >= 0; i--) if (E.has(bordi[i][0])) bordi.splice(i, 1) }
  // gli altri oggetti: solo le parti che si possono toccare
  for (const B of altri) { const C = c.pezzi ?? [{ c: [0, 0, 0], m: mezzi }], dove = (o, s) => { const r = o.gira(...s.c); return [o.p[0] + r[0], o.p[1] + r[1], o.p[2] + r[2], Math.hypot(...s.m)] }, mie = C.map((s) => dove(c, s)), sue = B.pezzi.map((s) => dove(B, s)), tocco = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < a[3] + b[3] + gioco + Math.hypot(...B.v) * dt
    const S = B.pezzi.filter((_, i) => mie.some((a) => tocco(a, sue[i]))); if (S.length) coppie.push({ B, S, lati: c.pezzi ? S.map((s) => [s, c.pezzi.filter((_, i) => tocco(mie[i], sue[B.pezzi.indexOf(s)]))]) : [] }) }
  let tocca = 0, neve = 0, perso = false; c.veglia = Math.hypot(...v) + Math.hypot(...w) * 0.3 > 1.6 || !c.aTerra ? 0 : (c.veglia ?? 0) + dt; const stanca = Math.min(9, Math.max(0, c.veglia - 0.8) * 3) // un mucchio di cose si assesta, non trema per sempre
  for (let g = 0; g < n; g++) {
    v[1] -= 9.81 * H; const fa = Math.exp(-H * c.aria); for (let i = 0; i < 3; i++) { v[i] *= fa; p[i] += v[i] * H; w[i] *= Math.exp(-H * 0.25) }
    const W = Math.hypot(...w); if (W > 28) for (let i = 0; i < 3; i++) w[i] *= 28 / W
    const q = c.q, [a, b, k0, d] = q, s = H / 2; q[0] = a + s * (w[0] * d + w[1] * k0 - w[2] * b); q[1] = b + s * (w[1] * d + w[2] * a - w[0] * k0); q[2] = k0 + s * (w[2] * d + w[0] * b - w[1] * a); q[3] = d - s * (w[0] * a + w[1] * b + w[2] * k0); const l = Math.hypot(...q); for (let i = 0; i < 4; i++) q[i] /= l
    const C = []; tocca = 0; neve = 0; c.fondo = 0; perso = false
    for (let i = 0; i < np; i++) {
      const r = c.gira(...L[i]); PZ[0] = p[0] + r[0]; PZ[1] = p[1] + r[1]; PZ[2] = p[2] + r[2]; const j = i * 3; if (Q[j] !== Q[j]) { Q[j] = PZ[0] - v[0] * H; Q[j + 1] = PZ[1] - v[1] * H; Q[j + 2] = PZ[2] - v[2] * H } PR[0] = Q[j]; PR[1] = Q[j + 1]; PR[2] = Q[j + 2]
      let su = false; for (const k of piani) { const t = k.inv, x = t[0] * PZ[0] + t[4] * PZ[1] + t[8] * PZ[2] + t[12], z = t[2] * PZ[0] + t[6] * PZ[1] + t[10] * PZ[2] + t[14]; if (Math.abs(x) > k.w / 2 || Math.abs(z) > k.d / 2) continue; if (PR[1] < k.y - 0.04 && p[1] < k.y) continue; su = true; if (PZ[1] < k.y) C.push({ P: [...PZ], N: [0, 1, 0], giu: k.y - PZ[1], duro: true }) }
      if (!su) { const y = (h + S[i] - c.scavo / N[1] + gx * (PZ[0] - x0) + gz * (PZ[2] - z0) - PZ[1]) * N[1]; if (y > 0) C.push({ P: [...PZ], N, giu: y, duro: false }) }
      const preso = []; for (const z of A.zuppe) z.tocca(PZ, PR, U[i].filter((o) => o[0] === z).map((o) => o[1]), (nx, ny, nz, giu, k) => { if (ny > 0.8 && piani.some((o) => Math.abs(PZ[1] + giu - o.y) < 0.05)) return; C.push({ P: [...PZ], N: [nx, ny, nz], giu, duro: true, z, k }); preso.push([z, k]) }); U[i] = preso; Q[j] = PZ[0]; Q[j + 1] = PZ[1]; Q[j + 2] = PZ[2] // il tratto che farà spinto dalla correzione si guarda al giro dopo
      for (const { B, S } of coppie) { const V = c.punto(...PZ), O = B.punto(...PZ), t = inScatole(B, S, PZ[0], PZ[1], PZ[2], (V[0] - O[0]) * H * 1.5, (V[1] - O[1]) * H * 1.5, (V[2] - O[2]) * H * 1.5); if (t) C.push({ P: [...PZ], N: t[0], giu: t[1], duro: true, B }) }
    }
    if (c.pezzi) {
      const V = [0, 0, 0], urto = (t, B, b) => { if (!t) return; if (t[2] >= 0.4) perso = true; else C.push({ P: t[0], N: [-t[1][0], -t[1][1], -t[1][2]], giu: t[2], duro: true, B, b }) }, scorre = (x, y, z, B) => { const u = c.punto(x, y, z), o = B ? B.punto(x, y, z) : V; return [(o[0] - u[0]) * H * 1.5, (o[1] - u[1]) * H * 1.5, (o[2] - u[2]) * H * 1.5] }
      for (const [b, S] of bordi) { const t = bordoIn(c, S, b[0], b[1], b[2], b[3], b[4], b[5], ...scorre(limita(p[0], Math.min(b[0], b[3]), Math.max(b[0], b[3])), limita(p[1], Math.min(b[1], b[4]), Math.max(b[1], b[4])), limita(p[2], Math.min(b[2], b[5]), Math.max(b[2], b[5])))); urto(t, undefined, b) }
      for (const { B, lati } of coppie) for (const [q, S] of lati) for (const [f, h] of bordiDi(q)) { const r = B.gira(...f), s = B.gira(...h), x = B.p[0], y = B.p[1], z = B.p[2]; urto(bordoIn(c, S, x + r[0], y + r[1], z + r[2], x + s[0], y + s[1], z + s[2], ...scorre(x + (r[0] + s[0]) / 2, y + (r[1] + s[1]) / 2, z + (r[2] + s[2]) / 2, B)), B) }
    }
    c.tocchi = C // cosa sta toccando: per chi guarda da fuori (suoni, prove)
    if (C.length) {
      // una tavola sottile si può toccare da tutte e due le parti: vale quella da cui si è arrivati
      if (altri.length) { const lati = new Map(); for (const k of C) if (k.B && !lati.has(k.B)) { let r = c.lati?.get(k.B); if (!r || g === 0 && !C.some((o) => o.B === k.B && punto3(o.N, r) > 0.5)) { const O = k.B.punto(...k.P), u = c.punto(...k.P); r = k.N; let voto = 1e9; for (const o of C) if (o.B === k.B) { const q = punto3(o.N, [u[0] - O[0], u[1] - O[1], u[2] - O[2]]) + 0.2 * o.giu; if (q < voto) { voto = q; r = o.N } } } lati.set(k.B, r) } c.lati = lati; for (let i = C.length - 1; i >= 0; i--) if (C[i].B && punto3(C[i].N, lati.get(C[i].B)) < -0.5) C.splice(i, 1) }
      for (let giro = 0; giro < 3; giro++) for (const k of C) {
        const O = k.B ? k.B.punto(...k.P) : [0, 0, 0], u = c.punto(...k.P), un = (u[0] - O[0]) * k.N[0] + (u[1] - O[1]) * k.N[1] + (u[2] - O[2]) * k.N[2], spinge = Math.min(0.5, Math.max(0, k.giu - 0.006) * 5) // chi è entrato esce piano, girando se serve
        if (!giro) { c.botta = Math.max(c.botta, -un); if (k.duro && un < -0.5) c.suDuro = true; if (!k.duro && un < -0.8) c.scavo = Math.min(posato + 0.03 + 0.22 * soffice, Math.max(c.scavo, posato - un * (0.004 + 0.028 * soffice) * Math.min(1.6, 0.6 + c.massa / 25))) }
        if (un >= spinge) continue; const salta = giro ? 0 : k.duro ? (un < -0.5 ? m.molla : 0) : un < -2.2 ? m.molla * 0.3 * (1 - soffice) : 0, vero = [O[0] + k.N[0] * spinge, O[1] + k.N[1] * spinge, O[2] + k.N[2] * spinge], fermo = !k.B || k.B.dorme && un > -0.35
scambia(c, fermo ? null : k.B, k.P, k.N, vero, salta, m.attrito)
      }
      const F = [0, 0, 0]; for (const k of C) { const manca = k.giu - PIENO - punto3(F, k.N); if (manca > 0) for (let i = 0; i < 3; i++) F[i] += k.N[i] * manca * (k.B && !k.B.dorme ? 0.25 : 0.45); if (k.duro) { tocca++; c.fondo = Math.max(c.fondo, k.giu) } else { neve++; if (k.giu > 0.03) c.fondo = Math.max(c.fondo, k.giu - 0.02) } } const lf = Math.hypot(...F), mx = Math.min(1, 0.06 / (lf || 1)); for (let i = 0; i < 3; i++) p[i] += F[i] * mx
      const vv = Math.hypot(...v), scava = c.scavo * 22, f = Math.exp(-H * (stanca + (neve ? 1.4 + 0.9 * scava : 1.6))), z = vv > 1e-4 ? Math.max(0, 1 - (neve ? (0.9 + 0.22 * vv) * (1 + scava) : 0.5) * H / vv) : 0; for (let i = 0; i < 3; i++) { w[i] *= f; v[i] *= z * Math.exp(-H * stanca) }
    }
  }
  // l'ultima volta che era libero: se resta incastrato fra due cose ci torna piano, invece di fermarsi lì dentro
  if (perso) c.fondo = 0.4; const libero = c.libero ??= { p: [...p], q: [...c.q], da: 0 }
  if (c.fondo < 0.012) { libero.p = [...p]; libero.q = [...c.q]; libero.da = 0 } else if ((libero.da += dt) > 0.3 && Math.hypot(...v) < 2.5) {
    const lungo = libero.da > 1.6; if (lungo) { p[1] += 0.35 * dt; v[1] = Math.max(0, v[1]) } // incastrato da un pezzo: si sfila piano verso l'alto
    const k = lungo ? 0 : 1 - Math.exp(-dt * 7), s = c.q.reduce((t, a, i) => t + a * libero.q[i], 0) < 0 ? -1 : 1; for (let i = 0; i < 3; i++) { p[i] += (libero.p[i] - p[i]) * k; v[i] *= 1 - k; w[i] *= 1 - k } let l = 0; for (let i = 0; i < 4; i++) { c.q[i] += (libero.q[i] * s - c.q[i]) * k; l += c.q[i] ** 2 } l = Math.sqrt(l); for (let i = 0; i < 4; i++) c.q[i] /= l
  }
  c.aTerra = tocca + neve > 0; const Z = c.posa ??= [p[0], p[1], p[2], [0, 0, 0, 0], 0]; Z[4] += dt
  if (Z[4] > 0.5) { const f = c.aTerra && (c.fondo < 0.012 || c.veglia > 9) && Math.hypot(p[0] - Z[0], p[1] - Z[1], p[2] - Z[2]) < 0.05 && 1 - Math.abs(Z[3].reduce((s, a, i) => s + a * c.q[i], 0)) < 0.0004; Z[3] = [...c.q]; Z[0] = p[0]; Z[1] = p[1]; Z[2] = p[2]; Z[4] = 0; if (f) { c.dorme = true; v.fill(0); w.fill(0) } }
}

/**
 * Il controllo, fatto in un altro modo: ogni bordo della maglia vera contro ogni triangolo fermo, e ogni bordo fermo contro ogni triangolo della maglia.
 * Un bordo è dentro di k centimetri se nessuno spostamento di k centimetri, da nessuna parte, lo libera. Torna [quanti metri, dentro cosa].
 */
const LIBERA = VERSI(26), SCALINI = [0.012, 0.025, 0.05, 0.1, 0.2, 0.4]
const taglia = (F, o, ax, ay, az, bx, by, bz) => { const nx = F[o + 9], ny = F[o + 10], nz = F[o + 11], da = (ax - F[o]) * nx + (ay - F[o + 1]) * ny + (az - F[o + 2]) * nz, db = (bx - F[o]) * nx + (by - F[o + 1]) * ny + (bz - F[o + 2]) * nz; if (da * db >= 0) return false; const t = da / (da - db); return dentro(F, o, ax + (bx - ax) * t, ay + (by - ay) * t, az + (bz - az) * t, 0) }
export function attraversa(T, M, A, { scavo = 0 } = {}) {
  const n = T.length / 3, W = new Float32Array(T.length), v = new THREE.Vector3(), e = new THREE.Vector3(), f = new THREE.Vector3(); for (let i = 0; i < n; i++) { v.fromArray(T, i * 3).applyMatrix4(M); v.toArray(W, i * 3) }
  let peggio = 0, dove = '', qui = null; const segna = (q, che, p) => { if (q > peggio) { peggio = q; dove = che; qui = p } }, a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]
  for (let i = 0; i < n; i++) { const x = W[i * 3], y = W[i * 3 + 1], z = W[i * 3 + 2]; for (let k = 0; k < 3; k++) { a[k] = Math.min(a[k], W[i * 3 + k]); b[k] = Math.max(b[k], W[i * 3 + k]) } let su = false; for (const k of A.piani) { const t = k.inv, u = t[0] * x + t[4] * y + t[8] * z + t[12], w = t[2] * x + t[6] * y + t[10] * z + t[14]; if (Math.abs(u) < k.w / 2 - 0.02 && Math.abs(w) < k.d / 2 - 0.02 && y > k.y - 0.8) { su = true; if (k.y - y > 0.012) segna(k.y - y, 'pavimento') } } if (!su && !A.sopra?.(x, z)) { const q = A.altezza(x, z) - y - scavo; if (q > 0.035) segna(q, 'neve') } }
  /** Quanto è dentro un bordo, dati i triangoli vicini [[F, o], …]. */
  const quanto = (L, p, che) => { if (!L.some(([F, o]) => taglia(F, o, ...p))) return; for (let i = SCALINI.length - 1; i >= 0; i--) { const k = SCALINI[i]; if (k <= peggio) return; if (!LIBERA.some((d) => { const x = d[0] * k, y = d[1] * k, z = d[2] * k; return !L.some(([F, o]) => taglia(F, o, p[0] + x, p[1] + y, p[2] + z, p[3] + x, p[4] + y, p[5] + z)) })) { segna(k, che, p); return } } }
  const mio = new Float32Array(n / 3 * 13); for (let i = 0; i < n / 3; i++) { const o = i * 13; for (let k = 0; k < 9; k++) mio[o + k] = W[i * 9 + k]; e.set(W[i * 9 + 3] - W[i * 9], W[i * 9 + 4] - W[i * 9 + 1], W[i * 9 + 5] - W[i * 9 + 2]).cross(f.set(W[i * 9 + 6] - W[i * 9], W[i * 9 + 7] - W[i * 9 + 1], W[i * 9 + 8] - W[i * 9 + 2])).normalize(); mio[o + 9] = e.x; mio[o + 10] = e.y; mio[o + 11] = e.z }
  const incontra = (F, o, p, g) => { for (let k = 0; k < 3; k++) { if (Math.min(F[o + k], F[o + 3 + k], F[o + 6 + k]) > Math.max(p[k], p[k + 3]) + g || Math.max(F[o + k], F[o + 3 + k], F[o + 6 + k]) < Math.min(p[k], p[k + 3]) - g) return false } return true }
  for (const z of A.zuppe) {
    const L = new Set(), S = new Set(); for (let q = Math.floor((a[0] - 0.4) / LATO); q <= Math.floor((b[0] + 0.4) / LATO); q++) for (let g = Math.floor((a[2] - 0.4) / LATO); g <= Math.floor((b[2] + 0.4) / LATO); g++) { const h = q * 100003 + g; for (const k of z.celle.get(h) ?? []) if (!L.has(k) && z.vivo(k)) L.add(k); for (const k of z.spigoli.get(h) ?? []) if (z.vivo(z.B[k][6])) S.add(k) }
    const T1 = [...L].map((k) => [z.T, k * 13]).filter(([F, o]) => incontra(F, o, [...a, ...b], 0.4)), visti = new Set()
    for (let i = 0; i < n; i += 3) for (let j = 0; j < 3; j++) { const x = (i + j) * 3, y = (i + (j + 1) % 3) * 3, p = [W[x], W[x + 1], W[x + 2], W[y], W[y + 1], W[y + 2]], k = [p.slice(0, 3), p.slice(3)].map((q) => q.map((w) => Math.round(w * 500)).join()).sort().join(' '); if (visti.has(k)) continue; visti.add(k); const V = T1.filter(([F, o]) => incontra(F, o, p, 0.4)); if (V.length) quanto(V, p, 'struttura') }
    const T2 = Array.from({ length: n / 3 }, (_, i) => [mio, i * 13]); for (const k of S) quanto(T2, z.B[k], 'palo o bordo')
  }
  return [peggio, dove, qui]
}
