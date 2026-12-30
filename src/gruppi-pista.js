// Chi scia in compagnia: amici che si inseguono e si aspettano, coppie fianco a fianco, famiglie col genitore che si volta a contare i figli,
// qualcuno che resta sempre indietro, uno che va avanti a filmare gli altri. Si fermano insieme a bordo pista, parlano, ripartono insieme.
import { AFFOLLA } from './affollamento.js'
import { CARATTERI, carattereDi } from './cervello.js'
import { NOTIZIE, POSTI, SCAMBI } from './frasi.js'
import { parlata } from './parlata.js'
import { LezioneFamiliare } from './famiglie-pista.js'
import { linea } from './voglie.js'

const fra = (a, b) => a + Math.random() * (b - a), uno = (l) => l[Math.random() * l.length | 0], VALE = { incrocio: 5, muro: 5, fondo: 3.5, arrivo: 3.5, rifugio: 2.5, bordo: 1 }, sosta = (l) => { let t = 0; for (const p of l) t += VALE[p.perche] ?? 1; let r = Math.random() * t; return l.find((p) => (r -= VALE[p.perche] ?? 1) <= 0) ?? l[l.length - 1] }, // si aspetta dove aspettano tutti: agli incroci, sopra e sotto il muro
  limita = (x, a, b) => Math.min(b, Math.max(a, x))
/** Come si tengono: quanti metri dietro al primo, di fianco, quanto seguono la sua linea. */
const MODI = {
  amici: { dietro: (k) => 5.5 + k * 6 + fra(-1, 1), lato: (k) => (k % 2 ? 1 : -1) * fra(1.4, 3), sfasa: 0.5, molla: 0.4 },
  coppia: { dietro: () => 1.6, lato: () => 2.7, sfasa: 0.08, molla: 0.8 },
  pattuglia: { dietro: () => 3.4, lato: () => 2.4, sfasa: 0.35, molla: 0.6 },
  famiglia: { dietro: (k) => 4 + k * 3.8, lato: () => 0, sfasa: 0.12, molla: 0.7 },
}

let dice = () => false // gente-pista.js la presta: così i due file non si cercano a vicenda
export const presta = (f) => { dice = f }
export class Compagnia {
  constructor(S, tipo, membri) { Object.assign(this, { S, G: S.G, tipo, M: MODI[tipo], membri, stato: 'va', posto: null, meta: null, scade: 0, t: 0, parlato: 0, cerca: 0, regista: null }); membri.forEach((n, k) => { n.gruppo = this; n.rango = k; n.dietro = k ? this.M.dietro(k - 1) : 0; n.dilato = k ? this.M.lato(k) : 0 }); this.lingua = tipo !== 'famiglia' && Math.random() < 0.2 ? 'de' : 'it'; this.battute = null; this.lento = tipo === 'amici' && membri.length > 2 && Math.random() < 0.6 ? membri.at(-1) : null
    if (tipo === 'famiglia') this.lezione = new LezioneFamiliare(this)
  }
  get capo() { return this.membri[0] }
  /** La linea di ognuno, dopo che gente-pista.js gli ha dato la sua. */
  linea(n) {
    if (this.lezione) return this.lezione.linea(n)
    const c = this.capo, C = CARATTERI[carattereDi(n)]; n.v = Math.min(n.v, 10.5)
    if (n === c) { if (this.tipo === 'amici') n.v = limita(n.v, 5.5, 9.5); if (this.tipo === 'coppia') n.v = limita(n.v, 4.5, 8); if (this.tipo === 'pattuglia') n.v = fra(5.2, 6.4); n.linea = 0 } else { n.amp = c.amp; n.onda = c.onda; n.fase = c.fase + this.M.sfasa * Math.sin(n.i * 5.1); n.linea = n.dilato; n.v = c.v }
    n.di = n.v; n.tetto = n === this.lento ? c.v * 0.8 : Math.max(c.v * 1.35, C.v[1]) // chi resta indietro ci mette del suo
  }
  /** Quanto gli manca al suo posto nella fila (+ è indietro), anche se il primo è già sulla pista dopo. */
  manca(n) { const c = this.capo, V = this.svolta; if (!c) return 0; return n.qi === c.qi ? c.s - n.dietro - n.s : V && V.da === n.qi ? n.q.lunga - n.s + c.s - V.s - n.dietro : 0 }
  /** Il passo che vuole tenere uno del gruppo. */
  passo(n, cede) {
    if (this.lezione?.attiva && this.stato === 'va') return this.lezione.passo(n, cede)
    if (n === this.capo) { let m = 0; for (const o of this.membri) if (o !== n && o !== this.regista) m = Math.max(m, this.manca(o)); return m > 26 ? cede * limita(1.25 - m / 100, 0.5, 1) : cede } // il primo rallenta se gli altri si staccano
    if (n === this.regista && this.film) return cede
    const e = this.manca(n), v = limita((this.capo ?? n).vc + limita(e * this.M.molla * 0.6, -2.5, 6), 0.4, n.tetto ?? cede); if (v > 1 || cede < 1) { n.adagio = 0; return v } n.adagio = (n.adagio ?? 0) + 1 / 60
    return n.adagio > 3 ? Math.min(cede, 1.6) : v // non si aspetta in mezzo alla pista: si va avanti pianissimo
  }

