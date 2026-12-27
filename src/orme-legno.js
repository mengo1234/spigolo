// Impronte e scie sul legno innevato: terrazze, scale, pedane. Il manto ha già le sue (impronta.js, solchi.js, tracce.js); qui la neve è un velo sopra le assi,
// quindi non si scava: dove il piede preme la neve se ne va, l'orlo si alza appena e sotto si rivede il legno, bagnato.
// È una carta fitta che gira con chi gioca (il punto x, z del mondo sta sempre nella stessa casella): src/luce.js la legge quando posa la neve sulle cose.
//   R  quanto è pestato    G  a che quota, a giri di 16 metri (così non si vede sul tavolo o sul tetto)    B  la neve lasciata dagli scarponi sul legno pulito
// Vale sempre, non solo quando nevica. Nevicando le orme si riempiono; quella portata sotto le suole si scioglie. Senza orme non costa niente.
import * as THREE from 'three'
import { LUCE } from './luce.js'
import { perLivello } from './qualita.js'

/** n: caselle per lato · cella: metri · gente: ogni quanti fotogrammi si guarda chi cammina (0 = solo chi gioca) */
export const CARTA = { n: 1024, cella: 0.02, gente: 3 }
perLivello(CARTA, { leggera: { n: 512, cella: 0.03, gente: 0 }, media: { n: 512, cella: 0.03, gente: 6 }, ultra: { n: 1024, cella: 0.0155, gente: 2 } })
const T = 16, GIRO = 16, RIEMPIE = 0.35, SCIOGLIE = 70 // caselle per quadretto · metri · neve che ricopre un'orma (in `scesa`) · secondi per dimezzare quella portata
const limita = (v, a, b) => Math.min(b, Math.max(a, v)), liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const caso = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }

export class OrmeLegno {
  constructor(N) { this.N = N; this.ap = N.ap; this.usati = new Map(); this.cx = this.cz = 0; this.scesa = 0; this.t = 0; this.k = 0; this.gente = new WeakMap(); this.carico = [0, 0]; this.sciPrima = null }
  /** Le assi (o le lastre) in un punto: { y, velo }, o null. velo: la neve pestata che c'è comunque. */
  assi(x, z, y = null) { const p = this.ap.festa?.pedana?.(x, z); if (p != null && (y == null || Math.abs(y - p) < 0.5)) return { y: p, velo: 0 }; const t = this.ap.terrazze?.trova(x, z, y); return t ? { y: t.y, velo: t.v < t.T.z1 ? t.T.velo : 0 } : null }
  prepara() {
    if (this.n === CARTA.n && this.cella === CARTA.cella) return
    this.via(); this.n = CARTA.n; this.cella = CARTA.cella; this.lato = this.n * this.cella; this.D = new Uint8Array(this.n * this.n * 4); this.usati.clear()
    const t = this.trama = new THREE.DataTexture(this.D, this.n, this.n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; LUCE.uOrme.value = t
  }
  via() { if (this.trama) { this.trama.dispose(); this.trama = null; LUCE.uOrme.value = LUCE.uPolvere.value } LUCE.uOrmeDove.value.w = 0; this.n = 0 }
  /** Chi gioca si è spostato: i quadretti rimasti fuori si puliscono, perché lo stesso posto della carta serve più avanti. */
  centro(x, z) {
    if (!this.trama || Math.hypot(x - this.cx, z - this.cz) < 0.5) return; this.cx = x; this.cz = z; const L = this.cella * T, R = this.lato / 2 - L
    for (const [w, [i, j]] of this.usati) if (Math.abs((i + 0.5) * L - x) > R || Math.abs((j + 0.5) * L - z) > R) { this.pulisci(w); this.usati.delete(w) }
    this.manda()
  }
  pulisci(w) { const m = this.n / T, a = (w % m) * T, b = Math.floor(w / m) * T; for (let j = 0; j < T; j++) { const s = ((b + j) * this.n + a) * 4; this.D.fill(0, s, s + T * 4) } this.sporca(w) }
  sporca(w) { if (this.tutta) return; const m = this.n / T, a = (w % m) * T, b = Math.floor(w / m) * T; if ((this.sporche = (this.sporche ?? 0) + 1) > 24) { this.tutta = true; this.trama.clearUpdateRanges() } else for (let j = 0; j < T; j++) this.trama.addUpdateRange(((b + j) * this.n + a) * 4, T * 4); this.trama.needsUpdate = true }
  manda() { LUCE.uOrmeDove.value.set(this.cx, this.cz, this.lato, this.usati.size ? 1 : 0) }

  /** Preme una forma. f(lungo, largo) → 0..1 in metri attorno a (x, z), girata di r; mezzo: fin dove arriva. press: quanta neve toglie; lascia: quanta ne posa. */
  premi(x, z, y, r, mezzo, press, lascia, f) {
    this.prepara(); if (Math.abs(x - this.cx) + Math.abs(z - this.cz) > this.lato * 0.4) { if (!this.usati.size) { this.cx = x; this.cz = z } else return }
    const c = this.cella, n = this.n, m = n / T, D = this.D, sx = Math.sin(r), sz = -Math.cos(r), q = Math.round((((y / GIRO) % 1) + 1) % 1 * 255), a0 = Math.floor((x - mezzo) / c) - 1, a1 = Math.ceil((x + mezzo) / c) + 1, b0 = Math.floor((z - mezzo) / c) - 1, b1 = Math.ceil((z + mezzo) / c) + 1
    for (let j = Math.floor(b0 / T); j <= Math.floor(b1 / T); j++) for (let i = Math.floor(a0 / T); i <= Math.floor(a1 / T); i++) {
      const w = (((j % m) + m) % m) * m + ((i % m) + m) % m, o = this.usati.get(w); if (!o || o[0] !== i || o[1] !== j) { this.pulisci(w); this.usati.set(w, [i, j]) } else this.sporca(w)
      const A = Math.max(a0, i * T), B = Math.min(a1, i * T + T - 1), E = Math.max(b0, j * T), F = Math.min(b1, j * T + T - 1)
      for (let v = E; v <= F; v++) for (let u = A; u <= B; u++) {
        const X = (u + 0.5) * c - x, Z = (v + 0.5) * c - z, k = ((((v % n) + n) % n) * n + ((u % n) + n) % n) * 4, p = f(X * sx + Z * sz, -X * sz + Z * sx)
        if (Math.abs(((D[k + 1] - q + 128 + 256) & 255) - 128) > 2) { if (p <= 0 && D[k] + D[k + 2]) continue; D[k] = D[k + 2] = 0 } // un altro piano: vale l'ultimo passato
        D[k + 1] = q; if (p <= 0) continue
        const g = 0.82 + 0.18 * caso(u, v); D[k] = Math.max(D[k], 255 * press * p * g); D[k + 2] = Math.max(D[k + 2] * (1 - 0.5 * p), 255 * lascia * p * g)
      }
    }
    this.manda()
  }
  /** La suola di uno scarpone: punta tonda, tacco staccato, tasselli. */
  suola(a, b) {
    const c = this.cella, largo = a > 0 ? 0.052 : 0.043, d = Math.hypot(Math.max(0, Math.abs(a) - 0.155 + largo), b) - largo, dentro = liscio(c * 0.7, -c * 0.7, d); if (dentro <= 0) return 0
    const arco = 1 - 0.65 * liscio(0.028, 0.012, Math.abs(a + 0.035)), tasselli = c < 0.016 ? 1 - 0.45 * liscio(0.2, 0.55, Math.cos(a * 180) * 0.8 + Math.cos(b * 150) * 0.25) : 1
    return dentro * arco * tasselli
  }
  /** Un passo sul legno. carico: la neve sotto quella suola, 0..1; torna quanta ne resta. */
  passo1(x, z, { y, velo }, r, carico = 0, forza = 1) {
    const P = Math.max(this.N.posata, velo); if (P < 0.03 && carico < 0.04) return carico
    this.premi(x, z, y, r, 0.19, limita(0.72 + 0.28 * forza, 0, 1), limita(carico * 0.95 * (1 - 0.8 * liscio(0.1, 0.4, P)), 0, 1), (a, b) => this.suola(a, b)); return limita(carico * 0.74 + 0.12 * P, 0, 1)
  }
  /** Una lamina, una tavola o un corpo che scivola da un punto all'altro: una striscia di legno pulito, con i bordi strappati. */
  striscia(x0, z0, x1, z1, y, largo, press, lascia = 0) {
    const l = Math.hypot(x1 - x0, z1 - z0); if (l < 0.01 || l > 2.5) return
    const s0 = x0 + z0; this.premi((x0 + x1) / 2, (z0 + z1) / 2, y, Math.atan2(x1 - x0, z0 - z1), l / 2 + largo, press, lascia, (a, b) => { const d = Math.hypot(Math.max(0, Math.abs(a) - l / 2), b) - largo * (0.9 + 0.2 * caso(Math.round((a + s0) * 9), b > 0 ? 1 : 2)); return liscio(this.cella, -this.cella, d) * (0.8 + 0.2 * caso(Math.round(b * 90), 5)) })
  }
  /** Chi scia o va in tavola sulla pedana. piedi: i punti sotto gli attrezzi. */
  scivola(d, piedi, largo) {
    this.d = d; this.centro(d.x, d.z); const A = this.assi(d.x, d.z, d.y ?? this.ap.altezza(d.x, d.z)), y = A?.y, S = this.sciPrima; if (!A || d.aria) { this.sciPrima = null; this.carico[0] = this.carico[1] = 0.9; return }
    if (S && this.N.posata > 0.03) { if (Math.hypot(piedi[0].x - S[0], piedi[0].z - S[1]) < 0.05) return; piedi.forEach((p, i) => this.striscia(S[i * 2], S[i * 2 + 1], p.x, p.z, y, d.caduta ? 0.26 : largo, 0.95)) }
    this.sciPrima = piedi.flatMap((p) => [p.x, p.z])
  }
  /** Un piede di chi gioca a piedi. Vero se era sul legno, e l'orma è già fatta. */
  piede(d, i, f, v) {
    this.d = d; this.centro(d.x, d.z); const y = this.assi(f.x, f.z, d.y); if (!y) { this.carico[i] = Math.min(1, this.carico[i] + 0.4); return false } // sulla neve la suola si carica
    this.carico[i] = this.passo1(f.x, f.z, y, f.r, this.carico[i], limita(0.5 + v / 5, 0, 1)); return true
  }
  /** Gli altri che vanno e vengono sulla terrazza. */
  altri() {
    const d = this.d, P = this.ap.persone;  if (!d || !P?.vicine) return; const L = this.lista ??= []; L.length = 0
    for (const q of P.vicine(d.x, d.z, Math.min(9, this.lato * 0.4), L)) {
      const g = this.gente.get(q); if (!g) { this.gente.set(q, { x: q.x, z: q.z, i: 0, c: 0.5 }); continue }
      const X = q.x - g.x, Z = q.z - g.z, l = Math.hypot(X, Z); if (l < 0.55) continue; g.x = q.x; g.z = q.z; if (l > 1.6) continue
      const y = this.assi(q.x, q.z); if (!y) { g.c = 0.9; continue } const s = (g.i ^= 1) ? 0.09 : -0.09, r = Math.atan2(X, -Z); g.c = this.passo1(q.x - Z / l * s, q.z + X / l * s, y, r + s * 1.4, g.c, 0.6)
    }
  }
  passo(dt) {
    this.tutta = false; this.sporche = 0
    if (CARTA.gente && ++this.k % CARTA.gente === 0) this.altri()
    if (!this.usati.size) { this.scesa = this.N.scesa; return }
    this.t += dt; const giu = this.N.scesa - this.scesa; if (giu < 0.03 && this.t < 4) return // a scatti piccoli: un ritocco ogni qualche secondo
    const r = Math.round(255 * giu / RIEMPIE), b = 0.5 ** (this.t / SCIOGLIE); if (giu >= 0.03) this.scesa = this.N.scesa; this.t = 0; const D = this.D, m = this.n / T
    for (const w of [...this.usati.keys()]) { const A = (w % m) * T, B = Math.floor(w / m) * T; let resta = 0; for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) { const k = ((B + j) * this.n + A + i) * 4; if (giu >= 0.03) D[k] = Math.max(0, D[k] - r); D[k + 2] = Math.floor(D[k + 2] * b); if (this.N.posata < 0.03) D[k] = Math.floor(D[k] * b); resta += D[k] + D[k + 2] } if (!resta) this.usati.delete(w); this.sporca(w) }
    this.manda()
  }
}
