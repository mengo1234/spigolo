// La neve sugli alberi è un peso vero: ogni albero toccato ricorda quanta gliene resta, per tre altezze e quattro spicchi di chioma.
// Sfiorarlo ne fa cadere poca, un colpo al tronco manda una vibrazione verso l'alto e scarica blocchi e polvere secondo l'energia (src/urti-conti.js).
// I rami scarichi si rialzano e restano spogli. Gli alberelli si piegano come una frusta e, oltre una certa velocità, si spezzano e volano via.
// Chi non è mai stato toccato non costa niente: nessuna scheda, nessun conto. Lo shader sta in alberi.js (attributi `spoglio` e `moto`).
import * as THREE from 'three'
import { Corpo, molla, scarico } from './urti-conti.js'
import { vivo } from './vivo.js'
import { ARIA_BOSCO } from './alberi.js'
import { Palchi } from './palchi.js'
import { nudo, unisci } from './boschetto.js'

const PASSO = 24, SPICCHI = 4, ALTEZZE = [0.19, 0.47, 0.78], TANTI = 420, POT = [1, 8, 64, 512]
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3()
const tra = (a, b) => a + (b - a) * Math.random()
/** Fin qui è un alberello: si piega e si spezza. Sopra resta fermo e la botta la prendi tu. */
export const PIEGHEVOLE = 4.4
/** I joule di uno scoppio che abbattono un albero grande: solo se è attaccato al piede. */
export const ABBATTE = (h) => 520 * h
/** I joule che spezzano un alberello alto h metri: uno di due metri cede a venti all'ora, uno di quattro a quaranta. */
export const spezza = (h) => 350 * h * h