  /** Un posto a bordo pista più giù, in piano, dove aspettarsi. */
  cercaMeta() { const c = this.capo, G = this.G; if (c.q.lunga - c.s < 150) return; const L = G.posti.filter((p) => p.q === c.qi && !p.preso && p.s - c.s > 120 && p.s - c.s < 460 && !this.S.lista.some((g) => g !== this && (g.posto ?? g.meta) && Math.hypot((g.posto ?? g.meta).x - p.x, (g.posto ?? g.meta).z - p.z) < 45)); if (L.length) { this.meta = sosta(L); this.meta.preso = this } }
  /** È lì che aspetta con gli altri (non uno che si è appena rialzato in mezzo alla pista). */
  arrivato(n) { return n.stato === 'fermo' && !n.giu && !n.rimessa && !n.diverbio }
  /** Uno dei nostri è a terra, o si è appena scontrato con qualcuno: non può venire. */
  impedito(n) { return n.giu > 0.35 || (n.stato === 'fermo' && n.rimessa) || (!!n.diverbio && n.diverbio.fase !== 'arriva') }
  /** Uno è rimasto su: il più vicino a monte si ferma da lui, gli altri si tirano sul bordo più sotto e guardano in su. Torna vero se si fermano. */
  siFermano(m) {
    const G = this.G, L = this.membri.filter((n) => n !== m && n.stato === 'scia' && !n.giu && n.qi === m.qi && !n.posto && !n.aiuta), Q = m.q; if (!L.length || !G.soste) return false
    const su = L.filter((n) => n.s < m.s - 7 && m.s - n.s < 55 && !n.bimbo).sort((a, b) => b.s - a.s)[0]; if (su && !m.soccorso && !m.diverbio) { su.aiuta = 16; su.aiutaA = m; su.segnala = 0; su.chiesto = false; m.soccorso = su }
    const altri = L.filter((n) => n !== su), giu = altri.filter((n) => n.s > m.s - 7); if (!altri.length) return false; const da = Math.max(m.s + 14, ...giu.map((n) => n.s + 17)), primo = giu.sort((a, b) => b.s - a.s)[0] ?? altri[0], lato = Math.sign(G.lat(primo, primo.s)) || 1; let P = null, voto = 1e9
    for (let s = da; s < Math.min(da + 46, Q.lunga - 34); s += 6) for (const l of [lato, -lato]) { const lat = l * (Q.mezza(s) - 1.6), o = Q.qui(s, []), x = o[0] + o[3] * lat, z = o[1] - o[2] * lat; if (G.soste.libero?.(x, z) === false || G.pieno({ q: m.qi, s, lat }, primo, 7)) continue; const v = G.pendenza(x, z) * 60 + (s - da) * 0.25 + (l === lato ? 0 : 7); if (v < voto) { voto = v; P = { q: m.qi, s, lato: l, lat, tx: o[2], tz: o[3], x, z, preso: this, perche: 'bordo' } } }
    if (!P) return false; this.lascia(); this.film = this.regista = null; this.posto = P; this.stato = 'raduno'; this.arrivati = 0; this.t = 0; this.perDi = m; return true
  }
  /** Il primo posto libero, dal basso in su: la fila sul bordo, poi una seconda più verso la pista. Mai oltre chi è già fermo: per arrivarci gli si passerebbe addosso. */
  slot(P, n) {
    const presi = this.G.lista.filter((m) => m !== n && m.vivo && !m.giu && m.posto && m.stato !== 'scia' && (m.posto.q ?? m.qi) === P.q && Math.abs(m.posto.s - P.s) < 26).map((m) => (m.stato === 'fermo' || m.stato === 'parte' ? n.q.trova(m.x, m.z, P.s - 34, P.s + 34) : { s: m.posto.s, lat: m.latoPosto ?? m.posto.lat })), da = n.s + 6 + 1.5 * (n.vc ?? 5), bordo = (s) => P.lat + P.lato * (n.q.mezza(s) - n.q.mezza(P.s))
    // Lascia spazio per scostarsi durante la frenata. Se la seconda fila
    // finirebbe nel passaggio, si prolunga la prima lungo il bordo.
    const libero = (s, lat) => presi.every(q => Math.abs(q.s - s) > 1.85 || Math.abs(q.lat - lat) > 1.95)
    // La frenata finisce fino a 60 cm prima del punto prenotato.
    const seconda = s => Math.max(n.q.mezza(s), n.q.mezza(s - .3), n.q.mezza(s - .6)) - Math.abs(bordo(s)) + 2.05 <= 3.9
    for (const f of [0, 2.05]) for (let k = 0; k < 5; k++) {
      const s = P.s - 1.95 * k
      if (s < da) break
      const lat = bordo(s) - P.lato * (f || (k % 2) * .4)
      if ((!f || seconda(s)) && libero(s, lat)) return [s, lat]
    }
    let s = Math.max(P.s, da)
    const fila = s => bordo(s) - (seconda(s) ? P.lato * 2.05 : 0)
    while (!libero(s, fila(s))) s += .5
    return [s, fila(s)]
  }
  /** Prima di muoversi si guarda che l'amico davanti se ne sia andato. */
  via(n) { return !this.membri.some((m) => m !== n && m.s > n.s - 1 && (m.stato === 'parte' || (m.stato === 'scia' && !m.giu && Math.hypot(m.x - n.x, m.z - n.z) < 4))) }
  lascia() { for (const p of [this.meta, this.posto]) if (p?.preso === this) p.preso = null; this.meta = this.posto = null }

