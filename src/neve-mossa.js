// La neve spostata: un posto solo che dice, punto per punto, quanta neve è stata aggiunta o tolta. La legge `altezza` (aperto.js), e così sci, gente
// e cose ci salgono davvero; la disegna una maglia sua, fitta, sopra il pendio. Quadretti di 8 m con un punto ogni mezzo metro, che nascono solo dove serve:
// sono contati, e quelli lontani da chi gioca dopo un po' si spianano da soli. La neve non si crea: `togli` rende i metri cubi, `versa` li rimette.
import * as THREE from 'three'
import { Briciole } from './briciole-mucchi.js'

export const CELLA = 0.5, N = 16, V = N + 1, LATO = CELLA * N, AREA = CELLA * CELLA
export const REGOLE = { alto: 3.6, fondo: -0.55, regge: 0.8, pressata: 1.05, lontano: 110, riposo: 100, svanisce: 0.93 } // metri, metri, pendenza della neve smossa e di quella pressata, metri, secondi, quanto resta a ogni secondo
const caso = (i, j) => { const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return n - Math.floor(n) }
const ORDINE = -27, NIENTE = 0.004, VELO = 0.03 // dopo il coperchio dei solchi (−28), prima del pendio (0)
const chiave = (a, b) => (a + 4096) * 8192 + b + 4096

/**
 * Neve sotto un coperchio di sola profondità (geometria con la sola posizione). Se lo sguardo tocca il coperchio ma non il fondo che ci sta sotto (di
 * striscio, o per un attimo mentre la neve cambia) il pendio non passa e non resta nessun colore: un buco nero. Questa si disegna per prima e non occupa posto.
 */
export function sottopelle(scena, geometria) {
  const q = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.87, 0.885, 0.912), roughness: 0.8, envMapIntensity: 0.55, flatShading: true, depthTest: false, depthWrite: false }); q.userData.insieme = [0, 0]
  const m = new THREE.Mesh(geometria, q); m.renderOrder = -31; m.receiveShadow = true; m.frustumCulled = false; m.matrixAutoUpdate = false; m.userData.senzaPiede = true; scena.add(m); return m
}
export class NeveMossa {
  /** base(x, z): la neve com'era; vista(x, z): la neve com'è disegnata, senza questa; n: quanti quadretti al massimo. */
  constructor(base, n = 96) { Object.assign(this, { base, n, usa: n }); this.T = new Map(); this.liberi = Array.from({ length: n }, (_, i) => n - 1 - i); this.sporchi = new Set(); this.vivi = new Set(); this.x = this.z = 0; this.t = 0; this.ogni = 0; this.K = NaN; this.Q = null }

  // ───────── Leggere
  prendi(a, b) { const k = chiave(a, b); if (k !== this.K) { this.K = k; this.Q = this.T.get(k) ?? null } return this.Q }
  nodo(i, j) { const a = Math.floor(i / N), b = Math.floor(j / N), q = this.prendi(a, b); return q ? q.d[(j - b * N) * N + i - a * N] : 0 }
  /** Metri di neve in più (o in meno) qui. Liscia anche nella pendenza: chi ci scia non sente i quadretti. */
  quanto(x, z) {
    if (!this.T.size) return 0
    const u = x / CELLA, v = z / CELLA, i = Math.round(u), j = Math.round(v), a0 = Math.floor((i - 1) / N), a1 = Math.floor((i + 1) / N), b0 = Math.floor((j - 1) / N), b1 = Math.floor((j + 1) / N)
    const s = u - i, t = v - j, x0 = 0.5 * (0.5 - s) ** 2, x1 = 0.75 - s * s, x2 = 0.5 * (0.5 + s) ** 2, z0 = 0.5 * (0.5 - t) ** 2, z1 = 0.75 - t * t, z2 = 0.5 * (0.5 + t) ** 2
    if (a0 === a1 && b0 === b1) { const q = this.prendi(a0, b0); if (!q) return 0; const d = q.d, k = (j - 1 - b0 * N) * N + i - 1 - a0 * N; return (d[k] * x0 + d[k + 1] * x1 + d[k + 2] * x2) * z0 + (d[k + N] * x0 + d[k + N + 1] * x1 + d[k + N + 2] * x2) * z1 + (d[k + 2 * N] * x0 + d[k + 2 * N + 1] * x1 + d[k + 2 * N + 2] * x2) * z2 }
    return (this.nodo(i - 1, j - 1) * x0 + this.nodo(i, j - 1) * x1 + this.nodo(i + 1, j - 1) * x2) * z0 + (this.nodo(i - 1, j) * x0 + this.nodo(i, j) * x1 + this.nodo(i + 1, j) * x2) * z1 + (this.nodo(i - 1, j + 1) * x0 + this.nodo(i, j + 1) * x1 + this.nodo(i + 1, j + 1) * x2) * z2
  }
  duro(i, j) { const a = Math.floor(i / N), b = Math.floor(j / N), q = this.prendi(a, b); return q ? q.dura[(j - b * N) * N + i - a * N] : 0 }
  /** Metri cubi in tutto: quelli messi meno quelli tolti. */
  volume() { let s = 0; for (const q of this.T.values()) for (const h of q.d) s += h; return s * AREA }