export class CaricoRami {
  constructor(bosco, stampi, TIPI) {
    Object.assign(this, { B: bosco, stampi, TIPI, stati: new Map(), svegli: new Set(), coda: [], conStato: [], extra: [], cadenti: [], n: 0, t: 0, tPrima: 0, dentro: new Map(), peso: 1 }); this.palchi = new Palchi(this)
    for (const o of stampi) for (const nome of ['spoglio', 'moto']) o.geometry.setAttribute(nome, new THREE.InstancedBufferAttribute(new Float32Array(o.instanceMatrix.count * 3), 3).setUsage(THREE.DynamicDrawUsage))
  }
  /** Gli effetti della scena (src/effetti.js): zolle e polvere. */
  collega(fx) { this.fx = fx }
  // ───────── La scheda di un albero
  chiave(x, z) { return x * 8192 + z }
  /** L'albero all'indirizzo `o` del buffer dei vicini: la sua scheda, nuova se nessuno l'aveva mai toccato. */
  scheda(o) {
    const b = this.B.vicini[0], k = this.chiave(b[o + 17], b[o + 18]); let s = this.stati.get(k); if (s) { this.stati.delete(k); this.stati.set(k, s); return s }
    s = { k, x: b[o + 17], z: b[o + 18], y: b[o + 13], h: b[o + 5], tipo: b[o + 16], giro: Math.atan2(-b[o + 2], b[o]), q: new Float32Array(12).fill(1), a: 0, w: 0, resta: 0, ax: 1, az: 0, posti: [], io: o / PASSO }
    this.conStato[s.io] = s; this.stati.set(k, s); if (this.stati.size > TANTI) { const v = this.stati.keys().next().value; if (!this.stati.get(v).rotto) this.stati.delete(v) } // i più vecchi si ricoprono da soli
    s.nuovo = true; this.B.taglio.x = 1e9; return s
  }
  /** Dopo che il bosco ha raccolto i vicini: chi di loro ha una scheda, e i pezzi spezzati che stanno per terra. */
  raccolti([b, n]) {
    this.conStato.length = 0; this.palchi.raccolti(b, n); if (!this.stati.size) return [b, n]
    for (let i = 0; i < n; i++) { const o = i * PASSO, s = this.stati.get(this.chiave(b[o + 17], b[o + 18])); if (!s) continue; s.io = i; this.conStato[i] = s; if (s.rotto) b[o + 16] = this.TIPI + 5 }
    for (const e of this.extra) { if ((n + 1) * PASSO > b.length) { const c = new Float32Array(b.length * 2); c.set(b); b = c } e.io = n; e.posti = []; this.conStato[n] = e; this.metti(b, n++, e) }
    return [b, n]
  }
  metti(b, i, e) { const o = i * PASSO, c = e.c, p = c.p, q = c.q, h = e.h; Q.set(q[0], q[1], q[2], q[3]); V.set(0, -h * e.meta, 0).applyQuaternion(Q); M.compose(S.set(p[0] + V.x, p[1] + V.y, p[2] + V.z), Q, V.set(e.largo, h, e.largo)); if (e.piatto < 1) { const m = M.elements; m[1] *= e.piatto; m[5] *= e.piatto; m[9] *= e.piatto; m[13] -= (1 - e.piatto) * h * 0.1 } /* schiacciato dai cingoli: src/sotto-cingoli.js */ b.set(M.elements, o); b[o + 16] = e.tipo; b[o + 17] = p[0]; b[o + 18] = p[2]; b.set(e.tinta, o + 19); b[o + 22] = e.nudo ?? 0; b[o + 23] = e.scheletro ?? 0 }
  /** Si rifanno gli stampi: i posti di prima non valgono più. Torna falso se nessuno ha una scheda. */
  riparti() { for (const s of this.stati.values()) s.posti.length = 0; for (const e of this.extra) e.posti.length = 0; if (!this.stati.size && !this.sporchi) return false; this.sporchi = !!this.stati.size; this.finiti = true; return true }
  /** L'albero i è finito nello stampo s, al posto j. */
  posto(i, s, j) { const e = this.conStato[i], A = this.stampi[s].geometry.attributes; if (e) { e.posti.push([s, j]); this.scrivi(e, s, j) } else if (A.spoglio.array[j * 3] || A.spoglio.array[j * 3 + 1] || A.spoglio.array[j * 3 + 2] || A.moto.array[j * 3] || A.moto.array[j * 3 + 1] || A.moto.array[j * 3 + 2]) { A.spoglio.array.fill(0, j * 3, j * 3 + 3); A.moto.array.fill(0, j * 3, j * 3 + 3); A.spoglio.needsUpdate = A.moto.needsUpdate = true } }
  scrivi(e, s, j) {
    const A = this.stampi[s].geometry.attributes, sp = A.spoglio.array, mo = A.moto.array; for (let t = 0; t < 3; t++) { let n = 0; for (let k = 0; k < SPICCHI; k++) n += Math.round((1 - e.q[t * SPICCHI + k]) * 7) * POT[k]; sp[j * 3 + t] = n + 4096 * (t ? ((e.appesi ?? 0) >> (t - 1) * 12) & 4095 : e.posto ?? 0) } // sopra ai numeri della neve: il posto fra gli alberi in moto e i rami appesi (src/palchi.js)
    mo[j * 3] = (e.ax ?? 0) * (e.a ?? 0); mo[j * 3 + 1] = (e.az ?? 0) * (e.a ?? 0); mo[j * 3 + 2] = e.via ?? 0 /* un bit per ogni ramo spezzato: src/rami-rotti.js */; A.spoglio.needsUpdate = A.moto.needsUpdate = true
  }
  riscrivi(e) { for (const [s, j] of e.posti) this.scrivi(e, s, j) }

