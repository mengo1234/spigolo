// La giornata dei Krampus. Nessun orario: ognuno ha fame, sonno, noia, freddo e voglia di compagnia, e fa quello che in quel momento gli pesa di più.
// Chi sta facendo una cosa tende a finirla; quello che fanno gli altri tira (se tre mangiano, mangi anche tu); se uno resta fuori troppo, gli altri se ne accorgono e uno va a prenderlo.
// Solo numeri: chi disegna legge x, z, rotta, v, stato. I gesti da fermi sono di intenzioni.js e di krampus-mosse.js, i posti di krampus-villaggio.js.
import { posto, lungo } from './comparse.js'
import { POSTI, quotaPark, nelMondo } from './krampus-posti.js'

const lim = (x, a, b) => Math.min(b, Math.max(a, x)), gira = (a) => Math.atan2(Math.sin(a), Math.cos(a)), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

/** Chi sono. fame, sonno, noia, freddo: quanto in fretta crescono (1 = normale). sci, park, fuoco, chiacchiera: quanto gli piacciono. cura: quanto si preoccupa per gli altri. orientamento: se sa tornare da solo.
 *  passo: m/s a piedi · scia: m/s che gli piacciono in pista · reazione: che cosa fa a chi lo fissa (krampus.js). */
export const CHI = [
  { id: 'murl', nome: 'Murl', fame: 0.9, sonno: 1.1, noia: 0.6, freddo: 0.7, sci: 0.7, park: 0.2, fuoco: 1.35, chiacchiera: 0.6, cura: 1, orientamento: 1, passo: 1.15, scia: 9, reazione: 'spallata', statura: 1.05, voce: { tono: 0.74, ritmo: 0.86 } },
  { id: 'vroni', nome: 'Vroni', fame: 0.9, sonno: 0.8, noia: 1.25, freddo: 0.9, sci: 1.2, park: 1, fuoco: 0.8, chiacchiera: 1.1, cura: 0.9, orientamento: 1, passo: 1.4, scia: 13, reazione: 'ruba', statura: 0.97, voce: { tono: 1.08, ritmo: 1.12 }, donna: true },
  { id: 'zottel', nome: 'Zottel', fame: 1.7, sonno: 1.2, noia: 0.7, freddo: 0.5, sci: 0.8, park: 0.4, fuoco: 1.1, chiacchiera: 0.8, cura: 0.6, orientamento: 0.9, passo: 1.1, scia: 8, reazione: 'mena', statura: 1.08, voce: { tono: 0.8, ritmo: 0.92 } },
  { id: 'zack', nome: 'Zack', fame: 0.8, sonno: 0.8, noia: 1.6, freddo: 1, sci: 1.45, park: 2.1, fuoco: 0.6, chiacchiera: 1.2, cura: 0.3, orientamento: 0.9, passo: 1.4, scia: 14, reazione: 'park', statura: 1, voce: { tono: 1, ritmo: 1.16 } },
  { id: 'perchta', nome: 'Perchta', fame: 0.7, sonno: 0.9, noia: 0.5, freddo: 0.8, sci: 0.4, park: 0, fuoco: 1.4, chiacchiera: 1.3, cura: 1.5, orientamento: 1, passo: 1.1, scia: 7, reazione: 'predica', statura: 0.93, voce: { tono: 1.02, ritmo: 0.94 }, donna: true, cuoca: true },
  { id: 'ploff', nome: 'Ploff', fame: 1.1, sonno: 1, noia: 1, freddo: 0.8, sci: 1, park: 0.72, fuoco: 1, chiacchiera: 0.7, cura: 0.8, orientamento: 1, passo: 1.2, scia: 10, reazione: 'campane', statura: 1.02, voce: null, muto: true },
  { id: 'lumpi', nome: 'Lumpi', fame: 1.2, sonno: 1.1, noia: 1.3, freddo: 1.4, sci: 1.3, park: 0.8, fuoco: 1, chiacchiera: 1, cura: 0.7, orientamento: 0.35, passo: 1.3, scia: 9, reazione: 'finto', statura: 0.99, voce: { tono: 1.12, ritmo: 1.05 } },
]

