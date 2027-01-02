// L'impronta del corpo: quando si cade la neve si schiaccia con la forma vera di chi ci finisce sopra — casco, busto, bacino, braccia, gambe, sci — e
// quello che manca si alza sugli orli. Ogni parte preme secondo quanto pesa; la neve decide quanto cede: due dita in pista, mezzo metro nella farina.
// È una griglia fitta fatta di quadretti che nascono solo dove il corpo passa. Il buco si vede con lo stesso trucco di solchi.js: prima l'impronta, poi chi
// scia, poi un coperchio che scrive solo la profondità; quando arriva il pendio, lì non passa.
import * as THREE from 'three'
import { limita } from './corpo.js'
import { sottopelle } from './neve-mossa.js'
import { FLETTE } from './attrezzi-forme.js'

const CELLA = 0.028, N = 40, G = 12, B = N + 1 + 2 * G, V = N + 1, ORDINE = -30 // quadretti di 1,12 m con un punto ogni 28 mm; in memoria hanno dodici giri in più, così frane, orli e normali combaciano ai bordi
const INTATTA = 9
const caso = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }

// Dove la neve tiene e dove si rompe a zolle: due disegni di 3,6 m che si ripetono senza bordi, calcolati una volta sola
const LATO = 128, RIPIDO = new Float32Array(LATO * LATO), SASSO = new Float32Array(LATO * LATO)
{ const g = (x, z, n, s) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), c = (p, q) => caso(p % n + s, q % n + s * 3); return (c(i, j) * (1 - a) + c(i + 1, j) * a) * (1 - b) + (c(i, j + 1) * (1 - a) + c(i + 1, j + 1) * a) * b }
  for (let j = 0; j < LATO; j++) for (let i = 0; i < LATO; i++) { const u = i / LATO, v = j / LATO, k = j * LATO + i, g1 = g(u * 18, v * 18, 18, 1), g2 = g(u * 52, v * 52, 52, 7), g3 = g(u * 100, v * 100, 100, 3); RIPIDO[k] = 0.7 + 0.5 * g1 + 0.35 * g2; SASSO[k] = 0.25 + 0.75 * g1 + 0.6 * Math.max(0, g2 - 0.45) * 2 + 0.35 * (g3 - 0.5) } }