  // ───────── La neve che si stacca
  /** Dallo spicchio k all'altezza t si stacca una parte (0..1) di quello che c'era. */
  scarica(s, t, k, parte, spinta = 0, dx = 0, dz = 0) {
    const i = t * SPICCHI + k, prima = s.q[i], via = prima * Math.min(1, parte); if (via < 0.004) return 0; const passo0 = Math.round((1 - prima) * 7); s.q[i] = prima - via; if (Math.round((1 - s.q[i]) * 7) !== passo0) s.cambiato = true
    this.ultimo = this.t; this.cade(s, t, k, via, spinta, dx, dz); return via
  }
  cade(s, t, k, via, spinta, dx, dz) {
    const F = this.fx, sp = this.B.M.spruzzi, u0 = ALTEZZE[t], g = s.giro, picc = s.h < PIEGHEVOLE, R0 = picc ? 0.33 : s.tipo === 3 ? 0.12 : s.tipo === 4 ? 0.26 : s.tipo === 5 ? 0.30 : 0.215, nudo = s.tipo === 3 || s.tipo === 5 ? 0.35 : 1
    const dove = (f) => { const a = ((k + Math.random()) / SPICCHI) * 6.2832 - g, u = u0 + tra(-0.13, 0.13), r = Math.max(0.15, R0 * (1 - u) * s.h * f); return [s.x + Math.cos(a) * r, s.y + 0.2 + s.h * u, s.z + Math.sin(a) * r, Math.cos(a), Math.sin(a)] }
    const massa = via * s.h * (1 - 0.55 * u0) * nudo // quanta neve, in numero di blocchi
    if (F?.zolle) for (let n = Math.floor(massa * 0.62 * this.peso + Math.random()); n > 0; n--) { const [x, y, z, c, w] = dove(tra(0.6, 1.2)), r = (picc ? tra(0.03, 0.09) : tra(0.06, 0.14) + 0.24 * Math.random() ** 3 * Math.min(1, via * 2)) /* zolle e, ogni tanto, una lastra intera */; F.zolle.lancia(x, y, z, dx * spinta * 0.25 + c * tra(0, 0.7), tra(-0.6, 0.3), dz * spinta * 0.25 + w * tra(0, 0.7), r, 16) }
    if (sp) for (let n = Math.floor((massa * 7 + (via > 0.04 ? 3 : 0)) * this.peso + Math.random()); n > 0; n--) { const [x, y, z, c, w] = dove(tra(0.65, 1.3)), nube = Math.random() < 0.32; sp.lancia(x, y, z, dx * spinta * 0.3 + c * 0.5, tra(-1.1, 0.1), dz * spinta * 0.3 + w * 0.5, nube ? tra(0.16, 0.44) * (0.6 + (picc ? 0.4 : 1.2) * via) : tra(0.02, 0.055), nube ? 1 : 0, s.y + 0.25, 0.9, nube ? 0.6 : 0.8) }
    if (t > 0 && via > 0.12) this.coda.push({ quando: this.t + 0.22 + 0.12 * Math.sqrt(s.h * 0.3), s, f: () => { this.scarica(s, t - 1, k, via * 0.42) } }) // quello che cade da sopra trascina i rami sotto
  }
  /**
   * Un colpo al tronco: E joule, verso (dx, dz), v la velocità. La vibrazione sale: prima i rami bassi, poi la cima.
   * Vale per tutti: chi ci va addosso, uno sparo, una granata, una palla di neve, la valanga.
   */
  colpo(s, E, dx = 0, dz = 0, v = 0) {
    if (s.rotto) return 0; this.rami?.botta(s, E, dx, dz, v); if (E > 150) this.palchi.frusta(s, dx, dz, Math.min(3.2, Math.sqrt(E) * 0.045 * Math.min(1, 9 / s.h + 0.25))); const f = scarico(E, Math.max(2.2, s.h)), T = ARIA_BOSCO.uTempo.value; ARIA_BOSCO.uScosse.value[this.n++ % 8].set(s.x, s.z, T, Math.min(1.5, 0.12 + 1.5 * Math.sqrt(f) * Math.min(1, 9 / s.h + 0.3)))
    for (let t = 0; t < 3; t++) for (let k = 0; k < SPICCHI; k++) { const parte = Math.min(1, f * tra(0.65, 1.25) * [1, 0.92, 0.8][t]); if (parte > 0.01) this.coda.push({ quando: this.t + 0.05 + t * 0.19 + Math.random() * 0.16 + (1 - f) * 0.25 * Math.random(), s, f: () => this.scarica(s, t, k, parte, v * 0.3, dx, dz) }) }
    if (s.h < PIEGHEVOLE && (dx || dz)) this.spingi(s, dx, dz, Math.sqrt(E) * 0.16 / s.h)
    vivo.manda('frasca', { x: s.x, z: s.z, forza: Math.min(1, 0.2 + f), blocchi: f * s.h / 10 }); return f
  }
  /** Fra i rami: solo lo spicchio e l'altezza dove passi, tanto più quanto sei dentro e quanto vai forte. */
  sfiora(s, x, y, z, v, dentro, passo) {
    const lx = x - s.x, lz = z - s.z, c = Math.cos(s.giro), q = Math.sin(s.giro), a = Math.atan2(lx * q + lz * c, lx * c - lz * q), k = Math.floor((a / 6.2831853 + 1) % 1 * SPICCHI) % SPICCHI, u = (y + 0.9 - s.y) / s.h, t = u < 0.33 ? 0 : u < 0.62 ? 1 : 2
    this.scarica(s, t, k, dentro * passo * (0.05 + 0.03 * v), v * 0.6, 0, 0)
  }
  /** Rami appena toccati da qualcuno che non è chi gioca (lui ha `sfiora`): anche loro perdono la neve. */
  sfrega(s, quanti, chi) { const b = chi?.find((q) => q.chi !== 'io'); if (b && b.v > 1) this.sfiora(s, b.x, b.y, b.z, b.v, 0.6, Math.min(1.5, 0.3 * quanti)) }
  /** Un urto in (x, y, z): gli alberi entro `raggio` tremano, i più vicini di più. Torna quanti. */
  scuoti(x, y, z, raggio, E, quanti = 6, dir = null) {
    const [b, n] = this.B.vicini, V0 = []; for (let i = 0; i < n; i++) { const o = i * PASSO; if (b[o + 16] > this.TIPI) continue; const d = Math.hypot(b[o + 17] - x, b[o + 18] - z); if (d < raggio && d > 0.4) V0.push([d, o]) }
    V0.sort((a, c) => a[0] - c[0]); for (const [d, o] of V0.slice(0, quanti)) { const f = (1 - d / raggio) ** 1.3, dx = (b[o + 17] - x) / d, dz = (b[o + 18] - z) / d; this.colpo(this.scheda(o), E * f, dir?.x ?? dx, dir?.z ?? dz, 0) } return Math.min(quanti, V0.length)
  }
  /** Qui c'era un alberello e adesso c'è solo il moncone? */
  spezzato(x, z) { return this.stati.size > 0 && !!this.stati.get(this.chiave(Math.fround(x), Math.fround(z)))?.rotto }
  /** L'albero in piedi in (x, z), se è fra i vicini: i tronchi già caduti non contano, se no si rispezzano da soli all'infinito. */
  trova(x, z, max = 0.6) { const [b, n] = this.B.vicini; for (let i = 0; i < n; i++) { const o = i * PASSO; if (b[o + 16] <= this.TIPI && !this.conStato[i]?.c && Math.abs(b[o + 17] - x) < max && Math.abs(b[o + 18] - z) < max) return this.scheda(o) } return null }

