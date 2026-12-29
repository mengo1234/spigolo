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
    else if (cerca === 'ruggito') si = ['S', 'D'].every((l) => this.aperta(m['mano' + l], m.fianco)) // larghe anche sopra la testa: strette in alto è la pausa
    if (!si) this.fatto = false; else if (this.fatto) return null // prima di rifarlo bisogna riabbassare le mani
    this.tieni = si ? this.tieni + dt : Math.max(0, this.tieni - dt * 2)
    if (this.tieni > (cerca === 'sorso' ? 0.32 : cerca === 'schiena' ? 0.42 : 0.28) && q.t > this.dopo) { this.tieni = 0; this.fatto = true; this.dopo = q.t + 900; return { gesto: cerca, mano: q.aS > q.aD ? 'S' : 'D' } }
    return null
  }
  /** Braccio largo e alto insieme, molto più di come lo tieni a riposo: con la giacca larga le mani a riposo e nelle spinte sembrano già un po' aperte. */
  aperta(h, fianco) {
    if (h.nota === false) return false
    return fianco ? h.alta > 0.85 && h.larga > 0.3 : h.alta > Math.max(0.95, (h.alta0 ?? 0.7) + 0.2) && h.larga > Math.max(0.45, (h.larga0 ?? 0.25) + 0.2)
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
        if (!C) this.carica[l] = { da: q.t, t: q.t, colmo: q.t, p: q[l], altra: q[o], alta: q['a' + l] }
        else { C.t = q.t; if (q['a' + l] >= C.alta - 0.12 || (q[l][2] < C.p[2] && q['a' + l] >= C.alta - 0.22)) { // se sta già scendendo il lancio è partito: il punto di carica non si sposta più
          C.p = q[l]; C.altra = q[o]; C.alta = Math.max(C.alta - 0.02, q['a' + l]); C.colmo = q.t } }
      } else if (C && q.t - C.t > 540) this.carica[l] = null
      const K = this.carica[l]; if (!K || q.t < this.dopo) continue
      // la velocità negli ultimi 100 ms circa, e quella dell'altra mano
      const prima = this.storia.findLast((h) => q.t - h.t >= 60) ?? this.storia[0], sec = (q.t - prima.t) / 1000; if (sec < 0.045) continue
      const v = lontano(q[l], prima[l]) / sec, vo = lontano(q[o], prima[o]) / sec, scatto = (q[l][2] - K.p[2]) * 0.8 - (q[l][1] - K.p[1]), cala = K.alta - q['a' + l]
      // Chi tira porta la mano da fuori verso il centro; chi la riabbassa dal viso o dal cielo la riporta in fuori. (La profondità, con una fotocamera sola, non lo dice.)
      const fuori = l === 'S' ? -1 : 1, chiude = (q[l][0] - K.p[0]) * fuori < 0.02 && K.p[0] * fuori > 0.1, strada = lontano(q[l], K.p), intero = (q.t - K.colmo) / 1000
      const svelto = sec <= 0.2 && v > 1.9 && v > vo * 1.6 && scatto > 0.26 && cala > 0.2 && q.t - K.t < 380
      // Con poche letture al secondo lo scatto (un decimo e mezzo) cade fra una e l'altra: si guarda da dove era carica a dove è arrivata, e deve aver fatto tutta la strada
      // e finire più in basso di dove la tieni a riposo: riabbassare una mano finisce a riposo.
      const rado = sec > 0.13 && intero < 0.56 && cala > 0.75 && q['a' + l] < (m['mano' + l].alta0 ?? 0.7) - 0.1 && scatto > 0.3 && strada / intero > 0.92 && strada > 2.5 * lontano(q[o], K.altra)
      if (chiude && (svelto || rado)) { this.carica = { S: null, D: null }; this.dopo = q.t + 550; return { gesto: 'lancio', mano: l, forza: Math.min(1, v / 5) } }
    }
    return null
  }
  get caricata() { return this.carica.S ? 'S' : this.carica.D ? 'D' : null }
}

const TREMA = 0.07 // secondi
/** I cenni di chi parla con la gente: saluti con una mano (`parla`), ti pieghi a destra (`si`) o a sinistra (`no`) e tieni.
 *  leggi(m, { scelta, vicino }) → [{ che, giu }]. `scelta`: c'è una scelta aperta (solo allora si legge il corpo piegato, e solo se prima
 *  sei tornato dritto). `vicino`: c'è qualcuno a cui parlare. `tenuta`: { che, k } mentre tieni, per l'anello sullo schermo. */
