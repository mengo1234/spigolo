// La neve ai piedi delle cose sottili — tronchi, paletti, pali dei cartelli — vicino a chi scia: un dosso basso portato dal vento,
// fatto dello stesso manto del terreno (neveAttorno di appoggio.js), quindi stessa luce, stesse tracce, nessun bordo.
// È una maglia sola che si ricompone quando ci si sposta; ogni dosso si calcola una volta e si tiene da parte.
import * as THREE from 'three'
import { anelli, dosso, maglieDosso, neveAttorno } from './appoggio.js'
import { sulTriangolo } from './manto.js'
import { perLivello } from './qualita.js'

/** Fin dove (metri), quanti al massimo, quanti lati e anelli. */
export const COLLETTI = { raggio: 20, quanti: 44, lati: 22, giri: 8 }
perLivello(COLLETTI, { leggera: { raggio: 14, quanti: 26, lati: 14, giri: 6 }, media: { raggio: 17, quanti: 34, lati: 18, giri: 7 }, ultra: { raggio: 28, quanti: 80, lati: 28, giri: 9 } })
const PASSO = 3, sfuma = (d, R) => { const k = Math.min(1, Math.max(0, (R - d) / (R * 0.3))); return k * k * (3 - 2 * k) }

/** Il terreno com'è disegnato adesso in (x, z), letto dai vertici del tassello che c'è sotto: quota e, in g, la gobba del pomeriggio. */
const LATO = 160
function sotto(ap, x, z, g = null) {
  const u = (x - ap.min[0]) / LATO, v = (z - ap.min[1]) / LATO, i = Math.floor(u), j = Math.floor(v), o = ap.tasselli.get(j * 100 + i); if (!o) return ap.altezza(x, z)
  const n = o.userData.n, W = n + 1, A = (u - i) * n, B = (v - j) * n, a = Math.min(n - 1, Math.floor(A)), b = Math.min(n - 1, Math.floor(B)), s = A - a, t = B - b, k = b * W + a
  const giu = s + t < 1, K = giu ? [k, k + 1, k + W] : [k + W + 1, k + W, k + 1], w = giu ? [1 - s - t, s, t] : [s + t - 1, 1 - s, 1 - t], { position: P, gobba: G } = o.geometry.attributes
  if (g) for (let q = 0; q < 3; q++) g.push(G ? w[0] * G.array[K[0] * 3 + q] + w[1] * G.array[K[1] * 3 + q] + w[2] * G.array[K[2] * 3 + q] : 0)
  return w[0] * P.array[K[0] * 3 + 1] + w[1] * P.array[K[1] * 3 + 1] + w[2] * P.array[K[2] * 3 + 1]
}
const finezza = (ap, x, z) => ap.tasselli.get(Math.floor((z - ap.min[1]) / LATO) * 100 + Math.floor((x - ap.min[0]) / LATO))?.userData.n ?? 0

export class Colletti {
  constructor(ap) { this.ap = ap; this.note = new Map(); this.x = this.z = 1e9; this.lavoro = null; this.firma = ''; this.posati = []; this.tenuti = new Map(); this.incisi = new Map() }

