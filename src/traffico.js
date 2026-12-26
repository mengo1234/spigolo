// Le macchine che vanno per strada: seguono le strade vere (tracciati di paese.js, quote di strade.js) sulla loro corsia, girano agli incroci,
// frenano per chi scia, per i pedoni e per chi hanno davanti. In paese ce n'è un po', sulla statale del passo ne passa una ogni tanto.
// Le stradine strette sono a senso unico. Vivono in una bolla attorno a chi guarda: nascono e spariscono lontano, dove non si vede.
const caso = (a, b = 0) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n) }
/** Quante in paese e quante fuori, per livello di qualità. */
const QUANTE = { leggera: [5, 1], media: [8, 2], alta: [12, 3], ultra: [16, 4] }
const NASCE = 210, MUORE = 460, FRENO = 2.6

export class Traffico {
  /** `vie`: { p: [[x, z]…], largo, y: […], ok: […] } come le stende strade.js; `quota(x, z, y)` corregge la quota sui piazzali. */
  constructor(vie, quota = (x, z, y) => y) {
    this.auto = []; this.n = 0; this.tratti = []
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
  /** Il punto della corsia: a destra di chi va in quel verso. */
  corsia(i, k, verso) {
    const { P, m, stretta } = this.tratti[i], n = P.length - 1, q = Math.max(0, Math.min(n, k)), a = P[Math.max(0, q - 3)], b = P[Math.min(n, q + 3)], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, tx = (b[0] - a[0]) / l * verso, tz = (b[2] - a[2]) / l * verso, o = stretta ? 0.25 : m / 2 + 0.05
    return { x: P[q][0] - tz * o, y: P[q][1] + 0.05 * (1 - o / m), z: P[q][2] + tx * o, tx, tz }
  }
  /** Allunga la strada davanti a una macchina, punto per punto; agli incroci decide dove andare. */
  allunga(c) {
    while (!c.fine && c.F.at(-1).s - c.s < 75) {
      const t = this.tratti[c.i], k = c.k + c.verso, g = t.nodi.find((q) => q.k === c.k + 7 * c.verso && q.t !== c.da)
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
  /** Le due ruote stanno sulla strada: da lì vengono posizione, imbardata, pendenza e sterzo. */
  metti(c, dt) {
    const { lungo, assi: [[, davanti, raggio], [, dietro]] } = c.posa.modello, passo = davanti - dietro, a = this.su(c, c.s), b = this.su(c, Math.max(0, c.s - passo)), l = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) || 1, fx = (a.x - b.x) / l, fy = (a.y - b.y) / l, fz = (a.z - b.z) / l, o = Math.hypot(fx, fz) || 1
    c.x = a.x - fx * davanti; c.y = a.y - fy * davanti; c.z = a.z - fz * davanti; c.fx = fx; c.fz = fz; c.mezza = lungo / 2; c.giro = (c.giro + c.v * dt / raggio) % (Math.PI * 2)
    const q = c.F[Math.min(c.F.length - 1, a.j + 1)], p = c.F[Math.max(0, a.j - 1)], h = Math.hypot(q.x - p.x, q.z - p.z) || 1, sx = Math.max(-0.6, Math.min(0.6, ((q.x - p.x) * fz - (q.z - p.z) * fx) / h / o * 1.6)); c.sterzo += (sx - c.sterzo) * Math.min(1, dt * 6)
    c.posa.m.set(fz / o, -fx * fy / o, fx, c.x, 0, o, fy, c.y, -fx / o, -fz * fy / o, fz, c.z, 0, 0, 0, 1); c.posa.x = c.x; c.posa.z = c.z; c.posa.moto[0] = c.giro; c.posa.moto[1] = c.sterzo; c.posa.moto[2] = 1; c.posa.moto[3] = c.frena ? 1 : 0
    while (c.F.length > 40 && c.F[1].s < c.s - passo - 6) c.F.shift()
  }
  /** Metri liberi davanti al muso, guardando lungo la strada che farà. */
  libero(c, ostacoli) {
    const lungi = c.v * c.v / (2 * FRENO) + 9, da = c.s + 0.8, vicini = ostacoli.filter((o) => o.c !== c && !(c.passa > 0 && o.c) && Math.hypot(o.x - c.x, o.z - c.z) < lungi + 6); if (!vicini.length) return 99
    for (let d = 0; d < lungi; d += 1.1) { const q = this.su(c, da + d); for (const o of vicini) if (Math.hypot(o.x - q.x, o.z - q.z) < o.r) { c.chi = o.c; return d - 1.6 } }
    return 99
  }
  /** Un passo del traffico. `t` secondi di scena, (x, z) chi scia, `gente` altri punti da non investire. */
  muovi(t, x, z, macchine, livello = 'media', gente = []) {
    if (!macchine.modelli || !this.vive.length) return
    const dt = Math.min(0.1, Math.max(0, t - (this.t ?? t))); this.t = t; const quante = (QUANTE[livello] ?? QUANTE.media)[z < -700 ? 0 : 1], salto = !this.px || Math.hypot(x - this.px[0], z - this.px[1]) > 120; this.px = [x, z]
    this.auto = this.auto.filter((c) => { const d = Math.hypot(c.x - x, c.z - z); return d < MUORE && !(c.via && d > 130) })
    if (salto) for (let k = 0; k < 40 && this.auto.length < quante; k++) this.nasci(x, z, true, macchine); else if (this.auto.length < quante && (this.pausa = (this.pausa ?? 0) - dt) <= 0) { this.pausa = 1.5; this.nasci(x, z, false, macchine) }
    if (this.auto.length > quante + 3) { const c = this.auto.find((q) => Math.hypot(q.x - x, q.z - z) > NASCE); if (c) this.auto.splice(this.auto.indexOf(c), 1) }
    if (dt) {
      const O = [{ x, z, r: 2.3 }, ...gente.map(([a, b]) => ({ x: a, z: b, r: 1.7 }))]; for (const c of this.auto) for (const d of [-1.5, 0, 1.5]) O.push({ x: c.x + c.fx * d, z: c.z + c.fz * d, r: 1.65, c })
      this.conta = (this.conta ?? 0) + 1
      this.auto.forEach((c, i) => {
        this.allunga(c); if ((this.conta + i) % 3 === 0 || c.davanti === undefined) { c.chi = null; c.davanti = this.libero(c, O) } else c.davanti -= c.v * dt
        const strada = this.tratti[c.i], limite = (strada.stretta ? 6 : strada.P[Math.floor(strada.P.length / 2)][2] < -700 ? 9 : 14.5) * c.brio; let v = limite
        for (const q of c.F) if (q.s > c.s && q.s < c.s + 60) v = Math.min(v, Math.sqrt(q.v * q.v + 2 * 1.7 * (q.s - c.s)))
        const resta = Math.min(c.davanti, c.fine ? c.F.at(-1).s - c.s - 3 : 99); if (resta < 90) v = Math.min(v, resta <= 0.3 ? 0 : Math.sqrt(2 * FRENO * 0.7 * resta))
        const dv = Math.max(-FRENO * 2.2 * dt, Math.min(1.5 * dt, v - c.v)); c.frena = dv < -0.35 * dt || (c.v < 0.2 && v < 0.2); c.v = Math.max(0, c.v + dv); c.s += c.v * dt; c.via = c.fine && c.v < 0.3
        c.passa = Math.max(0, (c.passa ?? 0) - dt); c.fermo = c.v < 0.15 && c.chi ? c.fermo + dt : 0; if (c.fermo > 5 && c.seme < c.chi.seme) { c.passa = 4; c.fermo = 0 } // due che si aspettano a vicenda: passa la prima arrivata
        this.metti(c, dt)
      })
    }
    macchine.muovi(this.auto.map((c) => c.posa), x, z)
  }
  /** Contro una macchina in marcia: il punto da cui allontanarsi. */
  urto(x, z) { for (const c of this.auto) { const u = (x - c.x) * c.fx + (z - c.z) * c.fz, v = (x - c.x) * c.fz - (z - c.z) * c.fx; if (Math.abs(v) < 1.35 && Math.abs(u) < c.mezza + 0.4) { const a = Math.max(-c.mezza + 0.9, Math.min(c.mezza - 0.9, u)); return [c.x + c.fx * a, c.z + c.fz * a] } } return null }
}