  aggiorna(dt, d) {
    const G = this.G; this.t += dt; const eraCapo = this.capo; this.membri = this.membri.filter((n) => n.vivo && n.gruppo === this); if (this.membri.length < 2) { for (const n of this.membri) { n.gruppo = null; n.tetto = null; n.linea = 0; n.quanto = n.t + fra(2, 9) } this.lascia(); return false }
    if (this.lezione) {
      this.membri.forEach((n, k) => { n.rango = k })
      this.lezione.aggiorna(dt)
    }
    if (this.capo !== eraCapo) for (const n of this.membri) if (n.stato === 'scia') this.linea(n)
    if (this.membri.some((n) => n.azione)) { this.lascia(); this.stato = 'va'; this.film = this.regista = null; return true } // spavento: ognuno per sé, poi ci si ritrova
    const c = this.capo, fermi = this.membri.filter((n) => this.arrivato(n)), dist = Math.hypot(c.x - d.x, c.z - d.z)
    if (this.stato === 'va' && G.fermiPronti) { const m = this.membri.find((n) => this.impedito(n)); if (m && this.fermato !== m) { this.fermato = m; if (this.siFermano(m)) return true } else if (!m) this.fermato = null
      // uno è rimasto molto indietro: invece di scendere pianissimo in mezzo alla pista ci si tira sul bordo e lo si aspetta
      const u = m || this.film || c.stato !== 'scia' || (this.meta && this.meta.s - c.s < 90) ? null : this.membri.find((n) => n !== c && n.stato === 'scia' && n.qi === c.qi && c.s - n.dietro - n.s > 45); this.indietro = u || this.indietro < 0 ? (this.indietro ?? 0) + dt : 0; if (!u && this.indietro > 0) this.indietro = 0; if (this.indietro > 2.5) { this.indietro = -75; if (this.siFermano(u)) return true } }
    if (this.stato === 'va' && !this.film && this.t > 6 && fermi.length) for (const n of fermi) if (this.via(n) || this.t > 30) { G.riparti(n); break } // rimasto lì mentre gli altri vanno
    if (this.stato === 'va') {
      if (!this.lezione?.attiva && c.stato === 'scia' && !c.giu && (this.sceglie = (this.sceglie ?? 1) - dt) < 0) { this.sceglie = fra(4, 9); const l = linea(G, c, d, dist), m = c.q.mezza(c.s) - 1.6; for (const n of this.membri) if (n !== c && n.stato === 'scia') n.linea = limita(l + n.dilato, -m, m) }
      if (!this.meta && (this.cerca -= dt) < 0) { this.cerca = 3; if (this.t > 14 && G.soste) this.cercaMeta() }
      const m = this.meta; if (m && c.qi !== m.q) this.lascia()
      else if (m && m.s - c.s < 40 && G.pieno(m, c, 8)) { this.lascia(); this.cerca = 4 } // il posto l'ha preso qualcun altro: più giù ce n'è
      else if (m && m.s - c.s < 40) { this.stato = 'raduno'; this.posto = m; this.meta = null; this.arrivati = 0; this.t = 0 }
      if (this.film) this.filma(d)
      if (this.lezione && !this.lezione.attiva && c.stato === 'scia' && (this.volta = (this.volta ?? 2) - dt) < 0) { this.volta = fra(2.6, 5); const f = this.membri[1 + (Math.random() * (this.membri.length - 1) | 0)]; c.occhiata = { n: f, t: 0.9 }; if (this.manca(f) > 9) G.mente.dice(c, 'arrivi', 1, 1.8) } // si volta a contarli
      else if (this.lento && c.stato === 'scia' && this.manca(this.lento) > 14 && (this.volta = (this.volta ?? 3) - dt) < 0) { this.volta = fra(4, 7); c.occhiata = { n: this.lento, t: 1.1 }; if (dist < 26) G.mente.dice(c, 'arrivi', 1, 1.8) }
    }
    if (this.stato === 'raduno' || (this.stato === 'sosta' && this.posto && fermi.length < this.membri.length)) {
      const P = this.posto; if (P) for (const n of this.membri) if (n.stato === 'scia' && !n.giu && !n.aiuta && !n.diverbio && n.qi === P.q && !n.posto) { const [s, lat] = this.slot(P, n); if (s - n.s < 38) { G.arrivaA(n, { ...P, s, lat, preso: n, scelto: true }); this.arrivati++ } }
      // chi è già fermo può essersi fermato un passo più in su: chi arriva se ne accorge per tempo e punta un altro posto
      if (P) for (const n of this.membri) if (n.stato === 'arriva' && n.posto && n.posto.s - n.s > 8 && !(G.t < n.ripensa_) && this.membri.some((m) => m !== n && m.stato === 'fermo' && Math.abs(m.s - n.posto.s) < 1.6 && Math.abs(G.lat(m, m.s) - n.posto.lat) < 1.8)) { n.ripensa_ = G.t + 5; const [s, lat] = this.slot(P, n); if (Math.abs(s - n.posto.s) > 0.3 || Math.abs(lat - n.posto.lat) > 0.5) { n.stato = 'scia'; G.arrivaA(n, { ...P, s, lat, preso: n, scelto: true }) } }
      if (this.stato === 'raduno' && fermi.length) { this.stato = 'sosta'; this.t = 0; this.scade = 1e9; this.cenno = fra(1.5, 3) } else if (this.stato === 'raduno' && this.t > 45) { this.stato = 'va'; this.t = 0; this.lascia() } // non ci è arrivato nessuno
    }
    if (this.stato === 'sosta') this.sosta(dt, d, dist, fermi)
    if (this.stato === 'partenza') { for (const n of fermi) if (this.t > (this.turni?.get(n) ?? 1) && (this.via(n) || this.t > 14) && this.t > (this.ultimo ?? 0)) { this.ultimo = this.t + 1.2; G.riparti(n); break } if (this.membri.every((n) => n.stato === 'scia') || this.t > 20) { this.stato = 'va'; this.t = 0; this.perDi = null; this.chiesto = this.chiamato = false; this.lascia() } }
    return true
  }