export class Impronta {
  /** quota(x, z): la neve com'è disegnata; margine(x, z): quanto si è dentro la pista. n: quanti quadretti restano (i più vecchi si riusano). */
  constructor(scena, materia, quota, margine, n = 60) {
    // nuda: il terreno; quota: la cima della neve, con quella riportata dal vento sopra (`sopra`, la mette effetti.js: manto.js)
    Object.assign(this, { nuda: quota, quota: (x, z) => Math.max(quota(x, z), this.sopra?.(x, z) ?? -1e9), margine, n, usa: n }); this.dove = new Map(); this.T = []; this.k = 0; this.sporchi = new Set()
    const g = this.g = new THREE.BufferGeometry(), c = this.c = new THREE.BufferGeometry(), at = (geo, nome) => { const a = new THREE.BufferAttribute(new Float32Array(n * V * V * 3), 3); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(nome, a); return a }
    this.P = at(g, 'position'); this.N = at(g, 'normal'); this.D = at(g, 'dati'); this.K = at(c, 'position')
    const I = new Uint32Array(n * N * N * 6); let q = 0
    for (let t = 0; t < n; t++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = t * V * V + j * V + i; I.set([a, a + V, a + 1, a + 1, a + V, a + V + 1], q); q += 6 }
    g.setIndex(new THREE.BufferAttribute(I, 1)); c.setIndex(g.index)
    this.m = new THREE.Mesh(g, materia); this.m.receiveShadow = true; this.m.renderOrder = ORDINE
    const cieco = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); cieco.userData.insieme = [0, 0]
    this.o = new THREE.Mesh(c, cieco); this.o.renderOrder = ORDINE + 2; sottopelle(this.o, c) // segue il coperchio: si vede e si spegne con lui
    for (const m of [this.m, this.o]) { m.frustumCulled = false; m.visible = false; m.matrixAutoUpdate = false; m.userData.senzaPiede = true; m.geometry.setDrawRange(0, 0); scena.add(m) }
  }
  lunga(n) { this.usa = limita(n | 0, 12, this.n); this.svuota() }
  svuota() { for (const t of this.T) if (t && this.dove.get(t.k) === t) this.lascia(t); this.dove.clear(); this.T.length = 0; this.k = 0; this.sporchi.clear(); this.lotto = null; this.m.visible = this.o.visible = false; this.g.setDrawRange(0, 0); this.c.setDrawRange(0, 0) }

  // ───────── La memoria: i quadretti sono contati, quello che ci si è scavato no. Chi serve altrove lascia qui la sua forma, e la riprende quando ci si ripassa vicino
  /** t sta per essere riusato. */
  lascia(t) {
    this.perso?.(t); if (!this.ricordi) return; let c = false, su = false, via = false; for (let q = 0; q < B * B; q++) { if (t.giu[q] < -0.004) c = true; if (t.su[q] > 0.004) su = true; if (t.via[q]) via = true } if (!c) return
    const mm = (A) => { const D = new Int16Array(B * B); for (let q = 0; q < D.length; q++) D[q] = Math.round(limita(A[q], -3, 3) * 10000); return D }
    this.ricordi.delete(t.k); this.ricordi.set(t.k, { a: t.a, b: t.b, giu: mm(t.giu), su: su ? mm(t.su) : null, tinta: su ? mm(t.tinta) : null, via: via ? t.via.slice() : null, duro: t.duro, nuda: this.nuda((t.a + 0.5) * N * CELLA, (t.b + 0.5) * N * CELLA) })
    if (this.ricordi.size > this.quanti()) this.ricordi.delete(this.ricordi.keys().next().value)
  }
  /** Chi scia o cammina è in (x, z): se lì vicino c'è una buca vecchia più vicina di un quadretto in uso, i due si scambiano. Uno ogni qualche fotogramma. */
  richiama(x, z) {
    this.qui = [x, z]; if (!this.ricordi?.size || (this.turno = (this.turno ?? 0) + 1) % 4 || this.lotto || this.sporchi.size) return
    const L3 = N * CELLA, d = (t) => Math.hypot((t.a + 0.5) * L3 - x, (t.b + 0.5) * L3 - z); if (this.turno % 32 === 0 || !this.vicini) { this.vicini = []; for (const r of this.ricordi.values()) if (d(r) < 34) this.vicini.push(r); this.vicini.sort((p, q) => d(q) - d(p)) }
    while (this.vicini.length) { const r = this.vicini.pop(), k = r.a * 65536 + r.b; if (this.ricordi.get(k) !== r || this.dove.has(k)) continue
      if (Math.abs(this.nuda((r.a + 0.5) * L3, (r.b + 0.5) * L3) - r.nuda) > 0.04) { this.ricordi.delete(k); continue } // ci è passato il gatto
      if (this.T.length >= this.usa) { let lontano = 0; for (const t of this.T) lontano = Math.max(lontano, d(t)); if (d(r) > lontano - 2) { this.vicini.length = 0; return } }
      this.quadretto(r.a, r.b); return }
  }
  /** Il posto da riusare: uno mai usato, se no il più lontano da chi guarda. */
  posto() {
    if (this.k < this.usa) return this.k++; if (!this.qui) return this.k++ % this.usa; let i = 0, m = -1; const L3 = N * CELLA, [x, z] = this.qui
    for (let q = 0; q < this.usa; q++) { const t = this.T[q], d = t ? Math.hypot((t.a + 0.5) * L3 - x, (t.b + 0.5) * L3 - z) : 1e9; if (d > m) { m = d; i = q } } return i
  }

  /** Il quadretto (a, b), nuovo o già premuto. giu: dove il corpo è arrivato (≤ 0); base: la quota della neve intatta. */
  quadretto(a, b) {
    const k = a * 65536 + b; let t = this.dove.get(k); if (t) return t
    const i = this.posto(); t = this.T[i]; if (t) { this.lascia(t); this.dove.delete(t.k); this.accanto(t.a, t.b) } else t = this.T[i] = { giu: new Float32Array(B * B), su: new Float32Array(B * B), tinta: new Float32Array(B * B), base: new Float32Array(B * B), ripido: new Float32Array(B * B), sasso: new Float32Array(B * B), via: new Uint8Array(B * B), foto: new Float32Array(B * B), tolto: new Uint8Array(B * B), soli: [] }
    Object.assign(t, { k, a, b, i, fresco: true }); t.giu.fill(0); t.via.fill(0); this.dove.set(k, t); this.accanto(a, b); this.sporchi.add(t)
    const U = this.sopra && this.portata(a, b); let colmo = 0; for (let j = 0; j < B; j++) for (let h = 0; h < B; h++) { const x = (a * N + h - G) * CELLA, z = (b * N + j - G) * CELLA, q = j * B + h, w = ((b * N + j) & LATO - 1) * LATO + ((a * N + h) & LATO - 1), y = this.nuda(x, z), s = U ? Math.max(0, U[q] - y) : 0; t.base[q] = y + s; t.su[q] = s; t.tinta[q] = s > 0 ? this.S_[q] : 0; if (s > colmo) colmo = s; t.ripido[q] = RIPIDO[w]; t.sasso[q] = SASSO[w] }
    t.duro = colmo > 0.03 ? 0.25 * (this.duro ?? 0) : this.duro ?? 0; t.mar = Math.min(4, this.margine((a + 0.5) * N * CELLA, (b + 0.5) * N * CELLA)); if (colmo > 0.01) this.toccato?.(t); this.riprendi(t); return t // la neve riportata è soffice anche in pista
  }

  /** Se qui si era già scavato, si riparte da lì: anche il dosso torna com'era sotto la buca. */
  riprendi(t) {
    const r = this.ricordi?.get(t.k); if (!r) return; this.ricordi.delete(t.k); if (Math.abs(this.nuda((t.a + 0.5) * N * CELLA, (t.b + 0.5) * N * CELLA) - r.nuda) > 0.04) return
    for (let q = 0; q < B * B; q++) { t.giu[q] = r.giu[q] / 10000; if (r.su) { const s = r.su[q] / 10000; t.base[q] += s - t.su[q]; t.su[q] = s; t.tinta[q] = r.tinta[q] / 10000 } } if (r.via) t.via.set(r.via); t.duro = r.duro
  }

  /** La neve riportata su tutto il quadretto: letta un punto sì e uno no, in mezzo la media (le sue maglie sono più larghe). null se non ce n'è. */
  portata(a, b) {
    const U = this.U_ ??= new Float32Array(B * B), S = this.S_ ??= new Float32Array(B * B); let c = false
    for (let j = 0; j < B; j += 2) for (let h = 0; h < B; h += 2) if ((U[j * B + h] = this.sopra((a * N + h - G) * CELLA, (b * N + j - G) * CELLA)) > -1e8) { c = true; S[j * B + h] = this.scura?.() ?? 0 } else S[j * B + h] = 0
    if (!c) return null; const m = (p, q) => (p < -1e8 || q < -1e8 ? Math.min(p, q) : (p + q) / 2)
    for (let j = 0; j < B; j += 2) for (let h = 1; h < B; h += 2) { const q = j * B + h; U[q] = m(U[q - 1], U[q + 1]); S[q] = (S[q - 1] + S[q + 1]) / 2 }
    for (let j = 1; j < B; j += 2) for (let h = 0; h < B; h++) { const q = j * B + h; U[q] = m(U[q - B], U[q + B]); S[q] = (S[q - B] + S[q + B]) / 2 } return U
  }

  /** La neve sotto è stata spostata (lama del gatto, cannone): le buche scavate alla quota di prima non ci sono più. */
  rivedi() {
    const L = N * CELLA; for (const t of this.dove.values()) { let mosso = false; for (const [u, v] of [[0, 0], [N, 0], [0, N], [N, N], [N / 2, N / 2]]) if (Math.abs(this.quota(t.a * L + u * CELLA, t.b * L + v * CELLA) - t.base[(v + G) * B + u + G]) > 0.03) { mosso = true; break }
      if (!mosso) continue; t.giu.fill(0); t.via.fill(0); for (let j = 0; j < B; j++) for (let h = 0; h < B; h++) { const x = (t.a * N + h - G) * CELLA, z = (t.b * N + j - G) * CELLA, q = j * B + h; t.base[q] = this.quota(x, z); t.su[q] = t.base[q] - this.nuda(x, z) } this.sporchi.add(t); this.accanto(t.a, t.b); this.rifatti = true }
    return this.rifatti
  }

  /** Chi confina con (a, b) va ridisegnato: ha un vicino nuovo, o l'ha perso. */
  accanto(a, b) { for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const t = (i || j) && this.dove.get((a + i) * 65536 + b + j); if (t) this.sporchi.add(t) } }

  /**
   * Preme una parte del corpo: una capsula da p a q (nel mondo) di raggio r. peso: metri che la neve cede sotto di lei oltre a dove arriva;
   * fondo: oltre non si scende (la neve sotto è compatta). Qui si scrive solo la forma; frane e orli li fa `aggiorna`.
   */
  premi(px, py, pz, qx, qy, qz, r, peso, fondo, passo=3) {
    if (this.vietato?.(px, pz)) return // davanti alla lama del gatto la neve se ne va subito: l'impronta restava in aria, a colonne
    const x0 = Math.min(px, qx) - r, x1 = Math.max(px, qx) + r, z0 = Math.min(pz, qz) - r, z1 = Math.max(pz, qz) + r, ux = qx - px, uz = qz - pz, L = ux * ux + uz * uz, L3 = N * CELLA, g = G * CELLA
    if (Math.min(py, qy) - r - peso > this.quota((px + qx) / 2, (pz + qz) / 2) + 0.1) return // questa parte è per aria
    for (let b = Math.floor((z0 - g) / L3); b <= Math.floor((z1 + g) / L3); b++) for (let a = Math.floor((x0 - g) / L3); a <= Math.floor((x1 + g) / L3); a++) {
      const X0 = (a * N - G) * CELLA, Z0 = (b * N - G) * CELLA, i0 = Math.max(0, Math.ceil((x0 - X0) / CELLA)), i1 = Math.min(B - 1, Math.floor((x1 - X0) / CELLA)), j0 = Math.max(0, Math.ceil((z0 - Z0) / CELLA)), j1 = Math.min(B - 1, Math.floor((z1 - Z0) / CELLA)); if (i0 > i1 || j0 > j1) continue
      let t = this.dove.get(a * 65536 + b), cambia = false
      if (!t) { // un quadretto nuovo solo se qui si preme davvero: sono contati
        let serve = false; for (let j = j0; j <= j1 && !serve; j += passo) for (let i = i0; i <= i1; i += passo) { const x = X0 + i * CELLA - px, z = Z0 + j * CELLA - pz, u = L > 1e-6 ? limita((x * ux + z * uz) / L, 0, 1) : 0, ax = x - ux * u, az = z - uz * u, d2 = r * r - ax * ax - az * az; if (d2 > 0 && py + (qy - py) * u - Math.sqrt(d2) - peso - this.quota(x + px, z + pz) < -0.004) { serve = true; break } }
        if (!serve) continue; t = this.quadretto(a, b) }
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const x = X0 + i * CELLA - px, z = Z0 + j * CELLA - pz, u = L > 1e-6 ? limita((x * ux + z * uz) / L, 0, 1) : 0, ax = x - ux * u, az = z - uz * u, d2 = r * r - ax * ax - az * az; if (d2 <= 0) continue
        const k = j * B + i, s = Math.max(-fondo - t.su[k], py + (qy - py) * u - Math.sqrt(d2) - peso - t.base[k]); if (s < -0.002 && s < t.giu[k]) { t.giu[k] = s; cambia = true }
      }
      if (cambia) this.sporchi.add(t)
    }
  }

  /** Qui da adesso disegna qualcun altro (il canale degli sci che parte dalla buca): l'impronta si toglie lungo il tratto da p a q, largo r. */
  taglia(px, pz, qx, qz, r) {
    const ux = qx - px, uz = qz - pz, L = ux * ux + uz * uz, L3 = N * CELLA, a0 = Math.min(px, qx) - r, a1 = Math.max(px, qx) + r, b0 = Math.min(pz, qz) - r, b1 = Math.max(pz, qz) + r
    for (let b = Math.floor(b0 / L3); b <= Math.floor(b1 / L3); b++) for (let a = Math.floor(a0 / L3); a <= Math.floor(a1 / L3); a++) {
      const t = this.dove.get(a * 65536 + b); if (!t) continue; const X0 = (a * N - G) * CELLA, Z0 = (b * N - G) * CELLA; let cambia = false
      for (let j = G; j <= N + G; j++) for (let i = G; i <= N + G; i++) { const k = j * B + i; if (t.via[k]) continue; const x = X0 + i * CELLA - px, z = Z0 + j * CELLA - pz, u = L > 1e-6 ? (x * ux + z * uz) / L : -1; if (u >= 0 && u <= 1 && (x - ux * u) ** 2 + (z - uz * u) ** 2 < r * r) { t.via[k] = 1; cambia = true } }
      if (cambia) this.sporchi.add(t)
    }
  }

  /**
   * Le pareti troppo ripide franano, e la neve che manca si alza intorno: H diventa l'altezza finale rispetto alla neve intatta.
   * Prima la pendenza che la neve regge (due passate, avanti e indietro), poi una sfocatura larga di quello che è stato scavato, che fa gli orli.
   */
  frana(t) {
    const H = this.H ??= new Float32Array(B * B), S = this.S ??= new Float32Array(B * B), T = this.T_ ??= new Float32Array(B * B), R = t.ripido, p = CELLA * 2.1, o = p * 1.414
    H.set(t.foto)
    for (let j = 1; j < B; j++) for (let i = 1; i < B - 1; i++) { const k = j * B + i, r = R[k]; H[k] = Math.min(H[k], H[k - 1] + p * r, H[k - B] + p * r, H[k - B - 1] + o * r, H[k - B + 1] + o * r) }
    for (let j = B - 2; j >= 0; j--) for (let i = B - 2; i > 0; i--) { const k = j * B + i, r = R[k]; H[k] = Math.min(H[k], H[k + 1] + p * r, H[k + B] + p * r, H[k + B + 1] + o * r, H[k + B - 1] + o * r) }
    // due medie mobili per verso, a finestra scorrevole: il costo non dipende da quanto è larga
    const W = t.duro > 0.5 ? 2 : 4, w = 1 / (2 * W + 1); S.set(H)
    for (let giro = 0; giro < 2; giro++) {
      for (let j = 0; j < B; j++) { let q = 0; for (let i = 0; i < W; i++) q += S[j * B + i]; for (let i = 0; i < B; i++) { if (i + W < B) q += S[j * B + i + W]; if (i > W) q -= S[j * B + i - W - 1]; T[j * B + i] = q * w } }
      for (let i = 0; i < B; i++) { let q = 0; for (let j = 0; j < W; j++) q += T[j * B + i]; for (let j = 0; j < B; j++) { if (j + W < B) q += T[(j + W) * B + i]; if (j > W) q -= T[(j - W - 1) * B + i]; S[j * B + i] = q * w } }
    }
    for (let k = 0; k < B * B; k++) { const m = -S[k]; if (m < 0.0008) { if (H[k] > -0.002) H[k] = 0; continue } const g = t.sasso[k]; if (H[k] < -0.012) H[k] += (g - 0.75) * 0.011 * (1 - limita((-H[k] - 0.06) / 0.1, 0, 0.7)); // raschiata, non stirata
      H[k] = H[k] * (0.97 + 0.05 * g) + m * (1.05 * (1 - t.duro) * g + 0.62 * t.duro * Math.max(0.06, g * 1.9 - 1.15)) * (1 - limita(-H[k] / (m * 0.8 + 0.002), 0, 1)) } // il fondo pressato è liscio, l'orlo a grumi; in pista poche croste rotte, non un cordone
    // un filo di sfumatura: niente denti di sega fra un punto e l'altro
    for (let j = 1; j < B - 1; j++) for (let i = 1; i < B - 1; i++) { const k = j * B + i; S[k] = H[k] * 0.25 + (H[k - 1] + H[k + 1] + H[k - B] + H[k + B]) * 0.125 + (H[k - B - 1] + H[k - B + 1] + H[k + B - 1] + H[k + B + 1]) * 0.0625 }
    for (let j = 2; j < B - 2; j++) for (let i = 2; i < B - 2; i++) { const k = j * B + i, q = (S[k - 1] + S[k + 1] + S[k - B] + S[k + B]) * 0.125 + (S[k - B - 1] + S[k - B + 1] + S[k + B - 1] + S[k + B + 1]) * 0.0625 + S[k] * 0.25, r = Math.min(1, Math.abs(H[k + 1] - H[k - 1]) * 14 + Math.abs(H[k + B] - H[k - B]) * 14); T[k] = S[k] + (q - S[k]) * r } // sulle pareti ripide di più, sul resto i grumi restano
    // dove manca il quadretto accanto (riusato altrove) la buca risale prima del bordo: mai una parete aperta sul vuoto
    for (const [a, b] of t.soli) {
      const x0 = a * N + G, z0 = b * N + G, F = 7; for (let j = Math.max(0, z0 - F); j <= Math.min(B - 1, z0 + N + F); j++) for (let i = Math.max(0, x0 - F); i <= Math.min(B - 1, x0 + N + F); i++) { const d = Math.max(x0 - i, i - x0 - N, z0 - j, j - z0 - N, 0) / F; T[j * B + i] *= d * d * (3 - 2 * d) } }
    return T
  }

  /**
   * Porta sulla scheda i quadretti cambiati, in `tempo` millisecondi per fotogramma. Il gruppo si fotografa tutto insieme, si calcola a rate e
   * si mostra solo quando è completo: due vicini di momenti diversi non combaciano, e fra loro si aprirebbe una fessura nera.
   */
  aggiorna(tempo = 2.2) {
    let Q = this.lotto; if (!Q) { if (!this.sporchi.size) return
      Q = this.lotto = { tutti: [...this.sporchi].filter((t) => this.dove.get(t.k) === t), fatti: 0, fino: Math.min(this.k, this.usa) }; this.sporchi.clear()
      for (const t of Q.tutti) { t.fresco = false; t.foto.set(t.giu); t.tolto.set(t.via); t.soli.length = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if ((a || b) && !this.dove.has((t.a + a) * 65536 + t.b + b)) t.soli.push([a, b]) } }
    const P = this.P.array, W = this.N.array, D = this.D.array, K = this.K.array
    const via = performance.now(); for (let fatti = 0; Q.fatti < Q.tutti.length;) {
      if (fatti && performance.now() - via > tempo) return // il resto al prossimo fotogramma
      const t = Q.tutti[Q.fatti++]; if (this.dove.get(t.k) !== t || t.fresco) continue // riusato mentre si aspettava
      fatti++; const H = this.frana(t)
      for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) {
        const k = (j + G) * B + i + G, q = (t.i * V * V + j * V + i) * 3, x = (t.a * N + i) * CELLA, z = (t.b * N + j) * CELLA, h = H[k], b = t.base, buco = h < -0.002
        const vicino = Math.min(H[k - 1], H[k + 1], H[k - B], H[k + B], H[k - B - 1], H[k + B + 1], H[k - B + 1], H[k + B - 1]) < -0.002, oltre = vicino || Math.min(H[k - 2], H[k + 2], H[k - 2 * B], H[k + 2 * B], H[k - 2 * B - 1], H[k - 2 * B + 1], H[k + 2 * B - 1], H[k + 2 * B + 1], H[k - B - 2], H[k + B - 2], H[k - B + 2], H[k + B + 2]) < -0.002
        const alto = Math.max(H[k - 1], H[k + 1], H[k - B], H[k + B], h), y = buco ? h : vicino ? Math.max(h, 0.009) : oltre ? Math.max(h, 0.003) : h > 0.004 ? h : alto > 0.004 ? -0.012 : -INTATTA // la neve intatta la disegna il pendio
        P[q] = x; P[q + 1] = b[k] + y; P[q + 2] = z
        const gx = (b[k + 1] + H[k + 1] - b[k - 1] - H[k - 1]) / (2 * CELLA), gz = (b[k + B] + H[k + B] - b[k - B] - H[k - B]) / (2 * CELLA), l = 1 / Math.hypot(gx, 1, gz); W[q] = -gx * l; W[q + 1] = l; W[q + 2] = -gz * l
        D[q] = 0.013; D[q + 1] = buco || oltre || h > 0.004 || t.su[k] > 0.004 ? 6 + t.tinta[k] : t.mar; // 6 = neve smossa: qui la roccia non affiora; oltre il 6 quanto è scura la neve riportata (manto.js)
        D[q + 2] = buco ? limita(-h * (2.2 + 9 * t.duro), 0, 0.9) : 0 // in fondo arriva meno cielo
        K[q] = x; K[q + 1] = b[k] + (buco ? 0.006 : vicino ? 0.003 : -0.5); K[q + 2] = z // il coperchio finisce sempre prima dell'impronta: niente fessure
        if (t.tolto[k]) { P[q + 1] = b[k] - INTATTA; K[q + 1] = b[k] - 0.5 }
      }
    }
    for (const a of [this.P, this.N, this.D, this.K]) { for (const t of Q.tutti) a.addUpdateRange(t.i * V * V * 3, V * V * 3); a.needsUpdate = true }
    this.lotto = null; const n = Q.fino * N * N * 6; this.g.setDrawRange(0, n); this.c.setDrawRange(0, n); this.m.visible = this.o.visible = true
  }

  // ───────── Il corpo di chi scia
  /**
   * tu: sciatore.js (legge `punti`, i centri delle articolazioni, e gli sci) · neve: { fresca, fonda, gelo } · forza 0..1: la botta (peso per velocità).
   * Fra un fotogramma e l'altro il corpo si sposta: si preme anche nel mezzo, così chi scivola lascia una strada continua e non una fila di stampi.
   */
  corpo(tu, neve, forza) {
    const J = tu.punti; if (!J?.petto) return; const G = tu.gruppo, m = neve.fresca ?? 0, gelo = neve.gelo ?? 0
    const cede = (0.034 + 0.03 * forza) * (1 - m) * (1 - 0.75 * gelo) + m * (0.05 + 0.1 * forza), fondo = (0.075 * (1 - 0.8 * gelo)) * (1 - m) + m * Math.min(0.5, 0.14 + 0.95 * (neve.fonda ?? 0.36))
    this.duro = 1 - m; const p = this.v ??= new THREE.Vector3(), Q = this.ora ??= [], w = (v, su = 0) => { p.copy(v); p.y += su; G.localToWorld(p); const q = Q[n] ??= [0, 0, 0]; q[0] = p.x; q[1] = p.y; q[2] = p.z; n++ }; let n = 0
    w(J.anche); w(J.petto); w(J.testa); for (const i of [0, 1]) { w(J.ank[i]); w(J.ginocchia[i]); w(J.cav[i]); w(J.gomiti[i]); w(J.manine[i]) }
    // [da, a, raggio, quanto pesa]: busto e bacino portano quasi tutto, le mani quasi niente
    const PEZZI = this.pezzi ??= [[0, 1, 0.155, 1], [1, 1, 0.175, 1], [0, 0, 0.165, 1.15], [2, 2, 0.135, 0.8], ...[3, 8].flatMap((i) => [[i, i + 1, 0.088, 0.75], [i + 1, i + 2, 0.066, 0.6], [i + 2, i + 2, 0.078, 0.8], [1, i + 3, 0.066, 0.5], [i + 3, i + 4, 0.052, 0.45], [i + 4, i + 4, 0.058, 0.5]]), ...[13, 16].flatMap(i => [[i, i+1, 0, 0], [i+1, i+2, 0, 0]])]
    // Fra i due appoggi la soletta scarica ha un ponte. Quanto pesa
    // la lamina si misura in ogni cella del quadretto, perché saltando
    // ogni volta 84 mm si può saltare l’intera larghezza dello sci.
    // La neve cede dagli appoggi al centro sotto l'attacco. Le spatole
    // alzate non raschiano e il freno aperto affonda senza allargare il solco.
    const F=tu.attrezzi?.F, C=tu.posa?.caduto, r=F ? F.larghi[1]*.5 : .042
    for(let i=0;i<2;i++) {
      const P=tu.piedi[i], {sci,lama}=P.userData
      const sotto=sci && sci.visible!==false && P.visible!==false && lama?.visible!==false && !tu.tavola3d?.addosso
      const libero=C?.sciVia?.[i]?.libero ? C.sganci[i] : 0
      if(sotto)sci.updateWorldMatrix(true,false)
      for(let k=0;k<3;k++){
        const q=Q[n++]??=[0,0,0]
        if(k<2) {
          const tratto=PEZZI[PEZZI.length-4+2*i+k]
          tratto[2]=r
          tratto[3]=.35-.25*libero
        }
        if(!sotto){ q[1]=1e4; continue }
        const j=+(k===2), z=k===1 ? 0 : (k-1)*(F?.tocca[j]??(j ? .72 : .82))
        const h=k===1 ? 0 : FLETTE*(lama?.morphTargetInfluences?.[j]??0)
        p.set(0,h,z).applyMatrix4(sci.matrixWorld)
        q[0]=p.x
        q[1]=p.y+r-.022+.019*libero
        q[2]=p.z
      }
    }
    const U = this.prima, via = U ? Math.hypot(Q[0][0] - U[0][0], Q[0][2] - U[0][2]) : 9, passi = !U || via > 2.5 ? 1 : limita(Math.ceil(Q.reduce((m, q, i) => (q[1] > 9e3 || U[i][1] > 9e3 ? m : Math.max(m, Math.hypot(q[0] - U[i][0], q[2] - U[i][2]))), 0) / 0.06), 1, 12)
    for (let s = 1; s <= passi; s++) { const f = s / passi, a = this.a_ ??= [0, 0, 0], b = this.b_ ??= [0, 0, 0]
      for (const [i, j, r, peso] of PEZZI) { if (Q[i][1] > 9e3) continue; const A = U && passi > 1 && U[i][1] < 9e3 ? U : Q; for (let c = 0; c < 3; c++) { a[c] = A[i][c] + (Q[i][c] - A[i][c]) * f; b[c] = A[j][c] + (Q[j][c] - A[j][c]) * f } this.premi(a[0], a[1], a[2], b[0], b[1], b[2], r, cede * peso, fondo, i>=13 ? 1 : 3) } }
    this.prima = Q; this.ora = U ?? []; this.aggiorna()
  }
  /** I centimetri scavati da t in (x, z), media di una spanna; 0 se il punto è fuori. */
  media(t, x, z) { const i = Math.round(x / CELLA) - t.a * N + G, j = Math.round(z / CELLA) - t.b * N + G; if (i < G || j < G || i >= N + G || j >= N + G) return 0; let s = 0; for (let v = -3; v < 4; v++) for (let u = -3; u < 4; u++) s += t.giu[(j + v) * B + i + u]; return s / 49 }
  /** Quanto è fonda la buca in (x, z), in metri (0 = neve intatta). */
  fondo(x, z) { const L = N * CELLA, a = Math.floor(x / L), b = Math.floor(z / L), t = this.dove.get(a * 65536 + b); return t ? -t.giu[(Math.floor(z / CELLA) - b * N + G) * B + Math.floor(x / CELLA) - a * N + G] : 0 }
  /** Il corpo si stacca dalla neve: la prossima volta si ricomincia. */
  alza() { if (this.prima) { this.ora = this.prima; this.prima = null } }
}
