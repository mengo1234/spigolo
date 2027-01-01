// Cercare chi è sotto la valanga, senza grafica: l'Artva, la sonda, la pala. L'Artva segue le linee del campo di una bobina vera, per questo la freccia curva.
// La muove valanga-scena.js. Le prove: prove/valanga.mjs.
const limita = (v, a, b) => Math.min(b, Math.max(a, v)), giro = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export const ARTVA = { portata: 55, fine: 3, ogni: 0.33 }
export const TEMPI = { sonda: 2.2, scava: 6.5, viso: 2.6, copre: 2.4, aiuto: 170 }

export class Ricerca {
  /** x, z: dov'è chi cerchi. asse: come è girata la sua bobina. fondo: metri di neve sopra. caso: per le prove. */
  constructor({ x, z, asse = 0.7, fondo = 0.9, caso = Math.random }) { Object.assign(this, { x, z, asse, fondo, caso, stato: 'cerca', t: 0, dal: 0, metri: null, freccia: null, bip: 0, prossimo: 0, letto: 0, sonde: [], lavoro: null, scavato: 0, minimo: 99 }) }
  /** Quello che dice l'apparecchio a chi sta in (x, z) girato verso `rotta`. */
  leggi(x, z, rotta) {
    const dx = this.x - x, dz = this.z - z, piano = Math.hypot(dx, dz), r = Math.hypot(piano, this.fondo); if (piano > ARTVA.portata) return { metri: null, freccia: null, r }
    const mx = Math.sin(this.asse), mz = -Math.cos(this.asse), ux = -dx / r, uz = -dz / r, c = mx * ux + mz * uz, bx = 3 * c * ux - mx, bz = 3 * c * uz - mz, B = Math.hypot(bx, bz) || 1
    const metri = r / Math.cbrt(Math.sqrt(1 + 3 * c * c)) * 1.12; if (metri < ARTVA.fine) return { metri, freccia: null, r }
    const s = bx * dx + bz * dz < 0 ? -1 : 1, q = piano || 1, ax = 0.45 * s * bx / B + 0.55 * dx / q, az = 0.45 * s * bz / B + 0.55 * dz / q // la linea del campo, addolcita verso chi cerchi: chi gioca non deve girare in tondo
    return { metri, freccia: giro(Math.atan2(ax, -az) - rotta), r }
  }
  passo(dt, { x, z, rotta, v = 0 }) {
    const E = []; this.t += dt
    if (this.stato === 'cerca') {
      if ((this.letto -= dt) <= 0) { this.letto += ARTVA.ogni; if (this.letto < 0) this.letto = 0; const q = this.leggi(x, z, rotta), era = this.metri; this.freccia = q.freccia; this.metri = q.metri === null ? null : Math.max(0.3, Math.round(q.metri * (1 + (this.caso() - 0.5) * 0.05) * 10) / 10)
        if (this.metri !== null && era === null) E.push({ tipo: 'segnale', metri: this.metri }); if (this.metri !== null && this.metri < ARTVA.fine && !this.fine) { this.fine = true; E.push({ tipo: 'vicino' }) }
        this.verso = era === null || this.metri === null ? 0 : Math.sign(era - this.metri); if (this.metri !== null) this.minimo = Math.min(this.minimo, this.metri) }
      if (this.metri !== null && (this.prossimo -= dt) <= 0) { this.prossimo = limita(this.metri / 22, 0.09, 1.3); this.bip++; E.push({ tipo: 'bip', f: 620 + 1500 * (1 - limita(this.metri / 40, 0, 1)) ** 2 }) }
    }
    const L = this.lavoro; if (L) {
      L.t += dt
      if (L.che === 'scava' || L.che === 'viso') {
        // La neve si sposta nella risalita della pala o della mano.
        // Il modello senza schermo usa lo stesso arco della posa in scena.
        const pala = L.che === 'scava', n = pala ? 9 : 5
        const ciclo = Math.min(1, L.t / L.dura) * n, giro = Math.floor(ciclo)
        const solleva = limita((ciclo - giro - .4) / .32, 0, 1)
        const tolto = (giro + solleva * solleva * (3 - 2 * solleva)) / n
        this.scavato = pala ? .8 * tolto : .8 + .2 * tolto
      }
      if (L.t >= L.dura) { this.lavoro = null; this[L.che + 'Fatto'](L, E) }
    }
    if (this.t > TEMPI.aiuto && this.stato !== 'salva' && !this.aiutati) { this.aiutati = true; this.lavoro = null; this.stato = 'aiutata'; this.scavato = 1; E.push({ tipo: 'aiutata' }) }
    return E
  }
  /** Che cosa si può fare qui: { che, nome } o null. */
  offre(x, z) {
    if (this.lavoro) return null; const l = Math.hypot(this.x - x, this.z - z)
    if (this.stato === 'cerca') return this.metri !== null && this.metri < ARTVA.fine + 0.6 ? { che: 'sonda', nome: 'Sonda' } : null
    if (l > 2.6) return null; return { colpita: { che: 'scava', nome: 'Scava' }, scavata: { che: 'viso', nome: 'Libera il viso' }, viva: { che: 'copre', nome: 'Chiama il 112' } }[this.stato] ?? null
  }
  interrompi() { this.sospeso = this.lavoro; this.lavoro = null }
  fai(x, z, davanti = null) {
    const o = this.offre(x, z); if (!o) return false
    this.lavoro = this.sospeso?.che === o.che ? this.sospeso : { che: o.che, t: 0, dura: TEMPI[o.che], x: davanti?.x ?? x, z: davanti?.z ?? z }
    this.sospeso = null; this.lavoro.ripresa = this.lavoro.t
    return true
  }
  sondaFatto(L, E) {
    const dx = L.x - this.x, dz = L.z - this.z, sx = Math.sin(this.asse), sz = -Math.cos(this.asse), lungo = dx * sx + dz * sz, lato = Math.abs(dx * sz - dz * sx), q = Math.hypot(Math.max(0, Math.abs(lungo) - 0.75), lato), colpita = q < 0.55 // un corpo steso, non un punto
    this.sonde.push({ x: L.x, z: L.z, colpita }); if (colpita) { this.stato = 'colpita'; this.freccia = null } E.push({ tipo: colpita ? 'colpita' : 'vuota', n: this.sonde.length, fondo: this.fondo, manca: q })
  }
  scavaFatto(L, E) { this.stato = 'scavata'; E.push({ tipo: 'scavata' }) }
  visoFatto(L, E) { this.stato = 'viva'; this.minuti = this.t; E.push({ tipo: 'viva', tempo: this.t }) }
  copreFatto(L, E) { this.stato = 'salva'; E.push({ tipo: 'salva', tempo: this.minuti ?? this.t, sonde: this.sonde.length }) }
}