  sosta(dt, d, dist, fermi) {
    const R = this.risponde; if (R && (R.t -= dt) < 0) { this.risponde = null; if (R.n.vivo && !R.n.giu && R.n.stato !== 'fermo') this.G.mente.fa(R.n, 'saluta', 1.3) }
    const G = this.G, c = this.capo, tutti = fermi.length === this.membri.length, M = tutti ? null : this.membri.find((n) => !fermi.includes(n)); let cx = 0, cz = 0; for (const n of fermi) { cx += n.x / fermi.length; cz += n.z / fermi.length }
    if (!this.girati || this.girati !== fermi.length) { this.girati = fermi.length; for (const n of fermi) if (n.posto && n.fai !== 'seduto') { const P = n.posto, pista = Math.atan2(-P.tz * P.lato, P.tx * P.lato), a = Math.atan2(cx - n.x, cz - n.z), l = Math.hypot(cx - n.x, cz - n.z); n.verso = l < 0.3 ? pista : pista + limita(Math.atan2(Math.sin(a - pista), Math.cos(a - pista)), -0.55, 0.55) }
      if (tutti && this.t > 5 && (this.perDi ?? this.lento)?.stato === 'fermo' && !this.visto) { this.visto = true; const tardi = this.perDi ?? this.lento, c = this.capo === tardi ? this.membri.find((n) => n !== tardi) : this.capo; if (G.mente.dice(c, 'eccoti', 2)) { G.mente.fa(c, 'saluta', 1.6); this.battute = [{ n: tardi, motivo: 'scusaRitardo', t: 2.7 }] } } }
    const B = this.battute?.[0]; if (B && (B.t -= dt) < 0) { this.battute.shift(); if (B.n.vivo && !B.n.giu && !B.n.azione && (B.motivo ? G.mente.dice(B.n, B.motivo, 2) : dice(B.n, B.testo, 2.6, 2.3, 2, B.nota ?? 'fra loro'))) G.mente.fa(B.n, uno(['pollice', 'indicaS', 'indicaD']), 1.2); else this.battute = null; if (this.battute && !this.battute.length) this.battute = null }
    if (M) this.guardanoSu(M, dt, fermi)
    if (this.scade > 1e8 && (tutti || this.t > 90 || !fermi.length)) this.scade = this.t + (this.perDi ? fra(4, 9) : fra(7, 17)) // si riparte quando ci sono tutti e hanno ripreso fiato, non prima
    if (!this.battute && (!M || !this.impedito(M)) && fermi.length > 1 && dist < 24 && (this.parlato -= dt) < 0) { this.parlato = 0.6; this.conversano(fermi) }
    if (this.t > this.scade && !this.battute) { // si va: prima si guarda a monte, tutti
      this.stato = 'partenza'; this.t = 0; this.visto = false; this.girati = 0; let q = fra(0.2, 0.8); this.turni = new Map(); for (const n of [...fermi].sort((a, b) => b.s - a.s)) { this.turni.set(n, q); q += fra(0.8, 2.3) } // uno alla volta, chi sta più a valle per primo, ognuno coi suoi tempi
      G.mente.dice(c, 'partiamo', 1, 1.8)
      const P = c.posto, r = this.tipo === 'amici' && this.membri.length > 2 && P && Math.random() < 0.45 ? this.membri[1] : null
      if (r && r.posto && c.q.lunga - c.s > 160) { // uno va avanti di qualche decina di metri e filma gli altri che scendono
        for (const av of [44, 54, 36]) { const s = c.s + av, o = c.q.qui(s, []), lat = P.lato * (c.q.mezza(s) - 1.6), x = o[0] + o[3] * lat, z = o[1] - o[2] * lat; if (G.pendenza(x, z) < 0.2 && (G.soste?.libero?.(x, z) ?? true)) { this.regista = r; this.film = { posto: { q: c.qi, s, lato: P.lato, lat, tx: o[2], tz: o[3], x, z, preso: r }, t: 0, stato: 'va' }; this.stato = 'va'; G.riparti(r); break } }
      }
    }
  }