export class Cenni {
  constructor() { this.azzera() }
  azzera() { this.ultimo = null; this.onda = { S: null, D: null }; this.dopo = 0; this.tenuta = null; this.dritto = 0; this.pronto = false; this.giu = null; this.L = 0; this.aperta = false }
  leggi(m, { scelta = false, vicino = false } = {}) {
    if (!m?.manoS || !m.manoD || m.t === this.ultimo) return []
    if (this.ultimo !== null && (m.t < this.ultimo || m.t - this.ultimo > 500)) { const g = this.giu; this.azzera(); if (g) return [{ che: g, giu: false }] }
    const dt = this.ultimo === null ? 0.033 : (m.t - this.ultimo) / 1000, out = []; this.ultimo = m.t
    if (scelta !== this.aperta) { this.aperta = scelta; this.pronto = false; this.dritto = 0; this.tenuta = null } // chi era già piegato non sceglie per sbaglio
    if ((m.visto ?? 1) < 0.35) return out
    // il corpo piegato: vale sia chi porta di lato il bacino sia chi piega solo il busto
    this.L += ((m.gambe ?? 0) + 0.6 * (m.busto ?? 0) - this.L) * Math.min(1, dt * 14)
    const L = this.L, che = L > 0 ? 'si' : 'no'
    if (Math.abs(L) < 4) { this.dritto += dt; if (this.dritto > 0.12) this.pronto = true; if (this.giu) { out.push({ che: this.giu, giu: false }); this.giu = null } } else this.dritto = 0
    if (scelta && this.pronto && !this.giu && Math.abs(L) > 7) {
      if (this.tenuta?.che !== che) this.tenuta = { che, k: 0 }
      if ((this.tenuta.k += dt / 0.55) >= 1) { this.tenuta = null; this.giu = che; this.pronto = false; out.push({ che, giu: true }) }
    } else if (this.tenuta && (Math.abs(L) < 5.5 || !scelta)) this.tenuta = null
    if (vicino || scelta) { if (this.saluto(m)) out.push({ che: 'parla', giu: true }, { che: 'parla', giu: false }) } else this.onda.S = this.onda.D = this.onda.F = null
    return out
  }
  /** Sulla tavola si sta di profilo e il riconoscimento scambia i due polsi: conta la mano più alta, comunque si chiami, e i buchi di un attimo non la fermano. */
  salutoDiFianco(m) {
    const { manoS: S, manoD: D } = m, l = S.alta > D.alta ? 'S' : 'D', M = m['mano' + l], A = l === 'S' ? D : S
    if (m.t < this.dopo || (M.alta > 0.95 && A.alta > 0.95)) { this.onda.F = null; return false }
    if (!(M.alta > 1.02 && M.alta - A.alta > 0.35 && M.v > 0.15)) { if (this.onda.F && m.t - this.onda.F.t > 280) this.onda.F = null; return false }
    const x = (l === 'D' ? 1 : -1) * M.vista, O = this.onda.F ??= { min: x, max: x, verso: 0, giri: [] }; O.t = m.t
    return this.conta(O, x, m.t, 'F')
  }
  /** Una mano sola sopra la spalla che va di qua e di là: due cambi di verso larghi almeno una spanna, in meno di un secondo e mezzo. */
  saluto(m) {
    if (m.fianco) return this.salutoDiFianco(m)
    for (const l of ['S', 'D']) {
      const M = m['mano' + l], A = m['mano' + (l === 'S' ? 'D' : 'S')]
      if (!(M.alta > 1.02 && A.alta < 0.95 && M.alta - A.alta > 0.35 && M.v > 0.35) || m.t < this.dopo) { this.onda[l] = null; continue }
      const x = M.larga, O = this.onda[l] ??= { min: x, max: x, verso: 0, giri: [] }
      if (this.conta(O, x, m.t, l)) return true
    }
    return false
  }
  /** Due cambi di verso larghi almeno una spanna. */
  conta(O, x, t, l) {
    // una mano ferma in alto trema di una spanna da una lettura all'altra: si toglie il tremolio, l'onda vera (due al secondo) resta
    const dt = O.tx === undefined ? 1 : (t - O.tx) / 1000; O.tx = t; x = O.x = O.x === undefined ? x : O.x + (x - O.x) * (1 - Math.exp(-dt / TREMA))
    O.min = Math.min(O.min, x); O.max = Math.max(O.max, x)
    if (O.verso >= 0 && O.max - x > 0.17) { if (O.verso) O.giri.push(t); O.verso = -1; O.min = x; O.max = x } // qui gira verso il centro
    else if (O.verso <= 0 && x - O.min > 0.17) { if (O.verso) O.giri.push(t); O.verso = 1; O.min = x; O.max = x }
    O.giri = O.giri.filter((q) => t - q < 1500)
    if (O.giri.length < 2) return false
    this.onda[l] = null; this.dopo = t + 1500; return true
  }
}

