// Gli uccelli della montagna oltre all'aquila e ai gracchi (src/animali.js): corvi imperiali in coppia, un gipeto, pernici bianche sulla neve
// alta e cince dal ciuffo fra i rami. Ognuno ha il suo posto, la sua ora, il suo modo di volare e di lasciarsi avvicinare. In bufera e di
// notte stanno al riparo. Le forme vengono da strumenti/uccelli.py, il corpo da uccelli-volo.js, i rami da uccelli-appigli.js.
import * as THREE from 'three'
import { vivo } from './vivo.js'
import { limita, liscio, giro } from './animali-corpo.js'
import { Disegno, scaricaAnimale } from './animali-disegno.js'
import { Ombre, IMPRONTA } from './animali-tracce.js'
import { GRANELLO, NUVOLA } from './spruzzi.js'
import { BOSCO } from './uccelli-bosco.js'
import { SPECIE_UCCELLI, PRIMI, SECONDI } from './uccelli-specie.js'
import { Pennuto, ombraSotto } from './uccelli-volo.js'
import { alberiVicini, cima, ramo, dentro } from './uccelli-appigli.js'

const TAU = Math.PI * 2, SOGLIA = { corvoImperiale: 520, gipeto: 1e9, perniceBianca: 170, cinciaCiuffo: 75, galloForcello: 150, picchioNero: 130, nocciolaia: 190, civettaCapogrosso: 75 }, VISTA = { corvoImperiale: 520, gipeto: 1300, perniceBianca: 200, cinciaCiuffo: 80, galloForcello: 280, picchioNero: 220, nocciolaia: 240, civettaCapogrosso: 140 }
const dado = (seme) => () => { seme = (seme + 0x6d2b79f5) | 0; let t = Math.imul(seme ^ (seme >>> 15), 1 | seme); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const tra = (r, a, b) => a + (b - a) * r()

export class Uccelli {
  constructor(mondo, { libero = () => true, occupa = () => false, feste = [], base = undefined, seme = 7717 } = {}) {
    this.mondo = mondo; this.libero = libero; this.occupa = occupa; this.feste = feste; this.r = dado(seme); this.t = 0; this.gruppi = []; this.lista = []; this.notte = 0; this.riparo = false; this.attivo = true; this.alberi = []; this.me = { x: 1e9, y: 0, z: 1e9, v: 0, rotta: 0 }
    this.suolo = (x, z) => mondo.altezza(x, z); this.disegno = new Disegno(mondo.scena); this.disegno.radice.name = 'uccelli'; this.ombre = new Ombre(mondo.scena, this.suolo, 24); this.ombre.m.name = 'ombre uccelli'
    this.osso = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.26, 4, 8), new THREE.MeshStandardMaterial({ color: 0xcfc3a8, roughness: 0.7 })); this.osso.visible = false; this.osso.userData.senzaPiede = true; mondo.scena.add(this.osso)
    this.semina(); this.pronto = this.scarica(base)
    this.ascolti = [vivo.su('sparo', (e) => this.spavento(e.x, e.z, 330)), vivo.su('paura', (e) => this.spavento(e.x, e.z, e.r ?? 60))]
  }
  async scarica(base) {
    base ??= `${import.meta.env?.BASE_URL ?? '/'}uccelli/`
    for (const n of [...PRIMI, ...SECONDI]) try { this.disegno.aggiungi(await scaricaAnimale(n, base), SPECIE_UCCELLI[n]) } catch (e) { console.warn('uccello', n, e.message) }
    return this
  }
  togli() { for (const f of this.ascolti) f() }

  // ───────── Dove vivono
  pende(x, z, e = 2) { const M = this.mondo; return Math.hypot(M.grezza(x + e, z) - M.grezza(x - e, z), M.grezza(x, z + e) - M.grezza(x, z - e)) / (2 * e) }
  margine(x, z) { return this.mondo.piste.vicina(x, z, this.qui ??= {}).margine }
  sgombro(x, z, largo = 5) { const M = this.mondo; return x > M.min[0] + 20 && z > M.min[1] + 20 && x < M.max[0] - 20 && z < M.max[1] - 20 && M.coperto(x, z) >= 0 && this.margine(x, z) < -largo && !M.paese?.occupato(x, z) && this.libero(x, z) && !this.occupa(x, z) && !M.urto(x, z) }
  semina() {
    const M = this.mondo, r = this.r, G = this.gruppi, lontano = (s, x, z, d) => G.every((g) => g.s !== s || Math.hypot(g.x - x, g.z - z) > d), nuovo = (s, x, z, n, altro) => G.push({ s, x, z, n, acceso: false, lista: [], ...altro })
    const lungo = []; for (const q of M.M.piste) for (let i = 1; i < q.p.length; i++) lungo.push([q.p[i - 1], q.p[i], q.w ?? 30])
    const accanto = (da, a) => { const [A, B, w] = lungo[Math.floor(r() * lungo.length)], t = r(), l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, o = (r() < 0.5 ? -1 : 1) * (w / 2 + tra(r, da, a)); return [A[0] + (B[0] - A[0]) * t - (B[1] - A[1]) / l * o, A[1] + (B[1] - A[1]) * t + (B[0] - A[0]) / l * o] }
    // i corvi: una coppia per zona, attorno ai rifugi, dove qualcosa da mangiare c'è sempre
    for (const c of M.case ?? []) if (G.filter((g) => g.s === 'corvoImperiale').length < 6 && lontano('corvoImperiale', c.p[0], c.p[1], 620)) nuovo('corvoImperiale', c.p[0], c.p[1], 2, { casa: c })
    // le pernici: sopra il bosco, dove la neve è alta e spuntano i rametti
    for (let k = 0, n = 0; k < 5200 && n < 12; k++) { const [x, z] = accanto(9, 90), q = M.grezza(x, z) + (M.M.h0 ?? 1800), p = this.pende(x, z); if (q < 1960 - 60 * (k > 3000) || p > 0.62 || p < 0.06 || !this.sgombro(x, z, 8) || M.coperto(x, z) > 0.12 || !lontano('perniceBianca', x, z, 230)) continue; nuovo('perniceBianca', x, z, 3 + Math.floor(r() * 3), { x0: x, z0: z }); n++ }
    // le cince: nel bosco di conifere, vicino al bordo, a due a due o in quattro
    for (let k = 0, n = 0; k < 6000 && n < 44; k++) { const [x, z] = accanto(5, 45), c = M.coperto(x, z); if (c < 0.35 || !this.sgombro(x, z, 4) || !lontano('cinciaCiuffo', x, z, 110)) continue; nuovo('cinciaCiuffo', x, z, 2 + Math.floor(r() * 3)); n++ }
    // il gipeto è uno solo e il suo territorio è tutta la montagna
    this.cime = M.impianti.map((i) => i.monte).filter(Boolean).map((p) => [p[0], p[1]]); const c = this.cime[Math.floor(r() * this.cime.length)]; if (c) nuovo('gipeto', c[0], c[1], 1)
    this.seminaBosco(accanto, lontano, nuovo)
  }
  /** Uno solo, messo dove si vuole: per le prove e per chi racconta. */
  metti(s, x, z, n = 1, altro = {}) { const g = { s, x, z, x0: x, z0: z, n, acceso: false, lista: [], ...altro }; this.gruppi.push(g); this.accendi(g); return g }

  // ───────── Accendere e spegnere
  accendi(g) {
    const X = this.disegno.specie.get(g.s); if (!X) return; g.acceso = true; const r = this.r, V = this.voci; V?.preparaVersi?.(g.s); g.dura = tra(r, 18, 50)
    for (let i = 0; i < g.n; i++) {
      const b = { nome: g.s, S: X.S, X, g, i, k: tra(r, 0.95, 1.05), C: null, x: g.x, y: 0, z: g.z, vx: 0, vy: 0, vz: 0, rotta: r() * TAU, v: 0, D: 1e9, t: 0, dura: tra(r, 1, 4), vivo: true, modo: 'posato', base: r() * TAU, posto: null, verso: 0, via: null, giri: 0, beccaFino: 0, conto: i, senza: 0, tinta: (r() - 0.5) * 0.10 }
      b.C = new Pennuto(X.O, b.k)
      if (g.s === 'gipeto') { const m = this.me, lon = Math.hypot(g.x - m.x, g.z - m.z) > 900 || m.x > 9e8; b.x = g.x + (lon ? 0 : 200); b.z = g.z; b.y = this.suolo(b.x, b.z) + 60; this.inAria(b); b.vz = 12 }
      else if (g.s === 'corvoImperiale') { const a = r() * TAU; b.x = g.x + Math.cos(a) * 70; b.z = g.z + Math.sin(a) * 70; b.y = this.suolo(b.x, b.z) + 42; this.inAria(b); b.vx = -Math.sin(a) * 9; b.vz = Math.cos(a) * 9 }
      else if (g.s === 'perniceBianca') { for (let k = 0; k < 20; k++) { const a = r() * TAU, d = Math.sqrt(r()) * (1.5 + g.n); b.x = g.x + Math.cos(a) * d; b.z = g.z + Math.sin(a) * d; if (this.sgombro(b.x, b.z, 2) && g.lista.every((q) => Math.hypot(q.x - b.x, q.z - b.z) > 0.45)) break } this.aTerra(b) }
      else if (g.s !== 'cinciaCiuffo') { if (!this.nasce(b)) continue } else { const p = this.cercaRamo(b, g.x, g.z, 26); if (!p) continue; this.sulRamo(b, p) }
      this.posa(b, 0); g.lista.push(b); this.lista.push(b)
    }
    if (!g.lista.length && SPECIE_UCCELLI[g.s].peso < 1) { g.acceso = false; g.riprova = this.t + 3 } // il bosco qui non è ancora cresciuto
  }
  spegni(g) { g.acceso = false; for (const b of g.lista) { b.ferite && this.mondo.animali?.ferite?.lava(b); const i = this.lista.indexOf(b); if (i >= 0) this.lista.splice(i, 1); if (!b.vivo) g.n = Math.max(0, g.n - 1) } g.lista.length = 0; if (g.x0 !== undefined) { g.x = g.x0; g.z = g.z0 } }

  // ───────── Come sentono
  spavento(x, z, r) { for (const b of this.lista) { const d = Math.hypot(b.x - x, b.z - z); if (b.vivo && d < r && b.modo !== 'vola') b.paura = 0.02 + d / 340 + 0.3 * Math.random(); if (b.vivo && d < r) { b.mx = x; b.mz = z } } }
  lato(x, z) { const m = this.me; return limita(Math.sin(Math.atan2(x - m.x, -(z - m.z)) - m.rotta), -1, 1) }
  verso(b, tipo) { const q = this.voci?.verso?.(b.nome, tipo, b.D, this.lato(b.x, b.z)); if (q > 0 && tipo !== 'involo') b.canta = q } // src/animali-voci.js: il becco si apre finché dura; l'involo lo fanno le ali

  // ───────── Un passo di tutti
  passo(S, dt, A) { const d = S.d, m = this.me; m.x = d.x; m.z = d.z; m.y = d.y ?? this.suolo(d.x, d.z); m.v = d.v; m.rotta = d.rotta; this.voci = this.mondo.animali?.voci; this.fermi = !!S.demo; this.mosso = true; this.muovi(dt) }
  muovi(dt) {
    dt = Math.min(dt, 0.1); this.t += dt; const m = this.me, C = this.mondo.cielo, n = this.gruppi.length; if (!n) return
    if ((this.contaCielo = (this.contaCielo ?? 0) - dt) < 0) { this.contaCielo = 0.5; const h = C?.ora?.() ?? 12; this.notte = Math.max(C?.notte ?? 0, h < 7 || h > 17.4 ? 1 : 0, this.mondo.animali?.notte > 0.4 ? 1 : 0); this.bufera = C?.meteo?.() === 'bufera' || (C?.T?.vento ?? 0) > 1.6; this.riparo = this.bufera || this.notte > 0.5; this.h = h; this.scuro = this.notte > 0.5 || h < 7.5 || h > 16.7 }
    for (let q = 0; q < 4; q++) { const g = this.gruppi[this.giroG = ((this.giroG ?? 0) + 1) % n], D = Math.hypot(g.x - m.x, g.z - m.z), s = SOGLIA[g.s]; if (!g.acceso && g.n && D < s && !(g.riprova > this.t) && (g.s !== 'civettaCapogrosso' || this.scuro)) this.accendi(g); else if (g.acceso && g.s === 'civettaCapogrosso' && !this.scuro && D > 60) this.spegni(g); else if (g.acceso && D > s * 1.2 && g.lista.every((b) => Math.hypot(b.x - m.x, b.z - m.z) > s * 1.2)) this.spegni(g) }
    for (const b of this.lista) {
      b.D = Math.hypot(b.x - m.x, b.z - m.z, (b.y - m.y) * 0.7); b.t += dt; if (!b.vivo) { this.cade(b, dt); continue }
      if (b.paura > 0 && (b.paura -= dt) <= 0) { b.paura = 0; this.fuggi(b) }
      this[b.nome](b, dt); b.conto++; b.senza += dt; const ogni = b.D < 60 ? 1 : b.D < 160 ? 2 : b.D < 400 ? 3 : 5; if (b.vista !== false && b.conto % ogni === 0) { this.posa(b, b.senza); b.senza = 0 }
    }
    this.cadeOsso(dt)
  }
  /** Le ossa al posto giusto per dove sta adesso. */
  posa(b, dt) { const C = b.C; C.x = b.x; C.y = b.y; C.z = b.z; C.rotta = b.rotta; if (b.canta > 0) { b.canta -= dt; C.bocca = 0.5 + 0.5 * Math.sin(b.t * 22) } else C.bocca = 0; C.aggiorna(dt) }
  verso_(b, a, dt, svelto = 6) { b.rotta += giro(a - b.rotta) * Math.min(1, dt * svelto) }

  // ───────── A terra
  aTerra(b) { b.modo = 'posato'; b.posto = null; b.v = b.vx = b.vy = b.vz = 0; const C = b.C; C.zampe = 1; C.aperte = 0; C.batte = 0; C.presa = 0; C.rollio = C.becca = 0; C.coda = 0; b.y = this.suolo(b.x, b.z) + b.X.O.alto * b.k }
  /** Cammina con le zampe che poggiano davvero: il piede fermo resta fermo e lascia l'impronta. */
  cammina(b, dt, vuole, orme = true) {
    const C = b.C, alto = b.X.O.alto * b.k; b.v += limita(vuole - b.v, -1.6 * dt, 1.2 * dt); if (b.v < 0.02 && !vuole) b.v = 0
    if (b.v) {
      const x = b.x + Math.sin(b.rotta) * b.v * dt, z = b.z + Math.cos(b.rotta) * b.v * dt; if (this.mondo.urto(x, z) || this.margine(x, z) > -1.5 || Math.abs(this.suolo(x, z) - this.suolo(b.x, b.z)) > 0.02 + 1.2 * b.v * dt) { b.v = 0; b.verso = b.rotta + 2.2; b.rotta = giro(b.rotta) } else { b.x = x; b.z = z }
      C.falcata = Math.min(0.95 * alto, 0.35 * alto + b.v * 0.22); const prima = C.passi; C.passi = (C.passi + b.v * 0.62 / C.falcata * dt) % 1
      if (orme && b.D < 60) for (let l = 0; l < 2; l++) { const a = (prima + l * 0.5) % 1, q = (C.passi + l * 0.5) % 1; if (q < a) { const s = (l ? -1 : 1) * Math.abs(b.X.O.r[25 * 3]) * b.k, f = C.falcata / 2, si = Math.sin(b.rotta), co = Math.cos(b.rotta); this.mondo.animali?.tracce?.metti(IMPRONTA.uccello, b.x + co * s + si * f, b.z - si * s + co * f, b.S.orma, b.rotta, 0.22) } }
    } else { C.falcata += (0 - C.falcata) * Math.min(1, dt * 6) }
    b.y = this.suolo(b.x, b.z) + alto - (b.sotto ?? 0) * alto
    if (b.D < 25) { const s = Math.abs(b.X.O.r[25 * 3]) * b.k, si = Math.sin(b.rotta), co = Math.cos(b.rotta), y = b.y - alto; for (let l = 0; l < 2; l++) { const d = l ? -s : s; C.quote[l] = b.sotto ? 0 : limita(this.suolo(b.x + co * d, b.z - si * d) - y, -0.3 * alto, 0.3 * alto) } } else C.quote[0] = C.quote[1] = 0
  }
  /** Chi è fermo guarda in giro a scatti, e chi ti ha visto ti tiene d'occhio. */
  guarda(b, dt, vista) { const C = b.C, m = this.me; if ((b.occhiata = (b.occhiata ?? 0) - dt) < 0) { b.occhiata = tra(Math.random, 0.5, 2.6); b.gira = tra(Math.random, -1.1, 1.1); b.alza = tra(Math.random, -0.15, 0.3) } const a = b.D < vista ? limita(giro(Math.atan2(m.x - b.x, m.z - b.z) - b.rotta), -1.35, 1.35) : b.gira, e = Math.min(1, dt * 14); C.gYaw += (a - C.gYaw) * e; C.gSu += ((b.D < vista ? 0.12 : b.alza) - C.gSu) * e }

  // ───────── In aria
  inAria(b) { b.modo = 'vola'; b.posto = null; b.sotto = 0; const C = b.C; C.zampe = 0; C.aperte = 1; C.presa = C.basso = C.gonfia = C.beccata = C.falcata = 0; C.quote[0] = C.quote[1] = 0 }
  /** Verso un punto a velocità `vel`, girando al massimo di `svolta` radianti al secondo. Torna quanto manca. */
  plana(b, dt, tx, ty, tz, vel, svolta, batte) {
    const C = b.C, ex = tx - b.x, ez = tz - b.z, l = Math.hypot(ex, ez) || 1, vo = Math.max(1, Math.hypot(b.vx, b.vz)), ora = Math.atan2(b.vx, b.vz), w = limita(giro(Math.atan2(ex, ez) - ora) * 1.4, -svolta, svolta); b.w = (b.w ?? 0) + (w - (b.w ?? 0)) * Math.min(1, dt * 2.5); const a = ora + b.w * dt, v = vo + (vel - vo) * Math.min(1, dt * 0.9), su = limita((ty - b.y) * 0.5, -vel * 0.42, vel * 0.30)
    b.vx = Math.sin(a) * v; b.vz = Math.cos(a) * v; b.vy += (su - b.vy) * Math.min(1, dt * 1.5); b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.rotta = a; b.v = v; for (let q = 0; q < 1.7; q += 0.2) { const manca = this.suolo(b.x + b.vx * q, b.z + b.vz * q) + 0.8 - b.y; if (manca > 0) { b.vy = Math.max(b.vy, Math.min(15, manca / Math.max(0.15, q))); if (!q) b.y += Math.min(manca, 13 * dt) } } // un muro di roccia davanti: su in tempo
    if (b.D < 260 && b.y - this.suolo(b.x, b.z) < 30) for (const q of [0, 0.3, 0.6, 0.95]) { const px = b.x + b.vx * q, py = b.y + b.vy * q, pz = b.z + b.vz * q; for (const t of alberiVicini(this.mondo, px, pz, 5, this.alberi)) { const k = dentro(this.mondo, t, px, py, pz); if (k > 0 && (q || b.t > 1)) { if (!q) { const l = Math.hypot(b.x - t.x, b.z - t.z) || 1, e = (5 + 14 * k) * dt / l; b.y += 7 * k * dt; b.x += (b.x - t.x) * e; b.z += (b.z - t.z) * e } b.w += ((t.x - b.x) * b.vz - (t.z - b.z) * b.vx > 0 ? -1 : 1) * 9 * dt; b.vy += 12 * dt } } } // una chioma davanti: scarta e sale
    const e = Math.min(1, dt * 4); C.rollio += (limita(-Math.atan(v * b.w / 9.81), -0.95, 0.95) - C.rollio) * e; C.becca += (limita(b.vy / v, -0.6, 0.5) * 0.75 - C.becca) * e; C.batte += (batte - C.batte) * Math.min(1, dt * 5); C.coda += (limita(Math.abs(b.w) * 0.8, 0, 0.5) - C.coda) * e; C.indietro += ((b.vy < -2 ? 0.45 : 0) - C.indietro) * e; C.gYaw += (limita(b.w * 0.8, -0.5, 0.5) - C.gYaw) * e; C.gSu += (0 - C.gSu) * e; return Math.hypot(l, ty - b.y)
  }
  /** Una curva morbida da qui a un posatoio, con le ali che frenano: i piedi arrivano esatti. */
  arrivaA(b, p, T, alza = 0) { const V = b.via ??= {}; V.x0 = b.x; V.y0 = b.y; V.z0 = b.z; V.vx = b.vx; V.vy = b.vy; V.vz = b.vz; V.p = p; V.t = 0; V.T = T; V.alza = alza; V.r0 = b.rotta; V.y1 = p.y + b.X.O.alto * b.k; const l = Math.hypot(p.x - b.x, p.z - b.z) || 1; V.fx = (p.x - b.x) / l; V.fz = (p.z - b.z) / l; V.fine = 1.2 * Math.min(1, b.S.velo / 8)
    const q = [0, 0, 0], mx = (p.x + b.x) / 2, mz = (p.z + b.z) / 2; let largo = l / 2, lunga = 0, ax = b.x, ay = b.y, az = b.z; for (let i = 1; i <= 12; i++) { this.curva(V, i / 12, q); largo = Math.max(largo, Math.hypot(q[0] - mx, q[2] - mz)); lunga += Math.hypot(q[0] - ax, q[1] - ay, q[2] - az); ax = q[0]; ay = q[1]; az = q[2] } // la curva si allarga e scende: è più lunga della linea dritta
    const A = alberiVicini(this.mondo, mx, mz, largo + 9, this.alberi), n = Math.max(8, Math.ceil(lunga / (b.S.peso < 0.1 ? 0.15 : 0.3))); for (let i = 1; i < n; i++) { const u = i / n; this.curva(V, u, q); const troppo = u < 0.15 || u > 0.85 ? (b.S.peso < 0.1 || b.S.fitto ? 0.7 : 0.4) : 0.25; for (const t of A) if (!(p.tronco && t.x === p.A.x && t.z === p.A.z) && !(b.posto?.tronco && u < 0.3 && t.x === b.posto.A.x && t.z === b.posto.A.z) && dentro(this.mondo, t, ...q) > troppo) return false } // la curva vera, non la linea dritta
    b.modo = 'arriva'; return true }
  curva(V, u, q) { const a = u * u, h0 = 1 - 3 * a + 2 * a * u, h1 = u - 2 * a + a * u, h2 = 3 * a - 2 * a * u, h3 = a * u - a, T = V.T, f = V.fine * T; q[0] = h0 * V.x0 + h1 * V.vx * T + h2 * V.p.x + h3 * V.fx * f; q[1] = h0 * V.y0 + h1 * V.vy * T + h2 * V.y1 - h3 * 0.4 * T + V.alza * 4 * u * (1 - u) * u; q[2] = h0 * V.z0 + h1 * V.vz * T + h2 * V.p.z + h3 * V.fz * f; return q }
  arriva(b, dt, batte = 0.7) {
    const V = b.via, C = b.C; V.t += dt; const u = Math.min(1, V.t / V.T), ox = b.x, oy = b.y, oz = b.z, q = this.curva(V, u, this.q3 ??= [0, 0, 0]); b.x = q[0]; b.y = q[1]; b.z = q[2]; b.y = Math.max(b.y, this.suolo(b.x, b.z) + b.X.O.alto * b.k) // mai dentro un dosso
    if (dt > 0) { b.vx = (b.x - ox) / dt; b.vy = (b.y - oy) / dt; b.vz = (b.z - oz) / dt } const v = Math.hypot(b.vx, b.vz), f = liscio(0.62, 0.92, u); if (V.p.verso !== undefined && !V.p.cima && u > 0.7) this.verso_(b, this.traverso(b, V.p), dt, 14); else if (v > 0.6 && u < 0.85) this.verso_(b, Math.atan2(b.vx, b.vz), dt, 9)
    b.v = v; C.zampe = liscio(0.55, 0.85, u); C.batte = f > 0.05 ? 0.9 : batte; C.aperte = 1; C.coda = f; C.becca += (0.62 * f + limita(b.vy / Math.max(2, v), -0.5, 0.5) * 0.6 * (1 - f) - C.becca) * Math.min(1, dt * 10); C.rollio += (0 - C.rollio) * Math.min(1, dt * 6); C.indietro = 0
    if (u >= 1) { if (V.p.verso !== undefined) this.sulRamo(b, V.p); else { b.x = V.p.x; b.z = V.p.z; this.aTerra(b); if (b.D < 60 && b.S.peso > 0.2) this.sbuffo(b, 5, 0.9) } b.t = 0; return true } return false
  }
  sulRamo(b, p) { const C = b.C; this.aTerra(b); b.posto = p; b.x = p.x; b.y = p.y + b.X.O.alto * b.k; b.z = p.z; C.presa = p.cima ? 0.9 : limita(1.05 - p.raggio * 3, 0.45, 1); if (!p.cima) b.rotta = this.traverso(b, p) }
  traverso(b, p) { if (p.tronco) return p.verso; const a = p.verso + Math.PI / 2; return Math.abs(giro(a - b.rotta)) < Math.PI / 2 ? a : a + Math.PI } // di traverso al ramo, dalla parte da cui arriva
  sbuffo(b, n, forza) { const sp = this.mondo.animali?.sp; if (!sp) return; const y = this.suolo(b.x, b.z); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = forza * (0.4 + 0.8 * Math.random()); sp.lancia(b.x + Math.cos(a) * 0.08, y + 0.03, b.z + Math.sin(a) * 0.08, Math.cos(a) * q, q * 1.1, Math.sin(a) * q, i % 3 ? 0.022 : 0.12, i % 3 ? GRANELLO : NUVOLA, y, i % 3 ? 1 : 0.6) } }
  /** Fra due punti c'è aria, senza chiome, muri né terreno? */
  aperto(x, y, z, u, v, w, salta) {
    const M = this.mondo, l = Math.hypot(u - x, w - z), A = alberiVicini(M, (x + u) / 2, (z + w) / 2, l / 2 + 7, this.alberi), n = Math.max(4, Math.ceil(l / 0.6))
    for (let i = 1; i < n; i++) { const t = i / n, px = x + (u - x) * t, py = y + (v - y) * t, pz = z + (w - z) * t; if (py < this.suolo(px, pz) + 0.05) return false; for (const a of A) { const q = dentro(M, a, px, py, pz); if (q > (salta === undefined ? 0 : t < 0.2 || t > 0.8 ? 0.55 : salta)) return false } if (py < this.suolo(px, pz) + 6 && M.paese?.occupato(px, pz)) return false }
    return true
  }
  /** La direzione più aperta per andarsene lontano da (mx, mz). */
  scampo(b, mx, mz, lungo, su) { let meglio = -1e9, s = 0; const via = Math.atan2(b.x - mx, b.z - mz), r = Math.random(); for (let i = 0; i < 12; i++) { const a = via + ((i + 1) >> 1) * (i & 1 ? 1 : -1) * 0.42 + 0.3 * (r - 0.5), x = b.x + Math.sin(a) * lungo, z = b.z + Math.cos(a) * lungo, giu = this.suolo(b.x, b.z) - this.suolo(x, z), v = (this.aperto(b.x, b.y + 0.4, b.z, x, Math.max(b.y + su, this.suolo(x, z) + su), z) ? 3 : 0) - Math.abs(giro(a - via)) * 0.7 + limita(giu / lungo, -0.6, 0.6); if (v > meglio) { meglio = v; s = a } } return s }
  /** Non dentro il monte e sopra le cime degli alberi: quanto deve stare alto fra poco. */
  quotaMinima(b, sopra) { const k = 1.6; return Math.max(this.suolo(b.x, b.z), this.suolo(b.x + b.vx * k, b.z + b.vz * k), this.suolo(b.x + b.vx * 2 * k, b.z + b.vz * 2 * k)) + sopra }
  fuggi(b) { const m = this.me, mx = b.mx ?? m.x, mz = b.mz ?? m.z; b.mx = b.mz = undefined; if (b.modo === 'vola') return; if (b.nome === 'perniceBianca' || b.nome === 'galloForcello') return this.frullo(b, mx, mz); if (b.S.fitto && b.nome !== 'cinciaCiuffo') { b.scappa = true; return } if (b.nome === 'cinciaCiuffo') { b.scappa = true; b.t = b.dura = 0; return } this.decolla(b, mx, mz); b.g.vola = tra(Math.random, 35, 70) }
  decolla(b, mx, mz) { const a = this.scampo(b, mx, mz, 16, 9); this.inAria(b); b.rotta = a; b.vx = Math.sin(a) * 4; b.vz = Math.cos(a) * 4; b.vy = 3.2; b.C.batte = 1; if (b.D < 60) this.verso(b, 'involo'); b.slancio = 2.2; b.w = 0; b.t = 0; b.aLancio = a; if (b.D < 60) this.sbuffo(b, b.posto ? 0 : 8, 1.2) }

  // ───────── Il corvo imperiale: in coppia, si rincorrono e si rovesciano in aria; poi giù a cercare avanzi, o in cima a un albero
  corvoImperiale(b, dt) {
    const g = b.g, m = this.me, primo = b.i === 0, C = b.C; if (primo) g.vola = (g.vola ?? tra(Math.random, 25, 60)) - dt
    if (b.modo === 'arriva') return void this.arriva(b, dt)
    if (b.modo === 'vola') {
      const altro = g.lista[1 - b.i], notte = this.riparo; b.fase = (b.fase ?? b.base) + dt * 0.085 * (b.base > 3 ? 1 : -1); const R = 75 + 30 * Math.sin(b.fase * 0.7 + b.base); let tx = g.x + Math.cos(b.fase) * R, tz = g.z + Math.sin(b.fase) * R, sopra = 38 + 9 * Math.sin(b.fase * 1.7)
      if (b.slancio > 0) { b.slancio -= dt; tx = b.x + Math.sin(b.aLancio) * 30; tz = b.z + Math.cos(b.aLancio) * 30; sopra = 34 } else if (!primo && altro?.vivo && altro.modo === 'vola') { const s = 3.5 + 2.5 * Math.sin(b.t * 0.4); tx = altro.x + altro.vx * 0.9 + Math.cos(altro.rotta) * s; tz = altro.z + altro.vz * 0.9 - Math.sin(altro.rotta) * s; sopra = 0 }
      const ty = Math.max(this.quotaMinima(b, sopra || 30), sopra ? 0 : altro.y + 1.2 + Math.sin(b.t * 0.7)), sale = ty - b.y > 3 || b.slancio > 0, ritmo = Math.sin(b.t * 0.55 + b.base) > 0.1; this.plana(b, dt, tx, ty, tz, b.S.velo * (primo ? 0.9 : 1.08), 1.1, sale ? 0.95 : ritmo ? 0.55 : 0.04)
      // il gioco: chiude le ali, si rovescia sulla schiena e torna su
      if (!b.capriola && !sale && Math.random() < dt * 0.045) b.capriola = 0.001; if (b.capriola) { b.capriola += dt / 1.05; const u = b.capriola; C.batte = 0; C.indietro = 0.7 * Math.sin(u * Math.PI); C.rollio = TAU * u * u * (3 - 2 * u); b.y -= 1.6 * dt * Math.sin(u * Math.PI); if (u >= 1) { b.capriola = 0; C.rollio = 0 } }
      if (b.D < 260 && Math.random() < dt * 0.02) this.verso(b, 'richiamo')
      if ((g.vola < 0 || notte) && !b.capriola && !(b.slancio > 0) && Math.random() < dt * 0.8) { const p = this.dovePosarsi(b, notte); if (p && this.arrivaA(b, p, limita(Math.hypot(p.x - b.x, p.y - b.y, p.z - b.z) / 8.5, 1.6, 16), p.verso === undefined ? 1.5 : 0)) { b.dura = tra(Math.random, 25, 60) } }
      return
    }
    // posato
    const fugge = b.S.fugge * (b.posto ? 0.55 : 1) * (0.6 + 0.5 * limita(m.v / 9, 0, 1)); if (b.D < fugge || (!this.riparo && b.t > b.dura)) { const svelto = b.D < fugge; if (svelto) this.verso(b, 'allarme'); g.vola = tra(Math.random, 30, 70); for (const q of g.lista) if (q !== b && q.vivo && q.modo === 'posato' && !q.paura) q.paura = tra(Math.random, 0.3, 1.1); return this.decolla(b, svelto ? m.x : b.x - Math.sin(b.rotta), svelto ? m.z : b.z - Math.cos(b.rotta)) }
    C.gonfia += ((this.riparo ? 1 : 0) - C.gonfia) * Math.min(1, dt); this.guarda(b, dt, 45)
    if (b.posto) { b.y = b.posto.y + b.X.O.alto * b.k; if (Math.random() < dt * 0.03 && !this.riparo) this.verso(b, 'richiamo'); return }
    this.pascola(b, dt, g.pasto ?? g, 6)
  }
  dovePosarsi(b, notte) {
    const g = b.g, r = Math.random, M = this.mondo
    if (!notte && g.casa && r() < 0.6) for (let k = 0; k < 8; k++) { const a = r() * TAU, d = tra(r, 16, 34), x = g.x + Math.cos(a) * d, z = g.z + Math.sin(a) * d; if (this.sgombro(x, z, 2) && this.pende(x, z) < 0.35 && Math.hypot(x - this.me.x, z - this.me.z) > b.S.fugge * 1.4 && this.feste.every((f) => Math.hypot(f.x - x, f.z - z) > (f.w ?? 10)) && this.aperto(b.x, b.y, b.z, x, this.suolo(x, z) + 0.6, z)) { g.pasto = { x, z }; return { x, y: this.suolo(x, z), z } } }
    const A = alberiVicini(M, b.x, b.z, 45, []).filter((a) => a.tipo <= 4 && a.h > 11); for (let k = 0; k < 6 && A.length; k++) { const p = cima(M, A[Math.floor(r() * A.length)]); if (p && Math.hypot(p.x - this.me.x, p.z - this.me.z) > 18 && !this.lista.some((q) => q.posto && Math.hypot(q.posto.x - p.x, q.posto.z - p.z) < 1) && this.aperto(b.x, b.y, b.z, p.x, p.y + 1, p.z, 0.2)) return p }
    return notte ? this.dovePosarsi(b, false) : null // dove non ci sono alberi ci si ripara accanto alla casa
  }
  /** Due passi, una beccata, un'occhiata: vale per corvi e pernici. */
  pascola(b, dt, casa, largo) {
    const C = b.C; if (b.beccaFino > 0) { b.beccaFino -= dt; const u = b.beccaFino; C.beccata += ((u > 0.25 ? 0.80 + 0.20 * Math.sin(b.t * 9) : 0) - C.beccata) * Math.min(1, dt * 9); this.cammina(b, dt, 0); return }
    C.beccata += (0 - C.beccata) * Math.min(1, dt * 8); if ((b.prossimo = (b.prossimo ?? 1) - dt) < 0) { b.prossimo = tra(Math.random, 1.2, 4); if (Math.random() < 0.55) { b.beccaFino = tra(Math.random, 0.9, 2.4); b.vuole = 0 } else { const f = Math.hypot(b.x - casa.x, b.z - casa.z) > largo; b.verso = f ? Math.atan2(casa.x - b.x, casa.z - b.z) : Math.random() * TAU; b.vuole = b.S.passo * tra(Math.random, 0.6, 1.1) } }
    if (b.vuole && b.v > 0.02) this.verso_(b, b.verso, dt, 3); this.cammina(b, dt, b.prossimo > 0.4 ? b.vuole ?? 0 : 0)
  }

  // ───────── La pernice bianca: conta sul bianco e ti lascia arrivare, poi esplode dalla neve tutta insieme e vola bassa
  perniceBianca(b, dt) {
    const g = b.g, m = this.me, C = b.C
    if (b.modo === 'arriva') { if (this.arriva(b, dt, 0.1)) this.sbuffo(b, 9, 1.3); return }
    if (b.modo === 'vola') {
      const fatto = b.t, terra = this.quotaMinima(b, tra(() => 0.5 + 0.5 * Math.sin(b.base), ...(b.S.quota ?? [1.6, 3.4]))), batte = fatto < 1.6 ? 1 : Math.sin(fatto * 1.9 + b.base) > -0.1 ? 0.95 : 0.02; if ((b.occhio = (b.occhio ?? 0) - dt) < 0) { b.occhio = 0.35; const a = Math.atan2(b.vx, b.vz); if (!this.aperto(b.x, b.y, b.z, b.x + Math.sin(a) * 22, Math.max(terra, this.suolo(b.x + Math.sin(a) * 22, b.z + Math.cos(a) * 22) + 1.5), b.z + Math.cos(a) * 22)) b.aLancio = this.scampo(b, b.x - Math.sin(b.aLancio), b.z - Math.cos(b.aLancio), 24, 2) }
      this.plana(b, dt, b.x + Math.sin(b.aLancio) * 40, terra, b.z + Math.cos(b.aLancio) * 40, b.S.velo, 1.6, batte); C.diedro = batte < 0.5 ? -0.16 : b.S.diedro
      if (fatto > b.dura) for (let k = 0; k < 5; k++) { const a = b.rotta + tra(Math.random, -0.5, 0.5), d = tra(Math.random, 11, 20), x = b.x + Math.sin(a) * d, z = b.z + Math.cos(a) * d; if (this.sgombro(x, z, 3) && this.pende(x, z) < 0.75 && this.mondo.coperto(x, z) < 0.3 && Math.hypot(x - m.x, z - m.z) > 45 && this.aperto(b.x, b.y, b.z, x, this.suolo(x, z) + 0.3, z)) { if (!this.arrivaA(b, { x, y: this.suolo(x, z), z }, d / 7.5, 0)) continue; if (g.capo === b) { g.x = x; g.z = z } break } }
      if (fatto > b.dura + 14) b.dura = fatto + 2; return
    }
    const corsa = 0.55 + 0.75 * limita(m.v / 9, 0, 1), fugge = b.S.fugge * corsa * (this.riparo ? 0.5 : 1); if (b.D < fugge && !b.paura) { b.paura = 0.01; for (const q of g.lista) if (q !== b && q.vivo && q.modo === 'posato' && !q.paura) q.paura = tra(Math.random, 0.08, 0.7) }
    const fermo = b.D < fugge * 2.6; C.basso += ((this.riparo ? 0.9 : fermo ? 0.55 : 0) - C.basso) * Math.min(1, dt * 3); C.gonfia += ((this.riparo ? 1 : 0.2) - C.gonfia) * Math.min(1, dt); b.sotto = (b.sotto ?? 0) + ((this.riparo ? 0.95 : 0) - (b.sotto ?? 0)) * Math.min(1, dt * 0.4) // in bufera e di notte si scava la buca: resta fuori la testa
    this.guarda(b, dt, fugge * 2.6); if (fermo || this.riparo) { C.beccata += (0 - C.beccata) * Math.min(1, dt * 8); return this.cammina(b, dt, 0) } this.pascola(b, dt, g, 2 + g.n)
  }
  frullo(b, mx, mz) { const a = this.scampo(b, mx, mz, 26, 2.5); if (!b.g.lista.some((q) => q.modo === 'vola')) { this.verso(b, 'allarme'); b.g.capo = b } this.verso(b, 'involo'); this.sbuffo(b, b.D < 70 ? 22 : 0, 2.4); this.inAria(b); b.t = 0; b.dura = tra(Math.random, 4.5, 8); b.aLancio = a + tra(Math.random, -0.22, 0.22); b.rotta = b.aLancio; b.vx = Math.sin(a) * 6; b.vz = Math.cos(a) * 6; b.vy = 4.2; b.C.batte = 1; b.w = 0 }

  // ───────── La cincia dal ciuffo: non sta ferma un secondo, da un rametto all'altro in voli corti a saltelli
  cercaRamo(b, x, z, r, lontanoDa, { basso = 1.8, alto = 9, u0 = 0.6, u1 = 0.95, oltre = 16, corto = 0.8, grosso = 0 } = {}) { const M = this.mondo, A = alberiVicini(M, x, z, r, []).filter((a) => a.tipo <= 4 && a.h > 5); for (let k = 0; k < 10 && A.length; k++) { let a = A[Math.floor(Math.random() * A.length)]; const q = A[Math.floor(Math.random() * A.length)]; if (q.tipo >= 3) a = q; const p = ramo(M, a, Math.random, basso, alto, u0, u1); if (!p || p.raggio < grosso || p.y < this.suolo(p.x, p.z) + 1.3 || (lontanoDa && Math.hypot(p.x - lontanoDa.x, p.z - lontanoDa.z) < 7) || this.lista.some((c) => c !== b && c.posto && Math.hypot(c.posto.x - p.x, c.posto.y - p.y, c.posto.z - p.z) < 0.25)) continue; if (b.posto || b.modo === 'arriva') { const l = Math.hypot(p.x - b.x, p.y - b.y, p.z - b.z); if (l < corto || l > oltre || !this.aperto(b.x, b.y + 0.1, b.z, p.x, p.y + 0.1, p.z, 0.25)) continue } return p } return null }
  cinciaCiuffo(b, dt) {
    const C = b.C, m = this.me, g = b.g
    if (b.modo === 'arriva') { const u = b.via.t / b.via.T, raffica = Math.sin(b.via.t * 17 + b.base) > -0.25; this.arriva(b, dt, 1); if (b.modo === 'arriva' && u < 0.7) { C.batte = raffica ? 1 : 0; C.aperte = raffica ? 1 : 0.1 } return } // batte a raffiche e chiude le ali fra l'una e l'altra
    C.cresta += ((b.D < 14 ? 1 : 0.35 + 0.35 * Math.sin(b.t * 0.6 + b.base)) - C.cresta) * Math.min(1, dt * 5); C.scodinzola = b.scatto > 0 ? 0.25 * Math.sin(b.scatto * 30) : 0; if (b.scatto > 0) b.scatto -= dt; b.y = b.posto.y + b.X.O.alto * b.k; C.gonfia += ((this.riparo ? 1 : 0.15) - C.gonfia) * Math.min(1, dt)
    if (b.D < b.S.fugge * (0.7 + 0.1 * Math.min(10, m.v)) && !b.scappa) { b.scappa = true; b.dura = b.t; this.verso(b, 'allarme') }
    this.guarda(b, dt, 6); if (this.riparo && !b.scappa) { C.beccata += (0 - C.beccata) * Math.min(1, dt * 9); return }
    if (b.beccaFino > 0) { b.beccaFino -= dt; C.beccata += ((b.beccaFino > 0.12 ? 0.62 + 0.3 * Math.sin(b.t * 31) : 0) - C.beccata) * Math.min(1, dt * 18) } else { C.beccata += (0 - C.beccata) * Math.min(1, dt * 14); if (Math.random() < dt * 0.55) b.beccaFino = tra(Math.random, 0.4, 1.1); else if (Math.random() < dt * 0.8) { b.scatto = 0.2; b.rotta += Math.PI } }
    if (b.D < 45 && Math.random() < dt * 0.05) this.verso(b, 'richiamo')
    if (b.t > b.dura) { const p = this.cercaRamo(b, b.scappa ? b.x + (b.x - m.x) * 1.5 : g.x * 0.3 + b.x * 0.7, b.scappa ? b.z + (b.z - m.z) * 1.5 : g.z * 0.3 + b.z * 0.7, 12, b.scappa ? m : null); b.t = 0; b.dura = tra(Math.random, 1.4, 6); if (!p) { b.dura = 0.6; return } const l = Math.hypot(p.x - b.x, p.y - b.y, p.z - b.z), s = Math.hypot(p.x - b.x, p.z - b.z) || 1; b.vx = (p.x - b.x) / s * 3; b.vz = (p.z - b.z) / s * 3; b.vy = 0.8; if (!this.arrivaA(b, p, l / b.S.velo + 0.35, 0.05 * l)) { b.dura = 0.3; return } b.scappa = false; this.inAria(b); b.modo = 'arriva'; b.rotta = Math.atan2(b.vx, b.vz); if (b.D < 25) this.verso(b, 'involo') }
  }

  // ───────── Il gipeto: plana per chilometri senza un colpo d'ala; ogni tanto porta un osso e lo lascia cadere sulle rocce
  gipeto(b, dt) {
    const g = b.g, m = this.me, C = b.C; if (b.modo === 'arriva') return void this.arriva(b, dt, 0.3)
    if (b.modo === 'posato') { this.guarda(b, dt, 140); const via = b.D < b.S.fugge * (0.5 + 0.5 * limita(m.v / 9, 0, 1)); if (via || (!this.riparo && b.t > b.dura)) return this.decolla(b, via ? m.x : b.x - Math.sin(b.rotta), via ? m.z : b.z - Math.cos(b.rotta)); C.gonfia += ((this.riparo ? 1 : 0.1) - C.gonfia) * Math.min(1, dt); if (!this.riparo) this.pascola(b, dt, g.pasto ?? b, 2.5); return }
    if (!g.meta || Math.hypot(g.meta[0] - b.x, g.meta[1] - b.z) < 70 || (g.eta -= dt) < 0) { const vicino = m.x < 9e8 && Math.random() < 0.6, a = Math.random() * TAU, c = this.cime[Math.floor(Math.random() * this.cime.length)] ?? [g.x, g.z]; g.meta = vicino ? [m.x + Math.cos(a) * 170, m.z + Math.sin(a) * 170] : [c[0] + Math.cos(a) * 90, c[1] + Math.sin(a) * 90]; g.eta = 90; if (Math.random() < 0.4 && !this.giuOsso) g.osso = true }
    let [tx, tz] = g.meta; if (b.slancio > 0) { b.slancio -= dt; tx = b.x + Math.sin(b.aLancio) * 60; tz = b.z + Math.cos(b.aLancio) * 60 }
    const ty = this.quotaMinima(b, 46 + 12 * Math.sin(b.t * 0.05)), sale = ty - b.y > 9 || b.slancio > 0, colpi = b.t % 19 < 1.6; this.plana(b, dt, tx, ty, tz, b.S.velo, 0.32, sale ? 0.85 : colpi ? 0.6 : 0); g.x = b.x; g.z = b.z
    if (g.osso && b.D < 320 && this.mondo.paesaggio?.roccia?.(b.x, b.z) > 0.45 && !this.giuOsso) { g.osso = false; this.giuOsso = { x: b.x, y: b.y - 0.3, z: b.z, vx: b.vx, vy: 0, vz: b.vz, g: 0, b } }
    if (this.riparo && Math.random() < dt * 0.3) this.scendi(b, b.x + b.vx * 4, b.z + b.vz * 4); if (b.D < 200 && Math.random() < dt * 0.006) this.verso(b, 'richiamo')
  }
  scendi(b, x, z) { for (let k = 0; k < 10; k++) { const u = x + tra(Math.random, -30, 30), w = z + tra(Math.random, -30, 30), y = this.suolo(u, w); if (this.sgombro(u, w, 4) && this.mondo.coperto(u, w) < 0.15 && this.pende(u, w) < 0.8 && Math.hypot(u - this.me.x, w - this.me.z) > b.S.fugge && this.aperto(b.x, b.y, b.z, u, y + 1, w)) { if (!this.arrivaA(b, { x: u, y, z: w }, limita(Math.hypot(u - b.x, y - b.y, w - b.z) / 9, 3, 11), 0)) continue; b.g.pasto = { x: u, z: w }; b.dura = tra(Math.random, 25, 50); return true } } return false }
  cadeOsso(dt) { const o = this.giuOsso; if (!o || o.fermo > 60) { if (o) this.giuOsso = null; return } if (o.fermo >= 0) { o.fermo += dt; return } o.vy -= 9.81 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.g += dt * 7; const y = this.suolo(o.x, o.z) + 0.02; if (o.y < y) { o.y = y; o.fermo = 0; if (o.b.vivo && o.b.modo === 'vola') this.scendi(o.b, o.x, o.z) } }

  // ───────── Colpiti. Stessa forma di Animali.mira e Animali.colpito
  mira(x, y, z, dx, dy, dz, portata = 600) { let T = portata, rif = null; for (const b of this.lista) { if (!b.vivo) continue; const ex = b.x - x, ey = b.y - y, ez = b.z - z, l = ex * dx + ey * dy + ez * dz, r = b.S.raggio * 0.55; if (l < 0 || l - r > T || ex * ex + ey * ey + ez * ez - l * l > r * r) continue; T = l; rif = b } return rif ? { rif, x: x + dx * T, y: y + dy * T, z: z + dz * T, dist: T, parte: 'ala' } : null }
  colpito({ rif: b, vx = 0, vz = 0, come = 'sparo' }) { if (!b?.vivo || !this.lista.includes(b)) return false; if (come === 'palla') { b.paura = 0.01; return true } const l = Math.hypot(vx, vz) || 1; b.vivo = false; b.vx += vx / l * 1.5; b.vz += vz / l * 1.5; this.inAria(b); this.spavento(b.x, b.z, 60); vivo.manda('animale', { specie: b.nome, stato: 'morto', x: b.x, z: b.z, rif: b, come }); return true }
  cade(b, dt) { const C = b.C; if (b.giu) return; b.vy -= 9.81 * dt; const f = Math.exp(-dt * (b.S.peso < 0.1 ? 1.8 : 0.7)); b.vx *= f; b.vz *= f; b.vy *= Math.exp(-dt * (b.S.peso < 0.1 ? 1.6 : 0.4)); b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; C.rollio += dt * 5; C.becca = -0.7; C.batte = 0; C.aperte = 0.8; const h = this.suolo(b.x, b.z) + b.X.O.alto * b.k * 0.4; if (b.y < h) { b.y = h; b.giu = b.giuInTerra = true; C.rollio = 2.7; C.becca = 0.05; C.aperte = 0.5; this.sbuffo(b, 10, 1.4) } this.posa(b, dt) }

  // ───────── Si vedono
  disegna(camera, t, sciatore) {
    if (!this.mosso && sciatore) { const m = this.me; m.x = sciatore.x; m.y = sciatore.y; m.z = sciatore.z; m.v = 0; this.muovi(limita(t - (this.tPrima ?? t), 0, 0.1)) } this.mosso = false; this.tPrima = t
    const c = camera.position, e = camera.matrixWorld.elements, D = this.disegno; D.comincia(c.x, c.y, c.z); this.ombre.comincia(); this.osso.visible = false; let suoi = 0 // chi sta alle spalle di chi guarda non muove le ossa: le ritrova appena rientra nell'inquadratura
    if (this.attivo) for (const b of this.lista) { const dx = b.x - c.x, dy = b.y - c.y, dz = b.z - c.z, d = Math.hypot(dx, dy, dz); if (d > VISTA[b.nome] || (d > 8 && -(dx * e[8] + dy * e[9] + dz * e[10]) < d * 0.25)) { b.vista = false; continue } if (b.vista === false) { b.vista = true; if (b.vivo) { this.posa(b, Math.min(b.senza, 0.1)); b.senza = 0 } } D.metti(b.X, b.C, d, b.tinta, b.ferite); suoi++; if (b.modo === 'posato' && !b.posto && b.vivo) ombraSotto(this.ombre, b.C, d); if (b.g.osso && b.nome === 'gipeto' && b.modo === 'vola') { this.osso.visible = true; this.osso.position.set(b.x, b.y - 0.13, b.z); this.osso.rotation.set(Math.PI / 2, 0, -b.rotta) } }
    const o = this.giuOsso; if (o) { this.osso.visible = true; this.osso.position.set(o.x, o.y, o.z); this.osso.rotation.set(o.g, 0.6, 1.5) }
    if (D.U.uVento?.value) D.U.uVento.value.w = t; D.finisci(); this.ombre.finisci(); this.visti = suoi
  }
}
Object.assign(Uccelli.prototype, BOSCO)