/** Quanto crescono i bisogni in un'ora del gioco, e quanto calano mentre si fa la cosa giusta. ora: secondi veri di un'ora del gioco (cielo.js). */
export const VITA = { ora: 375, fame: 0.11, sonno: 0.034, noia: 0.3, freddo: 0.13, solo: 0.2, stanco: 0.5, mangia: 2.4, dorme: 0.078, scalda: 1.7, resta: 0.22, preoccupa: 1.1 }
/** Quanto dura almeno una cosa, in secondi: poi si può cambiare idea. Chi la fa per poco sembra matto. */
const MINIMO = { dorme: 240, siede: 35, mangia: 55, parla: 18, park: 60, scia: 0, vaInPista: 0, torna: 0 }
const VILLAGGIO = new Set(['dorme', 'siede', 'mangia', 'parla', 'park'])

/** I posti del villaggio (krampus-posti.js) girati come li vuole la giornata: là 0 guarda verso +z, qui, come per chi scia, verso −z. */
export function posti(V = POSTI) {
  const G = (q) => ({ ...q, giro: gira(Math.PI - q.giro) }), via = (L) => L.map(([x, z]) => ({ x, z })), T = V.tavolo
  return { letti: V.letti.map((l) => ({ ...G(l), sponda: G(l.sponda) })), porte: Object.fromEntries(Object.entries(V.porte).map(([k, p]) => [k, { dentro: G(p.dentro), fuori: G(p.fuori) }])), fuoco: V.fuoco.sedute.map(G),
    // sei sedie per sette: la cuoca serve, e sta in piedi a capotavola
    tavolo: [...V.tavolo.sedute.map(G), { ...G(nelMondo(T, T.w / 2 + 0.6, 0, -Math.PI / 2)), piedi: true }], spalti: V.spalti.map(G), rampe: V.rampe.map((r) => ({ ...r, giro: gira(Math.PI - r.giro), ingresso: G(r.ingresso), uscita: G(r.uscita) })), partenza: G(V.partenza), scende: via(V.partenza.via), arrivo: G(V.arrivo), entra: via(V.entrata.via) }
}
/** La pista dove vanno: la prima che passa vicino a dove si scende dal villaggio e a dove ci si torna. entra, esce: metri lungo la via. */
export function pistaDi(vie, P = posti()) {
  const giu = P.scende.at(-1), su = P.entra[0]; let m = null, w = 160
  for (const via of Object.values(vie)) { const a = lungo(via, giu.x, giu.z), b = lungo(via, su.x, su.z), A = posto(via, a.s), B = posto(via, b.s), d = dist(A, giu) + dist(B, su); if (d < w && b.s < a.s && via.lunga - a.s > 300) { w = d; m = { via, entra: a.s, esce: b.s } } }
  return m
}

export class Krampus {
  constructor(chi, i, P, caso) {
    Object.assign(this, { ...chi, chi, i, k: 0, umore: 0.5, stato: 'siede', tempo: 0, da: 0, strada: [], casa: false, alto: 0, volo: null, capanna: null, x: P.fuoco[i].x, z: P.fuoco[i].z, rotta: P.fuoco[i].giro, v: 0, meta: null, dopo: null, giri: 0, s: 0, nascosto: false, perso: false, cerca: null, visto: 0, ansia: 0, pensa: caso() * 3, fatti: [], fermo: null })
    this.b = { fame: 0.15 + 0.3 * caso(), sonno: 0.1 + 0.15 * caso(), noia: 0.3 + 0.4 * caso(), freddo: 0.2 * caso(), solo: 0.2 * caso(), stanco: 0 }
  }
  get fuori() { return !VILLAGGIO.has(this.stato) || this.perso }
}

/** La banda. mondo: { quota(x, z), pista: { via, entra, esce } (pistaDi), vede(x, z): chi gioca può vedere quel punto }. */
export class Banda {
  constructor({ posti: P = posti(), quota = () => 0, pista = null, vede = () => false, caso = Math.random } = {}) {
    this.P = P; this.quota = quota; this.pista = pista; this.via = pista?.via; this.vede = vede; this.caso = caso; this.t = 0; this.eventi = []; this.L = CHI.map((c, i) => new Krampus(c, i, P, caso))
  }
  di(id) { return this.L.find((k) => k.id === id) }
  dice(tipo, q) { this.eventi.push({ tipo, t: this.t, ...q }); if (this.eventi.length > 60) this.eventi.shift() }