  /** Ne manca uno. Si guarda in su, non tutti insieme e non sempre; quando spunta uno gli fa segno, e lui risponde. */
  guardanoSu(M, dt, fermi) {
    const G = this.G, bloccato = this.impedito(M); if (!fermi.length || !M.vivo) return; let vicino = 1e9
    for (const [k, n] of fermi.entries()) {
      const l = Math.hypot(M.x - n.x, M.z - n.z); vicino = Math.min(vicino, l); n.attesa_ = (n.attesa_ ?? 1.2 * k * Math.random()) - dt
      if (n.attesa_ < 0) { n.guardaSu = !n.guardaSu; n.attesa_ = n.guardaSu ? fra(2.2, 5.5) : fra(0.8, 2.4); if (n.guardaSu && n.posto && n.fai !== 'seduto') { const P = n.posto, pista = Math.atan2(-P.tz * P.lato, P.tx * P.lato), a = Math.atan2(M.x - n.x, M.z - n.z); if (!n.tavola) n.verso = pista + limita(Math.atan2(Math.sin(a - pista), Math.cos(a - pista)), -0.3 - 0.1 * (k % 3), 0.3 + 0.1 * (k % 3)) } } // qualcuno si gira col corpo, qualcuno solo con la testa
      if (n.guardaSu && l < 140) { const O = (n.mira_ ??= { n: null, t: 0, k: 0, a: 0 }); O.n = M; O.t = 0.8 }
    }
    if ((this.cenno = (this.cenno ?? 2) - dt) > 0) return; this.cenno = fra(2.4, 5); const n = uno(fermi); if (n.gesto) return; const solo = fermi.length === 1
    if (bloccato || vicino > 60) { const g = uno(solo ? ['ripara', 'orologio', 'batte'] : ['ripara', 'allarga', 'orologio', 'ripara', 'indica']); if (g === 'indica') { const a = Math.atan2(M.x - n.x, M.z - n.z) - n.yaw; G.mente.fa(n, Math.sin(a) > 0 ? 'indicaS' : 'indicaD', 1.6) } else G.mente.fa(n, g, g === 'orologio' ? 1.8 : fra(2.2, 3.6)); if (!solo && !this.chiesto) { this.chiesto = G.mente.dice(n, 'aspettiamo', 1, 2.4) } }
    else { G.mente.fa(n, uno(['richiama', 'saluta', 'richiama']), fra(1.6, 2.4)); if (!this.chiamato) this.chiamato = G.mente.dice(n, 'siamoQui', 2, 2); if (M.stato === 'scia' && !M.gesto && !M.aiuta && vicino < 45) this.risponde = { n: M, t: fra(0.5, 1.1) } }
  }
  /** Due che si parlano: prima quello che è appena successo, poi la neve, l'ora, la fame. Domanda, risposta, e a volte l'ultima parola. */
  conversano(fermi) {
    const G = this.G, c = { ...G.clima(), ...G.attorno(this.capo), crocchio: fermi.length }, de = this.lingua === 'de', fam = this.tipo === 'famiglia', bimbi = fermi.filter((n) => n.bimbo), grandi = fermi.filter((n) => !n.bimbo); if (!grandi.length || (fam && !bimbi.length && grandi.length < 2)) return
    const L = [...(de || fam || this.tipo === 'pattuglia' ? [] : NOTIZIE.map((q) => [2, q])), ...(SCAMBI[de ? 'tedeschi' : fam && !bimbi.length ? 'coppia' : this.tipo].map((q) => [1, q]))].filter(([, q]) => q[0](c) && !parlata.detta(q[1]) && !parlata.detta(q[2])); if (!L.length) { this.parlato = 20; return }
    const qui = de || this.tipo === 'pattuglia' ? [] : (POSTI[c.perche] ?? []).filter((q) => q[0].includes(fam ? 'f' : this.tipo[0]) && !parlata.detta(q[1])).map((q) => [1, q])
    const [peso, q] = L.find(([p]) => p === 2) ?? (qui.length && Math.random() < 0.6 ? uno(qui) : uno(L)), io = uno(grandi), tu = fam && bimbi.length ? uno(bimbi) : uno(fermi.filter((n) => n !== io)); if (!tu || !dice(io, q[1], 2.5, 2.3, peso, peso > 1 ? 'quello che è appena successo' : 'fra loro')) return
    G.mente.fa(io, uno(['indicaS', 'indicaD', 'pollice']), 1.3); this.battute = [{ n: tu, testo: q[2], t: 2.4, nota: peso > 1 ? 'quello che è appena successo' : undefined }]; if (q[3]) this.battute.push({ n: io, testo: q[3], t: 2.4 }); this.parlato = fra(9, 17)
  }