/** Il fucile immaginario: tutte e due le mani tese davanti, vicine e all'altezza delle spalle; si spara tirando indietro una mano.
 *  Chi scia tiene le mani più basse e larghe, chi va a uovo le ha basse e il busto piegato: non contano. */
export class Fucile {
  constructor() { this.azzera() }
  azzera() { this.storia = []; this.ultimo = null; this.tieni = 0; this.perso = 0; this.mira = false; this.pronta = { S: false, D: false }; this.dopo = 0 }
  /** Le due mani tengono qualcosa puntato in avanti? `largo` = le soglie più tolleranti di chi sta già mirando. */
  punta(q, m, largo) {
    const uovo = (m.piegaS + m.piegaD) / 2 > 58 && (m.bustoAvanti ?? 0) > 44, alto = uovo ? (largo ? -0.04 : 0.04) : largo ? -0.2 : -0.13, // a uovo le mani sono già avanti: bisogna alzarle di più
      S = q.S, D = q.D, sparto = Math.abs((D[0] + 0.18) - (S[0] - 0.18))
    return !m.polsiSu && Math.min(m.manoS.v, m.manoD.v) > 0.25 && Math.min(S[1], D[1]) > alto && Math.max(S[1], D[1]) < 0.32 && Math.max(S[2], D[2]) > (largo ? 0.26 : 0.33) && Math.min(S[2], D[2]) > (largo ? -0.05 : 0.2) && sparto < (largo ? 0.5 : 0.36)
  }
  /** Una lettura del corpo → i comandi da mandare: [{ che, giu, dx, dy }]. */
  leggi(m) {
    if (!m?.braccia || !m.manoS || !m.manoD || m.t === this.ultimo) return []
    if (this.ultimo !== null && (m.t < this.ultimo || m.t - this.ultimo > 500)) { const era = this.mira; this.azzera(); if (era) return [{ che: 'mira', giu: false }] }
    const dt = this.ultimo === null ? 0.033 : (m.t - this.ultimo) / 1000; this.ultimo = m.t
    const q = { t: m.t, S: mano(m.braccia, 'S'), D: mano(m.braccia, 'D') }, out = []; this.storia.push(q); while (this.storia.length > 2 && q.t - this.storia[0].t > 520) this.storia.shift()
    if (!this.mira) {
      const pr = this.storia.find((h) => q.t - h.t < 170) ?? q, ferme = Math.max(lontano(pr.S, q.S), lontano(pr.D, q.D)) < 0.14 // chi mira tiene ferme le mani, chi ci passa e basta no
      this.tieni = ferme && this.punta(q, m) ? this.tieni + dt : Math.max(0, this.tieni - dt * 2); if (this.tieni < 0.32) return out
      this.mira = true; this.perso = 0; this.pronta = { S: false, D: false }; this.dopo = q.t + 350
    } else {
      this.perso = this.punta(q, m, true) ? 0 : this.perso + dt
      if (this.perso > 0.4) { this.mira = false; this.tieni = 0; return [{ che: 'mira', giu: false }] }
    }
    // la mano che scatta indietro mentre l'altra resta tesa
    let tira = null
    for (const l of ['S', 'D']) {
      const o = l === 'S' ? 'D' : 'S', cima = this.storia.reduce((a, h) => (h[l][2] > a[l][2] ? h : a)), va = cima[l][2] - q[l][2], altra = Math.abs(cima[o][2] - q[o][2])
      if (va < 0.07) this.pronta[l] = true
      if (this.pronta[l] && va > 0.15 && altra < 0.55 * va && q[o][2] > 0.24 && q[o][1] > -0.2 && q[l][1] - cima[l][1] < 0.14 && q.t - cima.t < 430 && q.t > this.dopo) tira = cima
      if (tira === cima) this.pronta[l] = false
    }
    // dove punti: la media delle mani; mentre tiri conta com'eri un attimo prima, così il colpo non scappa di lato
    const v = tira ?? (Object.values(this.pronta).every(Boolean) ? q : this.storia[0]), x = (v.S[0] + v.D[0]) / 2, y = (v.S[1] + v.D[1]) / 2, z = Math.max(0.2, (v.S[2] + v.D[2]) / 2), stringe = (a, b) => Math.max(-1, Math.min(1, Math.abs(a) < b ? 0 : (a - Math.sign(a) * b)))
    this.dx = stringe(Math.atan2(x, z) / 0.75, 0.06); this.dy = stringe((y - 0.02) / 0.3, 0.12)
    out.push({ che: 'mira', giu: true, dx: this.dx, dy: this.dy }); if (tira) { this.dopo = q.t + 260; out.push({ che: 'spara', giu: true }, { che: 'spara', giu: false }) }
    return out
  }
}