  /** Le cose sottili entro R metri, dalla più vicina: [distanza, x, z, raggio, albero, collare del modello]. */
  * vicine(x, z) { // a fette: fra pali, cartelli e steccati i candidati sono migliaia
    const T = []; for (const [k, w] of this.tenuti) { const d = Math.hypot(w.q[1] - x, w.q[2] - z); if (d < 70) T.push([0, ...w.q.slice(1)]); else if (!w.t.size || w.t.size === 1 && w.t.has('canale')) this.tenuti.delete(k) } // chi è stato sfondato resta finché si vede il suo solco
    const { ap } = this, R = COLLETTI.raggio, R2 = R * R, L = [], qui = (a, b, r = R2) => (a - x) * (a - x) + (b - z) * (b - z) < r, metti = (a, b, r, albero, piede) => { if (qui(a, b)) L.push([Math.hypot(a - x, b - z), a, b, r, albero, piede]) }; let g = 0
    const [buf, n] = ap.boschi.vicini; for (let k = 0; k < n; k++) { const o = k * 24, t = buf[o + 16], h = buf[o + 5]; if (t < 6 && h > 2.5) metti(buf[o + 17], buf[o + 18], (t === 4 ? 0.026 : 0.0165) * h, true) }
    yield; for (const q of ap.segni?.pali ?? []) metti(q.x, q.z, 0.045, false)
    yield
    const S = ap.segni?.scorta, pianta = (P, X, Z, giro, y) => { const c = Math.cos(giro), s = Math.sin(giro); for (const p of P) { const a = X + p[0] * c + p[1] * s, b = Z - p[0] * s + p[1] * c; if (qui(a, b) && Math.abs(sotto(ap, a, b) - y) < 0.6 + Math.hypot(p[0], p[1]) * 0.6) metti(a, b, p[4], false, p) } }
    if (S) { // le cose piantate: i modelli dicono dove si alza la neve (Banco.cumulo)
      for (const u of S.unici) if (u.piedi && u.o.visible && qui(u.x, u.z, (R + u.r + 2) ** 2) && Math.hypot(u.o.position.x - u.x, u.o.position.z - u.z) < 0.05) pianta(u.piedi, u.x, u.z, u.o.rotation.y, u.o.position.y)
      yield; for (const s of S.serie.values()) if (s.piedi) for (const e of s.lista) if (e.acceso && qui(e.casa[0], e.casa[1], (R + 4) ** 2)) pianta(s.piedi, e.casa[0], e.casa[1], e.casa[2], e.casa[3])
    }
    yield; for (const [a, b, s] of ap.contatti.fissi) if (s < 0.5 && !this.costruito(a, b)) metti(a, b, s, false)
    for (const [o, { punti }] of ap.contatti.noti) if (punti?.length && o.visible) { for (const q of punti) if (qui(q[0], q[1]) && !this.costruito(q[0], q[1])) metti(q[0], q[1], 0.06, false); if ((g += punti.length) > 500) { g = 0; yield } }
    yield; L.sort((a, b) => a[0] - b[0]); const fuori = T.slice(0, COLLETTI.quanti >> 1)
    for (const q of L) { // due pezzi dello stesso piede fanno un dosso solo; attorno alle case e sulle strade la neve ce l'hanno già loro
      if (fuori.length >= COLLETTI.quanti) break
      if (fuori.some((w) => Math.hypot(w[1] - q[1], w[2] - q[2]) < (q[4] ? 0.2 : 0.45)) || !q[4] && (ap.paese?.occupato(q[1], q[2]) || this.gia(q[1], q[2]))) continue
      fuori.push(q)
    }
    return fuori
  }
  /** I cannoni e i piloni hanno già il loro dosso (cumuli in appoggio.js). */
  gia(x, z) { const { ap } = this; return ap.cannoni.some((c) => c.lista.some((p) => Math.hypot(p.x - x, p.z - z) < 1.6)) || ap.impianti.some((i) => i.piloni.some((p) => Math.hypot(p.x - x, p.z - z) < 1.8)) }
  costruito(x, z) { const { ap } = this; return ap.case.some((c) => c.p && Math.hypot(c.p[0] - x, c.p[1] - z) < 24) }

  chiave(x, z) { return `${Math.round(x * 20)},${Math.round(z * 20)},${finezza(this.ap, x, z)}` }
  posto(x, z) { return `${Math.round(x * 20)},${Math.round(z * 20)}` }

