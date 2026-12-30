// Quanta gente c'è, e dove. Le piste sono piene come quelle vere: di più vicino a rifugi e impianti e sulle blu, poca sulle nere; a ondate quando arriva
// una cabina. Chi compare lo fa dove non si guarda (dietro un dosso, alle spalle, oltre la distanza a cui la gente si disegna) e chi sparisce pure.
import { qualita, perLivello } from './qualita.js'
import { inPista, tira } from './orari.js'

/**
 * Quanta gente e quanto pensa, per livello di grafica. Stesso aspetto ovunque, solo più o meno fitto.
 *   soli: chi scia per conto suo · compagnia: chi sta nei gruppi · gruppi: quanti gruppi insieme · classi, allievi: la scuola di sci
 *   vicino, medio: entro questi metri si pensa a ogni quadro, o 15 volte al secondo; più in là 5
 */
export const AFFOLLA = { soli: 20, compagnia: 18, gruppi: 5, classi: 2, allievi: 5, vicino: 55, medio: 120 }
perLivello(AFFOLLA, {
  leggera: { soli: 15, compagnia: 12, gruppi: 4, classi: 1, allievi: 4, vicino: 35, medio: 80 },
  media: { soli: 20, compagnia: 18, gruppi: 5, classi: 2, allievi: 5, vicino: 55, medio: 120 },
  alta: { soli: 26, compagnia: 24, gruppi: 7, classi: 2, allievi: 6, vicino: 60, medio: 140 },
  ultra: { soli: 38, compagnia: 34, gruppi: 10, classi: 3, allievi: 6, vicino: 90, medio: 200 },
})
export const VEDE = 260, SVANISCE = 14 // fin dove si disegna la gente (per qualita.ora.gente), e in quanti metri cresce da niente
const PESO = { blu: 1.5, rossa: 1, nera: 0.3 }, PASSO = 2, giro = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), limita = (x, a, b) => Math.min(b, Math.max(a, x))