  /** Chi filma: scende per primo, si ferma sul bordo col telefono, gli altri gli passano davanti, poi li rincorre. */
  filma(d) {
    const F = this.film, r = this.regista, G = this.G, altri = this.membri.filter((n) => n !== r); F.t += 0.25; if (!r?.vivo || !altri.length) { this.film = this.regista = null; return }
    if (F.stato === 'va' && r.stato === 'scia' && !r.posto && F.posto.s - r.s < 38) { G.arrivaA(r, F.posto); F.stato = 'arriva' }
    if ((F.stato === 'arriva' && r.stato === 'fermo') || (F.t > 16 && F.stato !== 'gira')) { F.stato = 'gira'; F.via = F.t; if (r.stato === 'fermo') { r.fai = 'filma'; G.mente.dice(r, 'filmo', 1, 2.2) } }
    if (F.stato === 'gira') {
      for (const n of altri) if (n.stato === 'fermo' && !n.giu && F.t - F.via > 1 + altri.indexOf(n) * 0.9) G.riparti(n)
      const g = altri.filter((n) => n.s < r.s + 4).sort((a, b) => b.s - a.s)[0]; if (r.stato === 'fermo') { if (g) { r.verso = Math.atan2(g.x - r.x, g.z - r.z); if (!r.gesto) G.mente.fa(r, 'filma', 3); if (Math.hypot(g.x - r.x, g.z - r.z) < 14 && !g.gesto) G.mente.fa(g, uno(['saluta', 'esulta', 'pollice']), 1.6) } else { r.fai = 'guarda'; G.riparti(r) } }
      if ((!g && r.stato === 'scia') || F.t > 60) this.film = this.regista = null
    }
  }
  /** La pista finisce: il primo sceglie, gli altri gli vanno dietro. */
  segue(n, scelte) { if (n === this.capo) { const v = uno(scelte); this.svolta = { da: n.qi, ...v }; return v } return this.svolta?.da === n.qi ? this.svolta : (this.svolta = { da: n.qi, ...uno(scelte) }) }
}