  /** tempo: { luce 0…1, freddo 0…1 (0 = mite), bufera 0…1 }. La luce non è un orario: col buio non si scia e viene sonno. */
  passo(dt, { luce = 1, freddo = 0.4, bufera = 0 } = {}) {
    this.t += dt; this.aria = { luce, freddo, bufera }
    for (const k of this.L) { this.sente(k, dt); if (k.fermo) continue; /* lo tiene krampus.js: sfida, rissa, stordito */ k.tempo += dt; this.fa(k, dt); if ((k.pensa -= dt) <= 0) { k.pensa = 1.5 + 2.5 * this.caso(); this.decide(k) } }
    this.conta(dt)
  }

  // ───────── i bisogni
  sente(k, dt) {
    const h = dt / VITA.ora * (k.perso ? 0.6 : 1), b = k.b, A = this.aria, st = k.stato, fermo = !!k.meta === false, su = (n, q) => { b[n] = lim(b[n] + q * h, 0, 1) }, fuoco = (st === 'siede' || st === 'parla' || st === 'mangia') && fermo && !k.perso
    su('fame', st === 'mangia' && fermo ? -VITA.mangia : VITA.fame * k.chi.fame * (st === 'dorme' ? 0.35 : st === 'scia' || st === 'park' ? 1.35 : 1))
    su('sonno', st === 'dorme' && fermo ? -VITA.dorme * (1.3 - 0.5 * (1 - A.luce)) * (b.sonno > 0.2 ? 1 : 0.45) : VITA.sonno * k.chi.sonno * (1 + 0.9 * (1 - A.luce)) * (1 + 0.5 * b.stanco))
    su('noia', st === 'scia' ? -1.5 : st === 'park' && fermo ? -1.1 : st === 'dorme' ? -0.12 : st === 'parla' ? 0.05 : VITA.noia * k.chi.noia)
    su('freddo', fuoco || st === 'dorme' ? -VITA.scalda : VITA.freddo * k.chi.freddo * (0.3 + 1.3 * A.freddo + A.bufera) * (st === 'scia' || st === 'park' ? 0.7 : 1))
    su('solo', st === 'parla' ? -2.6 : this.L.some((q) => q !== k && dist(q, k) < 6) ? -0.5 : VITA.solo)
    su('stanco', st === 'scia' || st === 'park' ? VITA.stanco : st === 'dorme' ? -1.2 : fermo ? -0.7 : 0.1)
    if (k.fuori && b.fame > 0.82) { b.fame -= 0.35; this.dice('spuntino', { chi: k.id }) } // in tasca c'è sempre qualcosa, anche se non si sa di quando
    const peggio = Math.max(b.fame, b.sonno, b.freddo, 0.8 * b.noia); k.umore += (lim(1 - peggio * 1.15, 0, 1) - k.umore) * Math.min(1, dt / 40)
  }