  /** Uno scoppio: gli alberelli vicini si piegano o si spezzano, i grandi si scaricano. */
  vampata(x, z, raggio, E) { const [b, n] = this.B.vicini; for (let i = 0, k = 0; i < n && k < 8; i++) { const o = i * PASSO; if (b[o + 16] > this.TIPI || this.conStato[i]?.c) continue; const dx = b[o + 17] - x, dz = b[o + 18] - z, d = Math.hypot(dx, dz) || 0.1; if (d > raggio) continue; k++; const s = this.scheda(o), e = E * (1 - d / raggio) ** 2; if (s.h < PIEGHEVOLE) this.alberello(s, e, dx / d, dz / d, Math.sqrt(e / 45)); else { this.colpo(s, e, dx / d, dz / d, 4); if (e > ABBATTE(s.h)) this.abbatti(s, dx / d, dz / d) } } }
  /** Un albero grande che cede tutto intero: scricchiola, si inclina verso (dx, dz) sempre più svelto, si spezza al piede e viene giù come un fusto vero. */
  abbatti(s, dx, dz) { if (s.rotto || this.cadenti.some((q) => q.s === s)) return; this.cadenti.push({ s, dx, dz, a: 0.02, w: 0.16, crepa: 0.06 }); this.strappo(s, dx, dz, 8) }
  /** Schegge chiare e corteccia dal piede, e lo schianto del legno. */
  strappo(s, dx, dz, n) { const m = this.rami?.Z; if (m) for (let i = 0; i < n; i++) m.lancia(i % 3 ? 'scheggia' : 'scorza', s.x + tra(-0.2, 0.2), s.y + tra(0.3, 0.9), s.z + tra(-0.2, 0.2), dx * tra(0, 2) + tra(-1.3, 1.3), tra(0.6, 2.6), dz * tra(0, 2) + tra(-1.3, 1.3), tra(0.04, 0.14), 1); this.rami?.U?.suona?.('legno', Math.min(1, n / 14), s.x, s.z, n > 10) }
  cadono(dt) {
    for (let i = this.cadenti.length - 1; i >= 0; i--) {
      const p = this.cadenti[i], { s, dx, dz } = p, h = s.h; if (s.rotto) { this.cadenti.splice(i, 1); continue } p.w += 1.5 * 9.8 / h * Math.sin(p.a) * dt; p.a += p.w * dt; s.ax = dx; s.az = dz; s.a = p.a; s.w = 0; this.svegli.delete(s); this.riscrivi(s)
      if (p.a > p.crepa) { p.crepa += 0.07; this.strappo(s, dx, dz, 4) } if (p.a < 0.34) continue
      this.cadenti.splice(i, 1); const e = this.rompi(s, dx, dz, 0.4); if (!e) continue; const c = e.c, l = p.a, k = h * e.meta, w = Math.max(p.w, 0.7); this.strappo(s, dx, dz, 16)
      Q.setFromAxisAngle(V.set(dz, 0, -dx), l).multiply(new THREE.Quaternion(0, Math.sin(s.giro / 2), 0, Math.cos(s.giro / 2))); c.q = [Q.x, Q.y, Q.z, Q.w]; c.p = [s.x + dx * Math.sin(l) * k, s.y + 0.25 + h * 0.06 + Math.cos(l) * k, s.z + dz * Math.sin(l) * k]; c.w = [dz * w, 0, -dx * w]; c.v = [dx * Math.cos(l) * k * w, -Math.sin(l) * k * w, dz * Math.cos(l) * k * w]; vivo.manda('albero-giu', { x: s.x, z: s.z }) }
  }