  /** Il pendio sotto è cambiato (le gobbe del pomeriggio): si rimisura un quadretto per volta. */
  rimisura() { this.rifai = [...this.T.values()] }
  rimisuraUno() { const q = this.rifai?.pop(); if (!q || !this.T.has(q.k)) return; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) q.h[j * N + i] = this.base((q.a * N + i) * CELLA, (q.b * N + j) * CELLA); this.sporchi.add(q) }
  // ───────── Scrivere
  quadretto(a, b) {
    const k = chiave(a, b), c = this.T.get(k); if (c) return c
    if (this.T.size >= this.usa && !this.sgombra(a, b)) return null
    const q = { k, a, b, posto: this.liberi.pop(), d: new Float32Array(N * N), h: new Float32Array(N * N), dura: new Uint8Array(N * N), t: this.t }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) q.h[j * N + i] = this.base((a * N + i) * CELLA, (b * N + j) * CELLA)
    this.T.set(k, q); this.K = NaN; this.sporchi.add(q); return q
  }
  /** Il posto è finito: se ne va il quadretto più lontano da chi gioca, ma mai uno che si vede da vicino. */
  sgombra(a, b) {
    let via = null, m = 45; for (const q of this.T.values()) { const d = Math.hypot((q.a + 0.5) * LATO - this.x, (q.b + 0.5) * LATO - this.z); if (d > m && Math.abs(q.a - a) + Math.abs(q.b - b) > 2) { m = d; via = q } }
    if (via) this.elimina(via); return !!via
  }
  elimina(q) { this.T.delete(q.k); this.liberi.push(q.posto); this.sporchi.delete(q); this.vivi.delete(q); this.K = NaN; (this.spenti ??= []).push(q.posto); this.briciole?.via(q.k); this.attorno(q) }
  dove(x, z) { return chiave(Math.floor(x / LATO), Math.floor(z / LATO)) }
  attorno(q) { for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const o = this.T.get(chiave(q.a + a, q.b + b)); if (o) this.sporchi.add(o) } }
  /** Aggiunge d metri a un punto della griglia, dentro i limiti; rende quanti ne ha messi davvero. */
  metti(i, j, d, dura) {
    const a = Math.floor(i / N), b = Math.floor(j / N), u = i - a * N, v = j - b * N, q = this.quadretto(a, b); if (!q) return 0
    // chi sta sul bordo si disegna (e si sfuma) anche nel quadretto accanto: senza, resterebbe una parete aperta
    if ((u < 2 && !this.quadretto(a - 1, b)) || (v < 2 && !this.quadretto(a, b - 1)) || (u < 2 && v < 2 && !this.quadretto(a - 1, b - 1)) || (u > N - 3 && !this.quadretto(a + 1, b)) || (v > N - 3 && !this.quadretto(a, b + 1)) || (u > N - 3 && v > N - 3 && !this.quadretto(a + 1, b + 1)) || (u < 2 && v > N - 3 && !this.quadretto(a - 1, b + 1)) || (u > N - 3 && v < 2 && !this.quadretto(a + 1, b - 1))) return 0
    const k = v * N + u, c = q.d[k], n = Math.min(REGOLE.alto, Math.max(REGOLE.fondo, c + d)); if (n === c) return 0
    q.d[k] = n; q.t = this.t; if (dura !== undefined) q.dura[k] = dura; if (!this.dentro) q.liscia = 4; this.vivi.add(q)
    if (u < 2 || v < 2 || u > N - 3 || v > N - 3) this.attorno(q); else this.sporchi.add(q)
    return n - c
  }
  /** Versa m³ di neve in un mucchio tondo di raggio r. Rende quanti ce ne sono stati. */
  versa(x, z, m3, r = 1, colmo = 1) {
    r = Math.max(r, CELLA); const i0 = Math.ceil((x - r) / CELLA), i1 = Math.floor((x + r) / CELLA), j0 = Math.ceil((z - r) / CELLA), j1 = Math.floor((z + r) / CELLA); let p = 0, fatto = 0
    const w = (i, j) => { const e = 1 - ((i * CELLA - x) ** 2 + (j * CELLA - z) ** 2) / (r * r); if (e <= 0) return 0; const c = this.nodo(i, j) - colmo; return e * e / (c > 0 ? 1 + 30 * c * c : 1) } // dov'è già alto ne resta poca: scivola sui lati
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) p += w(i, j); if (!p) return 0
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const e = w(i, j); if (e) fatto += this.metti(i, j, m3 / AREA * e / p, 0) }
    return fatto * AREA
  }
  /**
   * La lama: una striscia larga `largo` e profonda `spesso`, con la normale (dx, dz) nel verso della marcia. Quello che sta sopra `quota` metri (assoluti,
   * più `su` per ogni metro di lato: segue il pendio) si toglie, al massimo `giu` sotto la neve di prima. Rende i m³ raccolti.
   */
  raschia(x, z, dx, dz, largo, spesso, quota, pendeAvanti, pendeLato, giu = -0.3, tetto = 1e9) {
    const R = Math.hypot(largo, spesso) / 2 + CELLA; let preso = 0
    for (let j = Math.ceil((z - R) / CELLA); j <= (z + R) / CELLA; j++) for (let i = Math.ceil((x - R) / CELLA); i <= (x + R) / CELLA; i++) {
      const ex = i * CELLA - x, ez = j * CELLA - z, av = ex * dx + ez * dz, la = ex * dz - ez * dx; const orlo = Math.min(1, (largo / 2 - Math.abs(la)) / CELLA + 0.5); if (Math.abs(av) > spesso / 2 + 0.01 || orlo <= 0) continue // sul bordo se ne prende una parte: il taglio viene dritto anche di sbieco
      const c = this.nodo(i, j), h = this.quotaBase(i, j) + c, via = Math.min(h - (quota + av * pendeAvanti + la * pendeLato), c - Math.max(giu, REGOLE.fondo) * orlo); if (via <= 0.002) continue
      const v = Math.min(via, (tetto - preso) / AREA); if (v <= 0) return preso; preso -= this.metti(i, j, -v, 1) * AREA
    }
    return preso
  }
  /** Il calore: attorno a (x, z) la neve si scioglie verso una conca profonda `giu` metri, al massimo `k` metri per volta. L'acqua se ne va: qui la neve non torna. */
  scioglie(x, z, r, giu, k) {
    let via = 0; for (let j = Math.ceil((z - r) / CELLA); j <= (z + r) / CELLA; j++) for (let i = Math.ceil((x - r) / CELLA); i <= (x + r) / CELLA; i++) {
      const e = Math.hypot(i * CELLA - x, j * CELLA - z) / r + (caso(i, j) - 0.5) * 0.34, t = Math.min(1, Math.max(0, (1 - e) / 0.5)); if (t <= 0) continue
      const c = this.nodo(i, j), manca = c + giu * t * t * (3 - 2 * t); if (manca > 0.004) via -= this.metti(i, j, -Math.min(manca, k * (0.4 + 0.6 * t)), 1) }
    return via * AREA
  }
  /** Metri cubi in più dentro un rettangolo davanti a (x, z): quello che la lama ha davanti. */
  davanti(x, z, dx, dz, largo, lungo) { const R = Math.hypot(largo / 2, lungo); let s = 0; for (let j = Math.ceil((z - R) / CELLA); j <= (z + R) / CELLA; j++) for (let i = Math.ceil((x - R) / CELLA); i <= (x + R) / CELLA; i++) { const ex = i * CELLA - x, ez = j * CELLA - z, av = ex * dx + ez * dz; if (av < 0 || av > lungo || Math.abs(ex * dz - ez * dx) > largo / 2) continue; s += Math.max(0, this.nodo(i, j)) } return s * AREA }
  quotaBase(i, j) { const a = Math.floor(i / N), b = Math.floor(j / N), q = this.prendi(a, b); return q ? q.h[(j - b * N) * N + i - a * N] : this.base(i * CELLA, j * CELLA) }
  /** I cingoli e la fresa: la neve spostata si pressa e si pareggia un poco (la quantità resta la stessa). k: 0 … 1. */
  pressa(x, z, r, k = 0.3) {
    if (!this.T.size) return; const i0 = Math.ceil((x - r) / CELLA), i1 = Math.floor((x + r) / CELLA), j0 = Math.ceil((z - r) / CELLA), j1 = Math.floor((z + r) / CELLA)
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const c = this.nodo(i, j), d = this.nodo(i + 1, j), e = this.nodo(i, j + 1); if (!c && !d && !e) continue
      for (const [p, u, v] of [[d, i + 1, j], [e, i, j + 1]]) { const s = (c - p) * k * 0.25; if (Math.abs(s) > 0.003) { const m = this.metti(u, v, s, 1); if (m) this.metti(i, j, -m, 1) } } }
  }

  // ───────── Il tempo
  /** La neve troppo ripida frana: passa dal punto alto a quello basso, senza perderne. Il terreno vero non si muove, se non attorno a uno scavo. */
  frana(q) {
    const liscia = q.liscia > 0 ? 0.03 : 0; if (liscia) { q.liscia--; this.vivi.add(q) } this.dentro = true // appena smossa si assesta: gli spigoli della griglia si sciolgono in pochi giri
    let mosso = 0; const X = q.a * N, Z = q.b * N
    for (let v = 0; v < N; v++) for (let u = 0; u < N; u++) for (let lato = 0; lato < 2; lato++) {
      const i = X + u, j = Z + v, I = lato ? i : i + 1, J = lato ? j + 1 : j, c = this.nodo(i, j), d = this.nodo(I, J); if (!c && !d) continue
      const dif = this.quotaBase(i, j) + c - this.quotaBase(I, J) - d, giu = dif > 0, k = v * N + u, regge = (q.dura[k] ? REGOLE.pressata : REGOLE.regge) * CELLA, troppo = Math.abs(dif) - regge; if (troppo < 0.01) { if (liscia && Math.abs(c - d) > 0.02) { const s = (c - d) * liscia, m = this.metti(I, J, s); if (m) this.metti(i, j, -m) } continue }
      const alto = giu ? c : d, basso = giu ? d : c, s = Math.min(troppo * 0.3, basso < 0 ? Math.max(alto, -basso * 0.5) : alto); if (s < 0.004) continue
      const m = giu ? this.metti(I, J, s) : this.metti(i, j, s); if (m > 0) { giu ? this.metti(i, j, -m) : this.metti(I, J, -m); mosso += m }
    }
    this.dentro = false; return mosso
  }
  /** x, z: chi gioca. `tempo`: millisecondi che si possono spendere. */
  passo(dt, x, z, tempo = 1.2) {
    this.x = x; this.z = z; this.t += dt; if (!this.T.size && !this.spenti?.length) return
    const fine = performance.now() + tempo
    const L = this.lista_ ??= []; L.length = 0; for (const q of this.vivi) L.push(q) // frana() ne risveglia altri: si fanno al prossimo giro
    let fatti = 0; for (const q of L) { this.vivi.delete(q); this.frana(q); if (++fatti >= 4 && performance.now() > fine) break } // almeno quattro riquadri anche su chi è lento: se no restano punte
    if ((this.ogni += dt) > 1) { this.ogni = 0
      for (const q of [...this.T.values()]) { if (this.t - q.t < REGOLE.riposo || Math.hypot((q.a + 0.5) * LATO - x, (q.b + 0.5) * LATO - z) < REGOLE.lontano) continue
        let m = 0; for (let k = 0; k < N * N; k++) { q.d[k] *= REGOLE.svanisce; m = Math.max(m, Math.abs(q.d[k])) } if (m < 0.012) this.elimina(q); else this.attorno(q) } }
    this.disegna(fine); this.briciole?.passo(x, z)
  }
  svuota() { for (const q of [...this.T.values()]) this.elimina(q); this.disegna() }

  // ───────── Vedersi
  /** materia: la neve del pendio. vista(x, z): il pendio com'è disegnato. Il buco si apre come in solchi.js: prima questa, poi un coperchio di sola profondità, poi il pendio. */
  monta(scena, materia, vista, margine) {
    this.margine = margine; this.briciole = new Briciole(scena)
    const n = this.n, g = this.g = new THREE.BufferGeometry(), c = this.c = new THREE.BufferGeometry(), at = (geo, nome) => { const a = new THREE.BufferAttribute(new Float32Array(n * V * V * 3), 3); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(nome, a); return a }
    this.vista = vista; this.P = at(g, 'position'); this.Nn = at(g, 'normal'); this.D = at(g, 'dati'); this.C = at(c, 'position')
    const I = new Uint32Array(n * N * N * 6); let q = 0; for (let t = 0; t < n; t++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = t * V * V + j * V + i; I.set([a, a + V, a + 1, a + 1, a + V, a + V + 1], q); q += 6 }
    g.setIndex(new THREE.BufferAttribute(I, 1)); c.setIndex(g.index)
    this.m = new THREE.Mesh(g, materia); this.m.receiveShadow = this.m.castShadow = true; this.m.renderOrder = ORDINE
    this.m.customDepthMaterial = new THREE.MeshDepthMaterial({ polygonOffset: true, polygonOffsetFactor: 3, polygonOffsetUnits: 8 }) // senza, il fianco in ombra si rigava da solo
    const cieco = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); cieco.userData.insieme = [0, 0]
    this.o = new THREE.Mesh(c, cieco); this.o.renderOrder = ORDINE + 1; sottopelle(this.o, c) // segue il coperchio: si vede e si spegne con lui
    for (const m of [this.m, this.o]) { m.frustumCulled = false; m.visible = false; m.matrixAutoUpdate = false; m.userData.senzaPiede = true; g.setDrawRange(0, 0); c.setDrawRange(0, 0); scena.add(m) }
  }
  disegna(fine = 1e18) {
    if (!this.m) { this.spenti = null; return }
    const P = this.P.array, W = this.Nn.array, D = this.D.array, K = this.C.array, Q = this.q_ ??= new Float32Array((V + 2) * (V + 2)), E = V + 2, H = this.h_ ??= new Float32Array(E * E); let toccati = 0
    const manda = (p) => { for (const a of [this.P, this.Nn, this.D, this.C]) { if (a.updateRanges.length > 60) { a.clearUpdateRanges(); a.addUpdateRange(0, a.array.length) } else if (a.updateRanges[0]?.count !== a.array.length) a.addUpdateRange(p * V * V * 3, V * V * 3); /* le svuota il disegno, quando le ha mandate: un giro saltato non perde niente */ a.needsUpdate = true } toccati++ }
    if (this.spenti) { for (const p of this.spenti) if (this.liberi.includes(p)) { P.fill(0, p * V * V * 3, (p + 1) * V * V * 3); K.fill(0, p * V * V * 3, (p + 1) * V * V * 3); manda(p) } this.spenti = null }
    for (const q of this.sporchi) { if (toccati && performance.now() > fine) break; this.sporchi.delete(q); (this.cambiati ??= new Set()).add(q.k)
      for (let j = 0; j < E; j++) for (let i = 0; i < E; i++) { const x = (q.a * N + i - 1) * CELLA, z = (q.b * N + j - 1) * CELLA; const c = this.quanto(x, z), I = q.a * N + i - 1, J = q.b * N + j - 1; H[j * E + i] = this.vista(x, z); Q[j * E + i] = c > 0.05 ? c + (caso(I, J) - 0.45) * Math.min(0.13, c * 0.3) * (1 - this.duro(I, J)) : c } // la neve appena versata è a blocchi, quella pressata è liscia
      for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) {
        const e = (j + 1) * E + i + 1, k = (q.posto * V * V + j * V + i) * 3, d = Q[e]; let min = d, max = d; for (const o of [1, -1, E, -E, E + 1, E - 1, -E + 1, -E - 1]) { min = Math.min(min, Q[e + o]); max = Math.max(max, Q[e + o]) }
        const buco = d < -VELO * 0.6, accanto = min < -VELO * 0.6, pieno = d > NIENTE, sotto = accanto ? 0 : VELO * Math.max(0, 1 - d / 0.09) ** 2 // dov'è un velo il mucchio passa sotto il pendio: il bordo segue la sua forma, non i quadretti
        P[k] = K[k] = (q.a * N + i) * CELLA; P[k + 2] = K[k + 2] = (q.b * N + j) * CELLA
        P[k + 1] = H[e] + (buco ? d : accanto ? Math.max(0.006, d) : pieno ? d - sotto : max > NIENTE ? -VELO : -3) // la neve intatta la disegna il pendio
        K[k + 1] = H[e] + (buco ? 0.012 + Math.min(0.05, Math.max(0, -d - 0.1) * 0.25) /* al centro più alto: il pendio, disegnato a triangoli più larghi, non spunta */ : accanto ? 0.002 : -3.5) // il coperchio finisce sempre prima: niente fessure
        const gx = (H[e + 1] + Q[e + 1] - H[e - 1] - Q[e - 1]) / (2 * CELLA), gz = (H[e + E] + Q[e + E] - H[e - E] - Q[e - E]) / (2 * CELLA), l = 1 / Math.hypot(gx, 1, gz); W[k] = -gx * l; W[k + 1] = l; W[k + 2] = -gz * l
        const poca = Math.min(1, Math.max(0, (Math.max(max, -min) - 0.02) / 0.10)), R = this.margine?.(P[k], P[k + 2]), mar = R ? Math.max(-4, Math.min(4, R.margine)) : 6; D[k] = R ? R.lat ?? 0.013 : 0.013; D[k + 1] = mar + (6 - mar) * poca; D[k + 2] = poca >= 1 && d > 0 ? -Math.min(1, d * 4) * (1 - this.duro(q.a * N + i, q.b * N + j)) : 0 // 6 = neve smossa: qui la roccia non affiora; il terzo, sotto zero, quanto è sciolta e a grumi; dove è mossa appena restano le righe del gatto
      }
      this.briciole?.rifai(q.k, q.a * N, q.b * N, N, CELLA, (i, j) => Q[(j + 1) * E + i + 1], (i, j) => this.duro(q.a * N + i, q.b * N + j), (i, j) => H[(j + 1) * E + i + 1] + Q[(j + 1) * E + i + 1]); manda(q.posto) }
    let alto = 0; for (const q of this.T.values()) alto = Math.max(alto, q.posto + 1); this.g.setDrawRange(0, alto * N * N * 6); this.c.setDrawRange(0, alto * N * N * 6); this.m.visible = this.o.visible = alto > 0
  }
}
