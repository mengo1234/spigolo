// La giornata del paese: che ora è, chi fa che cosa, dove. Al mattino si spala, si mette fuori la lavagna e arriva il pane; a pranzo chi lavora stacca e chi scia
// va a mangiare; la sera si scopa, si ritira la lavagna e si torna a casa. E ogni tanto succede qualcosa fra due persone che si capisce senza parole:
// una lite che finisce, un guanto perso, due che si ritrovano. Nessuno in più: sono le stesse persone di prima, con qualcosa da fare.
import { AZIONI, B, conserte, liscio } from './movimenti.js'
import { inPaese, mestiere, scorre, giorno } from './orari.js'
import { appoggia, braccio, caso, cavo, cosaDi, frac, lerp, onda } from './mestieri.js'
import * as THREE from 'three'

const VUOTO = {}, V = new THREE.Vector3(), gira = (a) => Math.atan2(Math.sin(a), Math.cos(a)), uno = (l) => l[Math.floor(Math.random() * l.length)], fra = (a, b) => a + (b - a) * Math.random()
/** Le parti della giornata. Il gioco comincia alle dieci: di mattina c'è ancora da fare. */
export const fase = (h) => (h < 5 || h >= 20 ? 'notte' : h < 11.4 ? 'mattina' : h < 14 ? 'pranzo' : h < 15.6 ? 'pomeriggio' : 'sera')
/** Chi ha un mestiere, per posto in CHI (gente-paese.js): gli altri tengono il loro ruolo e cambiano solo l'orario. I primi ci sono anche sul telefono. */
export const LAVORO = { 5: 'spalatore', 7: 'amici', 13: 'oste', 33: 'garzone' }
/** Quello che ognuno può avere in mano, da montare insieme a lui. */
export const ARNESI = { spalatore: ['pala', 'nevepala', 'scopa', 'guantosolo'], oste: ['lavagnachiusa', 'panepieno', 'panevuoto', 'scopa', 'guantosolo'], garzone: ['panepieno', 'panevuoto', 'pala', 'nevepala', 'scopa'], passeggia: ['guantosolo'] }