  // ───────── Gli alberelli
  spingi(s, dx, dz, w) { const g = s.a, mx = s.ax * s.w + dx * w, mz = s.az * s.w + dz * w, l = Math.hypot(mx, mz) || 1; if (Math.abs(g) < 0.05) { s.ax = mx / l; s.az = mz / l; s.w = l } else s.w += (s.ax * dx + s.az * dz) * w; s.w = Math.max(-9, Math.min(9, s.w)); this.svegli.add(s) }
  /** Si spezza: resta il moncone, il resto parte nel verso del colpo. */
  rompi(s, dx, dz, via) {
    if (s.rotto) return null; const b = this.B.vicini[0], o = s.io * PASSO, h = s.h, largo = Math.hypot(b[o], b[o + 2]), tinta = [b[o + 19], b[o + 20], b[o + 21]], tipo = s.tipo, meta = 0.42; s.rotto = true; s.a = s.w = 0
    const c = new Corpo({ p: [s.x, s.y + 0.25 + h * (meta + 0.06), s.z], q: [0, Math.sin(s.giro / 2), 0, Math.cos(s.giro / 2)], v: [dx * via, 1.1 + via * 0.12, dz * via], w: [-dz * via * 0.42 + tra(-0.5, 0.5), tra(-1, 1), dx * via * 0.42 + tra(-0.5, 0.5)], mezzi: [h * 0.12, h * meta, h * 0.12], massa: 2.2 * h * h, materia: 'legno', aria: 0.35 })
    const e = { c, h, largo, tinta, tipo, meta, q: s.q.slice(), a: 0, posti: [], di: s, posto: 63 /* caduto: src/palchi.js */, nudo: unisci(0, nudo(b[o + 22])), scheletro: Math.floor((b[o + 23] + 4) / 8) * 8 /* src/latifoglia.js */, verso: [dx, dz] }; this.extra.push(e); if (this.extra.length > 24) this.extra.shift(); this.svegli.add(e); this.B.centro.x = 1e9 // al prossimo giro si riraccoglie
    for (let i = 0; i < 12; i++) if (s.q[i] > 0.05) this.scarica(s, i / SPICCHI | 0, i % SPICCHI, 0.75, via * 0.5, dx, dz); e.q.fill(0.2); vivo.manda('schianto', { x: s.x, y: s.y + 0.6, z: s.z, dx, dz, v: via, h }); return e
  }
  /** Un alberello preso in pieno. Torna { rotto, persa } per chi ci va contro. */
  alberello(s, E, dx, dz, v) {
    const serve = spezza(s.h); this.colpo(s, E, dx, dz, v)
    if (E > serve) { this.rompi(s, dx, dz, v * 0.55); return { rotto: true, persa: v - Math.sqrt(Math.max(0, v * v - 2 * serve * 0.7 / 85)) } }
    s.resta = Math.max(s.resta, E > serve * 0.45 ? 0.35 * E / serve : 0); return { rotto: false, persa: v * Math.min(0.55, 0.1 + 0.45 * E / serve) }
  }

