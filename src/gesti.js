// I gesti che usano gli oggetti, letti dalle misure del corpo già pronte: niente lavoro in più per la fotocamera.
// Un lancio è una mano caricata in alto da sola che poi scatta in avanti e in basso. I bastoni partono da sotto
// le spalle e vanno insieme: non lo sono mai.
const lontano = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], (a[2] - b[2]) * 0.8)
/** La mano rispetto alla spalla, in metri: x a destra, y in su, avanti. */
const mano = (B, l) => { const a = B['sopra' + l], b = B['sotto' + l]; return [0, 1, 2].map((i) => a[i] * 0.29 + b[i] * 0.26) }

export class Gesti {
  constructor() { this.azzera() }
  azzera() { this.storia = []; this.carica = { S: null, D: null }; this.dopo = 0; this.insieme = -1e9; this.tieni = 0; this.fatto = false; this.ultimo = null }

  /** Una lettura nuova del corpo. Restituisce { gesto, mano } nell'istante in cui il gesto cerca() si compie. */
  leggi(m, cerca) {
    if (!m?.braccia || !m.manoS || !m.manoD || m.t === this.ultimo) return null
    if (this.ultimo !== null && (m.t < this.ultimo || m.t - this.ultimo > 400)) this.azzera()
    const dt = this.ultimo === null ? 0.033 : (m.t - this.ultimo) / 1000; this.ultimo = m.t
    const q = { t: m.t, S: mano(m.braccia, 'S'), D: mano(m.braccia, 'D'), aS: m.manoS.alta, aD: m.manoD.alta }
    this.storia.push(q); while (this.storia.length > 2 && q.t - this.storia[0].t > 420) this.storia.shift()
    if (cerca === 'lancio') return this.lancio(q, m)
    let si = false
    if (cerca === 'sorso') si = !m.polsiSu && ['S', 'D'].some((l) => this.bocca(q, m, l))
    else if (cerca === 'schiena') si = !m.polsiSu && ['S', 'D'].some((l) => this.schiena(q, l))
    else if (cerca === 'ruggito') si = Math.min(m.manoS.alta, m.manoD.alta) > 0.85 && Math.min(m.manoS.larga, m.manoD.larga) > (m.polsiSu ? 0.45 : 0.3) // larghe anche sopra la testa: strette in alto è la pausa
    if (!si) this.fatto = false; else if (this.fatto) return null // prima di rifarlo bisogna riabbassare le mani
    this.tieni = si ? this.tieni + dt : Math.max(0, this.tieni - dt * 2)
    if (this.tieni > (cerca === 'sorso' ? 0.32 : cerca === 'schiena' ? 0.42 : 0.28) && q.t > this.dopo) { this.tieni = 0; this.fatto = true; this.dopo = q.t + 900; return { gesto: cerca, mano: q.aS > q.aD ? 'S' : 'D' } }
    return null
  }
  /** Una mano sola vicino al viso, l'altra resta giù. */
  bocca(q, m, l) {
    const a = 'a' + l, altra = 'a' + (l === 'S' ? 'D' : 'S'), dentro = (l === 'S' ? 1 : -1) * q[l][0] // verso il centro del corpo
    return q[a] > 0.84 && q[a] < 1.75 && q[altra] < 0.8 && dentro > -0.06 && dentro < 0.4 && m['mano' + l].v > 0.4
  }
  /** Una mano sola che va allo zaino: dietro la schiena, o sopra la spalla. L'altra resta davanti: spingendo coi bastoni vanno indietro insieme. */
  schiena(q, l) {
    const [x, y, z] = q[l], o = q[l === 'S' ? 'D' : 'S'], dentro = (l === 'S' ? 1 : -1) * x
    return o[2] > -0.02 && dentro > -0.2 && ((z < -0.13 && y < 0 && y > -0.48) || (z < -0.03 && y >= 0 && y < 0.36 && q['a' + l] > 0.8))
  }
  lancio(q, m) {
    // Tutte e due le mani in alto sono la pausa o un trick: riabbassandole una resta indietro, ma non sta caricando un lancio.
    if (Math.min(q.aS, q.aD) > 0.95) { this.insieme = q.t; this.carica = { S: null, D: null } }
    if (q.t - this.insieme < 700) return null
    for (const l of ['S', 'D']) {
      const o = l === 'S' ? 'D' : 'S', C = this.carica[l]
      if (q['a' + l] > 0.92 && q['a' + l] - q['a' + o] > 0.32 && m['mano' + l].v > 0.35) {
        if (!C) this.carica[l] = { da: q.t, t: q.t, p: q[l], alta: q['a' + l] }
        else { C.t = q.t; if (q['a' + l] >= C.alta - 0.12 || (q[l][2] < C.p[2] && q['a' + l] >= C.alta - 0.22)) { // se sta già scendendo il lancio è partito: il punto di carica non si sposta più
          C.p = q[l]; C.alta = Math.max(C.alta - 0.02, q['a' + l]); C.colmo = q.t } }
      } else if (C && q.t - C.t > 420) this.carica[l] = null
      const K = this.carica[l]; if (!K || q.t < this.dopo) continue
      // la velocità negli ultimi 100 ms circa, e quella dell'altra mano
      const prima = this.storia.findLast((h) => q.t - h.t >= 60) ?? this.storia[0], sec = (q.t - prima.t) / 1000; if (sec < 0.045 || sec > 0.2) continue
      const v = lontano(q[l], prima[l]) / sec, vo = lontano(q[o], prima[o]) / sec, scatto = (q[l][2] - K.p[2]) * 0.8 - (q[l][1] - K.p[1]), cala = K.alta - q['a' + l]
      if (v > 1.9 && v > vo * 1.6 && scatto > 0.26 && cala > 0.2 && q.t - K.t < 380) { this.carica = { S: null, D: null }; this.dopo = q.t + 550; return { gesto: 'lancio', mano: l, forza: Math.min(1, v / 5) } }
    }
    return null
  }
  get caricata() { return this.carica.S ? 'S' : this.carica.D ? 'D' : null }
}