  // ───────── La neve che si muove: impronta.js scava nel dosso; qui si sa dov'è alto, e quando il suo quadretto serve altrove il buco resta nel dosso
  /** Quota della cima del dosso in (x, z), o −1e9. */
  quota(x, z) {
    let y = -1e9; for (const { q, f } of this.posati) {
      const dx = x - q[1], dz = z - q[2]; if (dx * dx + dz * dz > f.R * f.R) continue
      const L = f.lati, i = Math.floor((Math.atan2(dz, dx) / 6.2832 + 1) * L) % L, k = (i + 1) % L; for (let j = 0; j + 1 < f.giri; j++) { const a = j * L + i, b = j * L + k, h = Math.max(sulTriangolo(f.P, a, b, a + L, x, z), sulTriangolo(f.P, b, b + L, a + L, x, z)); if (h > -1e8) { if (h > y) { y = h; this.tinta = (1 - f.C[a * 4]) * f.C[a * 4 + 3] } break } }
    }
    return y
  }
  accanto(t, f) { const L = 1.12; for (const w of this.posati) if (Math.hypot(Math.max(t.a * L - w.q[1], w.q[1] - (t.a + 1) * L, 0), Math.max(t.b * L - w.q[2], w.q[2] - (t.b + 1) * L, 0)) < w.f.R) f(w) }
  /** Un canale lo ha tagliato (solchi.js): resta al suo posto finché si vede. */
  segna(x, z) { for (const { q, f } of this.posati) if (Math.hypot(q[1] - x, q[2] - z) < f.R + 0.9) { const k = this.posto(q[1], q[2]); let w = this.tenuti.get(k); if (!w) this.tenuti.set(k, (w = { q, t: new Set() })); w.t.add('canale') } }
  /** Un quadretto d'impronta è nato qui sopra: da adesso il dosso non si scambia con altri. */
  tieni(t) { this.accanto(t, ({ q, f }) => { const k = this.posto(q[1], q[2]); let w = this.tenuti.get(k); if (!w) this.tenuti.set(k, (w = { q, t: new Set() })); w.f = f; w.t.add(t) }) }
  /** Quel quadretto serve altrove: la forma del buco passa nel dosso, che resta rotto per tutta la partita. */
  incidi(t, media) {
    for (const [k, w] of this.tenuti) { if (!w.t.delete(t)) continue; const f = w.f; if (!f) continue // anche se nel frattempo si è lontani
      const n = f.lati * f.giri; let G = this.incisi.get(k), tocca = false; if (G?.length !== n) G = new Float32Array(n)
      for (let q = 0; q < n; q++) { const m = media(t, f.P[q * 3], f.P[q * 3 + 2]); if (m < -0.004) { G[q] = Math.min(G[q], m); tocca = true } }
      if (tocca) { this.incisi.set(k, G); for (const c of [...this.note.keys()]) if (c.startsWith(k + ',')) this.note.delete(c); this.x = 1e9 } }
  }

  /** La forma di un dosso, dalla memoria o calcolata adesso. */
  forma([, x, z, r, albero, piede]) {
    const k = this.chiave(x, z); let f = this.note.get(k); if (f) return f
    const { lati, giri } = COLLETTI, P = [], C = [], D = [], G = [], caso = Math.abs(Math.sin(x * 12.9 + z * 78.2) * 43758.5) % 1
    dosso(this.ap, (this.terreno ??= (a, b) => sotto(this.ap, a, b)), albero ? { x, z, r, alto: 0.10 + 0.42 * r + 0.10 * caso, largo: 0.62 + 2.1 * r, vento: 0.22, dolce: 0.3 } : { x, z, r: r * 1.1, alto: (piede ? piede[3] : 0.085) * (1.05 + 0.4 * caso), largo: (piede ? piede[2] : 0.42) * (1.15 + 0.3 * caso), vento: 0.4, dolce: 0.3 }, lati, (this.anelli ??= anelli(giri)), P, C, D)
    const via = this.incisi.get(this.posto(x, z)); if (via?.length === lati * giri) for (let q = 0; q < via.length; q++) if (via[q]) { const y = (P[q * 3 + 1] += via[q]) - this.terreno(P[q * 3], P[q * 3 + 2]); C[q * 4 + 3] *= Math.min(1, Math.max(0, y / 0.03)); if (y < 0.004) P[q * 3 + 1] -= 0.02 } // quello che sci e scarponi si sono portati via
    for (let q = 0; q < P.length; q += 3) sotto(this.ap, P[q], P[q + 2], G)
    const g = new THREE.BufferGeometry(), I = []; maglieDosso(I, 0, lati, giri); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals()
    if (this.note.size > 600) this.note.clear(); f = { P, C, D, G, N: g.attributes.normal.array, R: 0, lati, giri }; for (let q = (giri - 1) * lati * 3; q < P.length; q += 3) f.R = Math.max(f.R, Math.hypot(P[q] - x, P[q + 2] - z))
    this.note.set(k, f); return f
  }