  // ───────── che cosa pesa di più adesso
  voglie(k) {
    const b = k.b, c = k.chi, A = this.aria, sveglio = 1 - b.stanco * 0.8, giorno = lim((A.luce - 0.25) / 0.35, 0, 1) * (1 - lim((A.bufera - 0.45) * 3, 0, 1)), fa = (s) => { let n = 0; for (const q of this.L) if (q !== k && q.stato === s) n++; return n }, vicini = fa('siede') + fa('parla')
    return {
      dorme: 3.1 * b.sonno ** 4 * (1 - 0.8 * A.luce) + (1 - A.luce) * (0.05 * b.sonno + 0.015 * fa('dorme') * lim(b.sonno * 2 - 0.4, 0, 1)),
      mangia: 1.7 * b.fame ** 1.6 + (b.fame > 0.3 ? 0.07 * fa('mangia') : 0),
      siede: c.fuoco * (0.17 + 0.75 * b.freddo + 0.16 * (1 - A.luce) + 0.18 * b.stanco),
      parla: vicini ? c.chiacchiera * (0.13 + 0.6 * b.solo + 0.26 * b.noia) : 0,
      park: c.park * giorno * sveglio * (0.75 * b.noia + 0.05 * fa('park')) * (1 - 0.6 * b.fame),
      vaInPista: c.sci * giorno * lim((A.luce - 0.7) / 0.2, 0, 1) /* fra scendere e risalire passa più di un'ora: si parte solo se resta luce */ * sveglio * (0.8 * b.noia + 0.06 * fa('vaInPista')) * (1 - b.fame) * (1 - 0.6 * b.freddo) * (1 - 0.7 * b.sonno),
    }
  }
  decide(k) {
    if (k.fuori || k.meta || k.tempo < (MINIMO[k.stato] ?? 0)) return
    const V = this.voglie(k); let n = k.stato, m = (V[n] ?? 0) + VITA.resta * Math.exp(-k.tempo / 150) + 0.04; if (n === 'dorme') m += k.b.sonno > 0.08 ? 0.3 + 0.6 * (1 - this.aria.luce) : 0.6 * (1 - this.aria.luce) /* sveglio al buio ci si rigira: ci si alza con la luce, o per fame */
    for (const [q, v] of Object.entries(V)) { const w = v * (k.fatti.at(-1) === q ? 0.86 : 1); if (q !== k.stato && w > m) { m = w; n = q } }
    if (n !== k.stato) this.comincia(k, n)
  }
  /** Va a fare quella cosa: prima il posto, poi il gesto. */
  comincia(k, n) {
    k.fatti.push(k.stato); if (k.fatti.length > 3) k.fatti.shift(); const P = this.P
    if (n === 'vaInPista') { // chi va in pista lo dice, e chi si annoia si alza con lui
      k.giri = 1 + (this.caso() * 2.4 | 0); k.salta = 6 * this.caso(); this.stato(k, n); this.manda(k, [P.partenza, ...P.scende.slice(1)], 'pista'); this.dice('andiamo', { chi: k.id })
      for (const q of this.L) if (q !== k && !q.fuori && !q.fermo && !q.meta && q.stato !== 'dorme' && q.stato !== 'mangia' && this.voglie(q).vaInPista > 0.2 && this.caso() < 0.6) { q.giri = k.giri; q.fatti.push(q.stato); this.stato(q, n); this.manda(q, [P.partenza, ...P.scende.slice(1)], 'pista'); q.dietro = k.id; q.aspetta = 2 + 7 * this.caso() }
      return
    }
    this.stato(k, n); if (n === 'park') return this.rampa(k); if (n === 'dorme') { const l = P.letti[k.i], q = P.porte[l.capanna]; this.manda(k, k.capanna ? [l.sponda, l] : [q.fuori, q.dentro, l.sponda, l], 'letto') } else this.manda(k, [n === 'mangia' ? this.sedia(k) : P.fuoco[k.i]])
    if (n === 'mangia' && !(this.tavola > this.t)) { this.tavola = this.t + 200; this.dice('atavola', { chi: k.id }); for (const q of this.L) if (q !== k && !q.fuori && !q.fermo && !q.meta && q.stato !== 'dorme' && q.stato !== 'mangia' && q.b.fame > 0.27 && this.caso() < 0.85) { q.fatti.push(q.stato); this.stato(q, n); this.manda(q, [this.sedia(q)]); q.aspetta = 1 + 8 * this.caso() } }
  }
  stato(k, n) { if (n !== 'park') { k.salta_ = false; k.volo = null; k.alto = 0 } if (k.stato === n) return; k.stato = n; k.tempo = 0; k.da = this.t; this.dice('stato', { chi: k.id, stato: n }) }
  sedia(k) { return this.P.tavolo[k.chi.cuoca ? 6 : [0, 1, 2, 3, 6, 4, 5][k.i]] }
  /** Un giro di punti, uno dopo l'altro. Chi è in una capanna esce prima dalla porta. */
  manda(k, L, dopo = null) { if (k.capanna && dopo !== 'letto') { const l = this.P.letti[k.i], q = this.P.porte[k.capanna]; L = [l.sponda, q.dentro, q.fuori, ...L]; k.capanna = null } k.strada = L.slice(1); k.meta = L[0]; k.dopo = dopo }
  /** Un salto alla volta: chi trova la rampa occupata guarda dagli spalti. La Schiena e La Lingua si incrociano, quindi contano come una sola. */
  rampa(k) {
    const ora = (id) => this.L.some((q) => q !== k && q.stato === 'park' && q.rampa && !q.guarda_ && (q.rampa.id === id || (id === 'ovest' || id === 'sud') && (q.rampa.id === 'ovest' || q.rampa.id === 'sud'))), L = this.P.rampe.filter((r) => !ora(r.id) && (r.tipo === 'salto' || k.chi.park > 0.7))
    k.salta_ = false; if (!L.length) { k.guarda_ = true; k.rampa = null; k.guardaFino = this.t + 15 + 20 * this.caso(); return this.manda(k, [this.P.spalti[k.i % this.P.spalti.length]], 'spalti') }
    k.guarda_ = false; const diverse = L.filter((r) => r !== k.rampa), R = k.rampa = (diverse.length ? diverse : L)[this.caso() * (diverse.length || 1) | 0], g = R.ingresso.giro, l = k.i % 2 ? 6 : -6, di_lato = (q) => ({ x: q.x + Math.cos(g) * l, z: q.z + Math.sin(g) * l }), vicino = dist(k, R.uscita) < dist(k, R.ingresso)
    this.manda(k, [...(vicino ? [di_lato(R.uscita), di_lato(R.ingresso)] : []), R.ingresso], 'rampa') // si risale di fianco, mai lungo la linea di chi scende
  }

