// I carabinieri in servizio normale: due, sugli sci, che scendono calmi, si fermano sul bordo a guardare la pista, dicono una parola a chi va troppo forte
// e danno una mano a chi è caduto. Non cercano chi gioca. Se vedono un reato sono loro i primi a partire: diventano le prime due unità di inseguimento.js.
import { Compagnia } from './gruppi-pista.js'
import { perLivello } from './qualita.js'
import { vivo } from './vivo.js'

/** pausa: secondi fra una pattuglia e l'altra · dopo: dopo un inseguimento · forte: m/s oltre i quali ti dicono qualcosa */
export const RONDA = { pausa: [60, 120], prima: [15, 40], dopo: 150, forte: 15.5 }
perLivello(RONDA, { leggera: { pausa: [90, 160] }, media: {}, alta: {}, ultra: { pausa: [45, 90] } })
const fra = (a, b) => a + Math.random() * (b - a)

export class Pattuglia {
  constructor(G) { this.G = G; this.attesa = fra(...RONDA.prima); this.t = 0; this.forza = null; this.detto = -99; this.gruppo = null; this.reato = null; this.fili = [vivo.su('reato', (e) => this.vede(e))] }
  get due() { return (this.coppia ??= this.G.lista.filter((n) => n.ruolo === 'pattuglia')).length === 2 ? this.coppia : (this.coppia = null, []) }
  /** Un reato a portata d'occhio: si voltano, e la voce parte prima e più forte che da un passante. */
  vede(e) { const d = this.G.d, n = this.due.find((n) => n.vivo && Math.hypot(n.x - (e.x ?? d?.x), n.z - (e.z ?? d?.z)) < 130); if (!n) return; this.reato = { t: 0 }; for (const o of this.due) if (o.vivo) { o.voltato = 3; o.guardaTe = 3 } const F = this.forza; if (F?.az.vale) F.caccia.reato({ x: e.x ?? d.x, z: e.z ?? d.z, gravita: 0.7 * (e.gravita ?? 1), testimoni: 3 }) }
  nasce(d) {
    const { G } = this, [a, b] = this.due; if (!b || a.vivo || b.vivo) return false
    const p = G.quanta.punto(d, { vista: [0, -8], min: 60, va: (p) => p.s > 20 && G.percorsi[p.q].lunga - p.s > 200 && G.quanta.adatto(1, p.q) }); if (!p) return false
    if (!G.semina(a, d, d.rotta, false, { q: p.q, s: p.s })) return false; if (!G.semina(b, d, d.rotta, false, { q: p.q, s: p.s - 5, stretto: true })) { G.spegni(a); return false }
    const g = this.gruppo = new Compagnia(G.compagnie, 'pattuglia', [a, b]); g.lingua = 'it'; for (const n of [a, b]) { g.linea(n); n.serve = 'pattuglia' } G.compagnie.lista.push(g); this.aiuta = null; return true
  }
  passo(dt, d) {
    const G = this.G, L = this.due; if (!G.fermiPronti || !G.soste || !L.length) return; this.t += dt; const [a, b] = L, vivi = L.filter((n) => n.vivo), C = this.forza?.caccia, cercato = !!C?.stelle
    if (!vivi.length) { this.gruppo = null; this.reato = null; if (cercato) this.attesa = Math.max(this.attesa, RONDA.dopo); else if ((this.attesa -= dt) < 0) this.attesa = d.a || !this.nasce(d) ? 3 : fra(...RONDA.pausa); return }
    if (cercato && vivi.some((n) => Math.hypot(n.x - d.x, n.z - d.z) < 150)) return this.parte(d, vivi, C)
    if (this.reato && (this.reato.t += dt) > 20) this.reato = null
    if ((this.occhio = (this.occhio ?? 0) - dt) > 0) return; this.occhio = 0.25
    if (vivi.every((n) => !n.recita && !n.azione && (Math.hypot(n.x - d.x, n.z - d.z) > G.quanta.raggio + 45 || (Math.hypot(n.x - d.x, n.z - d.z) > 110 && (n.x - d.x) * Math.sin(d.rotta) - (n.z - d.z) * Math.cos(d.rotta) < 0 && !G.quanta.vede(d, n.x, n.z))))) { for (const n of vivi) G.spegni(n); this.attesa = fra(...RONDA.pausa); return }
    this.soccorre(vivi, G); if (this.aiuta) return
    // chi va troppo forte: tu, o qualcun altro
    for (const n of vivi) {
      if (n.giu || n.azione) continue; const l = Math.hypot(n.x - d.x, n.z - d.z); if (!d.a && !d.caduta && l < 15 && (d.v ?? 0) > RONDA.forte && this.t - this.detto > 45) { this.detto = this.t; const di = b.vivo && Math.hypot(b.x - d.x, b.z - d.z) < l ? b : n; if (G.mente.dice(di, 'pattugliaPiano', 3, 2.2)) { G.mente.fa(di, 'alt', 1.8); di.guardaTe = 3; di.voltato = 2 } return }
      if (l < 30 && this.t - this.detto > 30) for (const o of G.lista) if (o.vivo && o.stato === 'scia' && !o.giu && !o.serve && !o.bimbo && o.vc > 10.5 && Math.hypot(o.x - n.x, o.z - n.z) < 9) { this.detto = this.t; if (G.mente.dice(n, 'pattugliaPiano', 2, 2)) G.mente.fa(n, 'alt', 1.6); o.v = o.di = o.v * 0.72; o.occhiata = { n, t: 1.2 }; return }
    }
  }
  /** C'è uno a terra più giù: ci si ferma, uno scende da lui e l'altro resta sopra a far segno. */
  soccorre(vivi, G) {
    const g = this.gruppo, S = this.aiuta
    if (S) { if (S.finita || S.stato !== 'attesa' || !vivi.every((n) => !n.azione)) { if (vivi.some((n) => n.recita)) return; this.aiuta = null; for (const n of vivi) if (n.stato === 'fermo') { n.gruppo = g; n.quanto = n.t + 1 + 2 * n.rango; G.riparti(n) } else n.gruppo ??= g; if (g) { g.membri = vivi; g.stato = 'partenza'; g.t = 0 } return }
      for (const n of vivi) if (n.stato === 'fermo' && !n.recita) { if (n === vivi[0] && !S.aiuto) S.arriva(n); else if (!n.gesto && n !== vivi[0]) { n.verso = Math.atan2(-S.tx, -S.tz); if (Math.random() < 0.12) G.mente.fa(n, 'croce', 2.4) } } return }
    if (!g || g.stato !== 'va') return; const c = vivi[0]; if (c.stato !== 'scia') return
    const T = G.soccorsi.lista.find((S) => S.stato === 'attesa' && !S.squadra && S.q === c.qi && S.s - c.s > 26 && S.s - c.s < 52 && !S.altro); if (!T) return
    this.aiuta = T; g.lascia(); g.stato = 'servizio'; vivi.forEach((n, k) => { n.posto = null; const o = T.V.qui(T.s - 5 - 4 * k, []); G.arrivaA(n, { q: T.q, s: T.s - 5 - 4 * k, lat: T.lat - T.lato * 0.5 * k, lato: T.lato, tx: o[2], tz: o[3], preso: n }) })
  }
  /** Tu hai fatto qualcosa e loro sono qui: da adesso li guida l'inseguimento, dal punto esatto dove stanno. */
  parte(d, vivi, C) {
    if (!this.forza.pronti || vivi.some((n) => n.azione || n.giu)) { for (const n of vivi) if (!n.azione && !n.giu) { n.guardaTe = 2; n.voltato = 1; if (this.t - this.detto > 6) { this.detto = this.t; this.G.mente.dice(n, 'pattugliaFermo', 4, 2) } } return }
    for (const n of vivi) {
      // La posa visibile può essere ancora fra due decisioni dello sciatore.
      // In pista destra è positiva, mentre in Caccia un imbardamento positivo
      // carica la sinistra. Alla conduzione corrispondono i pesi 14 e 15.
      const ferma = n.forma !== 'scia', pesi = n.maglie[0].morphTargetInfluences.slice()
      const spigolo = ferma ? 0 : Math.max(-1, Math.min(1, (pesi[1] ?? 0) - (pesi[0] ?? 0) + (pesi[15] ?? 0) - (pesi[14] ?? 0)))
      const ronda = { da: n, ferma, pesi, spigolo, t: 0, mix: n.corpoVero?.mix, posa: n.corpoVero?.fatta?.slice() }
      // A distanza si interpola anche la rotazione. posa() applica la
      // pendenza dopo lo yaw, senza componente Y nella prima rotazione.
      const q = n.g.quaternion, yaw = n.va || n.rientro ? 2 * Math.atan2(q.y, q.w) : n.yaw
      const u = { tipo: 'sci', taglia: false, x: n.x, z: n.z, v: n.vc ?? 0, yaw, t: 0, fase: n.i, indole: 1, fiato: 32 + fra(0, 12), attesa: 1.5 + n.rango, n: (C.contati = (C.contati ?? 0) + 1), vede: true, curva: spigolo / 1.15, ronda }
      C.unita.push(u); C.manda('arriva', { u }); this.G.spegni(n)
    }
    this.gruppo = null; this.aiuta = null; this.reato = null; this.attesa = RONDA.dopo
  }
  togli() { for (const f of this.fili) f() }
}