/** Una pista per la gente: un punto ogni due metri, con gli spigoli della mappa arrotondati e la direzione già pronta. */
export function via(q, altezza) {
  const n = Math.max(3, Math.round(q.lunga / PASSO) + 1), h = q.lunga / (n - 1); let X = new Float64Array(n), Z = new Float64Array(n)
  for (let i = 0; i < n; i++) [X[i], Z[i]] = q.p(i * h)
  for (let k = 0; k < 10; k++) { const A = X.slice(), B = Z.slice(); for (let i = 1; i < n - 1; i++) { A[i] = (X[i - 1] + 2 * X[i] + X[i + 1]) / 4; B[i] = (Z[i - 1] + 2 * Z[i] + Z[i + 1]) / 4 } X = A; Z = B }
  const TX = new Float32Array(n), TZ = new Float32Array(n), G = new Float32Array(n)
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = X[b] - X[a], dz = Z[b] - Z[a], l = Math.hypot(dx, dz) || 1; TX[i] = dx / l; TZ[i] = dz / l }
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - 3), b = Math.min(n - 1, i + 3); G[i] = (altezza(X[a], Z[a]) - altezza(X[b], Z[b])) / ((b - a) * h || 1) }
  // di lato ci si sposta lungo la direzione media dei dieci metri intorno: nei tornanti stretti si passa dal centro invece di saltare dall'altra parte
  const NX = new Float32Array(n), NZ = new Float32Array(n); for (let i = 0; i < n; i++) { let x = 0, z = 0; for (let k = -5; k <= 5; k++) { const j = limita(i + k, 0, n - 1); x += TX[j]; z += TZ[j] } const l = Math.max(10.4, Math.hypot(x, z)); NX[i] = x / l; NZ[i] = z / l }
  // quanto è larga davvero, da una parte e dall'altra: dalla mappa se c'è (`larghi`, punto per punto), mai più del raggio della curva che fa la pista
  const W = new Float32Array(n).fill(q.w / 2)
  if (q.larghi && q.punti) { let j = 0, da = 0, L = Math.hypot(q.punti[1][0] - q.punti[0][0], q.punti[1][1] - q.punti[0][1]); for (let i = 0; i < n; i++) { while (i * h > da + L && j < q.punti.length - 2) { da += L; j++; L = Math.hypot(q.punti[j + 1][0] - q.punti[j][0], q.punti[j + 1][1] - q.punti[j][1]) } W[i] = (q.larghi[j] + (q.larghi[j + 1] - q.larghi[j]) * limita((i * h - da) / (L || 1), 0, 1)) / 2 } }
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - 4), b = Math.min(n - 1, i + 4), g = Math.abs(giro(Math.atan2(TX[a], TZ[a]), Math.atan2(TX[b], TZ[b]))); if (g > 0.02) W[i] = Math.max(4, Math.min(W[i], 0.8 * (b - a) * h / g)) }
  { const B = W.slice(); for (let i = 0; i < n; i++) { let m = 1e9; for (let k = -3; k <= 3; k++) m = Math.min(m, B[limita(i + k, 0, n - 1)]); W[i] = m } for (let k = 0; k < 4; k++) { const B = W.slice(); for (let i = 1; i < n - 1; i++) W[i] = Math.min(B[i] + 0.5, (B[i - 1] + 2 * B[i] + B[i + 1]) / 4) } }
  const V = { lunga: q.lunga, w: q.w, W,
    /** Metri dalla mezzeria al bordo, a s metri dall'inizio. */
    mezza(s) { return W[limita(Math.round(s / h), 0, n - 1)] }, c: q.c, nome: q.nome, X, Z, TX, TZ, G, h, n, seguiti: [], rifugi: [], fine: [],
    p(s) { const u = limita(s / h, 0, n - 1.0001), i = u | 0, f = u - i; return [X[i] + (X[i + 1] - X[i]) * f, Z[i] + (Z[i + 1] - Z[i]) * f] },
    /** [x, z, tx, tz] a s metri dall'inizio. */
    qui(s, o) { // una curva morbida (spline cubica), non una spezzata: chi scia non sente gli spigoli della mappa
      const u = limita(s / h, 0, n - 1.0001), i = u | 0, f = u - i, i0 = i ? i - 1 : 0, i2 = i + 1, i3 = i + 2 < n ? i + 2 : n - 1, g = 1 - f, f2 = f * f, a = g * g * g / 6, d = f2 * f / 6, b = 2 / 3 - f2 * (1 - f / 2), c = 1 - a - b - d
      o[0] = X[i0] * a + X[i] * b + X[i2] * c + X[i3] * d; o[1] = Z[i0] * a + Z[i] * b + Z[i2] * c + Z[i3] * d
      const x = TX[i0] * a + TX[i] * b + TX[i2] * c + TX[i3] * d, z = TZ[i0] * a + TZ[i] * b + TZ[i2] * c + TZ[i3] * d, l = Math.sqrt(x * x + z * z) || 1; o[2] = x / l; o[3] = z / l
      o[4] = NX[i0] * a + NX[i] * b + NX[i2] * c + NX[i3] * d; o[5] = NZ[i0] * a + NZ[i] * b + NZ[i2] * c + NZ[i3] * d; return o
    },
    pend(s) { return G[limita(Math.round(s / h), 0, n - 1)] },
    /** Il punto della pista più vicino a (x, z): { s, lat, r }. */
    trova(x, z, da = 0, a = 1e9) { let m = 1e18, k = 0; for (let i = Math.max(0, da / h | 0), F = Math.min(n - 1, Math.ceil(a / h)); i <= F; i++) { const q = (X[i] - x) ** 2 + (Z[i] - z) ** 2; if (q < m) { m = q; k = i } } const dx = x - X[k], dz = z - Z[k]; return { s: limita(k * h + dx * TX[k] + dz * TZ[k], 0, q.lunga), lat: dx * TZ[k] - dz * TX[k], r: Math.sqrt(m) } } }
  return V
}

