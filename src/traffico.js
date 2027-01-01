// Le macchine che vanno per strada: seguono le strade vere (tracciati di paese.js, quote di strade.js) sulla loro corsia, girano agli incroci,
// frenano per chi scia, per i pedoni e per chi hanno davanti. In paese ce n'è un po', sulla statale del passo ne passa una ogni tanto.
// Le stradine strette sono a senso unico. Vivono in una bolla attorno a chi guarda: nascono e spariscono lontano, dove non si vede.
// Danno la precedenza a chi è sulla strada grande, si fermano alle strisce (gente-paese.js dice chi aspetta), suonano a chi le blocca, entrano nei
// posteggi e ne escono in retromarcia; il pulmino degli sciatori fa la sua fermata. A uno sparo chi può scappa, chi ci andrebbe contro torna indietro.
const caso = (a, b = 0) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }
/** Quante in paese e quante fuori, per livello di qualità. */
const QUANTE = { leggera: [5, 1], media: [8, 2], alta: [12, 3], ultra: [16, 4] }
const NASCE = 210, MUORE = 460, FRENO = 2.6, PULMINO = { k: 5, tinta: 0xe9e9e6, sosta: 13, massimo: 30, ogni: 26 }

import { colonna } from './rinforzi.js'
export class Traffico {
  /** `vie`: { p: [[x, z]…], largo, y: […], ok: […] } come le stende strade.js; `quota(x, z, y)` corregge la quota sui piazzali. */
  constructor(vie, quota = (x, z, y) => y) {
    this.auto = []; this.n = 0; this.tratti = []; this.posti = []; this.suona = null; this.pausaBus = 3
    for (const { p, largo, y, ok } of vie) for (let a = 0; a < p.length;) {
      if (!ok[a]) { a++; continue }
      let b = a; while (b + 1 < p.length && ok[b + 1]) b++
      if (b - a > 11) { // un punto al metro, liscio
        const P = [], cr = (q, k, t) => { const g = (j) => q[Math.max(a, Math.min(b, j))], [w, x, z, v] = [g(k - 1), g(k), g(k + 1), g(k + 2)]; return 0.5 * (2 * x + (z - w) * t + (2 * w - 5 * x + 4 * z - v) * t * t + (3 * x - w - 3 * z + v) * t * t * t) }, X = p.map((q) => q[0]), Z = p.map((q) => q[1])
        for (let k = a; k < b; k++) for (let i = 0; i < 4; i++) { const t = i / 4, x = cr(X, k, t), z = cr(Z, k, t); P.push([x, quota(x, z, cr(y, k, t)), z]) }
        this.tratti.push({ P, largo, m: largo / 2, stretta: largo < 6, nodi: [], capi: [null, null] })
      }
      a = b + 1
    }
    const T = this.tratti, capi = () => T.forEach((t, i) => [0, t.P.length - 1].forEach((k, capo) => { // un capo che tocca un'altra strada è un incrocio
      let b = null; T.forEach((o, j) => { if (j !== i) o.P.forEach(([x, , z], n) => { const d = Math.hypot(x - t.P[k][0], z - t.P[k][2]); if (d < t.m + o.m + 8.5 && (!b || d < b.d)) b = { d, t: j, k: n } }) }); t.capi[capo] = b
    }))
    capi(); for (const t of T) if (t.stretta && t.capi[0] && !T[t.capi[0].t].stretta && t.capi[1] && !T[t.capi[1].t].capi[1]) t.P.reverse(); capi() // il senso unico va dal vicolo cieco verso la strada grande
    // dalle stradine si deve poter uscire: quelle cieche, e quelle che portano solo a cieche, restano ai residenti
    let cambia = true; T.forEach((t) => (t.viva = true)); while (cambia) { cambia = false; for (const t of T) if (t.viva && t.stretta && !(t.capi[0] && T[t.capi[0].t].viva && ((t.capi[1] && T[t.capi[1].t].viva) || T.some((o) => o !== t && o.viva && o.stretta && o.capi[0] && T[o.capi[0].t] === t)))) { t.viva = false; cambia = true } }
    T.forEach((t, i) => t.viva && t.stretta && T[t.capi[0].t].nodi.push({ k: t.capi[0].k, t: i })) // a senso unico, dal capo 0 all'altro
    this.vive = T.map((t, i) => i).filter((i) => T[i].viva)
  }
  /** Il punto di strada più vicino: { t, k, d }. `grande`: solo fra le strade a due corsie. */
  presso(x, z, grande = false) { let b = null; this.tratti.forEach((o, t) => { if (o.viva && !(grande && o.stretta)) o.P.forEach(([a, , c], k) => { const d = Math.hypot(a - x, c - z); if (!b || d < b.d) b = { t, k, d } }) }); return b }
  /** Dove si ferma il pulmino: dal lato della strada dove sta la pensilina. */
  fermata(x, z) {
    const b = this.presso(x, z, true); if (!b || b.d > 25) return
    const lato = (v) => { const q = this.corsia(b.t, b.k, v); return Math.hypot(q.x - x, q.z - z) }; this.bus = { ...b, verso: lato(1) < lato(-1) ? 1 : -1 }; const q = this.corsia(b.t, b.k, this.bus.verso); Object.assign(this.bus, { x: q.x, z: q.z, tx: q.tx, tz: q.tz })
  }
  /** Posti liberi in un parcheggio che dà sulla strada grande: [[x, y, z]…]. Ci si entra di muso dalla corsia più vicina. */
  posteggi(lista) {
    for (const [x, y, z] of lista) {
      const b = this.presso(x, z, true); if (!b || b.d > 13 || b.d < 6) continue; const p = this.tratti[b.t].P
      for (const verso of [1, -1]) {
        const qui = this.corsia(b.t, b.k, verso), D = Math.hypot(x - qui.x, z - qui.z); if (D > b.d) continue // solo da chi ce l'ha a destra: non si taglia la strada a nessuno
        const k = Math.round(b.k - verso * (D + 0.5)); if (k < 12 || k > p.length - 13) continue
        const da = this.corsia(b.t, k, verso), F = [], nx = (x - qui.x) / D, nz = (z - qui.z) / D, muso = 1.35, fx = x + nx * muso, fz = z + nz * muso, R = Math.min(5, D - 0.4), gx = qui.x + nx * R, gz = qui.z + nz * R
        for (let j = 1; j <= 8; j++) { const t = j / 8, u = 1 - t; F.push({ x: u * u * da.x + 2 * u * t * qui.x + t * t * gx, y: da.y + (y - da.y) * t * 0.6, z: u * u * da.z + 2 * u * t * qui.z + t * t * gz }) }
        const l = Math.hypot(fx - gx, fz - gz), n = Math.max(1, Math.round(l)); for (let j = 1; j <= n; j++) F.push({ x: gx + (fx - gx) * j / n, y: da.y + (y - da.y) * (0.6 + 0.4 * j / n), z: gz + (fz - gz) * j / n })
        this.posti.push({ x, z, t: b.t, k, verso, F, preso: null, nx, nz })
      }
    }
  }
  /** Il punto della corsia: a destra di chi va in quel verso. */
  corsia(i, k, verso) {
    const { P, m, stretta } = this.tratti[i], n = P.length - 1, q = Math.max(0, Math.min(n, k)), a = P[Math.max(0, q - 3)], b = P[Math.min(n, q + 3)], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, tx = (b[0] - a[0]) / l * verso, tz = (b[2] - a[2]) / l * verso, o = stretta ? 0.25 : m / 2 + 0.05
    return { x: P[q][0] - tz * o, y: P[q][1] + 0.05 * (1 - o / m), z: P[q][2] + tx * o, tx, tz }
  }
  /** Allunga la strada davanti a una macchina, punto per punto; agli incroci decide dove andare. */
  allunga(c) {
    while (!c.fine && c.F.at(-1).s - c.s < 75) {
      if (c.posto && c.i === c.posto.t && c.verso === c.posto.verso && c.k === c.posto.k) { c.uscita = c.F.at(-1).s; for (const q of c.posto.F) this.punto(c, q); c.fine = true; break }
      if (c.bus && !c.ferma && !c.fatta && c.i === this.bus.t && c.verso === this.bus.verso && c.k === this.bus.k) c.ferma = { s: c.F.at(-1).s, t: 0 }
      const t = this.tratti[c.i], k = c.k + c.verso, g = c.bus || c.servizio || c.spazza || c.posto ? null : t.nodi.find((q) => q.k === c.k + 7 * c.verso && q.t !== c.da)
      if (g && (Math.random() < 0.3 || (t.stretta && !t.capi[1]))) { this.curva(c, g.t, 7, 1); continue }
      if (k < 7 || k > t.P.length - 8) {
        const u = t.capi[c.verso > 0 ? 1 : 0]; if (u && this.tratti[u.t].viva && (k <= 0 || k >= t.P.length - 1 || !this.tratti[u.t].stretta)) {
          const o = this.tratti[u.t], q = this.corsia(c.i, c.k, c.verso), scelte = (o.stretta ? [1] : [1, -1]).filter((v) => { const n = u.k + v * 9; if (n < 1 || n > o.P.length - 2) return false; const w = this.corsia(u.t, n, v); return w.tx * q.tx + w.tz * q.tz > -0.45 })
          if (scelte.length) { const v = scelte[Math.floor(Math.random() * scelte.length)]; this.curva(c, u.t, u.k + v * 8, v); continue }
        }
        if (k < 1 || k > t.P.length - 2) { c.fine = true; break }
      }
      c.k = k; this.punto(c, this.corsia(c.i, k, c.verso))
    }
  }
  curva(c, i, k, verso) {
    const a = c.F.at(-1), b = this.corsia(i, k, verso), q = this.corsia(c.i, c.k, c.verso), D = q.tx * b.tz - q.tz * b.tx, dx = b.x - a.x, dz = b.z - a.z; let mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2
    if (Math.abs(D) > 0.15) { const u = (dx * b.tz - dz * b.tx) / D, w = (dx * q.tz - dz * q.tx) / D; if (u > 0 && u < 22 && w < 0 && w > -22) { mx = a.x + q.tx * u; mz = a.z + q.tz * u } }
    const n = Math.max(6, Math.round(Math.hypot(dx, dz) / 1.2)); for (let j = 1; j <= n; j++) { const t = j / n, u = 1 - t; this.punto(c, { x: u * u * a.x + 2 * u * t * mx + t * t * b.x, y: a.y + (b.y - a.y) * t * t * (3 - 2 * t), z: u * u * a.z + 2 * u * t * mz + t * t * b.z }) }
    // chi sbuca su una strada grande aspetta chi ci passa; chi la lascia girando a sinistra aspetta chi arriva di fronte
    const A = this.tratti[c.i], B = this.tratti[i]; if (!B.stretta) c.dare = { s: a.s - 0.5, x: b.x, z: b.z, t: i, verso: 0, da: 0 }; else if (!A.stretta && D < 0) c.dare = { s: a.s, x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, t: c.i, verso: -c.verso, da: 0 }
    c.da = c.i; c.i = i; c.k = k; c.verso = verso
  }
  punto(c, { x, y, z }) {
    const F = c.F, a = F.at(-1), d = a ? Math.hypot(x - a.x, z - a.z) : 0; if (a && d < 0.25) return
    const q = { x, y, z, s: a ? a.s + d : 0, g: a ? Math.atan2(x - a.x, z - a.z) : 0, v: 99 }; F.push(q); const j = F.length - 7 // quanto si può andare forte: dalla svolta su sei metri
    if (j > 0) { let w = Math.abs(q.g - F[j].g); if (w > Math.PI) w = 2 * Math.PI - w; const v = Math.sqrt(1.9 / Math.max(1e-3, w / (q.s - F[j].s))); for (let h = j; h < F.length; h++) F[h].v = Math.min(F[h].v, Math.max(2.6, v)) }
  }
  su(c, s) { const F = c.F; let j = 1; while (j < F.length - 1 && F[j].s < s) j++; const a = F[j - 1], b = F[j], t = Math.max(0, Math.min(1, (s - a.s) / (b.s - a.s || 1))); return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t, j } }
  nasci(x, z, subito, modelli) {
    for (let prova = 0; prova < 14; prova++) {
      const i = this.vive[Math.floor(Math.random() * this.vive.length)], t = this.tratti[i], k = 9 + Math.floor(Math.random() * (t.P.length - 18)), [a, , b] = t.P[k], d = Math.hypot(a - x, b - z)
      if (d > MUORE - 60 || d < (subito ? 14 : NASCE) || Math.random() > t.P.length / 900 || this.auto.some((c) => Math.hypot(c.x - a, c.z - b) < 24)) continue
      const verso = t.stretta || Math.random() < 0.5 ? 1 : -1, seme = 5000 + this.n++, c = { i, k: Math.max(1, Math.min(t.P.length - 2, k - 8 * verso)), verso, F: [], s: 8, v: 5, giro: 0, sterzo: 0, seme, posa: modelli.nuova(seme), brio: 0.85 + 0.3 * Math.random(), fermo: 0 }
      this.punto(c, this.corsia(i, c.k, verso)); this.allunga(c); if (c.F.at(-1).s < 30) continue
      this.metti(c, 0); this.auto.push(c); return
    }
  }
  /** Il pulmino degli sciatori arriva da dove la fermata resta alla sua destra; subito = c'è appena arrivato chi guarda, si fa trovare vicino. */
  nasciBus(x, z, subito, modelli) {
    const B = this.bus, P = this.tratti[B.t].P; for (const lungi of subito ? [70, 100] : [240, 320, 180]) {
      const k = B.k - B.verso * lungi; if (k < 10 || k > P.length - 11 || (!subito && Math.hypot(P[k][0] - x, P[k][2] - z) < 110) || this.auto.some((c) => Math.hypot(c.x - P[k][0], c.z - P[k][2]) < 22)) continue
      const c = { i: B.t, k: k - 8 * B.verso, verso: B.verso, F: [], s: 8, v: 6, giro: 0, sterzo: 0, seme: 40 + this.n++, posa: this.proprio?.bus() ?? modelli.nuova(7, PULMINO), brio: 0.9, fermo: 0, bus: true, proprio: !!this.proprio, nascosta: !!this.proprio } // con strade-vive.js è un autobus vero, disegnato lì
      this.punto(c, this.corsia(B.t, c.k, c.verso)); this.allunga(c); this.metti(c, 0); this.auto.push(c); return
    }
  }
  /** Lo spazzaneve: sulla strada grande, da lontano, verso chi guarda. */
  nasciSpazza(x, z) {
    if (!this.proprio || this.auto.some((c) => c.spazza)) return null; let meglio = null, voto = 1e9
    for (let prova = 0; prova < 40; prova++) { const i = this.vive[Math.floor(Math.random() * this.vive.length)], t = this.tratti[i], n = t.P.length; if (t.stretta || n < 60) continue; const k = 10 + Math.floor(Math.random() * (n - 20)), [a, , b] = t.P[k], d = Math.hypot(a - x, b - z); if (d < 130 || d > 330 || this.auto.some((c) => Math.hypot(c.x - a, c.z - b) < 26)) continue; for (const verso of [1, -1]) { const q = t.P[Math.max(0, Math.min(n - 1, k + verso * 60))], v = Math.hypot(q[0] - x, q[2] - z) - d + d * 0.15; if (v < voto) { voto = v; meglio = { i, k, verso } } } }
    if (!meglio) return null; const { i, k, verso } = meglio, c = { i, k: Math.max(1, Math.min(this.tratti[i].P.length - 2, k - 8 * verso)), verso, F: [], s: 8, v: 5, giro: 0, sterzo: 0, seme: 60 + this.n++, posa: this.proprio.spazza(), brio: 1, fermo: 0, spazza: true, nascosta: true }
    this.punto(c, this.corsia(i, c.k, verso)); this.allunga(c); if (c.F.at(-1).s < 30) return null; this.metti(c, 0); this.auto.push(c); return c
  }
  /** Sparo, botto, panico: chi ha il pericolo alle spalle accelera e via, chi ce l'ha davanti inchioda e torna indietro. */
  spavento(x, z, r = 120) {
    this.pericolo = { x,z,r, fine:(this.t ?? 0)+8 }
    for (const c of this.auto) { if (c.servizio) continue; const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz); if (d > r || c.sta) continue; const avanti = (dx * c.fx + dz * c.fz) / (d || 1) > 0.15 && d < 70; if (!c.paura) c.paura = { t: 0, modo: avanti ? 'indietro' : 'scappa', s: c.s, fra: 0.15 + 0.5 * Math.random() }; c.paura.dura = 11 + 6 * Math.random(); if (c.ferma) c.ferma.t = 99 } }
  /** C'è qualcuno che arriva da non far frenare, sulla strada in cui c sta per mettersi? */
  occupata(c, o) {
    for (const q of this.auto) if (q !== c && !q.sta && q.i === o.t && (!o.verso || q.verso === o.verso)) { const dx = o.x - q.x, dz = o.z - q.z, d = Math.hypot(dx, dz); if (d < 6 || (dx * q.fx + dz * q.fz > 0 && q.v > 0.6 && d < 9 + q.v * 3.2)) return true }
    const [x, z] = this.px, d = Math.hypot(o.x - x, o.z - z); return d < 9 && (this.vx ?? 0) ** 2 + (this.vz ?? 0) ** 2 > 1
  }
  /** Una macchina che va verso (x, z) e non ce la fa a fermarsi: chi vuole attraversare aspetta. */
  arriva(x, z) { for (const c of this.auto) { if (c.sta) continue; const dx = x - c.x, dz = z - c.z, u = dx * c.fx + dz * c.fz, v = Math.abs(dx * c.fz - dz * c.fx); if (c.quieto > 1.5) { if (Math.abs(u) < c.mezza + 0.45 && v < 1.7) return true; continue } /* ferma lì: conta solo se ci sta sopra */ if (u > -c.mezza - 0.6 && v < 4.4 && (c.v > 0.5 ? u - c.mezza < 3 + c.v * 2.6 : Math.abs(u) < c.mezza + 1)) return true } return false }
  /** Una macchina ferma sta proprio sul passaggio: di quanto spostarsi lungo la strada per girarle attorno, [x, z] da una parte e dall'altra, prima la più corta. null: non è una ferma a chiudere. */
  sbarra(punti) {
    let c = null; for (const [x, z] of punti) if ((c = this.auto.find((c) => !c.sta && c.quieto > 1.5 && Math.abs((x - c.x) * c.fx + (z - c.z) * c.fz) < c.mezza + 0.45 && Math.abs((x - c.x) * c.fz - (z - c.z) * c.fx) < 1.7))) break; if (!c) return null
    let a = 1e9, b = -1e9; for (const [x, z] of punti) { const u = (x - c.x) * c.fx + (z - c.z) * c.fz; a = Math.min(a, u); b = Math.max(b, u) } const su = c.mezza + 0.9 - a, giu = -c.mezza - 0.9 - b; return [su, giu].sort((p, q) => Math.abs(p) - Math.abs(q)).map((l) => [c.fx * l, c.fz * l])
  }
  /** Le due ruote stanno sulla strada: da lì vengono posizione, imbardata, pendenza e sterzo. */
  metti(c, dt) {
    const { lungo, assi: [[, davanti, raggio], [, dietro]] } = c.posa.modello, passo = davanti - dietro, a = this.su(c, c.s), b = this.su(c, Math.max(0, c.s - passo)), l = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) || 1, fx = (a.x - b.x) / l, fy = (a.y - b.y) / l, fz = (a.z - b.z) / l, o = Math.hypot(fx, fz) || 1
    c.x = a.x - fx * davanti; c.y = a.y - fy * davanti; c.z = a.z - fz * davanti; c.fx = fx; c.fz = fz; c.mezza = lungo / 2; c.giro = (c.giro + c.v * dt / raggio) % (Math.PI * 2)
    const q = c.F[Math.min(c.F.length - 1, a.j + 1)], p = c.F[Math.max(0, a.j - 1)], h = Math.hypot(q.x - p.x, q.z - p.z) || 1, sx = Math.max(-0.6, Math.min(0.6, ((q.x - p.x) * fz - (q.z - p.z) * fx) / h / o * 1.6)); c.sterzo += (sx - c.sterzo) * Math.min(1, dt * 6)
    c.posa.m.set(fz / o, -fx * fy / o, fx, c.x, 0, o, fy, c.y, -fx / o, -fz * fy / o, fz, c.z, 0, 0, 0, 1); c.posa.x = c.x; c.posa.z = c.z; c.posa.moto[0] = c.giro; c.posa.moto[1] = c.sterzo; c.posa.moto[2] = c.sta ? 0 : 1; c.posa.moto[3] = c.frena ? 1 : 0
    while (!c.posto && c.F.length > 40 && c.F[1].s < c.s - passo - 6) c.F.shift()
  }
  /** Metri liberi davanti al muso, guardando lungo la strada che farà. */
  libero(c, ostacoli) {
    const m = c.posa?.modello, sporge = m ? Math.max(0, (m.muso ?? m.lungo / 2) - m.assi[0][1] - 0.9) : 0 /* c.s è l'asse davanti: lama e musi lunghi arrivano più in là, e si fermavano addosso a chi stava davanti */, lungi = c.v * c.v / (2 * FRENO) + 9, da = c.s + 0.8 + sporge, muso = this.su(c, da), vicini = ostacoli.filter((o) => o.c !== c && !(c.passa > 0 && o.c) && Math.hypot(o.x - c.x, o.z - c.z) < lungi + 6 + sporge && !(o.strisce && (Math.hypot(o.x - muso.x, o.z - muso.z) < o.r - 0.9 || (o.x - muso.x) * c.fx + (o.z - muso.z) * c.fz < 0))); // chi è già sulle strisce le libera, non ci si ferma sopra; e quelle passate non contano più: l'autobus ci restava sopra, e lui e i pedoni si aspettavano per sempre
    if (!vicini.length) return 99
    if (this.bus) for (const o of vicini) if (o.piedi) o.bordo = Math.hypot(o.x - this.bus.x, o.z - this.bus.z) < 16 // alla fermata chi aspetta sul ciglio non è in mezzo alla strada: né l'autobus né chi gli sta davanti si fermano per lui
    for (let d = 0; d < lungi; d += 1.1) { const q = this.su(c, da + d); for (const o of vicini) if (Math.hypot(o.x - q.x, o.z - q.z) < (o.bordo ? Math.min(o.r, 1.45) : o.r)) { c.chi = o.c; c.piedi = o.piedi; return d - 1.6 } }
    return 99
  }
  /** Chi aspetta c sta aspettando, alla fine, proprio c? Solo allora ci si passa: chi è in coda dietro a uno fermo per un pedone gli passava attraverso. */
  giro(c) { let q = c.chi; for (let i = 0; q && i < 6; i++, q = q.chi) if (q.chi === c) return true; return false }
  /** Un passo del traffico. `t` secondi di scena, (x, z) chi scia, `gente` altri punti da non investire. */
  muovi(t, x, z, macchine, livello = 'media', gente = []) {
    if (!macchine.modelli || !this.vive.length) return
    const dt = Math.min(0.1, Math.max(0, t - (this.t ?? t))); this.t = t; const quante = (QUANTE[livello] ?? QUANTE.media)[z < -700 ? 0 : 1], salto = !this.px || Math.hypot(x - this.px[0], z - this.px[1]) > 120; if (dt && !salto) { const k = Math.min(1, dt * 6); this.vx = (this.vx ?? 0) + ((x - this.px[0]) / dt - (this.vx ?? 0)) * k; this.vz = (this.vz ?? 0) + ((z - this.px[1]) / dt - (this.vz ?? 0)) * k } else this.vx = this.vz = 0; this.px = [x, z]
    this.auto = this.auto.filter((c) => { const d = Math.hypot(c.x - x, c.z - z); const resta = d < MUORE && !(c.via && d > 130); if (!resta && c.posto) c.posto.preso = null; return resta })
    if (salto) for (let k = 0; k < 40 && this.auto.length < quante; k++) this.nasci(x, z, true, macchine); else if (this.auto.length < quante && (this.pausa = (this.pausa ?? 0) - dt) <= 0) { this.pausa = 1.5; this.nasci(x, z, false, macchine) }
    if (this.auto.length > quante + 3) { const c = this.auto.find((q) => !q.bus && !q.servizio && !q.spazza && !q.posto && Math.hypot(q.x - x, q.z - z) > NASCE); if (c) this.auto.splice(this.auto.indexOf(c), 1) }
    if (this.bus && Math.hypot(this.bus.x - x, this.bus.z - z) < 420 && !this.auto.some((c) => c.bus)) { if (salto) this.nasciBus(x, z, true, macchine); else if ((this.pausaBus -= dt) < 0) { this.pausaBus = PULMINO.ogni * (0.7 + 0.6 * Math.random()); this.nasciBus(x, z, false, macchine) } }
    // ogni tanto una di quelle che arrivano cerca posto: prende il primo libero che ha davanti, dalla sua parte
    if (this.posti.length && (this.cerca = (this.cerca ?? 4) - dt) < 0) { this.cerca = 9; if (this.posti.filter((p) => p.preso).length < 3) for (const c of this.auto) { if (c.bus || c.servizio || c.spazza || c.posto || c.fine || c.paura || this.tratti[c.i].stretta) continue; const p = this.posti.find((p) => !p.preso && p.t === c.i && p.verso === c.verso && (p.k - c.k) * c.verso > 4 && (p.k - c.k) * c.verso < 60); if (p) { p.preso = c; c.posto = p; break } } }
    if (dt) {
      const O = [{ x, z, r: 2.3, piedi: true }, { x: x + this.vx * 0.9, z: z + this.vz * 0.9, r: 1.9, piedi: true }, ...gente.map(([a, b, r, strisce]) => ({ x: a, z: b, r: r ?? 1.7, piedi: true, strisce }))]; for (const c of this.auto) for (const d of c.mezza > 3 ? [-3, -1.5, 0, 1.5, 3] : [-1.5, 0, 1.5]) O.push({ x: c.x + c.fx * d, z: c.z + c.fz * d, r: 1.65, c }); for (const f of this.ferme ?? []) for (const d of [-1.5, 0, 1.5]) O.push({ x: f.x + Math.sin(f.rotta) * d, z: f.z - Math.cos(f.rotta) * d, r: 1.65 }) // auto lasciate per strada (guida-auto.js)
      this.conta = (this.conta ?? 0) + 1; this.gente = gente
      this.auto.forEach((c, i) => {
        if (c.pilota) return // guida da sola con la fisica vera: inseguimento-auto.js
        if (c.trattenuta) { c.v = Math.max(0, c.v - 6 * dt); if (!c.sta) c.s += c.v * dt; c.frena = true; this.metti(c, dt); return } // qualcuno sta aprendo la portiera: guida-auto.js
        if (c.sta || c.esce) return this.manovra(c, dt)
        if (c.paura && this.scappa(c, dt)) return
        this.allunga(c); if ((this.conta + i) % 3 === 0 || c.davanti === undefined) { c.chi = c.piedi = null; c.davanti = this.libero(c, O) } else c.davanti -= c.v * dt
        const strada = this.tratti[c.i], limite = (strada.stretta ? 6 : strada.P[Math.floor(strada.P.length / 2)][2] < -700 ? 9 : 14.5) * c.brio * (c.paura ? 1.8 : 1) * (c.spazza ? 1 : this.prudenza?.(c) ?? 1); let v = c.spazza ? Math.min(6.5, limite) : c.bus ? Math.min(11, limite) : limite // dietro lo spazzaneve si fa la coda
        for (const q of c.F) if (q.s > c.s && q.s < c.s + 60) v = Math.min(v, Math.sqrt(q.v * q.v + 2 * 1.7 * (q.s - c.s)))
        let resta = Math.min(c.davanti, c.fine ? c.F.at(-1).s - c.s - (c.posto ? 0 : 3) : 99)
        // Si fermano prima della zona da sgomberare, poi ripartono.
        if (c.servizio && this.allarme && this.allarme.stelle>=2) {
          const dx=this.allarme.x-c.x, dz=this.allarme.z-c.z, avanti=dx*c.fx+dz*c.fz
          if (avanti>0 && avanti<55 && Math.abs(dx*c.fz-dz*c.fx)<22) resta=Math.min(resta,Math.max(0,avanti-12))
        }
        if (c.ferma) { resta = Math.min(resta, c.ferma.s - c.s); if (c.ferma.s - c.s < 0.8 && c.v < 0.2) { c.ferma.t += dt; c.porte = c.ferma.t > 0.8; if (c.ferma.t > (c.trattieni ? PULMINO.massimo : PULMINO.sosta)) { c.ferma = null; c.fatta = true; c.porte = false } } }
        if (c.dare) { if (c.s > c.dare.s + 0.6) c.dare = null; else if (c.dare.s - c.s < 14 && c.dare.da < 9 && !c.paura && this.occupata(c, c.dare)) { resta = Math.min(resta, c.dare.s - c.s); if (c.v < 0.3) c.dare.da += dt } }
        if (c.posto && c.fine) { v = Math.min(v, c.s > c.uscita - 6 ? 2.4 : v); if (resta < 0.45) { c.sta = 0.001; c.v = 0; c.frena = false; this.metti(c, 0); this.scende?.(c); return } }
        if (c.piedi && c.v < 0.3 && c.davanti < 6) { c.stufa = (c.stufa ?? 0) + dt; if (c.stufa > 3.2 + 3 * c.brio) { c.stufa = -7; this.suona?.(c) } } else c.stufa = Math.max(0, (c.stufa ?? 0) - dt)
         if (resta < 90) v = Math.min(v, resta <= 0.3 ? 0 : Math.sqrt(2 * FRENO * 0.7 * resta))
        const dv = Math.max(-FRENO * 2.2 * dt, Math.min((c.paura ? 3.4 : 1.5) * dt, v - c.v)); c.frena = dv < -0.35 * dt || (c.v < 0.2 && v < 0.2); c.v = Math.max(0, c.v + dv); c.s += c.v * dt; c.via = c.fine && c.v < 0.3
        c.passa = Math.max(0, (c.passa ?? 0) - dt); c.fermo = c.v < 0.15 && c.chi && !c.ferma ? c.fermo + dt : 0; if (c.fermo > 5 && !c.chi.ferma && !c.chi.sta && c.seme < c.chi.seme && this.giro(c)) { c.passa = 4; c.fermo = 0 } // due che si aspettano a vicenda: passa la prima arrivata
        c.quieto = c.v < 0.15 ? (c.quieto ?? 0) + dt : 0; this.metti(c, dt)
      })
    }
    const finto = !this.allarme && this.auto.some((c) => c.pilota && c.servizio); if (finto) this.allarme = { x, z, stelle: 0 } // la pattuglia che insegue in auto ha scritta e lampeggianti anche senza l'allarme in paese
    colonna(this,macchine,x,z,t); if (finto) this.allarme = null; this.dopo?.(t)
    macchine.muovi(this.auto.filter((c) => !c.nascosta).map((c) => c.posa), x, z) // nascosta: al suo posto c'è l'auto che si apre (guida-auto.js)
  }
  /** Posteggiata: aspetta chi è sceso (`c.torna`), poi esce in retromarcia quando la strada è libera e riparte. */
  manovra(c, dt) {
    if (c.sta) { c.sta += dt; if (c.torna === undefined ? c.sta < 45 : !c.torna) return; const q = this.corsia(c.posto.t, c.posto.k, c.posto.verso); if (this.occupata(c, { x: q.x, z: q.z, t: c.posto.t, verso: c.posto.verso })) return; c.sta = 0; c.esce = true }
    const fine = c.uscita, q = this.su(c, c.s - 5), chiuso = this.occupataDietro(c, q); const v = chiuso ? 0 : -Math.min(1.8, 0.3 + Math.sqrt(1.2 * Math.max(0, c.s - fine))); c.v += Math.max(-1.1 * dt, Math.min(3 * dt, v - c.v)); c.s += c.v * dt; c.frena = c.v > -0.2
    if (c.s <= fine + 0.05) { c.s = Math.max(c.s, fine); c.v = 0; c.F = c.F.filter((p) => p.s <= fine + 1e-3); Object.assign(c, { esce: false, fine: false, uscita: undefined, torna: undefined, davanti: undefined }); c.posto.preso = null; c.posto = null; this.allunga(c) }
    this.metti(c, dt)
  }
  occupataDietro(c, q) { const [x, z] = this.px; if (Math.hypot(q.x - x, q.z - z) < 3) return true; return (this.gente ?? []).some(([a, b]) => Math.hypot(a - q.x, b - q.z) < 2.6) }
  /** Un passo da spaventata; vero se la mossa la decide la paura. */
  scappa(c, dt) {
    const p = c.paura; p.t += dt; if (p.t > p.dura) { c.paura = null; c.davanti = undefined; return false } if (p.t < p.fra || p.modo === 'scappa') return false
    const { assi: [[, a], [, b]] } = c.posa.modello, dietro = p.s - c.s < 16 && c.s > c.F[0].s + a - b + 1.5 && !this.auto.some((o) => o !== c && (o.x - c.x) * c.fx + (o.z - c.z) * c.fz < 0 && Math.hypot(o.x - c.x, o.z - c.z) < c.mezza + o.mezza + 2.2) && !this.occupataDietro(c, { x: c.x - c.fx * (c.mezza + 1.5), z: c.z - c.fz * (c.mezza + 1.5) })
    const v = dietro && c.v < 0.4 ? -4.2 : 0; c.frena = v >= c.v; c.v += Math.max(-3.4 * dt, Math.min(6 * dt, v - c.v)); if (c.v > 0) c.v = Math.max(0, c.v - 5 * dt); c.s = Math.max(c.F[0].s + a - b + 0.2, c.s + c.v * dt); this.metti(c, dt); return true
  }
  /** Contro una macchina in marcia: il punto da cui allontanarsi. */
  urto(x, z) { for (const c of this.auto) { const u = (x - c.x) * c.fx + (z - c.z) * c.fz, v = (x - c.x) * c.fz - (z - c.z) * c.fx; if (Math.abs(v) < 1.35 && Math.abs(u) < c.mezza + 0.4) { const a = Math.max(-c.mezza + 0.9, Math.min(c.mezza - 0.9, u)); return [c.x + c.fx * a, c.z + c.fz * a] } } return null }
}