  // ───────── fare
  fa(k, dt) {
    if (k.aspetta > 0) { k.aspetta -= dt; this.frena(k, dt); return }
    if (k.stato === 'scia') return this.inPista(k, dt)
    if (k.nascosto) return this.risale(k, dt)
    if (k.cerca) return this.vaAPrendere(k, dt)
    if (!k.meta && k.stato === 'torna' && !k.inFondo) this.manda(k, [this.P.arrivo])
    if (!k.meta) { this.frena(k, dt); if (k.perso) return; if (k.stato === 'park' && k.guarda_ && this.t > k.guardaFino) return this.rampa(k); if (k.gira !== undefined) this.volta(k, k.gira, dt); return }
    if (k.salta_) return this.giuDalSalto(k, dt)
    if (!this.va(k, k.meta, dt, 1, k.strada.length > 0)) return
    if (k.strada.length) { k.meta = k.strada.shift(); return }
    const giro = k.meta.giro, dopo = k.dopo; k.gira = giro; k.meta = null
    if (dopo === 'letto') k.capanna = this.P.letti[k.i].capanna
    else if (dopo === 'rampa') { k.meta = k.rampa.ingresso; k.salta_ = true; k.pronto_ = 0; k.su_ = 0; k.alto = 0 }
    else if (dopo === 'spalti') k.meta = null
    else if (dopo === 'pista' && this.pista) { const s = this.pista.entra + 14; k.dopo = 'scia'; k.meta = { ...posto(this.via, s, k.i % 2 ? 5 : -5) }; k.sPronta = s }
    else if (dopo === 'scia') { k.dopo = null; k.s = k.sPronta; k.l = k.i % 2 ? 5 : -5; if (k.cerca) { this.cercaLungo(k); return } this.stato(k, 'scia') }
    else if (k.stato === 'torna') { this.dice('tornato', { chi: k.id }); this.comincia(k, k.b.fame > 0.35 ? 'mangia' : 'siede') }
  }
  /** Si gira, guarda il salto, parte. Dal ciglio vola davvero: la quota è quella della sua velocità, non un'animazione. alto: metri sopra la neve. */
  giuDalSalto(k, dt) {
    const R = k.rampa, U = R.uscita; if (k.pronto_ < 1) { k.v = 0; if (this.volta(k, R.ingresso.giro, dt) < 0.06) k.pronto_ += dt / (0.7 + 0.2 * k.i); return }
    const tx = Math.sin(R.ingresso.giro), tz = -Math.cos(R.ingresso.giro), manca = (U.x - k.x) * tx + (U.z - k.z) * tz, terra = (x, z) => this.quota(x, z) + quotaPark(x, z), h0 = terra(k.x, k.z), g = (h0 - terra(k.x + tx * 0.6, k.z + tz * 0.6)) / 0.6
    if (!k.volo) k.v += lim((manca < 14 ? Math.sqrt(2 * 2.2 * Math.max(0, manca)) : (R.tipo === 'salto' ? 8.6 : 5.6) + 0.25 * k.i) - k.v, -3.2 * dt, (2.2 + 3 * Math.max(0, g)) * dt)
    k.x += tx * k.v * dt; k.z += tz * k.v * dt; this.volta(k, R.ingresso.giro, dt); const h = terra(k.x, k.z), y0 = h0 + k.alto
    if (k.volo) { k.volo.vy -= 9.81 * dt; k.volo.t += dt; const y = y0 + k.volo.vy * dt; if (y <= h) { this.dice('atterra', { chi: k.id, aria: k.volo.t, rampa: R.id, v: k.v }); k.alto = 0; k.volo = null; k.su_ = 0 } else k.alto = y - h }
    else { const vy = (h - h0) / dt; if (R.tipo === 'salto' && vy < k.su_ - 1.2) { k.volo = { vy: k.su_, t: 0 }; k.alto = Math.max(0, h0 - h) } k.su_ = k.volo ? 0 : vy } // la neve finisce di colpo: da qui è in aria
    if (manca < 0.4 || k.v < 0.05 && manca < 3) { k.salta_ = false; k.volo = null; k.alto = 0; k.v = 0; k.meta = null; k.gira = undefined; k.giroPark = (k.giroPark ?? 0) + 1; this.dice('salto', { chi: k.id, rampa: R.id }); if (k.tempo > MINIMO.park && this.basta(k)) k.rampa = null; else this.rampa(k) }
  }
  basta(k) { const V = this.voglie(k), p = V.park; return Math.max(V.dorme, V.mangia, V.siede, V.vaInPista) > p + 0.05 || k.b.stanco > 0.75 }