export class Gruppi {
  /** Uno aspettava, l'altro si è fermato da lui: si salutano, due parole, e scendono insieme. */
  incontra(a, b) { if (!a.vivo || a.gruppo || b.gruppo || a.stato !== 'fermo') return; a.aspettaTe = false; const g = new Compagnia(this, a.liv === b.liv && Math.random() < 0.4 ? 'coppia' : 'amici', [a, b]); g.stato = 'sosta'; g.posto = null; g.scade = 1e9; g.t = 0; a.fai = b.fai = 'chiacchiera'; a.voglia = b.voglia = null; g.visto = true; this.lista.push(g); if (this.G.mente.dice(b, 'eccoti', 2)) g.battute = null; this.G.mente.fa(a, 'saluta', 1.6) }
  constructor(G) { this.G = G; this.lista = []; this.attesa = 0; this.tic = 0 }
  liberi() { return this.G.lista.filter((n) => n.ruolo === 'gruppo' && !n.vivo && n.attivo) }
  inLezione() { return this.lista.filter(g => g.stato === 'va' && g.lezione?.attiva).length }
  scegli() {
    const L = this.liberi(), bimbi = L.filter((n) => n.bimbo && !n.tavola), grandi = L.filter((n) => !n.bimbo), prendi = (l, q) => { const o = []; while (o.length < q && l.length) o.push(l.splice(Math.random() * l.length | 0, 1)[0]); return o }
    const c = Math.random(), sci = grandi.filter(n => !n.tavola)
    // La prima famiglia non dipende dal sorteggio. Se non c'è una pista
    // adatta, lascia passare un altro gruppo prima di riprovare.
    const cerca = !this.senzaPista && this.inLezione() < Math.ceil(AFFOLLA.gruppi / 5)
    this.senzaPista = false
    if (bimbi.length && sci.length && (cerca || c < .34)) {
      const mamma = sci.filter(n => n.donna), papa = sci.filter(n => !n.donna)
      const guida = mamma.length && papa.length ? uno(Math.random() < .5 ? mamma : papa) : uno(sci)
      const figli = prendi(bimbi, Math.random() < .28 ? 2 : 1)
      const altro = guida.donna ? papa : mamma
      if (altro.length && Math.random() < .58) figli.push(uno(altro))
      return ['famiglia', [guida, ...figli]]
    }
    if (c < 0.58 && grandi.length > 1) return ['coppia', prendi(grandi, 2)]; if (grandi.length > 2) return ['amici', prendi(grandi, 3 + (Math.random() * 2.4 | 0))]
    return grandi.length > 1 ? ['coppia', prendi(grandi, 2)] : null
  }
  /** Un gruppo nuovo, che scende o già fermo a chiacchierare, sempre fuori vista. */
  nasce(d, primo) {
    const G = this.G, T = this.scegli(); if (!T) return false; const [tipo, membri] = T
    const famiglia = tipo === 'famiglia'
    if ((!famiglia || this.inLezione() >= Math.ceil(AFFOLLA.gruppi / 5)) && G.posti.length && Math.random() < (primo ? 0.45 : 0.4)) {
      const fx = Math.sin(d.rotta), fz = -Math.cos(d.rotta), R = G.quanta.raggio, L = G.posti.filter((p) => { if (p.preso) return false; const dx = p.x - d.x, dz = p.z - d.z, l = Math.hypot(dx, dz); return l > (primo ? 20 : 40) && l < R && (dx * fx + dz * fz > 0 || primo) && !this.lista.some((g) => { const q = g.posto ?? g.meta ?? g.capo; return q && Math.hypot(q.x - p.x, q.z - p.z) < 45 }) && G.quanta.adatto(famiglia ? 0 : 1, p.q) })
      for (let k = 0; k < 5 && L.length; k++) { const p = sosta(L); L.splice(L.indexOf(p), 1); if (primo || !G.quanta.vede(d, p.x, p.z)) return this.siedono(d, primo, p, tipo, membri) }
    }
    const p = G.quanta.punto(d, { primo, veloce: false, vista: [0, -22], va: (p) => p.s > 34 && (!famiglia || G.percorsi[p.q].lunga - p.s > 90) && G.quanta.adatto(famiglia ? 0 : 1, p.q) && !this.lista.some((g) => g.capo && Math.hypot(g.capo.x - p.x, g.capo.z - p.z) < 34) }); if (!p) { this.senzaPista = famiglia; return false }
    const c = membri[0]; if (!G.semina(c, d, d.rotta, primo, { q: p.q, s: p.s })) return false; const g = new Compagnia(this, tipo, membri); g.linea(c); const nati = [c]
    if (famiglia) {
      c.scarto = c.linea; c.vc = c.v
      const [x, z, tx, tz] = G.dove(c, c.s)
      c.x = x; c.z = z; c.yaw = Math.atan2(tx, tz)
    }
    for (const n of membri.slice(1)) { const s = c.s - n.dietro; if (s > 2 && G.semina(n, d, d.rotta, primo, { q: p.q, s, stretto: true })) { n.gruppo = g; g.linea(n); n.scarto = n.linea; n.vc = c.vc; let o = G.dove(n, n.s); if (!primo && G.quanta.vede(d, o[0], o[1])) { n.scarto = c.scarto; o = G.dove(n, n.s) } n.x = o[0]; n.z = o[1]; if (famiglia) n.yaw = Math.atan2(o[2], o[3]); nati.push(n) } else n.gruppo = null }
    if ((famiglia && (nati.length !== membri.length || nati.some(n => G.lista.some(o =>
      o.vivo && o !== n && Math.hypot(n.x - o.x, n.z - o.z) < 2.2)))) ||
      (!primo && nati.some((n) => G.quanta.vede(d, n.x, n.z)))) { for (const n of nati) G.spegni(n); return false }
    g.membri = nati; c.gruppo = g; this.lista.push(g); return true
  }
  /** Fermi in un posto: in fila lungo il bordo, un po' sfalsati, voltati verso la pista e verso i compagni. */
  siedono(d, primo, P, tipo, membri) {
    const G = this.G, g = new Compagnia(this, tipo, membri), nati = []; membri.forEach((n, k) => {
      const s = P.s - 1.85 * k, lat = P.lat - P.lato * (k % 2) * 0.55; if (!G.semina(n, d, d.rotta, primo, { q: P.q, s, stretto: true })) { n.gruppo = null; return }
      const o = n.q.qui(s, []), x = o[0] + o[3] * lat, z = o[1] - o[2] * lat, yaw = n.tavola ? Math.atan2(o[2], o[3]) : Math.atan2(-o[3] * P.lato, o[2] * P.lato)
      n.gruppo = g; g.linea(n); G.fermati(n, x, z, yaw, tipo === 'amici' && k === 2 && Math.random() < 0.35 ? uno(['seduto', 'allaccia', 'riposa']) : 'chiacchiera'); Object.assign(n, { posto: { ...P, s, lat, preso: n }, blend: 1, latoPosto: lat, scarto: 0, lato: P.lato, testa: (k ? 1 : -1) * P.lato }); nati.push(n)
    })
    if (nati.length < 2 || (g.lezione && nati.length !== membri.length) || (!primo && nati.some((n) => G.quanta.vede(d, n.x, n.z)))) { for (const n of nati) G.spegni(n); return false } g.membri = nati; g.posto = P; P.preso = g; g.stato = 'sosta'; g.scade = fra(12, 40); this.lista.push(g); return true
  }
  passo(dt, d, primo) {
    const G = this.G; if (!primo && (this.tic += dt) < 0.25) return; const h = primo ? 0 : this.tic; this.tic = 0; const P = G.lista.filter((n) => n.ruolo === 'gruppo'); P.forEach((n, k) => { n.attivo = k < AFFOLLA.compagnia })
    for (const n of P) if (n.vivo && !n.gruppo && !n.azione && (!n.attivo || Math.hypot(n.x - d.x, n.z - d.z) > 110 || n.finito) && Math.hypot(n.x - d.x, n.z - d.z) > 12 && !G.quanta.vede(d, n.x, n.z)) G.spegni(n) // chi ha perso i suoi
    const R = G.quanta.raggio + 45, fx = Math.sin(d.rotta), fz = -Math.cos(d.rotta)
    this.lista = this.lista.filter((g) => {
      const via = g.membri.length && !g.membri.some((n) => n.azione) && g.membri.every((n) => { const dx = n.x - d.x, dz = n.z - d.z, l = Math.hypot(dx, dz); return l > R || ((l > 105 && dx * fx + dz * fz < 0 || (n.finito && l > 12 && n.t > 4)) && !G.quanta.vede(d, n.x, n.z)) }); if (via) for (const n of g.membri) G.spegni(n)
      return g.aggiorna(h, d)
    })
    if (!G.fermiPronti && G.soste) return; let prove = primo ? 60 : 1; if (!primo && (this.attesa -= h) > 0) return; this.attesa = 0.7
    while (this.lista.reduce((a, g) => a + (g.tipo !== 'pattuglia'), 0) < Math.round(AFFOLLA.gruppi * (G.quanta?.adesso ?? 1)) && prove-- > 0) this.nasce(d, primo)
  }
}