  /** Chi scia sta in (x, y, z): a ogni fotogramma, i rami che sta toccando. */
  tocca(x, y, z, t) {
    const U = ARIA_BOSCO, q = this.chi ??= { x, z, t }, dt = t - q.t, passo = Math.hypot(x - q.x, z - q.z), v = dt > 0.001 && dt < 0.5 ? passo / dt : 0, mx = x - q.x, mz = z - q.z; q.x = x; q.z = z; q.t = t
    this.palchi.t = t; if (!this.alVolante) this.palchi.corpo('io', x, y, z); U.uChi.value.set(x, y + 0.75, z, 1.5); U.uAlVolante.value = this.alVolante ? 1 : 0; if (v > 60) { this.dentro.clear(); return }
    if (passo > 1e-4) { const w = U.uVa.value, f = 1 - Math.exp(-9 * Math.max(0, Math.min(0.2, dt))), forte = Math.min(1, 0.25 + v / 9), S = this.scia ??= { x, z, k: 0 }; w.x += (mx / passo - w.x) * f; w.y += (mz / passo - w.y) * f; w.z += (forte - w.z) * f // il verso in cui passa, e ogni metro un segno: da lì i rami tornano indietro oscillando
      if (v > 0.8 && Math.hypot(x - S.x, z - S.z) > 1 + v * 0.05) { const k = S.k++ % 6; U.uScia.value[k].set(x, y + 0.75, z, t); U.uSciaV.value[k].set(w.x, w.y, 0.45 + 0.75 * w.z); S.x = x; S.z = z } } else U.uVa.value.z *= Math.exp(-4 * Math.max(0, dt))
    const [b, n] = this.B.vicini, T = this.TIPI, ora = new Map(), qui = this.attorno ??= []; let quanti = 0
    for (let i = 0; i < n; i++) {
      const o = i * PASSO, dx = b[o + 17] - x, dz = b[o + 18] - z; if (dx > 5 || dx < -5 || dz > 5 || dz < -5 || this.conStato[i]?.c) continue
      const tipo = b[o + 16], h = b[o + 5]; if (tipo === T + 4 && dx * dx + dz * dz < 0.3) this.B.schiaccia(x, z, 0.55); if (tipo > T + 1 || b[o + 13] < -9e3) continue
      if (tipo <= T) { const a = qui[quanti] ??= {}; quanti++; a.x = b[o + 17]; a.z = b[o + 18]; a.y = b[o + 13]; a.h = h; a.o = o } // i tronchi a portata, per src/urti.js
      const su = (y + 0.9 - b[o + 13]) / h; if (su > 1.02 || su < -0.5) continue
      const R = tipo === T ? h * 0.36 * (1 - 0.7 * su) + 0.25 : tipo === T + 1 ? h * 0.34 + 0.3 : tipo === 3 ? h * 0.10 : tipo === 5 ? h * 0.06 : Math.min(3.2, h * 0.225 * (1 - su) + 0.2), d = Math.hypot(dx, dz); if (d > R || (d > 0.5 && y + 1.6 - b[o + 13] < nudo(b[o + 22]) * 0.75)) continue // sotto le chiome alte si passa e basta
      const k = this.chiave(b[o + 17], b[o + 18]), da = this.dentro.get(k); ora.set(k, (da ?? 0) + dt); if (v < 0.8) continue
      if (tipo === T + 1) { if (da === undefined) { vivo.manda('frasca', { x: b[o + 17], z: b[o + 18], forza: 0.3 }); U.uScosse.value[this.n++ % 8].set(b[o + 17], b[o + 18], t, 0.4) } continue }
      const s = this.scheda(o); if (s.rotto) continue; const f = 1 - d / R; this.sfiora(s, x, y, z, v, 0.25 + 0.75 * f, Math.min(1.2, passo))
      if (da === undefined) { const forza = Math.min(1, 0.15 + v / 16) * (0.4 + 0.6 * f); U.uScosse.value[this.n++ % 8].set(s.x, s.z, t, forza * 0.8); vivo.manda('frasca', { x: s.x, z: s.z, forza }) }
      if (h < PIEGHEVOLE && passo > 0) this.spingi(s, mx / passo, mz / passo, v * f * dt * 15 / h)
    }
    qui.length = quanti; this.dentro = ora
  }