  /** In pista: si segue la linea con curve sue, non una sinusoide uguale per tutti. */
  inPista(k, dt) {
    const via = this.via, fine = k.casa ? this.pista.esce : via.lunga - 25; if (k.perso) { this.frena(k, dt); return }
    k.v += lim(k.chi.scia * (0.9 + 0.1 * Math.sin(k.s / 47 + k.i)) - k.v, -4.5 * dt, 1.8 * dt); if (k.s > fine - 30 && !k.casa) k.v = Math.min(k.v, Math.max(1.2, Math.sqrt(2 * 2.4 * Math.max(0, fine - k.s)) + 0.6))
    k.s = Math.min(fine, k.s + k.v * dt); const amp = 3.5 + 2 * Math.sin(k.i * 2.3), onda = 30 + 5 * k.i, vuole = amp * Math.sin(k.s * 6.283 / onda + k.i) + 3 * Math.sin(k.s / 90 + k.i * 1.7), Q0 = { x: k.x, z: k.z }; k.l += lim((vuole - k.l) * 1.6, -0.55 * k.v, 0.55 * k.v) * dt
    let Q = posto(via, k.s, k.l); const lungo = dist(Q, Q0), piu = k.v * dt * 1.12; if (lungo > piu && piu > 0) { k.s -= k.v * dt * (1 - piu / lungo); Q = { x: Q0.x + (Q.x - Q0.x) * piu / lungo, z: Q0.z + (Q.z - Q0.z) * piu / lungo } } // all'esterno di una curva stretta la strada è più lunga: non si accelera di colpo, e il punto sulla pista aspetta
    k.x = Q.x; k.z = Q.z; if (dist(k, Q0) > 0.01) this.volta(k, Math.atan2(k.x - Q0.x, -(k.z - Q0.z)), dt, 2.6)
    // Chi non sa orientarsi, se è stanco o col buio, a metà pista si siede e aspetta che venga qualcuno. Non lo ammette.
    if (!k.preso && k.s < fine - 80 && !(k.prova > this.t)) { k.prova = this.t + 12; if (this.caso() < (1 - k.chi.orientamento) * (0.05 + 0.2 * k.b.stanco + 0.25 * (1 - this.aria.luce))) { k.perso = true; this.dice('perso', { chi: k.id }) } }
    if (k.s >= fine - 0.5) { if (k.casa) { k.casa = false; this.stato(k, 'torna'); this.manda(k, [...this.P.entra.slice(1), this.P.arrivo]) /* si lascia la pista e si scende nella conca */ } else { k.giri--; this.stato(k, 'torna'); k.risale = 0; k.meta = null; k.inFondo = true; k.nascosto = !this.vede(k.x, k.z) } }
  }
  /** Risale con l'impianto: fuori dalla vista di chi gioca, col tempo vero. Ricompare in cima solo dove non lo si vede spuntare. */
  risale(k, dt) {
    k.v = 0; k.risale += dt; if (k.risale < this.via.lunga / 4) return
    const Q = posto(this.via, 2, 9 + k.i); if (this.vede(Q.x, Q.z)) return
    k.nascosto = false; k.inFondo = false; k.x = Q.x; k.z = Q.z; k.rotta = Math.atan2(Q.tx, -Q.tz); k.s = 2; k.l = 9 + k.i
    k.casa = !(k.giri > 0 && this.aria.luce > 0.8 && k.b.stanco < 0.8 && k.b.fame < 0.6); this.stato(k, 'scia') // o un'altra discesa intera, o solo fin dove si gira per casa
  }