export class Affollamento {
  /** impianti e rifugi della mappa: servono a capire dove si trova la gente. Possono non esserci (la gara, le prove). */
  constructor(G, { impianti = [], rifugi = [] }) {
    this.G = G; this.vie = G.percorsi; this.punti = []; this.t = 0; this.attesa = 0; this.voglia = 1; this.cime = []
    const V = this.vie, dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1])
    for (const i of impianti) i.puntaRifugio = rifugi.some((r) => dist(r.p, i.valle) < 160) // chi-sale.js: qui ogni tanto c'è la fila
    V.forEach((q, i) => {
      for (let s = 6; s < q.lunga - 40; s += 14) { const p = q.p(s), casa = rifugi.some((r) => dist(r.p, p) < 130) ? 1.8 : 1, linea = impianti.some((k) => dist(k.valle, p) < 160 || dist(k.monte, p) < 160) ? 1.6 : 1; this.punti.push({ x: p[0], z: p[1], q: i, s, peso: (PESO[q.c] ?? 1) * casa * linea, casa: casa > 1, linea: linea > 1, giu: G.altezza?.(p[0], p[1]) ?? 0 }) }
      // dove si continua quando questa pista finisce
      const [x, z] = q.p(q.lunga - 2), [tx, tz] = [q.TX.at(-1), q.TZ.at(-1)]
      V.forEach((o, k) => { if (k === i) return; const t = o.trova(x, z); if (t.r < 26 && t.s < o.lunga - 90) { const j = Math.round(t.s / o.h); if (o.TX[j] * tx + o.TZ[j] * tz > -0.3) q.seguiti.push({ q: k, s: t.s }) } })
      for (const r of rifugi) { const t = q.trova(r.p[0], r.p[1]); if (t.r < q.mezza(t.s) + 26 && t.s > 60 && t.s < q.lunga - 50 && Math.abs(q.pend(t.s)) < 0.22) q.rifugi.push({ s: t.s, lato: Math.sign(t.lat) || 1, presi: 0 }) }
      if (!q.seguiti.length) for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) for (const lato of [-1, 1]) { const s = q.lunga - 9 - 2.3 * k - r * 1.1, lat = lato * (q.mezza(s) - 1.4 - r * 1.5), o = q.qui(s, []); q.fine.push({ q: i, s, lato, lat, tx: o[2], tz: o[3], preso: null, fine: true }) }
    })
    for (const i of impianti) this.cime.push({ imp: i, vie: V.map((q, k) => ({ q: k, ...q.trova(...i.monte) })).filter((t) => t.r < 75 && t.s < V[t.q].lunga - 120) })
    { let a = 1e9, b = -1e9; for (const p of this.punti) { a = Math.min(a, p.giu); b = Math.max(b, p.giu) } for (const p of this.punti) p.giu = b > a ? (b - p.giu) / (b - a) : 0.5 } // da quota a «quanto è in fondo»
    this.media = this.punti.reduce((a, p) => a + p.peso, 0) / (this.punti.length || 1)
  }
  /** L'ora e il tempo, da chi li sa; senza cielo (la gara, le prove) sono le undici di un giorno bello. */
  get ora() { return this.G.clima?.()?.ora ?? 11 }
  /** Quanta della gente possibile è in pista adesso. */
  get adesso() { const c = this.G.clima?.(); return inPista(c?.ora ?? 11, c?.meteo) }
  get raggio() { return Math.min(330, VEDE * qualita.ora.gente + 70) }

  /** Potrebbe vederlo chi gioca? Largo di manica: schermo di traverso, camera alle spalle; un dosso in mezzo lo nasconde. */
  vede(d, x, z, largo = 0.95) {
    const cx = d.x - Math.sin(d.rotta) * 5.5, cz = d.z + Math.cos(d.rotta) * 5.5, dx = x - cx, dz = z - cz, l = Math.hypot(dx, dz)
    if (l > VEDE * qualita.ora.gente) return false; if (l > 9 && Math.abs(giro(d.rotta, Math.atan2(dx, -dz))) > largo) return false
    const A = this.G.altezza, y0 = Math.max(d.y ?? -1e9, A(cx, cz)) + 2.8, y1 = A(x, z) + 2; for (let k = 1; k < 16; k++) { const t = k / 16; if (A(cx + dx * t, cz + dz * t) > y0 + (y1 - y0) * t + 0.5) return false } return true
  }

  /** Un punto dove far nascere qualcuno che scia: pesato per quanta gente ci sta di solito, fuori vista. `va(p)` dice se va bene a chi chiede. */
  punto(d, { primo = false, min = primo ? 16 : 28, veloce = false, va = null, vista = null } = {}) {
    const R = this.raggio, N = this.punti.length, fx = Math.sin(d.rotta), fz = -Math.cos(d.rotta), ora = this.ora; let vicini = this.qui; if (!N) return null
    if (!vicini || Math.hypot(d.x - this.qx, d.z - this.qz) > 25 || this.qR !== R) { vicini = this.qui = this.punti.filter((p) => Math.abs(p.x - d.x) < R + 25 && Math.abs(p.z - d.z) < R + 25); this.qx = d.x; this.qz = d.z; this.qR = R; const L = vicini.filter((p) => Math.hypot(p.x - d.x, p.z - d.z) < 150); this.mia = L.length ? L.reduce((a, p) => (Math.hypot(p.x - d.x - fx * 12, p.z - d.z - fz * 12) < Math.hypot(a.x - d.x - fx * 12, a.z - d.z - fz * 12) ? p : a)).q : -1; this.voglia = L.length ? limita(L.reduce((a, p) => a + p.peso, 0) / L.length / this.media, 0.45, 1) : 0.7 }
    if (!vicini.length) return null
    for (let k = 0; k < (primo ? 40 : 26); k++) {
      const p = vicini[Math.random() * vicini.length | 0], dx = p.x - d.x, dz = p.z - d.z, l = Math.hypot(dx, dz), av = dx * fx + dz * fz; if (l < min || l > R || Math.random() * 3 > p.peso * tira(p, ora) * (av > 0 ? 1.4 : primo ? 0.6 : 0.8) * (p.q === this.mia ? 1.9 : 0.8)) continue
      if (!primo && av < 0 && !veloce && (d.v ?? 0) > 4) continue // da dietro ti raggiunge solo chi va più forte di te
      if (va && !va(p)) continue; if (this.G.chiusa?.(p.x, p.z)) continue; if (this.via && this.via.some(([x, z]) => (x - p.x) ** 2 + (z - p.z) ** 2 < 100)) continue
      if (!primo && (vista ?? [0]).some((g) => { const [x, z] = g ? this.vie[p.q].p(p.s + g) : [p.x, p.z]; return this.vede(d, x, z) })) continue
      return p
    }
    return null
  }

  /** Chi adatta chi sa fare quella pista: niente principianti sulle nere. */
  adatto(liv, q) { const c = this.vie[q].c; return c === 'nera' ? liv === 2 || (liv === 1 && Math.random() < 0.3) : c === 'blu' ? liv < 2 || Math.random() < 0.45 : liv > 0 || Math.random() < 0.5 }

  /** Sei in cima e sta arrivando gente: chi scende dal veicolo continua sulla pista, dal punto dov'era. */
  sceso({ x, z, yaw, v }, d) {
    const n = this.libero(d); if (!n) return false; let m = null; for (const [q, V] of this.vie.entries()) { const t = V.trova(x, z); if (t.r < V.w / 2 + 14 && t.s < V.lunga - 60 && (!m || t.r < m.r)) m = { q, ...t } }
    return !!m && this.G.semina(n, d, d.rotta, false, { q: m.q, s: m.s, lat: m.lat, yaw, vc: v, stretto: true })
  }
  /** Uno libero fra chi scia da solo; se sono tutti in giro si riprende il più lontano che non si vede. */
  libero(d) {
    const L = this.G.lista.filter((n) => n.ruolo === 'scia' && n.attivo); let n = L.filter((o) => !o.vivo); if (n.length) return n[Math.random() * n.length | 0]
    n = L.filter((o) => !o.azione && Math.hypot(o.x - d.x, o.z - d.z) > 90 && !this.vede(d, o.x, o.z)).sort((a, b) => Math.hypot(b.x - d.x, b.z - d.z) - Math.hypot(a.x - d.x, a.z - d.z))[0]; if (n) this.G.spegni(n); return n ?? null
  }
  /** Un'ondata da una cima che non si vede: arrivano due, tre, quattro persone insieme. */
  ondata(C, quanti, d) {
    const [x, z] = C.imp.monte, l = Math.hypot(x - d.x, z - d.z); if (l > this.raggio + 40 || l < 135 || !C.vie.length || this.vede(d, x, z)) return // entro i 130 m ci pensano i figuranti
    const t = C.vie[Math.random() * C.vie.length | 0], V = this.vie[t.q]
    for (let k = 0; k < quanti; k++) { const n = this.libero(d); if (!n) return; const s = t.s + 8 + k * 6, p = V.p(s); if (!this.vede(d, p[0], p[1])) this.G.semina(n, d, d.rotta, false, { q: t.q, s, lat: limita(t.lat, -4, 4) + (k % 2 ? 1.6 : -1.6), vc: 4 }) }
  }

  /** Chi sta fermo a guardare vede passare gente: se davanti non c'è nessuno arriva qualcuno da dietro o da un dosso, su una strada che gli passa davanti. */
  passano(d, soli) {
    if ((d.v ?? 0) > 2.5) { this.quieto = 0; return this.compagnia(d, soli) } if (this.t < (this.quieto || (this.quieto = this.t + 0.6))) return; this.quieto = this.t + 1.2
    const davanti = this.G.lista.reduce((a, n) => a + (n.vivo && Math.hypot(n.x - d.x, n.z - d.z) < 130 && this.vede(d, n.x, n.z) ? 1 : 0), 0); if (davanti >= (2 + 4 * this.voglia) * this.adesso) return
    const arriva = (p) => [18, 40, 70, 100].some((g) => { const V = this.vie[p.q]; if (p.s + g > V.lunga - 30) return false; const [x, z] = V.p(p.s + g); return Math.hypot(x - d.x, z - d.z) < 105 && this.vede(d, x, z) })
    let p = this.punto(d, { min: 13, va: arriva }); if (!p && !davanti && this.t > (this.solo ?? 0) + 2.5) p = this.sbuca(d); if (davanti) this.solo = this.t; if (!p || !soli.length) return; const n = this.libero(d); if (!n) return
    this.G.semina(n, d, d.rotta, false, { q: p.q, s: p.s, lat: (Math.random() - 0.5) * this.vie[p.q].w * 0.5, vc: 4 + Math.random() * 3 })
  }

  /** Non passa nessuno da un po': si cerca il punto nascosto più vicino da cui, sciando, si arriva sotto gli occhi di chi guarda. */
  sbuca(d) {
    let m = null, voto = 1e9; for (const p of this.qui ?? []) { const V = this.vie[p.q]; if (Math.hypot(p.x - d.x, p.z - d.z) < 13 || this.G.chiusa?.(p.x, p.z) || this.vede(d, p.x, p.z)) continue
      for (let g = 14; g < 190; g += 16) { if (g > voto || p.s + g > V.lunga - 12) break; const [x, z] = V.p(p.s + g); if (Math.hypot(x - d.x, z - d.z) < 125 && this.vede(d, x, z)) { voto = g; m = p; break } } }
    return m
  }

  /** Mentre scendi c'è sempre qualcuno a portata: chi è poco avanti prende un passo che raggiungi, e da dietro ogni tanto ti supera uno più veloce. */
  compagnia(d, soli) {
    if (this.t < (this.giro_ ?? 0)) return; this.giro_ = this.t + 0.8; const v = d.v, fx = Math.sin(d.rotta), fz = -Math.cos(d.rotta), avanti = []; let qui = 0
    for (const n of this.G.lista) if (n.vivo) { const dx = n.x - d.x, dz = n.z - d.z, l = Math.hypot(dx, dz); if (l > 170 || dx * fx + dz * fz < l * 0.6) continue; if (l < 70) qui++; if (l > 18 && n.ruolo === 'scia' && n.stato === 'scia' && !n.giu && !n.azione && !n.finito) avanti.push([l, n]) }
    const vuole = Math.round((2 + 3 * this.voglia) * this.adesso * Math.min(1.2, 0.5 + 0.5 * qualita.ora.gente)); avanti.sort((a, b) => a[0] - b[0]); avanti.slice(0, vuole).forEach(([l, n]) => { n.conTe = 2; n.passoTuo = Math.max(2.4, l < 40 ? v * 0.95 : v * 0.62) })
    if (qui >= vuole || v > 14 || this.mia < 0 || this.t < (this.sorpasso ?? 0)) return; this.sorpasso = this.t + 2.4 + Math.random() * 2
    const V = this.vie[this.mia], t = V.trova(d.x, d.z), s = t.s - 20 - Math.random() * 12; if (t.r > V.w / 2 + 6 || s < 3 || t.s > V.lunga - 120) return; const lato = t.lat > 0 ? -1 : 1, lat = limita(t.lat + lato * (4 + Math.random() * 5), -V.w / 2 + 2.5, V.w / 2 - 2.5), [x, z] = V.p(s)
    if (this.vede(d, x, z) || !soli.length) return; const n = this.libero(d); if (!n || !this.adatto(this.G.livello(n), this.mia) || !this.G.semina(n, d, d.rotta, false, { q: this.mia, s, lat, vc: v + 3 })) return
    n.v = n.di = Math.max(n.v, Math.min(15, v + 3)); n.scopo = 'pista'; n.meta = null
  }

  /** Ogni tanto: chi manca nasce, chi è rimasto troppo lontano se ne va. */
  passo(dt, d, primo) {
    const G = this.G; this.t += dt; if (!primo && (this.attesa -= dt) > 0) return; this.attesa = 0.2
    this.punto(d, { va: () => false }); let vivi = 0; const R = this.raggio + 45, soli = G.lista.filter((n) => n.ruolo === 'scia'), fx = Math.sin(d.rotta), fz = -Math.cos(d.rotta); soli.forEach((n, k) => { n.attivo = k < G.soli })
    for (const n of soli) if (n.vivo) { const dx = n.x - d.x, dz = n.z - d.z, l = Math.hypot(dx, dz); if (!n.azione && (l > R || ((!n.attivo || (dx * fx + dz * fz < 0 && l > 120 && n.vc < (d.v ?? 0)) || (n.finito && l > 12 && n.t > 4)) && !this.vede(d, n.x, n.z)))) G.spegni(n); else vivi++ }
    const quanti = Math.round(G.soli * (primo ? 1 : this.voglia) * Math.min(G.clima?.()?.calca ?? 1, this.adesso)); let prove = primo ? 400 : 4
    while (vivi < quanti && prove-- > 0) { const L = soli.filter((n) => !n.vivo && n.attivo); if (!L.length) break; const n = L[Math.random() * L.length | 0]; if (G.semina(n, d, d.rotta, primo)) vivi++ }
    if (!primo) this.passano(d, soli)
    if (this.adesso > 0.03) for (const C of this.cime) { const t = C.imp.tempo; if (t !== undefined && C.imp.corsa) { if (C.t !== undefined) for (const s of G.arrivati?.(C.imp, C.t, t, C.imp.L) ?? []) this.ondata(C, s === 4 ? 4 : s, d); C.t = t } }
  }
}