  /** Un tronco caduto che non c'è più: è andato in pezzi. */
  togli(e) { const i = this.extra.indexOf(e); if (i < 0) return; this.extra.splice(i, 1); this.svegli.delete(e); for (const [s, j] of e.posti) { const m = this.stampi[s].instanceMatrix; m.array.fill(0, j * 16, j * 16 + 16); m.clearUpdateRanges(); m.needsUpdate = true } e.posti = []; const [b] = this.B.vicini, o = (e.io ?? -1) * PASSO; if (o >= 0 && this.conStato[e.io] === e) { b[o + 17] = b[o + 18] = 1e7; b[o + 13] = -1e4; b[o + 16] = this.TIPI + 5; b.fill(0, o, o + 12); this.conStato[e.io] = undefined } this.B.centro.x = 1e9 }
  /** Ridisegna un tronco caduto dove sta adesso (lo sposta anche la lama del gatto, carico-lama.js). */
  riposa(e) { if (e.io !== undefined) { const [b] = this.B.vicini; this.metti(b, e.io, e); for (const [s, j] of e.posti) { const m = this.stampi[s].instanceMatrix; m.array.set(b.subarray(e.io * PASSO, e.io * PASSO + 16), j * 16); m.clearUpdateRanges(); m.needsUpdate = true } } }

  passo(t) {
    const dt = Math.min(0.05, Math.max(0, t - this.tPrima)); this.tPrima = t; this.t = t; ARIA_BOSCO.uBotte.value = ARIA_BOSCO.uScosse.value.some((q) => t - q.z < 6 && t >= q.z) ? 1 : 0 /* fermi tutti, il conto non si fa */; this.palchi.passo(t, dt, this.camera); if (!dt) return
    if (this.coda.length) for (let i = this.coda.length - 1; i >= 0; i--) if (this.coda[i].quando <= t) { const c = this.coda[i]; this.coda.splice(i, 1); c.f() }
    if (this.cadenti.length) this.cadono(dt)
    if (this.svegli.size) for (const e of this.svegli) {
      if (e.c && e.verso && e.c.gira(0, 1, 0)[1] > 0.7) { const k = (4 + 16 / e.h) * dt; e.c.w[0] += e.verso[1] * k; e.c.w[2] -= e.verso[0] * k } // un alberello spezzato non resta in piedi sul taglio
      if (e.c) { e.c.passo(dt, this.suolo ??= (x, z) => this.B.M.altezza(x, z)); if (e.c.botta > 2) vivo.manda('tonfo', { x: e.c.p[0], z: e.c.p[2], v: e.c.botta, materia: 'legno', massa: 20 }); this.riposa(e); if (e.c.dorme) this.svegli.delete(e); continue }
      if (molla(e, dt, 420 / (e.h * e.h) + 14, 2.6)) { this.svegli.delete(e) } this.riscrivi(e)
    }
    for (const s of this.conStato) if (s?.cambiato) { s.cambiato = false; this.riscrivi(s) }
    if (this.finiti) { this.finiti = false; this.fresca = !this.stati.size }
  }
}