  // ───────── chi manca
  conta(dt) {
    const casa = this.L.filter((k) => !k.fuori && !k.fermo && !k.salta_ && k.stato !== 'dorme'), h = dt / VITA.ora, A = this.aria
    for (const m of this.L) {
      if (m.inFondo && !m.nascosto && !this.vede(m.x, m.z)) m.nascosto = true // in fondo aspettava che nessuno guardasse
      if (!m.fuori) { m.preso = false; m.ansia = 0; m.chiesto = false; continue }
      if (m.nascosto || m.cerca || m.preso) continue // sull'impianto torna da solo, e chi è andato a cercare si sa dov'è
      const fuori = (this.t - m.da) / VITA.ora, altri = this.L.some((q) => q !== m && q.fuori && !q.perso && dist(q, m) < 60) // con qualcuno accanto non preoccupa
      if (!m.perso && (m.stato === 'torna' && m.meta || m.casa)) { m.ansia = Math.max(0, m.ansia - h); continue }
      m.assente = (m.assente ?? 0); m.ansia = lim(m.ansia + VITA.preoccupa * h * (altri && !m.perso ? 0.1 : 1) * (0.25 + 0.9 * (1 - A.luce) + 0.8 * A.bufera + (fuori > 1.6 ? 0.6 : 0) + (1 - m.chi.orientamento) * 0.4), 0, 1)
      if (!casa.length) continue
      if (m.ansia > 0.5 && !m.chiesto) { m.chiesto = true; const q = casa.reduce((a, k) => (k.chi.cura > a.chi.cura ? k : a)); this.dice('manca', { chi: q.id, di: m.id, altri: casa.map((k) => k.id) }) }
      if (m.ansia >= 0.8 && m.perso && !this.L.some((k) => k.cerca === m.id)) { // va chi ha più cuore e meno sonno: brontola, ma va
        const q = casa.filter((k) => k.stato !== 'mangia' || k.tempo > 30).reduce((a, k) => { const v = k.chi.cura * k.chi.orientamento * (1 - 0.6 * k.b.sonno) * (1 - 0.4 * k.b.stanco); return v > a[0] ? [v, k] : a }, [0, null])[1]
        if (q) { q.cerca = m.id; this.stato(q, 'vaInPista'); this.manda(q, [this.P.partenza, ...this.P.scende.slice(1)], 'pista'); this.dice('vado', { chi: q.id, di: m.id }) }
      }
    }
  }
  /** Chi cerca segue la pista: in giù sugli sci, in su a piedi, un pezzo per volta, finché lo vede. */
  cercaLungo(k) { const m = this.di(k.cerca); k.s += lim(m.s - k.s, -20, 20); k.meta = { ...posto(this.via, k.s, 6) }; k.strada = []; k.dopo = 'cerca' }
  vaAPrendere(k, dt) {
    const m = this.di(k.cerca), qui = dist(k, m) < 30 || Math.abs(k.s - m.s) < 5, casa = (q) => { q.perso = false; q.preso = true; q.ansia = 0; q.cerca = null; q.giri = 0; q.meta = null; q.strada = []; q.casa = q.s < this.pista.esce - 5; this.stato(q, 'scia') }
    if (!m.fuori || !m.perso && !m.fermo) { if (k.dopo === 'cerca') { k.l = 6; casa(k) } else { k.cerca = null; this.stato(k, 'torna'); this.manda(k, [this.P.arrivo]) } return } // si è arrangiato da solo
    if (k.dopo === 'cerca' && qui) { if (!this.va(k, { x: m.x + 1.4, z: m.z + 0.6 }, dt, 1.3)) return; if (m.fermo) return /* è steso o litiga: lo aspetta lì accanto */; this.dice('trovato', { chi: k.id, di: m.id }); const P = lungo(this.via, k.x, k.z, m.s); k.s = P.s; k.l = P.l; casa(k); casa(m); m.aspetta = 1.5; k.aspetta = 2.5; return }
    if (!this.va(k, k.meta, dt, 1.5, k.strada.length > 0 || k.dopo === 'cerca')) return
    if (k.strada.length) k.meta = k.strada.shift(); else if (k.dopo === 'pista') { k.s = this.pista.entra + 14; this.cercaLungo(k) } else this.cercaLungo(k)
  }