export class Giornata {
  constructor(G) { this.G = G; this.zone = {}; this.lavagna = null; this.scena = null; this.storia = null; this.prossima = 14; this.fatte = {}; this.ultima = '' }
  get h() { return this.G.mondo.cielo?.h ?? 10 }
  get ora() { return fase(this.h) }
  /** I posti, cercati sulla pianta vera: dove finisce il piazzale e comincia la neve, e un muro per la lavagna. Coordinate del mondo. */
  prepara() {
    const P = this.G.P, giu = (x, z, r) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (P.tipo(x + a, z + b) === 0) return false; return true }
    const cerca = (x, z, buono, r = 14) => { let m = 1e9, o = null; for (let a = -r; a <= r; a++) for (let b = -5; b <= 5; b++) if (Math.hypot(a, b) < m && buono(x + a, z + b)) { m = Math.hypot(a, b); o = [x + a, z + b] } return o }
    const orlo = (n, x, z, verso, su) => { const q = cerca(x, z, (a, b) => { for (let i = 0; i <= 6; i++) { const u = a + i * verso; if (P.tipo(u, b) !== 5 || P.tipo(u, b + su) !== 1 || !giu(u, b, 0)) return false } return true }); if (q) this.zone[n] = { x: q[0], z: q[1], giro: verso * Math.PI / 2, lungo: 6.2, lato: verso * su > 0 ? -1 : 1, su, fatto: 0, mucchi: [0, 1, 2].map((i) => ({ x: q[0] + verso * (1.2 + i * 2), z: q[1] + su * 1.25, k: 0 })) } }
    orlo('nord', 263, -1341, 1, 1); orlo('sud', 238, -1345, -1, -1)
    const l = cerca(239, -1343, (a, b) => P.tipo(a, b) === 5 && giu(a, b, 1), 6) ?? [239, -1343] /* di fianco alla porta della sala, fuori da dove si sale e si scende; non sul cortile dello Stub'n, che è più alto della pianta e mangia i piedi */, q = cerca(275, -1343, (a, b) => P.tipo(a, b) === 5 && giu(a, b, 2), 12) ?? [272, -1343]; this.lavagna = { mx: l[0], mz: l[1], giro: Math.PI + 0.25, fuori: false, apre: 1, storta: 0 }
    const m = { lavagna: [l[0] - 0.1, l[1] - 0.75], legge: [l[0] + 0.3, l[1] - 1.25], fianco: [l[0] + (P.tipo(l[0] - 1.05, l[1] - 0.2) === 5 ? -1 : 1) * 0.98, l[1] - 0.12], angolo: q }; for (const n in this.zone) m[n] = [this.zone[n].x - Math.sign(this.zone[n].giro) * 0.4, this.zone[n].z]; return m
  }
  /** Le persone sono appena nate: le coordinate passano al gruppo, e la giornata riprende da dove l'ora dice. */
  nasce() {
    const G = this.G, h = this.h, L = this.lavagna; L.x = L.mx - G.ox; L.z = L.mz - G.oz; L.fuori = h > 11.4 && h < 17; L.apre = 1; for (const z of Object.values(this.zone)) { z.a = [z.x - G.ox, z.z - G.oz]; if (z.fatto === 0 && h > 11.4) { z.fatto = 1; for (const q of z.mucchi) q.k = 0.7 + 0.3 * caso(q.x) } }
    this.storia = this.guantoVisto = null; this.prossima = Math.min(this.prossima, 14); this.togli()
  }
  togli() { if (this.oggetti) for (const q of this.oggetti) q.capo.cose.lascia(q.h); this.oggetti = null }

  // ───────── Chi c'è a quest'ora
  /** Il posto di p fra quelli che fanno la stessa cosa, da 0 a 1, diverso ogni giorno: chi ha il numero basso arriva per primo e va via per ultimo. */
  turno(p) {
    const g = p.gruppo, n = giorno(); if (this.turni?.g !== g || this.turni.n !== n) { const T = (this.turni = { g, n, di: new Map() }), per = {}; for (const q of g.gente) if (q.d.capo === undefined) (per[mestiere(q.d.ruolo)] ??= []).push(q); for (const L of Object.values(per)) L.sort((a, b) => caso(a.seme + n * 7.3) - caso(b.seme + n * 7.3)).forEach((q, i) => T.di.set(q, (i + 0.5) / L.length)) }
    return this.turni.di.get(p) ?? 0
  }
  /** È la sua ora? Chi accompagna segue chi accompagna. Chi è fuori resta finché manca poco: niente avanti e indietro sul confine. */
  tocca(p, fuori = false) { return this.turno(p) < inPaese(p.d.ruolo, this.h, this.G.mondo.cielo?.nome) + (fuori ? 0.04 : 0) }
  /** A casa finché non è la sua ora: il tempo da aspettare si rilegge ogni volta. */
  casa(p, da = 'bordo', dopo = 0) { const G = this; return { k: 'assente', da, get t() { return G.tocca(p) ? dopo : Infinity } } }
  /** Chi ha finito la giornata e non è sotto gli occhi di nessuno è già a casa (l'ora può saltare: si dorme, si aspetta al banco). Ogni due secondi. */
  rincasa(dt) {
    if ((this.conta = (this.conta ?? 0) - dt) > 0) return; this.conta = 2; const G = this.G
    for (const p of G.gruppo.gente) { if (p.d.capo !== undefined || !p.m.piano || p.rif.stato !== 'festa' || p.allarme || p.m.storia || p.m.auto || p.m.riparo || this.tocca(p, true)) continue; const c = p.corpo; if (!G.nascosto(c.x + G.ox, c.z + G.oz)) continue; if (p.m.piano[p.m.n]?.k === 'bus') { const b = G.pulmino(); if (b) b.trattieni = false } p.m.sp = undefined; p.m.piano = [this.casa(p, 'bordo', fra(2, 20))]; p.m.n = 0; p.m.via = p.m.vuole = null; p.m.porta = null; G.sparisce(p) }
  }

  // ───────── Che cosa c'è da fare a quest'ora
  piano(p) {
    if (!this.tocca(p, !!p.m.piano)) return this.saluta(p)
    return this.compiti(p)
  }
  /** Si va a casa: a piedi o col pulmino, chi è appena nato c'è già. */
  saluta(p) {
    const casa = this.casa(p, 'bordo', fra(2, 25)); if (!p.m.piano) return [casa]
    const c = p.corpo, G = this.G, bordo = caso(p.seme) < 0.5 ? 'ovest' : 'est', [x, z] = G.mete[bordo]; if (Math.hypot(c.x + G.ox - x, c.z + G.oz - z) < 6) return [{ k: 'sta', t: fra(6, 12) }, casa] // è già sul bordo ma lo si guarda: aspetta lì
    return p.d.ruolo !== 'oste' && this.h < 20.5 && this.h > 7 && caso(p.seme + 3) < 0.4 ? [{ k: 'vai', a: 'fermata', largo: 2.2 }, { k: 'bus' }, casa] : [{ k: 'vai', a: bordo }, casa]
  }
  compiti(p) {
    const r = p.d.ruolo, o = this.ora, via = { k: 'assente' }, a = (n, piu) => ({ k: 'vai', a: n, ...piu }), sta = (t, fa) => ({ k: 'sta', t, fa }), dentro = (t, porta = null) => [a('sala'), { ...via, da: 'sala', t, porta }]
    if (r === 'spalatore') {
      if (o === 'mattina') { const z = ['nord', 'sud'].find((n) => this.zone[n] && this.zone[n].fatto < 1); if (z) return [{ k: 'arnese', che: 'pala' }, a(z), { k: 'spala', zona: z, t: 240 }, a('piazza'), sta(fra(3, 6))]; return [{ k: 'arnese', che: null }, ...dentro(8, 'scopa'), a('cassa'), { k: 'scopa', t: fra(35, 55), verso: Math.PI / 2 }] }
      if (o === 'pranzo') return [...dentro(fra(25, 45)), a('lavagna'), { k: 'stiracchia', t: 5 }, a(uno(['piazza', 'fermata'])), sta(fra(10, 20))]
      if (o === 'pomeriggio') return [...dentro(6, 'scopa'), a('cassa'), { k: 'scopa', t: fra(45, 70), verso: -Math.PI / 2 }, ...dentro(fra(12, 25))]
      return [...dentro(6, 'scopa'), a('lavagna'), { k: 'scopa', t: fra(30, 45), verso: Math.PI / 2, lungo: 3 }, ...dentro(8), a('fermata', { largo: 2 }), { k: 'stiracchia', t: 5 }, { k: 'bus' }, { ...via, da: 'bus', t: fra(60, 120) }]
    }
    if (r === 'oste' || r === 'garzone') {
      const pane = [a('fermata', { largo: 1.2 }), { k: 'prendePane' }, a('sala'), { k: 'posaCassa' }, { ...via, da: 'sala', t: 9, porta: 'panevuoto' }, a('fermata', { largo: 1.2 }), { k: 'arnese', che: null }]
      if (r === 'oste' && o !== 'sera' && o !== 'notte' && !this.lavagna.fuori) return [...dentro(3, 'lavagnachiusa'), a('lavagna'), { k: 'mettiLavagna' }, sta(3), ...(o === 'mattina' ? pane : [])]
      if (o === 'mattina') return r === 'oste' ? [...pane, a('piazza'), sta(fra(4, 9)), ...dentro(fra(10, 20))] : [...pane, a('lavagna'), { k: 'stiracchia', t: 4.5 }]
      if (o === 'pranzo') return r === 'oste' ? [...dentro(fra(8, 16)), a('fianco'), { k: 'invita', t: fra(22, 40) }] : [...dentro(fra(14, 26), 'panevuoto'), a('fermata', { largo: 1.2 }), { k: 'arnese', che: null }, { k: 'stiracchia', t: 4.5 }]
      if (o === 'pomeriggio') return [...dentro(r === 'oste' ? 7 : 24, 'scopa'), a(r === 'oste' ? 'lavagna' : 'piazza'), { k: 'scopa', t: fra(25, 40), verso: Math.PI / 2, lungo: 3 }, ...dentro(fra(20, 35)), a('piazza'), sta(fra(8, 14))]
      return [...(r === 'oste' && this.lavagna.fuori ? [a('lavagna'), { k: 'togliLavagna' }, a('sala'), { ...via, da: 'sala', t: 7 }] : []), a('piazza', { largo: 2.4 }), { k: 'stiracchia', t: 5.5 }, a(uno(['ovest', 'est'])), { ...via, da: 'bordo', t: fra(60, 120) }]
    }
    if (r === 'amici') return [uno([a('angolo', { largo: 4.4 }), a('angolo', { largo: 4.4 }), a('lavagna', { largo: 2.4 }), a('parco', { largo: 2.4 })]), sta(fra(35, 70), 'parla'), a(o === 'pranzo' ? 'sala' : uno(['fermata', 'ovest'])), ...(o === 'pranzo' ? [{ ...via, da: 'sala', t: fra(25, 50) }] : [sta(fra(20, 40), 'parla')])]
    if (r === 'passeggia' && (o === 'mattina' || o === 'pomeriggio')) { // ognuno ha la sua commissione, una diversa per volta
      const n = (p.m.giri = (p.m.giri ?? Math.floor(4 * caso(p.seme))) + 1) % 4, bordo = uno(['ovest', 'est'])
      if (n === 0) return [...dentro(fra(20, 45)), a('legge'), { k: 'legge', t: 8 }, a(bordo), { ...via, da: 'bordo', t: fra(8, 30) }] // il caffè, poi guarda che cosa c'è da mangiare
      if (n === 1) return [a('scala', { largo: 3.2 }), sta(fra(14, 28)), { k: 'stiracchia', t: 4 }, a('piazza', { largo: 2.4 }), sta(fra(5, 12), 'parla')] // aspetta qualcuno che scende
      if (n === 2) return [a('fermata', { largo: 2.2 }), { k: 'bus' }, { ...via, da: 'bus', t: fra(30, 70) }, ...dentro(fra(8, 16))] // giù in valle a fare la spesa e ritorno
      return null // due passi
    }
    if (r === 'passeggia') return o === 'pranzo' ? [a('legge'), { k: 'legge', t: 8 }, ...dentro(fra(30, 60)), { k: 'stiracchia', t: 4 }, a(uno(['ovest', 'est'])), sta(fra(4, 9))] : o === 'sera' ? [a(uno(['piazza', 'legge'])), sta(fra(6, 14), 'parla'), a(uno(['ovest', 'est'])), { ...via, da: 'bordo', t: fra(20, 60) }] : null
    // chi scia: la mattina si sale, a pranzo qualcuno entra a mangiare, la sera si scende, ci si stira e si va via. Dopo le quattro non si compra più niente.
    const sale = [a('cassa'), { k: 'fila' }, a('scala'), { k: 'scala', su: true }], scende = (t) => [{ ...via, da: 'scala', t }, { k: 'scala', su: false }], casa = p.d.ruolo === 'auto' ? [a('auto'), { k: 'sale' }] : uno([[a('fermata', { largo: 2.2 }), { k: 'bus' }, { ...via, da: 'bus', t: fra(10, 30) }], [a(uno(['ovest', 'est'])), { ...via, da: 'bordo', t: fra(10, 30) }]])
    if (r === 'parla' || r === 'con') return null
    if (o === 'sera' || o === 'notte') return [...scende(fra(4, 40)), a(uno(['piazza', 'angolo']), { largo: 3.4 }), { k: 'stiracchia', t: fra(4, 6) }, sta(fra(5, 14)), ...casa]
    if (o === 'pranzo' && r !== 'auto' && Math.random() < 0.6) return [...scende(fra(6, 25)), a('legge'), { k: 'legge', t: 8 }, ...dentro(fra(35, 70)), a('scala'), { k: 'scala', su: true }]
    void sale; return null // la mattina e il pomeriggio vanno bene com'erano
  }
  /** Davanti alla lavagna si legge in tre, a ventaglio: chi non trova posto tira dritto. */
  leggio(p) { const L = this.lavagna; if (!L?.fuori) return null; for (const k of [1, 0, 2]) { if (this.G.gruppo.gente.some((o) => o !== p && o.rif.stato === 'festa' && o.m.leggo === k && ((s) => s?.k === 'legge' || s?.a === 'legge')(o.m.piano?.[o.m.n]))) continue; p.m.leggo = k; const a = L.giro + (k - 1) * 0.66; return [L.mx + Math.sin(a) * 1.35, L.mz + Math.cos(a) * 1.35] } return null }
  /** Dentro a mangiare finisce da una porta, fuori si torna con quello che serve. */
  arnese(p, s) { p.m.porta = s.che; this.G.avanti(p) }
  /** L'oste a mezzogiorno sulla porta: mani sui fianchi, chi passa lo invita con la mano. */
  invita(p, s, dt) {
    const c = p.corpo, m = p.m, g = p.gruppo; c.vx = c.vz = 0; AZIONI.sta(c, p.t, VUOTO); let chi = null, d0 = 6.5; for (const q of g.gente) if (q !== p && q.rif.stato === 'festa' && (q.m.v ?? 0) > 0.3) { const d = Math.hypot(q.corpo.x - c.x, q.corpo.z - c.z); if (d < d0) { d0 = d; chi = q } }
    m.chiama = (m.chiama ?? 0) + (chi ? 1 : -1) * dt * 1.6; m.chiama = Math.max(0, Math.min(1, m.chiama)); if (chi && chi !== m.invitato && m.chiama < 0.25) { m.invitato = chi; m.inviti = (m.inviti ?? Math.floor(3 * Math.random())) + 1 } if (chi) m.verso = Math.atan2(chi.corpo.x - c.x, chi.corpo.z - c.z); c.giro += gira((m.verso ?? Math.PI) - c.giro) * Math.min(1, dt * 1.8)
    for (const i of [0, 1]) braccio(c, i, 1, [(i ? -1 : 1) * 0.215, 1.00, 0.02], [(i ? 1 : -1) * 0.5, -0.75, 0.3], [i ? 1 : -1, 0, 0.3], 0.3, [1, 0.05, -0.55]); const k = liscio(0.1, 0.9, m.chiama), modo = (m.inviti ?? 0) % 3, u = 0.5 + 0.5 * Math.sin(p.t * 4.6 + 1.3 * Math.sin(p.t * 0.9)) // a chi fa segno di venire, a chi mostra la lavagna, a chi spalanca le braccia
    if (modo === 1) { const L = this.lavagna, e = c.locale({ x: 0, y: 0, z: 0 }, L.x, c.y + 0.9, L.z), l = Math.hypot(e.x, e.z) || 1; braccio(c, e.x > 0 ? 0 : 1, k, [e.x / l * 0.5, 1.10 + 0.05 * u, Math.max(0.12, e.z / l * 0.5)], [e.x / l, -0.25, Math.max(0.1, e.z / l)], [0, 0.8, 0.5], 0.1, [1, -0.8, 0]); c.T[B.tz] += 7 * k } else if (modo === 2) { for (const i of [0, 1]) braccio(c, i, k, [(i ? -1 : 1) * (0.46 + 0.05 * u), 1.16 + 0.05 * u, 0.24], [(i ? -1 : 1) * 0.75, 0.3, 0.6], [0, 0.6, 0.8], 0.08, [1, -0.8, -0.2]); c.T[B.sx] -= 4 * k } else braccio(c, 1, k, [-0.30 + 0.10 * u, 1.20 + 0.06 * u, 0.30 - 0.10 * u], [-0.35 + 0.6 * u, 0.35, 0.8], [0.4, 0.6, -0.5], 0.15, [1, -0.8, 0]); if (chi) { c.guarda(chi.corpo.x, chi.corpo.y + 1.55, chi.corpo.z, 0.9 * k); c.T[B.sorriso] = 0.9 * k; c.T[B.bocca] = 0.3 * k * Math.abs(Math.sin(p.t * 6)) } if (m.f > s.t) this.G.avanti(p)
  }

  // ───────── Le cose ferme: la lavagna, i mucchi, la neve ancora da spalare
  passo(eng, dt) {
    scorre(this.h); this.rincasa(dt)
    const G = this.G, g = G.gruppo, L = this.lavagna; if (!L) return; if (!this.oggetti) this.oggetti = []; const o = this.oggetti, prendi = (n, tipo) => { let q = o.find((q) => q.n === n); if (!q) { const h = eng.cose.prendi(tipo); if (!h) return null; o.push(q = { n, h, capo: eng }) } return q.h }, E = g.eroe, lontana = (x, z) => Math.hypot(x - E.x, z - E.z) > 120, y = (x, z) => G.quota(x + G.ox, z + G.oz) - G.oy
    { const h = prendi('lavagna', 'lavagna'); if (h) { if (!L.fuori || lontana(L.x, L.z)) eng.cose.nascondi(h); else appoggia(eng, g, h, L.x, L.y ??= y(L.x, L.z), L.z, L.giro + L.storta, 0, 0, [1, 1, 0.12 + 0.88 * L.apre]) } }
    for (const n in this.zone) { const z = this.zone[n], fuori = lontana(...z.a), s = Math.sin(z.giro); if (fuori && this.ora === 'mattina' && z.fatto >= 1 && this.h < 8) { z.fatto = 0; for (const q of z.mucchi) q.k = 0 }
      const h = z.fatto < 1 || z.era ? prendi('fresca' + n, 'nevefresca') : null, resta = z.lungo * (1 - z.fatto); if (h) { if (resta < 0.08 || fuori) { eng.cose.nascondi(h); z.era = false } else { z.era = true; const x = z.a[0] + s * z.fatto * z.lungo; appoggia(eng, g, h, x, z.y ??= y(...z.a), z.a[1], z.giro, 0, 0, [1, 1, resta]) } }
      z.mucchi.forEach((q, i) => { if (q.k < 0.02) return; const h = prendi(n + i, 'mucchio'); if (!h) return; if (fuori) return eng.cose.nascondi(h); q.v = (q.v ?? q.k) + (q.k - (q.v ?? q.k)) * Math.min(1, dt * 3); const x = q.x - G.ox, w = q.z - G.oz; appoggia(eng, g, h, x, q.y ??= y(x, w) - 0.02, w, i * 2.1, 0, 0, [0.35 + 0.72 * q.v, 0.12 + 0.88 * q.v, 0.35 + 0.72 * q.v]) }) }
    if (L.fuori) for (const p of g.gente) { if (p.rif.stato === 'via' || ['mettiLavagna', 'togliLavagna'].includes(p.m.piano?.[p.m.n]?.k)) continue; const c = p.corpo, dx = c.x - L.x, dz = c.z - L.z, d = Math.hypot(dx, dz); if (d < 0.55) { const k = Math.min(0.55 - d, 1.5 * dt) / (d || 1); c.x += dx * k + dz * k * 0.6; c.z += dz * k - dx * k * 0.6 } } // la lavagna non si attraversa: le si gira attorno
    this.guantoPerso(eng, dt); this.regia(dt)
  }

  // ───────── Qualcuno si accorge che lo stai guardando
  /** Fermo a guardare qualcuno da vicino: dopo un po' smette, ti guarda, fa un cenno; se insisti si spazientisce e ti volta le spalle. Torna vero se in questo istante bada a te. */
  nota(p, dt) {
    const c = p.corpo, m = p.m, E = p.gruppo.eroe, dx = E.x - c.x, dz = E.z - c.z, d = Math.hypot(dx, dz), G = (m.occhi ??= { t: 0, volte: 0, ora: 0, fino: 0 }); G.v = (G.v ?? 0) + (Math.hypot(E.x - (G.x ?? E.x), E.z - (G.z ?? E.z)) / Math.max(dt, 1e-3) - (G.v ?? 0)) * Math.min(1, dt * 4); G.x = E.x; G.z = E.z
    const guarda = d > 1.1 && d < 8 && G.v < 0.35; if (guarda) G.t += dt; else { G.t = Math.max(0, G.t - dt * 0.5); if (d > 14 && G.t <= 0) G.volte = 0 } const attesa = [7, 13, 16][Math.min(2, G.volte)] * (0.75 + 0.5 * caso(p.seme))
    if (G.ora <= 0) { if (G.t < attesa || this.storia?.chi.includes(p)) return false; G.t = 0; G.volte++; G.ora = G.dura = G.volte < 3 ? 4.2 : 3.4; G.giro = c.giro }
    G.ora -= dt; const f = G.dura - G.ora, k = onda(0.05, 0.6, G.dura - 0.6, G.dura, f), T = c.T; c.vx = c.vz = 0; m.v = 0; AZIONI.sta(c, p.t, VUOTO); const a = Math.atan2(dx, dz), basta = G.volte > 2; const verso = basta && f > 1.6 ? a + Math.PI * 0.8 : a + (Math.abs(gira(a - G.giro)) < 0.9 ? 0.3 * Math.sign(gira(G.giro - a)) : 0); c.giro += gira(verso - c.giro) * Math.min(1, dt * 2.6)
    if (!(basta && f > 1.6)) c.guarda(E.x, E.y + 1.5, E.z, k); if (G.volte === 1) { T[B.tx] -= 13 * onda(1.1, 1.35, 1.45, 1.8, f); T[B.sorriso] = 0.75 * k } // il mento su: salve
    else if (G.volte === 2) { const w = onda(1.0, 1.5, 2.8, 3.4, f); if (!m.porta) braccio(c, 0, w, [0.34, 1.10, 0.30], [0.5, 0.1, 0.8], [0, 1, 0.1], 0.1, [1, -0.8, -0.2]); T[B.spL] += 13 * w; T[B.spR] += 13 * w; T[B.tz] += 9 * w; T[B.stupore] = 0.6 * w } // allora?
    else { T[B.broncio] = 0.9 * k; T[B.ty] += 20 * Math.sin(f * 9) * onda(0.7, 0.9, 1.5, 1.7, f) } // scuote la testa e si volta
    m.riprende = 0.8; return true
  }

  // ───────── Le piccole storie
  libero(p) { const m = p.m, k = m.piano?.[m.n]?.k; return p.rif.stato === 'festa' && !p.allarme && !m.riparo && !p.rif.bambino && !p.d.sci && !m.porta && !m.storia && (k === 'vai' || k === 'sta' || k === 'stiracchia') && !(p.corpo.cade || p.corpo.leva) }
  sgombra(a, b) { const G = this.G, P = G.P, n = Math.ceil(Math.hypot(a.x - b.x, a.z - b.z)); for (let i = 0; i <= n; i++) { const k = i / Math.max(1, n), t = P.tipo(lerp(a.x, b.x, k) + G.ox, lerp(a.z, b.z, k) + G.oz); if (t === 0 || t === 2 || t === 3) return false } return true }
  suQualcosa(c) { const t = this.G.P.tipo(c.x + this.G.ox, c.z + this.G.oz); return t === 5 || t === 4 }
  /** Un posto dove fermarsi in due senza che nessuno ci passi in mezzo: lontano da scale, porte e cassa, con largo attorno e nessun altro fermo lì. */
  largo(...chi) {
    const G = this.G, c = chi[0].corpo, x = c.x + G.ox, z = c.z + G.oz; if (x > 245 && x < 257 && z > -1343.8) return false; for (const n of ['scala', 'sala', 'cassa']) { const m = G.mete?.[n]; if (m && Math.hypot(m[0] - x, m[1] - z) < 4.5) return false }
    for (let a = 0; a < 8; a++) if ([0, 2, 3].includes(G.P.tipo(x + Math.sin(a * Math.PI / 4) * 1.8, z + Math.cos(a * Math.PI / 4) * 1.8))) return false
    return !G.gruppo.gente.some((o) => !chi.includes(o) && o.rif.stato === 'festa' && (o.m.v ?? 0) < 0.3 && Math.hypot(o.corpo.x - c.x, o.corpo.z - c.z) < 2.2)
  }
  /** A metà strada fra due c'è una piazza, non un sentiero fra la neve: lì ci si abbraccia, e gli amici restano attorno. */
  spazio(a, b) { const G = this.G, x = (a.x + b.x) / 2 + G.ox, z = (a.z + b.z) / 2 + G.oz; for (let k = 0; k < 8; k++) if (G.P.tipo(x + Math.sin(k * Math.PI / 4) * 1.6, z + Math.cos(k * Math.PI / 4) * 1.6) !== 5) return false; return true }
  /** Una storia per volta, dove può vederla chi gioca, mai la stessa due volte di fila. */
  regia(dt) {
    const g = this.G.gruppo, S = this.storia; if (S) { S.t += dt; if (S.chi.some((p) => p.rif.stato !== 'festa' || p.allarme || p.m.riparo || p.m.storia !== S) || S.t > 75) this.finisce(); return }
    if ((this.prossima -= dt) > 0 || g.calma < 24) return; this.prossima = 1.5; const E = g.eroe, L = g.gente, vicino = (p) => Math.hypot(p.corpo.x - E.x, p.corpo.z - E.z) < 45, compagno = (p) => L.find((q) => q.d.capo === L.indexOf(p) && q.rif.stato === 'festa' && !q.rif.bambino)
    const prove = { lite: () => { for (const p of L) { if (p.d.ruolo !== 'amici' && p.d.ruolo !== 'parla' || !this.libero(p) || p.m.piano[p.m.n].k !== 'sta' || !vicino(p) || p.m.f < 4) continue; const q = compagno(p); if (q && Math.hypot(q.corpo.x - p.corpo.x, q.corpo.z - p.corpo.z) < 1.5 && this.largo(p, q)) return this.comincia('lite', [p, q]) } },
      ritrovo: () => { const F = L.filter((p) => p.d.capo === undefined && this.libero(p) && vicino(p) && this.suQualcosa(p.corpo)); for (const p of F) for (const q of F) { if (p === q || L.indexOf(q) < L.indexOf(p)) continue; const d = Math.hypot(p.corpo.x - q.corpo.x, p.corpo.z - q.corpo.z); if (d > 5 && d < 19 && this.sgombra(p.corpo, q.corpo) && this.largo(p) && this.largo(q) && this.spazio(p.corpo, q.corpo)) return this.comincia('ritrovo', [p, q]) } },
      guanto: () => { for (const p of L) { if (!['passeggia', 'spalatore', 'oste'].includes(p.d.ruolo) || !cosaDi(p, 'guantosolo') || !this.libero(p) || !vicino(p) || p.m.piano[p.m.n].k !== 'vai' || (p.m.v ?? 0) < 0.6 || !this.suQualcosa(p.corpo) || (p.m.via?.length ?? 0) - (p.m.k ?? 0) < 9 || !this.largo(p)) continue; let q = null, m = 16; for (const o of L) { if (o === p || o.d.capo !== undefined || !this.libero(o)) continue; const d = Math.hypot(o.corpo.x - p.corpo.x, o.corpo.z - p.corpo.z); if (d < m && d > 2 && this.sgombra(o.corpo, p.corpo)) { m = d; q = o } } return this.comincia('guanto', q ? [p, q] : [p]) } } }
    for (const n of ['guanto', 'ritrovo', 'lite'].filter((n) => n !== this.ultima && !this.solo || n === this.solo).sort((a, b) => (this.fatte[a] ?? 0) - (this.fatte[b] ?? 0))) if (prove[n]()) return
  }
  comincia(nome, chi) { const S = this.storia = { nome, chi, t: 0, m: {} }; for (const p of chi) { p.m.storia = S; p.m.st = 0; p.m.sf = 0; p.m.v0 = [...(p.m.via ?? [])]; p.m.occhi = null; p.m.vuole = null } this.fatte[nome] = (this.fatte[nome] ?? 0) + 1; this.ultima = nome; return S }
  finisce() { const S = this.storia; if (!S) return; for (const p of S.chi) if (p.m.storia === S) { p.m.storia = null; p.m.via = null; p.m.k = 0; p.m.f = Math.min(p.m.f ?? 0, 3); p.m.orme = null } this.storia = null; this.prossima = 35 + 45 * Math.random() }
  /** Il copione di chi è dentro una storia. */
  recita(p, dt) { const S = p.m.storia; p.m.sf += dt; this[S.nome](S, p, S.chi.indexOf(p), S.chi[1 - S.chi.indexOf(p)], dt); p.corpo.y += Math.max(-3 * dt, Math.min(3 * dt, p.corpo.suolo(p.corpo.x, p.corpo.z) - p.corpo.y)) }
  fermo(p, q, dt, k = 4) { const c = p.corpo; c.vx = c.vz = 0; p.m.v = 0; AZIONI.sta(c, p.t, VUOTO); if (q) c.giro += gira(Math.atan2(q.x - c.x, q.z - c.z) - c.giro) * Math.min(1, dt * k) }
  /** Verso un punto del gruppo, fermandosi a `resta` metri: vero quando c'è. */
  verso(p, x, z, v, resta, dt) {
    const c = p.corpo, m = p.m, dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz) || 1e-6, manca = d - resta; if (manca < 0.02 || manca < 0.12 && (m.v ?? 0) < 0.12) { m.v = 0; return true }
    m.v = (m.v ?? 0) + (Math.min(v, 0.22 + manca * 1.7) - (m.v ?? 0)) * Math.min(1, dt * (m.v > v ? 5 : 2.8)); const k = Math.max(0, Math.cos(gira(Math.atan2(dx, dz) - c.giro))) * m.v, X = c.x + dx / d * k * dt, Z = c.z + dz / d * k * dt; c.giro += gira(Math.atan2(dx, dz) - c.giro) * Math.min(1, dt * 5.5)
    if (this.G.P.tipo(X + this.G.ox, Z + this.G.oz) === 0) { m.v = 0; return true } c.vx = dx / d * k; c.vz = dz / d * k; c.x = X; c.z = Z; if (k > 0.08) AZIONI[k > 2.2 ? 'corre' : 'cammina'](c, p.t, m); else AZIONI.sta(c, p.t, VUOTO); return false // qui non si scansa nessuno: è proprio da lui che si va
  }

  /** La lite: si scaldano a turno, uno si volta e se ne va di tre passi, l'altro lo raggiunge, una mano sulla spalla, si stringono la mano e ridono. */
  lite(S, p, i, q, dt) {
    const c = p.corpo, o = q.corpo, t = S.t, T = c.T, M = S.m, d = Math.hypot(o.x - c.x, o.z - c.z)
    if (t < 13.5) { // a turno: chi parla si sporge e punta il dito, chi ascolta scuote la testa, poi allarga le braccia
      this.fermo(p, o, dt); c.guarda(o.x, o.y + 1.6 * o.k, o.z, 0.9); const n = Math.floor(t / 2.25), u = frac(t / 2.25), mio = n % 2 === i, k = onda(0, 0.16, 0.84, 1, u) * liscio(0, 1.2, t), caldo = 0.45 + 0.55 * liscio(2, 9, t), colpo = Math.abs(Math.sin(t * 5.6)); c.presto = 0.6
      if (mio) { T[B.sx] += 11 * k * caldo; T[B.bz] += 0.04 * k; T[B.bocca] = (0.18 + 0.5 * colpo) * k; T[B.broncio] = 0.9 * k; T[B.tz] += 5 * Math.sin(t * 3.1) * k; if (n % 4 < 2) { braccio(c, 1, k, [-0.13, 1.24 + 0.05 * colpo * caldo, 0.42 + 0.07 * colpo], [0.15, 0.10 - 0.25 * colpo, 1], [0.4, -0.9, 0], 0.62, [1, -0.6, 0.1]); braccio(c, 0, k, [0.235, 1.0, 0.0], [-0.5, -0.75, 0.3], [-1, 0, 0.3], 0.5, [1, 0.1, -0.6]) } else for (const j of [0, 1]) braccio(c, j, k * caldo, [(j ? -1 : 1) * (0.38 + 0.07 * colpo), 1.16 + 0.10 * colpo, 0.26], [(j ? -1 : 1) * 0.7, 0.35, 0.6], [0, 0.9, -0.2], 0.08, [1, -0.8, -0.2]) }
      else { T[B.ty] += 17 * Math.sin(t * 6.5 + i) * k * liscio(3, 6, t); T[B.broncio] = 0.7; T[B.sx] -= 5 * k; if (caso(n + p.seme) > 0.4) conserte(c, k); else T[B.occhi] = 0.35 * k }
    } else if (t < 19) { // il secondo molla un braccio in aria e se ne va; il primo resta lì con le mani che cadono
      if (i) { if (!M.via) { const a = c.giro + Math.PI + 0.35, G = this.G; M.via = [c.x + Math.sin(a) * 3.2, c.z + Math.cos(a) * 3.2]; if (G.P.tipo(M.via[0] + G.ox, M.via[1] + G.oz) === 0 || [2, 3].includes(G.P.tipo(M.via[0] + G.ox, M.via[1] + G.oz))) M.via = [c.x + Math.sin(a) * 1.4, c.z + Math.cos(a) * 1.4] } if (t < 14.4) { this.fermo(p, o, dt); braccio(c, 1, onda(13.5, 13.9, 14.0, 14.5, t), [-0.34, 1.62, 0.18], [-0.4, 0.9, 0.1], [0.2, 0, 1], 0.1, [1, -0.3, 0]) } else if (!M.la && !this.verso(p, ...M.via, 1.25, 0.1, dt)) { T[B.sx] += 5; T[B.tx] += 11 } else { M.la = true; this.fermo(p, null, dt); conserte(c, 1); T[B.tx] += 13; T[B.broncio] = 0.8; T[B.sx] += 5 } }
      else { this.fermo(p, o, dt, 2); c.guarda(o.x, o.y + 1.5, o.z, 0.8); const k = onda(15.0, 15.5, 16.2, 16.9, t); for (const j of [0, 1]) braccio(c, j, k, [(j ? -1 : 1) * 0.36, 1.12, 0.22], [(j ? -1 : 1) * 0.6, 0.1, 0.7], [0, 1, 0], 0.1, [1, -0.8, -0.2]); const g = onda(16.8, 17.5, 18.6, 19, t); T[B.tx] += 22 * g; T[B.spL] -= 4 * g; T[B.spR] -= 4 * g; braccio(c, 1, g, [-0.07, 1.72, -0.07], [0.6, 0.5, -0.5], [0.3, -0.2, 1], 0.4, [1, 0.7, 0.2]) } // si gratta la nuca
    } else if (t < 27.5) { // va da lui, gli mette la mano sulla spalla
      if (!i) { if (!M.qui && d > 0.74 && t < 25) { this.verso(p, o.x, o.z, 1.0, 0.72, dt); M.da = t } else { M.qui ??= t; this.fermo(p, o, dt); c.guarda(o.x, o.y + 1.6 * o.k, o.z, 0.8); const k = onda(0, 0.7, 4.6, 5.4, t - M.qui); o.posa.punto(V, gira(c.giro - o.giro) > 0 ? 'L_UpperArm' : 'R_UpperArm', 0, 0.06, -0.02); const e = c.locale({ x: 0, y: 0, z: 0 }, V.x + o.x - o.posa.x, V.y, V.z + o.z - o.posa.z), l = Math.hypot(e.x, e.z) || 1, r = Math.min(1, 0.60 / l); braccio(c, 1, k, [e.x * r, e.y + 0.05 + 0.018 * Math.max(0, Math.sin((t - M.qui) * 7)) * onda(1, 1.2, 2.4, 2.7, t - M.qui), e.z * r - 0.06], [0.1, -0.15, 1], [0, -1, 0.1], 0.3, [1, -0.5, 0], 1); T[B.bocca] = 0.25 * Math.abs(Math.sin(t * 5)) * k; T[B.tz] += 7 * k } }
      else { const k = M.qui ? liscio(0.8, 2.6, t - M.qui) : 0; this.fermo(p, k > 0.45 ? o : null, dt, 1.6); conserte(c, 1 - k); T[B.broncio] = 0.8 * (1 - k); if (k > 0) c.guarda(o.x, o.y + 1.6 * o.k, o.z, k); T[B.tx] += 13 * (1 - k); T[B.spL] += 12 * onda(1.6, 2, 2.3, 2.9, t - (M.qui ?? t)); T[B.spR] = T[B.spL] } // una spalla su: va bene, dai
    } else if (t < 34) { // la mano, e poi da ridere
      if (d > 0.95 && t < 29) return void (i ? this.fermo(p, o, dt) : this.verso(p, o.x, o.z, 0.8, 0.86, dt)); this.fermo(p, o, dt); c.guarda(o.x, o.y + 1.6 * o.k, o.z, 0.9); stretta(c, o, onda(27.8, 28.6, 30.4, 31.1, t), t); const r = liscio(30, 31, t) * (1 - liscio(33, 34, t)); T[B.sorriso] = liscio(28, 29.5, t); T[B.bocca] = 0.45 * r * Math.abs(Math.sin(t * 7.5)); T[B.sx] += 5 * r * Math.sin(t * 7.5 + i); T[B.tx] -= 7 * r } else this.finisce()
  }

  /** Due che si ritrovano: uno riconosce l'altro da lontano, alza il braccio; l'altro si indica, allarga le braccia; si vanno incontro, si abbracciano, parlano, si salutano. */
  ritrovo(S, p, i, q, dt) {
    const c = p.corpo, o = q.corpo, t = S.t, T = c.T, M = S.m, d = Math.hypot(o.x - c.x, o.z - c.z); c.presto = 0.4
    if (!M.insieme) {
      if (t < 3.0 + 0.9 * i) { if (i && t < 1.9) { if (p.m.v0.length > (p.m.k ?? 0) + 2) this.G.passo(p, p.m.v0, dt); else this.fermo(p, null, dt); return } this.fermo(p, o, dt, 3.5); c.guarda(o.x, o.y + 1.6, o.z, 1)
        if (!i) { const v = onda(0.35, 0.8, 1.3, 1.7, t); braccio(c, 1, v, [-0.06, 1.66, 0.17], [0.95, 0.12, 0.1], [0, -0.9, -0.35], 0.12, [1, 0, 0.1]); T[B.sx] += 6 * v; T[B.tx] += 3 * v; ciao(c, 0, onda(1.6, 2.0, 2.8, 3.2, t), t); T[B.stupore] = 0.8 * onda(1.2, 1.7, 2.3, 3, t) } // mano a visiera, poi il braccio alto
        else { braccio(c, 1, onda(1.95, 2.3, 2.7, 3.1, t), [-0.04, 1.24, 0.17], [0.55, 0, -0.75], [0.4, 0, -0.9], 0.6, [1, -0.6, 0.2]); const w = onda(2.7, 3.2, 3.6, 4.0, t); for (const j of [0, 1]) braccio(c, j, w, [(j ? -1 : 1) * 0.55, 1.38, 0.22], [(j ? -1 : 1) * 0.8, 0.35, 0.5], [0, 0.4, 0.9], 0.05, [1, -0.6, -0.2]); T[B.stupore] = 0.9 * onda(1.9, 2.2, 3, 3.6, t) } T[B.sorriso] = liscio(1.5, 2.6, t); T[B.bocca] = 0.4 * onda(1.7, 2, 2.8, 3.3, t); return }
      if (d > 0.60 && t < 24) { M.la = M.la ?? [(c.x + o.x) / 2, (c.z + o.z) / 2]; this.verso(p, o.x, o.z, i ? 1.75 : 2.05, 0.56, dt); T[B.sorriso] = 1; c.guarda(o.x, o.y + 1.6, o.z, 0.7); const k = liscio(3.4, 1.5, d); for (const j of [0, 1]) braccio(c, j, k, [(j ? -1 : 1) * 0.46, 1.30, 0.34], [(j ? -1 : 1) * 0.35, 0.2, 0.9], [(j ? 1 : -1) * 0.8, 0.1, 0.3], 0.08, [1, -0.5, -0.1]); return } M.insieme = t; if (d > 1.2) return this.finisce()
    }
    const f = t - M.insieme, ab = onda(0, 0.55, 3.1, 3.8, f); this.fermo(p, o, dt, 5); if (f < 3.8) { // stretti: ognuno passa un braccio sopra e uno sotto, si dondola e si dà due pacche
      if (d > 0.36 && f < 1.0) { c.x += (o.x - c.x) / d * 0.13 * dt; c.z += (o.z - c.z) / d * 0.13 * dt } if (f > 2.9 && d < 0.8) { c.x -= (o.x - c.x) / d * 0.17 * dt; c.z -= (o.z - c.z) / d * 0.17 * dt } const pac = Math.max(0, Math.sin(f * 11)) * onda(1.1, 1.3, 2.3, 2.6, f), l = d / c.k
      braccio(c, 1, ab, [-0.10, 1.40, l + 0.13 + 0.04 * pac], [0.75, 0.15, 0.1], [0, 0, -1], 0.18, [1, 0.0, 0.1], 1); braccio(c, 0, ab, [0.10, 1.13, l + 0.12], [-0.85, 0.1, 0.05], [0, 0, -1], 0.18, [1, -0.6, 0.1], 1); T[B.tz] += -13 * ab; T[B.ty] += 24 * ab; T[B.sz] += 3.5 * ab * Math.sin(f * 2.4) * (i ? -1 : 1); T[B.sx] += 5 * ab; T[B.occhi] = 0.85 * ab; T[B.sorriso] = 1; return }
    c.guarda(o.x, o.y + 1.6 * o.k, o.z, 0.85); if (f < 14) { AZIONI.parla(c, p.t, p.m.chiac ??= { bicchiere: -1 }); c.guarda(o.x, o.y + 1.6 * o.k, o.z, 0.8); T[B.sorriso] = 0.85; const k = i ? 0 : onda(4.0, 4.6, 6.4, 7.0, f); braccio(c, 0, k, [0.14, 1.36, Math.min(0.55, d / c.k - 0.04)], [-0.05, 0, 1], [0, -1, 0.1], 0.3, [1, -0.4, 0], 1); return } // le mani sulle spalle: fatti vedere
    if (f < 16) { ciao(c, 1, onda(14, 14.5, 15.4, 16, f), t); T[B.sorriso] = 0.8; return } this.finisce()
  }

  /** Un guanto cade di tasca. Chi lo vede lo raccoglie, chiama, corre dietro e lo ridà; se non lo vede nessuno, chi l'ha perso se ne accorge, si tocca le tasche, torna indietro. */
  guantoPerso(eng, dt) {
    const S = this.storia; if (S?.nome !== 'guanto' || S.m.in === null) { if (this.guantoVisto) { eng.cose.nascondi(this.guantoVisto); this.guantoVisto = null } return } const M = S.m, p = S.chi[0], h = cosaDi(p, 'guantosolo')?.h; if (!h) return; this.guantoVisto = h
    if (M.in === undefined) { const c = p.corpo, a = c.giro; M.in = 'aria'; M.x = c.x - Math.cos(a) * 0.24 - Math.sin(a) * 0.05; M.z = c.z + Math.sin(a) * 0.24 - Math.cos(a) * 0.05; M.y = c.y + 0.86; M.vy = 0; M.g = a; M.suo = c.y } if (M.in === 'aria') { M.vy -= 9.8 * dt; M.y += M.vy * dt; M.g += dt * 3; const y = p.corpo.suolo(M.x, M.z) + 0.03; if (M.y < y) { M.y = y; M.in = 'terra'; M.giu = S.t } appoggia(eng, p.gruppo, h, M.x, M.y, M.z, M.g, M.in === 'aria' ? M.vy * 0.5 : 0.06) } else if (M.in === 'terra') appoggia(eng, p.gruppo, h, M.x, M.y, M.z, M.g, 0.06, 0.1)
    else if (M.in) { const r = M.in, c = r.corpo; if (c.posa.x !== undefined) { cavo(r, 1, eng, V); appoggia(eng, p.gruppo, h, V.x, V.y - 0.05, V.z, c.giro, 1.3) } }
  }
  guanto(S, p, i, q, dt) {
    const c = p.corpo, m = p.m, M = S.m, T = c.T, t = S.t, avanti = () => { if ((m.v0.length - (m.k ?? 0)) > 1) this.G.passo(p, m.v0, dt, p.d.passo * 0.9); else this.fermo(p, null, dt) }
    if (!q) { // nessuno l'ha visto
      if (m.st === 0) { avanti(); const k = onda(5.2, 5.7, 7.4, 8, t); if (k) { for (const j of [0, 1]) braccio(c, j, k, [(j ? -1 : 1) * (0.20 + 0.03 * Math.abs(Math.sin(t * 9))), 0.93, 0.06], [0, -1, 0.1], [j ? 1 : -1, 0, 0], 0.2, [1, 0, -0.7]); T[B.tx] += 20 * k } if (t > 6.4) this.fermo(p, null, dt); if (t > 6.4) for (const j of [0, 1]) braccio(c, j, k, [(j ? -1 : 1) * (0.20 + 0.03 * Math.abs(Math.sin(t * 9))), 0.93, 0.06], [0, -1, 0.1], [j ? 1 : -1, 0, 0], 0.2, [1, 0, -0.7]); if (t > 8) { m.st = 1; m.sf = 0 } return }
      if (m.st === 1) { if (m.sf < 1.8) { this.fermo(p, M, dt, 3); T[B.ty] += 25 * Math.sin(m.sf * 4); T[B.tx] += 12; T[B.stupore] = 0.6; return } if (this.verso(p, M.x, M.z, 1.35, 0.52, dt)) { m.st = 2; m.sf = 0 } else { T[B.tx] += 13; c.guarda(M.x, M.y, M.z, 0.6) } return }
      return this.raccoglie(S, p, dt, () => this.finisce())
    }
    if (!i) { // chi l'ha perso
      if (!M.chiama || t < M.chiama + 0.5) return avanti(); const o = q.corpo, d = Math.hypot(o.x - c.x, o.z - c.z); this.fermo(p, o, dt, 3.5); c.guarda(o.x, o.y + 1.5, o.z, 0.9); if (!M.da) { T[B.stupore] = 0.7 * onda(0.5, 0.9, 2, 3, t - M.chiama); if (d < 5) braccio(c, 1, onda(0.8, 1.3, 2.2, 2.8, t - M.chiama), [-0.04, 1.22, 0.18], [0.55, 0, -0.75], [0.4, 0, -0.9], 0.55, [1, -0.6, 0.2]); return } // io?
      const f = t - M.da; prende(c, o, onda(0.3, 0.9, 1.5, 2.1, f)); T[B.sorriso] = liscio(0.4, 1.4, f); T[B.bocca] = 0.3 * onda(1.4, 1.7, 3.0, 3.4, f) * Math.abs(Math.sin(f * 8)); if (f > 1.15 && M.in === q) M.in = p; if (f > 2.6 && M.in === p) M.in = null; braccio(c, 1, onda(1.7, 2.3, 2.6, 3.0, f), [-0.20, 0.95, 0.08], [0, -1, 0.1], [1, 0, 0], 0.4, [1, 0, -0.7]); braccio(c, 0, onda(2.3, 2.8, 4.0, 4.6, f), [0.02, 1.27, 0.17], [-0.9, 0.2, 0], [0, 0, -1], 0.2, [1, -0.5, 0.1]); T[B.sx] += 9 * onda(2.4, 2.9, 3.4, 4, f); if (f > 5) this.finisce(); return // la mano sul cuore
    }
    const o = q.corpo; if (m.st === 0) { this.fermo(p, t > 0.9 ? M : null, dt, 3); c.guarda(M.x ?? c.x, M.y ?? 0, M.z ?? c.z, liscio(0.5, 1, t)); if (t > 1.7) { m.st = 1; m.sf = 0 } return } // l'ha visto cadere
    if (m.st === 1) { if (this.verso(p, M.x, M.z, 1.6, 0.52, dt)) { m.st = 2; m.sf = 0 } else c.guarda(M.x, M.y, M.z, 0.6); return } if (m.st === 2) return this.raccoglie(S, p, dt, () => { m.st = 3; m.sf = 0 })
    if (m.st === 3) { this.fermo(p, o, dt); c.guarda(o.x, o.y + 1.5, o.z, 0.9); M.chiama ??= t; ciao(c, 1, onda(0, 0.4, 1.3, 1.6, m.sf), t); T[B.bocca] = 0.7 * onda(0.1, 0.3, 0.9, 1.2, m.sf); if (m.sf > 1.3) m.st = 4; return } // ehi!
    if (m.st === 4) { if (!this.verso(p, o.x, o.z, 2.1, 0.84, dt)) { c.guarda(o.x, o.y + 1.5, o.z, 0.7); return } m.st = 5; M.da = t } const f = t - M.da; this.fermo(p, o, dt); c.guarda(o.x, o.y + 1.5, o.z, 0.9); prende(c, o, onda(0, 0.7, 1.3, 1.9, f), 1); T[B.sorriso] = liscio(0.2, 1, f); T[B.tx] += 11 * onda(2.2, 2.4, 2.5, 2.8, f); ciao(c, 0, onda(3.2, 3.7, 4.5, 5, f), t) // prego, di niente
  }
  raccoglie(S, p, dt, poi) {
    const c = p.corpo, M = S.m, f = p.m.sf, T = c.T, giu = onda(0, 0.75, 1.0, 1.75, f); this.fermo(p, M.in === 'terra' ? M : null, dt); T[B.by] = -0.30 * giu; T[B.bz] = -0.13 * giu; T[B.sx] = lerp(T[B.sx], 50, giu); T[B.brx] = 13 * giu; T[B.largo] = 0.09 * giu; const e = c.locale({ x: 0, y: 0, z: 0 }, M.x, M.y, M.z); braccio(c, 1, giu, [Math.max(-0.2, Math.min(0.1, e.x)), 0.13, Math.min(0.55, e.z)], [0, -0.7, 0.7], [0, -0.5, -0.5], 0.5, [1, 0, -0.4], 1); braccio(c, 0, giu, [0.16, 0.60, 0.26], [-0.2, -0.6, 0.7], [0, -0.7, -0.6], 0.2, [1, 0, -0.4]); if (f > 0.9 && M.in === 'terra') M.in = p
    const sc = onda(1.6, 2.0, 2.9, 3.3, f); if (sc) { braccio(c, 1, sc, [-0.13, 1.12 + 0.025 * Math.sin(f * 24), 0.34], [0.2, -0.3, 0.9], [0.3, -0.9, 0], 0.7, [1, -0.7, -0.1]); T[B.tx] += 14 * sc } if (f > 3.2) { if (!S.chi[1]) M.in = null; poi() } // lo scuote dalla neve
  }
}
/** Il braccio alto che saluta, dal gomito. */
function ciao(c, i, k, t) { if (k <= 0) return; const s = i ? -1 : 1, u = Math.sin(t * 9); braccio(c, i, k, [s * (0.36 + 0.09 * u), 1.80, 0.12], [s * (0.15 + 0.35 * u), 1, 0], [0, 0, 1], 0.05, [1, -0.2, 0]); c.T[i ? B.spR : B.spL] += 10 * k }
/** Le due destre si trovano a metà strada, su e giù tre volte. */
function stretta(c, o, k, t) { if (k <= 0) return; const e = c.locale({ x: 0, y: 0, z: 0 }, (c.x + o.x) / 2, c.y + 1.06 + 0.03 * Math.sin(t * 13) * k, (c.z + o.z) / 2), l = Math.hypot(e.x, e.z) || 1; braccio(c, 1, k, [e.x - 0.025, e.y, e.z - 0.075 * e.z / l], [0.25, 0, 1], [1, 0, 0], 0.5, [0.7, -1, -0.2], 1) }
/** Chi dà e chi prende: le mani si trovano a metà. */
function prende(c, o, k, da = 0) { if (k <= 0) return; const e = c.locale({ x: 0, y: 0, z: 0 }, (c.x + o.x) / 2, c.y + 1.08, (c.z + o.z) / 2); braccio(c, 1, k, [e.x - 0.04, e.y + (da ? 0.03 : -0.02), Math.min(0.5, e.z - 0.06)], [0.1, 0.05, 1], da ? [0.3, -0.9, 0] : [0, 1, 0], da ? 0.6 : 0.2, [0.8, -1, -0.1], 1) }
