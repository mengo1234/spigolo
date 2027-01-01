// I carabinieri in servizio normale: due, sugli sci, che scendono calmi, si fermano sul bordo a guardare la pista, dicono una parola a chi va troppo forte
// e danno una mano a chi è caduto. Non cercano chi gioca. Se vedono un reato sono loro i primi a partire: diventano le prime due unità di inseguimento.js.
import { Compagnia } from './gruppi-pista.js'
import { perLivello } from './qualita.js'
import { VISTA } from './vista-fumo.js'
import { protetto } from './armi.js'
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
    this.avvisa(vivi, d)
  }

  // Per la ronda contano anche le gobbe della pista, il fumo e gli
  // ostacoli del mondo (compresi i cubi ancora interi).
  inVista(n, o, alto = 1.25) {
    const T = this.forza?.T, h = this.G.altezza
    const dx = o.x - n.x, dz = o.z - n.z, passi = Math.ceil(Math.hypot(dx, dz) / 1.2)
    const da = h(n.x, n.z) + 1.65, a = h(o.x, o.z) + alto
    if (VISTA.copre?.(n.x, da, n.z, o.x, a, o.z)) return false
    for (let i = 1; i < passi; i++) {
      const t = i / passi, x = n.x + dx*t, z = n.z + dz*t
      if (h(x, z) > da + (a - da)*t || T?.urto(x, z)) return false
    }
    return true
  }

  avvisa(vivi, d) {
    const G = this.G, pausa = this.t - this.detto
    if (pausa <= 30) return
    const pronti = vivi.filter(n => !n.giu && !n.azione && !n.recita && Math.hypot(n.x-d.x, n.z-d.z) < 30)
    if (!pronti.length) return
    // Se il collega più vicino non può parlare, ci prova l'altro.
    if (!d.a && !d.caduta && d.v > RONDA.forte && pausa > 45) {
      pronti.sort((a, b) => Math.hypot(a.x-d.x, a.z-d.z) - Math.hypot(b.x-d.x, b.z-d.z))
      for (const n of pronti) {
        if (Math.hypot(n.x-d.x, n.z-d.z) >= 15 || !this.inVista(n, d)) continue
        if (!G.mente.dice(n, 'pattugliaPiano', 3, 2.2)) continue
        this.detto = this.t
        G.mente.fa(n, 'alt', 1.8); n.guardaTe = 3; n.voltato = 2
        return
      }
    }
    for (const n of pronti) for (const o of G.lista) {
      if (!o.vivo || o.stato !== 'scia' || o.giu || o.serve || protetto(o) || !(o.vc > 10.5)) continue
      if (Math.hypot(o.x-n.x, o.z-n.z) >= 9 || !this.inVista(n, o)) continue
      if (!G.mente.dice(n, 'pattugliaPiano', 2, 2)) break
      this.detto = this.t
      G.mente.fa(n, 'alt', 1.6)
      o.v = o.di = o.v * .72; o.occhiata = { n, t: 1.2 }
      return
    }
  }

  /** C'è uno a terra più giù: ci si ferma, uno scende da lui e l'altro resta sopra a far segno. */
  soccorre(vivi, G) {
    const g = this.gruppo, S = this.aiuta
    if (S) { if (S.finita || S.stato !== 'attesa' || !vivi.every((n) => !n.azione)) { if (vivi.some((n) => n.recita)) return; this.aiuta = null; for (const n of vivi) if (n.stato === 'fermo') { n.gruppo = g; n.quanto = n.t + 1 + 2 * n.rango; G.riparti(n) } else n.gruppo ??= g; if (g) { g.membri = vivi; g.stato = 'partenza'; g.t = 0 } return }
      if (!vivi.includes(this.soccorritore) || this.soccorritore.giu) {
        this.soccorritore = vivi.find(n => !n.giu && !n.azione)
      }
      for (const n of vivi) {
        if (n.stato !== 'fermo' || n.recita || n.giu) continue
        if (n === this.soccorritore) {
          if (!S.aiuto && this.raggiunge(n, S)) S.arriva(n)
          continue
        }
        // Segnala una volta per arrivo, solo a chi scende verso la scena.
        n.verso = Math.atan2(-S.tx, -S.tz)
        const arrivo = this.inArrivo(n, S)
        if (!n.gesto && arrivo && arrivo !== this.avvertito) {
          G.mente.fa(n, 'croce', 2.4)
          this.avvertito = arrivo
        }
        if (!arrivo) this.avvertito = null
      }
      return
    }
    if (!g || g.stato !== 'va' || !G.soccorsi.lista.length || vivi.some(n => n.stato !== 'scia' || n.giu || n.azione || n.recita)) return
    // Prima i casi gravi, poi chi è solo. Chi è già più a valle scende
    // dal ferito, senza tagliare davanti al collega che resta a monte.
    const ordine = [...vivi].sort((a, b) => b.s - a.s)
    const c = ordine[0]
    const casi = G.soccorsi.lista.filter(t => t.stato === 'attesa' && !t.finita && !t.squadra && !t.altro &&
      t.q === c.qi && t.s - c.s > 26 && t.s - c.s < 52)
    casi.sort((a, b) => Number(b.male) - Number(a.male) || Number(!!a.aiuto) - Number(!!b.aiuto) || a.s - b.s)
    for (const T of casi) {
      if (!ordine.every(n => n.qi === T.q) || !ordine.some(n => this.inVista(n, T, .7))) continue
      const posti = ordine.map((n, k) => this.posto(T, n, k))
      if (posti.some(p => !p)) continue
      this.aiuta = T; this.soccorritore = c; this.avvertito = null
      g.lascia(); g.stato = 'servizio'
      ordine.forEach((n, k) => { n.posto = null; G.arrivaA(n, posti[k]) })
      return
    }
  }

  inArrivo(n, S) {
    const d = this.G.d
    if (d && !d.caduta && d.v > 6) {
      const x = n.x - d.x, z = n.z - d.z, l = Math.hypot(x, z)
      if (l < 40 && x*Math.sin(d.rotta) - z*Math.cos(d.rotta) > .8*l && this.inVista(n, d)) return d
    }
    return this.G.lista.find(o => o.vivo && !o.serve && o.stato === 'scia' && !o.giu &&
      o.qi === S.q && o.vc > 6 && o.s < n.s && n.s-o.s < 40 && this.inVista(n, o))
  }

  raggiunge(n, T) {
    const [x, z] = T.accanto('aiuto')
    return !this.forza?.M?.barriere?.tocca(n.x, n.z, x, z) &&
      !this.forza?.T?.urto(x, z) && this.inVista(n, { x, z }, .7)
  }

  posto(T, n, k) {
    const G = this.G, s = T.s - 5 - 4*k
    const [x, z, tx, tz] = T.V.qui(s, [])
    for (const sposta of [0, 1.8, -1.8]) {
      const lat = T.lat - T.lato * (.5*k + sposta)
      if (Math.abs(lat) > T.V.mezza(s) - .8) continue
      const p = { q: T.q, s, lat, lato: T.lato, tx, tz, x: x + tz*lat, z: z - tx*lat, preso: n, scelto: true }
      if (G.soste.libero?.(p.x, p.z) === false || G.pieno(p, n, 2)) continue
      if (this.forza?.T?.urto(p.x, p.z) || this.forza?.M?.barriere?.tocca(n.x, n.z, p.x, p.z)) continue
      if (!k && !this.raggiunge(p, T)) continue
      return p
    }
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