  // ───────── muoversi: niente scatti, si gira come uno che pesa trentacinque chili in più
  volta(k, a, dt, svelto = 2.1) { const q = gira(a - k.rotta), w = lim(q * 3.2, -svelto, svelto); k.w = (k.w ?? 0) + lim(w - (k.w ?? 0), -7 * dt, 7 * dt); k.rotta = gira(k.rotta + k.w * dt); return Math.abs(q) }
  frena(k, dt) { k.v = Math.max(0, k.v - 2.2 * dt); if (k.v > 0.01) { k.x += Math.sin(k.rotta) * k.v * dt; k.z -= Math.cos(k.rotta) * k.v * dt } }
  /** Un passo verso un punto. In discesa scivola sugli sci, in piano e in salita cammina. Vero quando è arrivato. */
  va(k, M, dt, fretta = 1, passa = false) {
    const dx = M.x - k.x, dz = M.z - k.z, l = Math.hypot(dx, dz); if (passa && l < 0.7 + 0.8 * k.v) return true // un punto del giro: ci si passa accanto senza fermarsi
    if (l < 0.35) { k.v = 0; if (l > 0.02) { k.x += dx * Math.min(1, dt * 4); k.z += dz * Math.min(1, dt * 4) } return true }
    const fuori = this.volta(k, Math.atan2(dx, -dz), dt), g = (this.quota(k.x, k.z) - this.quota(k.x + dx / l * 6, k.z + dz / l * 6)) / 6, lungo = k.stato !== 'siede' && l > 25, sci = lungo || k.stato === 'torna' && g > 0.03, base = sci ? lim(k.chi.passo * (l > 60 ? 2.1 : 1.5) * (1 - lim(-g * 0.8, 0, 0.25)) + 34 * Math.max(0, g), k.chi.passo, k.stato === 'park' ? 10 : k.chi.scia) : k.chi.passo
    const v = Math.min(Math.min(base * fretta, Math.max(base, k.chi.scia * 0.8)) * lim(1.25 - fuori * 0.8, 0.12, 1), fuori > 0.5 ? 0.4 + l * 0.7 : 99, passa ? 99 : Math.sqrt(2 * 1.6 * l) * 0.8 + 0.12); k.v += lim(v - k.v, -2.6 * dt, 1.5 * dt); k.x += Math.sin(k.rotta) * k.v * dt; k.z -= Math.cos(k.rotta) * k.v * dt; k.sci = !!sci; return false
  }

  /** L'orologio del gioco è saltato avanti (la notte, un altro giorno): i bisogni vanno avanti lo stesso, e chi era fuori è a casa. */
  salta(ore, { luce = 1 } = {}) { for (const k of this.L) { const b = k.b, notte = luce < 0.4 || ore > 5; Object.assign(k, { perso: false, nascosto: false, inFondo: false, cerca: null, dopo: null, meta: null, strada: [], casa: false, salta_: false, volo: null, alto: 0, ansia: 0 }); b.sonno = lim(b.sonno + ore * (notte ? -0.12 : 0.06), 0.05, 1); b.fame = lim(b.fame + ore * 0.05, 0, 0.8); b.stanco = 0; b.noia = lim(b.noia + ore * 0.03, 0, 0.7); b.freddo = 0.1; const n = luce < 0.4 && b.sonno > 0.4 ? 'dorme' : 'siede', M = n === 'dorme' ? this.P.letti[k.i] : this.P.fuoco[k.i]; k.stato = n; k.tempo = 60 * this.caso(); k.x = M.x; k.z = M.z; k.rotta = M.giro; k.capanna = n === 'dorme' ? M.capanna : null; k.v = 0 } }

  // ───────── nel salvataggio: come stanno e dove, non il film
  esporta() { return { v: 1, L: this.L.map((k) => [k.id, ...['fame', 'sonno', 'noia', 'freddo', 'solo', 'stanco'].map((n) => +k.b[n].toFixed(2)), VILLAGGIO.has(k.stato) ? k.stato : 'siede']) } }
  leggi(q) { if (q?.v !== 1 || !Array.isArray(q.L)) return; for (const r of q.L) { const k = this.di(r?.[0]); if (!k) continue; ['fame', 'sonno', 'noia', 'freddo', 'solo', 'stanco'].forEach((n, i) => { if (Number.isFinite(r[i + 1])) k.b[n] = lim(r[i + 1], 0, 1) }); const s = r[7]; if (VILLAGGIO.has(s) && s !== 'park') { const M = s === 'dorme' ? this.P.letti[k.i] : s === 'mangia' ? this.sedia(k) : this.P.fuoco[k.i]; k.stato = s; k.capanna = s === 'dorme' ? M.capanna : null; k.x = M.x; k.z = M.z; k.rotta = M.giro; k.meta = null } } }
}
