// Il secondo gruppo di uccelli: gallo forcello, picchio nero, nocciolaia, civetta capogrosso. Sono metodi di Uccelli (src/uccelli.js), che li chiama per nome.
import { limita, liscio, giro } from './animali-corpo.js'
import { IMPRONTA } from './animali-tracce.js'
import { alberiVicini, cima, tronco } from './uccelli-appigli.js'
const TAU = Math.PI * 2, tra = (a, b) => a + (b - a) * Math.random(), RAMO_CIVETTA = { basso: 2.5, alto: 10, u0: 0.15, u1: 0.5, oltre: 28, corto: 4, grosso: 0.006 }

export const BOSCO = {
  // ───────── Dove vivono
  seminaBosco(accanto, lontano, nuovo) {
    const M = this.mondo, r = this.r, quota = (x, z) => M.grezza(x, z) + (M.M.h0 ?? 1800)
    const cerca = (s, quanti, giri, da, a, dist, va, n) => { for (let k = 0, fatti = 0; k < giri && fatti < quanti; k++) { const [x, z] = accanto(da, a); if (!va(x, z, M.coperto(x, z)) || !this.sgombro(x, z, 5) || !lontano(s, x, z, dist)) continue; nuovo(s, x, z, n(), { x0: x, z0: z }); fatti++ } }
    cerca('galloForcello', 9, 4000, 10, 100, 260, (x, z, c) => c > 0.04 && c < 0.45 && quota(x, z) > 1620 && this.pende(x, z) < 0.6, () => 1 + Math.floor(r() * 3)) // il margine alto del bosco
    cerca('picchioNero', 9, 3000, 6, 60, 380, (x, z, c) => c > 0.45, () => 1)
    cerca('nocciolaia', 9, 3000, 6, 70, 300, (x, z, c) => c > 0.15 && c < 0.7 && quota(x, z) > 1500, () => 1 + Math.floor(r() * 2))
    cerca('civettaCapogrosso', 9, 3000, 6, 50, 330, (x, z, c) => c > 0.4, () => 1)
  },
  /** Dove si trova quando ci arrivi vicino. Falso se il bosco lì non è ancora cresciuto. */
  nasce(b) {
    const g = b.g; if (b.nome === 'galloForcello') { for (let k = 0; k < 24; k++) { const a = Math.random() * TAU, d = 2 + 9 * Math.sqrt(Math.random()); b.x = g.x + Math.cos(a) * d; b.z = g.z + Math.sin(a) * d; if (this.sgombro(b.x, b.z, 3) && this.pende(b.x, b.z) < 0.7 && g.lista.every((q) => Math.hypot(q.x - b.x, q.z - b.z) > 2)) break } this.aTerra(b); if (this.inBuca()) b.sotto = 2; b.fuori = tra(40, 90); return true }
    const p = b.nome === 'picchioNero' ? this.cercaTronco(b, g.x, g.z, 30) : b.nome === 'civettaCapogrosso' ? this.cercaRamo(b, g.x, g.z, 30, null, RAMO_CIVETTA) : this.cercaCima(b, g.x, g.z, 40); if (!p) return false
    this.sulRamo(b, p); b.C.parete = p.tronco ? 1 : 0; b.dura = tra(6, 20); return true
  },
  cercaCima(b, x, z, r) { const M = this.mondo, A = alberiVicini(M, x, z, r, []).filter((a) => a.tipo <= 4 && a.h > 7); for (let k = 0; k < 8 && A.length; k++) { const p = cima(M, A[Math.floor(Math.random() * A.length)]); if (p && Math.hypot(p.x - this.me.x, p.z - this.me.z) > b.S.fugge * 1.3 && !this.lista.some((q) => q !== b && q.posto && Math.hypot(q.posto.x - p.x, q.posto.z - p.z) < 1.5) && (b.modo !== 'vola' || this.aperto(b.x, b.y, b.z, p.x, p.y + 0.6, p.z, 0.2))) return p } return null },
  /** Un tronco nudo abbastanza grosso, dalla parte da cui arriva. */
  cercaTronco(b, x, z, r, lontanoDa) {
    const M = this.mondo, A = alberiVicini(M, x, z, r, []).filter((a) => a.tipo <= 4 && a.h > 13)
    for (let k = 0; k < 12 && A.length; k++) {
      const a = A[Math.floor(Math.random() * A.length)], l = Math.hypot(a.x - b.x, a.z - b.z); if (b.posto && (l < 5 || l > 45) || (lontanoDa && Math.hypot(a.x - lontanoDa.x, a.z - lontanoDa.z) < 26)) continue
      const p = tronco(M, a, tra(2.4, Math.min(8, a.h * 0.36)) / a.h, b.posto ? Math.atan2(b.x - a.x, b.z - a.z) + tra(-0.5, 0.5) : Math.random() * TAU); if (!p || p.raggio < 0.07 || p.y < this.suolo(p.x, p.z) + 1.6) continue
      return p
    }
    return null
  },

  // ───────── Il gallo forcello: passa quasi tutto l'inverno in una buca nella neve; esce a mangiare all'alba e verso sera
  inBuca() { const h = this.h ?? 12; return this.riparo || (h > 9.5 && h < 15) },
  galloForcello(b, dt) {
    const m = this.me, C = b.C, g = b.g; if (b.modo !== 'posato') return this.perniceBianca(b, dt)
    const dentroNeve = this.inBuca() || b.t < (b.nascosto ?? 0), corsa = 0.6 + 0.7 * limita(m.v / 9, 0, 1), sepolto = (b.sotto ?? 0) > 1.2, fugge = (sepolto ? b.S.fugge : 38) * corsa
    if (b.D < fugge && !b.paura) { b.paura = 0.01; for (const q of g.lista) if (q !== b && q.vivo && q.modo === 'posato' && !q.paura) q.paura = tra(0.15, 1.2) }
    const prima = b.sotto ?? 0; b.sotto = prima + limita((dentroNeve ? 2 : 0) - prima, -0.6 * dt, 0.45 * dt); if (dentroNeve && prima < 0.6 && b.sotto >= 0.6) this.sbuffo(b, 12, 1); if (dentroNeve && prima < 1.95 && b.sotto >= 1.95 && b.D < 120) this.mondo.animali?.tracce?.metti(IMPRONTA.tana, b.x, b.z, 0.16, b.rotta, 0.9)
    C.basso += ((dentroNeve ? 0.95 : 0) - C.basso) * Math.min(1, dt * 2); C.gonfia += ((dentroNeve ? 1 : 0.3) - C.gonfia) * Math.min(1, dt); if (dentroNeve || b.sotto > 0.02) { C.beccata += (0 - C.beccata) * Math.min(1, dt * 8); this.guarda(b, dt, 0); return this.cammina(b, dt, 0) }
    this.guarda(b, dt, fugge * 1.5); if (b.D < 160 && Math.random() < dt * 0.03) { this.verso(b, 'richiamo'); b.ruota = 6 } // il rugolio: collo gonfio e coda aperta
    b.ruota = Math.max(0, (b.ruota ?? 0) - dt); C.coda += ((b.ruota > 0 ? 1 : 0) - C.coda) * Math.min(1, dt * 3); if (b.ruota > 0) { C.beccata += (0.12 - C.beccata) * Math.min(1, dt * 4); return this.cammina(b, dt, 0) } this.pascola(b, dt, { x: g.x, z: g.z }, 10)
  },

  // ───────── Il picchio nero: sale a balzi sul tronco, batte, tambura; se ti avvicini gira dietro al legno, poi vola via dritto fra gli alberi
  picchioNero(b, dt) {
    const m = this.me, C = b.C
    if (b.modo === 'arriva') { const u = b.via.t / b.via.T, colpo = Math.sin(b.via.t * 7 + b.base) > -0.6; this.arriva(b, dt, colpo ? 0.9 : 0.15); C.parete = b.modo === 'arriva' ? liscio(0.80, 0.99, u) : 1; return }
    const p = b.posto; C.parete = 1; C.presa = 0.55; C.gonfia += ((this.riparo ? 1 : 0) - C.gonfia) * Math.min(1, dt); b.y = p.y + b.X.O.alto * b.k
    if (b.balzo > 0) { b.balzo = Math.max(0, b.balzo - dt / 0.16); const q = tronco(this.mondo, p.A, b.da.t + (b.a.t - b.da.t) * (1 - b.balzo), b.da.lato + giro(b.a.lato - b.da.lato) * (1 - b.balzo)); Object.assign(p, q); b.x = p.x; b.z = p.z; b.y = p.y + b.X.O.alto * b.k; b.rotta = p.verso }
    const vicino = b.D < b.S.fugge * (0.6 + 0.6 * limita(m.v / 9, 0, 1)); if (vicino && !b.scappa) { b.scappa = true; b.t = 0; b.dura = tra(0.4, 1.4); this.verso(b, 'allarme') }
    // la testa: guarda il legno (nel sistema del tronco, in giù), oppure di lato
    let su = -0.95, gira = 0, svelto = 8; if (b.tambura > 0) { b.tambura -= dt; su = -1.20 + 0.34 * Math.sin(b.tambura * 105); svelto = 60 } else if (b.scava > 0) { b.scava -= dt; const c = (b.scava * 2.3) % 1; su = c < 0.22 ? -1.42 : -0.55 - 0.35 * c; gira = 0.25 * Math.sin(b.base + Math.floor(b.scava * 2.3)); svelto = 34 } else { if ((b.occhiata = (b.occhiata ?? 0) - dt) < 0) { b.occhiata = tra(0.6, 2.4); b.gira = tra(-0.9, 0.9) } gira = b.gira; su = -0.75 }
    C.gSu += (su - C.gSu) * Math.min(1, dt * svelto); C.gYaw += (gira - C.gYaw) * Math.min(1, dt * 14); if (this.riparo && !b.scappa) return
    if (!(b.balzo > 0) && !(b.tambura > 0) && !(b.scava > 0) && (b.prossimo = (b.prossimo ?? 1) - dt) < 0) {
      b.prossimo = tra(0.3, 1.3); const caso = Math.random(); if (b.scappa) { const via = Math.atan2(p.A.x - m.x, p.A.z - m.z), d = giro(via - p.lato); if (Math.abs(d) > 0.5) this.balza(b, p.t + 0.12 / p.A.h, p.lato + limita(d, -0.6, 0.6)); b.prossimo = 0.05 } // tiene il tronco fra sé e te
      else if (caso < 0.5) this.balza(b, p.t + tra(0.10, 0.20) / p.A.h, p.lato + tra(-0.25, 0.25)); else if (caso < 0.9) b.scava = tra(1.5, 5); else if (b.D < 240) b.tambura = this.voci?.verso?.(b.nome, 'tamburo', b.D, this.lato(b.x, b.z)) || 1.6
    }
    if (b.D < 200 && !b.scappa && Math.random() < dt * 0.012) this.verso(b, 'richiamo')
    if (b.t > b.dura || p.t * p.A.h > 13) { const q = this.cercaTronco(b, b.scappa ? b.x + (b.x - m.x) : b.g.x * 0.3 + b.x * 0.7, b.scappa ? b.z + (b.z - m.z) : b.g.z * 0.3 + b.z * 0.7, 32, b.scappa ? m : null); if (!q || !this.volaA(b, q, -0.9)) { b.dura = b.t + 0.4; return } b.scappa = false; b.dura = tra(18, 45); if (b.D < 60) this.verso(b, 'involo') }
  },
  balza(b, t, lato) { b.da = { t: b.posto.t, lato: b.posto.lato }; b.a = { t, lato }; b.balzo = 1 },
  /** Da un posatoio all'altro in un volo solo, con la curva controllata prima. */
  volaA(b, q, alza) { const l = Math.hypot(q.x - b.x, q.y - b.y, q.z - b.z), s = Math.hypot(q.x - b.x, q.z - b.z) || 1, vx = b.vx, vy = b.vy, vz = b.vz, v = b.S.velo * 0.5; b.vx = (q.x - b.x) / s * v; b.vz = (q.z - b.z) / s * v; b.vy = 0.4; if (!this.arrivaA(b, q, l / b.S.velo + 0.5, alza * Math.min(1, l / 14))) { b.vx = vx; b.vy = vy; b.vz = vz; return false } b.balzo = b.tambura = b.scava = 0; this.inAria(b); b.C.parete = 0; b.modo = 'arriva'; b.t = 0; b.rotta = Math.atan2(b.vx, b.vz); return true },

  // ───────── La nocciolaia: vola a onde da una cima all'altra e scende a cercare i pinoli che ha nascosto sotto la neve
  nocciolaia(b, dt) {
    const g = b.g, m = this.me, C = b.C; if (b.modo === 'arriva') return void this.arriva(b, dt, 0.7)
    if (b.modo === 'vola') {
      b.voglia = (b.voglia ?? tra(5, 12)) - dt; b.fase = (b.fase ?? b.base) + dt * 0.16 * (b.base > 3 ? 1 : -1); let tx = g.x + Math.cos(b.fase) * 55, tz = g.z + Math.sin(b.fase) * 55; if (b.slancio > 0) { b.slancio -= dt; tx = b.x + Math.sin(b.aLancio) * 30; tz = b.z + Math.cos(b.aLancio) * 30 }
      const onda = Math.sin(b.t * 3.6 + b.base), alta = this.quotaMinima(b, 21), sale = alta - b.y > 4 || b.slancio > 0, batte = sale || onda > -0.15; this.plana(b, dt, tx, alta + (sale ? 0 : 2.6 * onda), tz, b.S.velo, 1.3, batte ? 0.95 : 0); C.aperte = batte ? 1 : 0.42 // batte e sale, chiude e scende
      if (b.voglia < 0 && !(b.slancio > 0) && Math.random() < dt * 2.5) { const p = this.dispensa(b); if (p && this.arrivaA(b, p, limita(Math.hypot(p.x - b.x, p.y - b.y, p.z - b.z) / 7.5, 1.4, 12), 0)) { C.aperte = 1; b.dura = tra(15, 45); b.voglia = tra(5, 12) } }
      return
    }
    const via = b.D < b.S.fugge * (0.6 + 0.5 * limita(m.v / 9, 0, 1)); if (via || (!this.riparo && b.t > b.dura)) { if (via) this.verso(b, 'allarme'); b.voglia = tra(5, 12); return this.decolla(b, via ? m.x : b.x - Math.sin(b.rotta), via ? m.z : b.z - Math.cos(b.rotta)) }
    C.gonfia += ((this.riparo ? 1 : 0) - C.gonfia) * Math.min(1, dt); this.guarda(b, dt, 20); if (b.D < 180 && !this.riparo && Math.random() < dt * 0.05) this.verso(b, 'richiamo')
    if (b.posto) { b.y = b.posto.y + b.X.O.alto * b.k; return } this.pascola(b, dt, g.pasto ?? g, 2.5); if (b.beccaFino > 0.4 && b.D < 50 && Math.random() < dt * 4) this.sbuffo(b, 3, 0.7) // scava col becco
  },
  dispensa(b) { const g = b.g; if (!this.riparo && Math.random() < 0.45) for (let k = 0; k < 8; k++) { const x = b.x + tra(-28, 28), z = b.z + tra(-28, 28); if (this.sgombro(x, z, 3) && this.pende(x, z) < 0.6 && this.mondo.coperto(x, z) < 0.6 && Math.hypot(x - this.me.x, z - this.me.z) > b.S.fugge * 1.6 && this.aperto(b.x, b.y, b.z, x, this.suolo(x, z) + 0.4, z)) { g.pasto = { x, z }; return { x, y: this.suolo(x, z), z } } } return this.cercaCima(b, b.x, b.z, 38) },

  // ───────── La civetta capogrosso: solo col buio, ferma su un ramo contro il fusto; gira la testa, ascolta, e cambia posto senza un rumore
  civettaCapogrosso(b, dt) {
    const m = this.me, C = b.C; if (b.modo === 'arriva') return void this.arriva(b, dt, 0.55)
    b.y = b.posto.y + b.X.O.alto * b.k; C.gonfia += ((this.bufera ? 1 : 0.35) - C.gonfia) * Math.min(1, dt); if ((b.occhiata = (b.occhiata ?? 0) - dt) < 0) { b.occhiata = tra(1.5, 6); b.gira = tra(-2.1, 2.1); b.alza = tra(-0.45, 0.1) }
    const vista = b.D < 22, a = vista ? limita(giro(Math.atan2(m.x - b.x, m.z - b.z) - b.rotta), -2.3, 2.3) : b.gira, e = Math.min(1, dt * 5); C.gYaw += (a - C.gYaw) * e; C.gSu += ((vista ? limita((m.y + 1.4 - b.y) / Math.max(2, b.D), -0.9, 0.5) : b.alza) - C.gSu) * e
    if (b.D < b.S.fugge * (0.6 + 0.6 * limita(m.v / 9, 0, 1)) && !b.scappa) { b.scappa = true; b.dura = b.t; this.verso(b, 'allarme') } if (b.D < 140 && !this.bufera && !b.scappa && Math.random() < dt * 0.035) this.verso(b, 'richiamo')
    if (b.t > b.dura && (b.scappa || (!this.bufera && this.scuro))) { const q = this.cercaRamo(b, b.scappa ? b.x + (b.x - m.x) * 1.5 : b.g.x * 0.3 + b.x * 0.7, b.scappa ? b.z + (b.z - m.z) * 1.5 : b.g.z * 0.3 + b.z * 0.7, 26, b.scappa ? m : null, RAMO_CIVETTA); if (!q || !this.volaA(b, q, -0.5)) { b.dura = b.t + 0.4; return } b.scappa = false; b.dura = tra(20, 60) }
  },
}