  prepara() {
    const { lati, giri, quanti } = COLLETTI, n = lati * giri, I = []; this.taglia = `${lati},${giri},${quanti}`; this.note.clear(); this.anelli = null
    const g = new THREE.BufferGeometry(); for (const [k, s] of [['position', 3], ['normal', 3], ['color', 4], ['dati', 3], ['gobba', 3]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * quanti * s), s).setUsage(THREE.DynamicDrawUsage))
    for (let q = 0; q < quanti; q++) maglieDosso(I, q * n, lati, giri); g.setIndex(I); g.setDrawRange(0, 0); this.perUno = I.length / quanti
    if (!this.o) { this.o = new THREE.Mesh(g, neveAttorno(this.ap)); this.o.receiveShadow = true; this.o.renderOrder = -1; this.o.frustumCulled = false; this.o.matrixAutoUpdate = false; this.o.userData.senzaPiede = true; this.ap.scena.add(this.o) } else { this.o.geometry.dispose(); this.o.geometry = g }
  }

  * componi(x, z) {
    const L = yield* this.vicine(x, z); yield; const F = []; for (const q of L) { const nuova = !this.note.has(this.chiave(q[1], q[2])); F.push(this.forma(q)); if (nuova) yield }
    this.posati = F.map((f, i) => ({ q: L[i], f }))
    const a = this.o.geometry.attributes, n = COLLETTI.lati * COLLETTI.giri
    F.forEach((f, i) => { a.position.array.set(f.P, i * n * 3); a.normal.array.set(f.N, i * n * 3); a.dati.array.set(f.D, i * n * 3); a.gobba.array.set(f.G, i * n * 3); const s = sfuma(L[i][0], COLLETTI.raggio), C = a.color.array, o = i * n * 4; for (let k = 0; k < n * 4; k += 4) { C[o + k] = f.C[k]; C[o + k + 1] = f.C[k + 1]; C[o + k + 2] = f.C[k + 2]; C[o + k + 3] = f.C[k + 3] * s } })
    for (const q of Object.values(a)) { q.clearUpdateRanges(); q.addUpdateRange(0, F.length * n * q.itemSize); q.needsUpdate = true }
    this.o.geometry.setDrawRange(0, F.length * this.perUno); this.quante = F.length
  }

  /** A ogni fotogramma. Con `subito` finisce adesso. */
  aggiorna(x, z, subito) {
    const { lati, giri, quanti } = COLLETTI; if (this.taglia !== `${lati},${giri},${quanti}`) { this.prepara(); this.x = 1e9; this.lavoro = null }
    const fine = finezza(this.ap, x, z) // il terreno sotto si è affinato: i dossi vanno riposati
    if (subito || !this.lavoro && (fine !== this.fine || Math.hypot(x - this.x, z - this.z) > PASSO || this.ap.contatti.noti.size !== this.viste && Math.random() < 0.02)) { this.x = x; this.z = z; this.fine = fine; this.viste = this.ap.contatti.noti.size; this.lavoro = this.componi(x, z) }
    if (!this.lavoro) return; const via = performance.now(); do { if (this.lavoro.next().done) { this.lavoro = null; break } } while (subito || performance.now() - via < 0.25)
  }
}
