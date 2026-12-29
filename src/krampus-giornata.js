// La giornata dei Krampus. Nessun orario: ognuno ha fame, sonno, noia, freddo e voglia di compagnia, e fa quello che in quel momento gli pesa di più.
// Chi sta facendo una cosa tende a finirla; quello che fanno gli altri tira (se tre mangiano, mangi anche tu); se uno resta fuori troppo, gli altri se ne accorgono e uno va a prenderlo.
// Solo numeri: chi disegna legge x, z, rotta, v, stato. I gesti da fermi sono di intenzioni.js e di krampus-mosse.js, i posti di krampus-villaggio.js.
import { posto } from './comparse.js'

const lim = (x, a, b) => Math.min(b, Math.max(a, x)), gira = (a) => Math.atan2(Math.sin(a), Math.cos(a)), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

/** Chi sono. fame, sonno, noia, freddo: quanto in fretta crescono (1 = normale). sci, park, fuoco, chiacchiera: quanto gli piacciono. cura: quanto si preoccupa per gli altri. orientamento: se sa tornare da solo.
 *  passo: m/s a piedi · scia: m/s che gli piacciono in pista · reazione: che cosa fa a chi lo fissa (krampus.js). */
export const CHI = [
  { id: 'murl', nome: 'Murl', fame: 0.9, sonno: 1.1, noia: 0.6, freddo: 0.7, sci: 0.7, park: 0.2, fuoco: 1.35, chiacchiera: 0.6, cura: 1, orientamento: 1, passo: 1.15, scia: 9, reazione: 'spallata', statura: 1.05, voce: { tono: 0.74, ritmo: 0.86 } },
  { id: 'vroni', nome: 'Vroni', fame: 0.9, sonno: 0.8, noia: 1.25, freddo: 0.9, sci: 1.2, park: 1, fuoco: 0.8, chiacchiera: 1.1, cura: 0.9, orientamento: 1, passo: 1.4, scia: 13, reazione: 'ruba', statura: 0.97, voce: { tono: 1.08, ritmo: 1.12 }, donna: true },
  { id: 'zottel', nome: 'Zottel', fame: 1.7, sonno: 1.2, noia: 0.7, freddo: 0.5, sci: 0.8, park: 0.4, fuoco: 1.1, chiacchiera: 0.8, cura: 0.6, orientamento: 0.9, passo: 1.1, scia: 8, reazione: 'mena', statura: 1.08, voce: { tono: 0.8, ritmo: 0.92 } },
  { id: 'zack', nome: 'Zack', fame: 0.8, sonno: 0.8, noia: 1.6, freddo: 1, sci: 1.45, park: 2.1, fuoco: 0.6, chiacchiera: 1.2, cura: 0.3, orientamento: 0.9, passo: 1.4, scia: 14, reazione: 'park', statura: 1, voce: { tono: 1, ritmo: 1.16 } },
  { id: 'perchta', nome: 'Perchta', fame: 0.7, sonno: 0.9, noia: 0.5, freddo: 0.8, sci: 0.4, park: 0, fuoco: 1.4, chiacchiera: 1.3, cura: 1.5, orientamento: 1, passo: 1.1, scia: 7, reazione: 'predica', statura: 0.93, voce: { tono: 1.02, ritmo: 0.94 }, donna: true, cuoca: true },
  { id: 'ploff', nome: 'Ploff', fame: 1.1, sonno: 1, noia: 1, freddo: 0.8, sci: 1, park: 0.9, fuoco: 1, chiacchiera: 0.7, cura: 0.8, orientamento: 1, passo: 1.2, scia: 10, reazione: 'campane', statura: 1.02, voce: null, muto: true },
  { id: 'lumpi', nome: 'Lumpi', fame: 1.2, sonno: 1.1, noia: 1.3, freddo: 1.4, sci: 1.3, park: 0.8, fuoco: 1, chiacchiera: 1, cura: 0.7, orientamento: 0.35, passo: 1.3, scia: 9, reazione: 'finto', statura: 0.99, voce: { tono: 1.12, ritmo: 1.05 } },
]

/** Quanto crescono i bisogni in un'ora del gioco, e quanto calano mentre si fa la cosa giusta. ora: secondi veri di un'ora del gioco (cielo.js). */
export const VITA = { ora: 375, fame: 0.11, sonno: 0.034, noia: 0.3, freddo: 0.13, solo: 0.2, stanco: 0.5, mangia: 2.4, dorme: 0.078, scalda: 1.7, resta: 0.22, preoccupa: 1.1 }
/** Quanto dura almeno una cosa, in secondi: poi si può cambiare idea. Chi la fa per poco sembra matto. */
const MINIMO = { dorme: 240, siede: 35, mangia: 55, parla: 18, park: 60, scia: 0, vaInPista: 0, torna: 0 }
const VILLAGGIO = new Set(['dorme', 'siede', 'mangia', 'parla', 'park'])

/** I posti finché il villaggio non c'è: stessa forma di POSTI in krampus-villaggio.js. x, z del mondo, giro = da che parte si guarda. */
export function postiDiProva(cx = 1560, cz = 1532) {
  const P = (x, z, giro = 0) => ({ x: cx + x, z: cz + z, giro }), cerchio = (n, r, ox, oz) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return P(ox + Math.sin(a) * r, oz - Math.cos(a) * r, a + Math.PI) })
  return { letti: Array.from({ length: 7 }, (_, i) => P(-16 + i * 2.6, 14)), fuoco: cerchio(7, 2.6, 0, 0), tavolo: cerchio(7, 1.9, 9, 3), rampe: [{ ingresso: P(-22, -14), uscita: P(-38, -30) }, { ingresso: P(-14, -20), uscita: P(-20, -42) }], partenza: P(-6, -16), arrivo: P(-4, -14) }
}

export class Krampus {
  constructor(chi, i, P, caso) {
    Object.assign(this, { ...chi, chi, i, k: 0, umore: 0.5, stato: 'siede', tempo: 0, da: 0, x: P.fuoco[i].x, z: P.fuoco[i].z, rotta: P.fuoco[i].giro, v: 0, meta: null, dopo: null, giri: 0, s: 0, nascosto: false, perso: false, cerca: null, visto: 0, ansia: 0, pensa: caso() * 3, fatti: [], fermo: null })
    this.b = { fame: 0.15 + 0.3 * caso(), sonno: 0.1 + 0.15 * caso(), noia: 0.3 + 0.4 * caso(), freddo: 0.2 * caso(), solo: 0.2 * caso(), stanco: 0 }
  }
  get fuori() { return !VILLAGGIO.has(this.stato) || this.perso }
}

/** La banda. mondo: { quota(x, z), via (la pista dove vanno), vede(x, z): chi gioca può vedere quel punto }. */
export class Banda {
  constructor({ posti = postiDiProva(), quota = () => 0, via = null, vede = () => false, caso = Math.random } = {}) {
    this.P = posti; this.quota = quota; this.via = via; this.vede = vede; this.caso = caso; this.t = 0; this.eventi = []; this.L = CHI.map((c, i) => new Krampus(c, i, posti, caso))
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
      vaInPista: c.sci * giorno * sveglio * (0.8 * b.noia + 0.06 * fa('vaInPista')) * (1 - b.fame) * (1 - 0.6 * b.freddo) * (1 - 0.7 * b.sonno),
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
      k.giri = 1 + (this.caso() * 2.4 | 0); k.salta = 6 * this.caso(); this.stato(k, n); k.meta = P.partenza; k.dopo = 'pista'; this.dice('andiamo', { chi: k.id })
      for (const q of this.L) if (q !== k && !q.fuori && !q.fermo && !q.meta && q.stato !== 'dorme' && q.stato !== 'mangia' && this.voglie(q).vaInPista > 0.2 && this.caso() < 0.6) { q.giri = k.giri; q.fatti.push(q.stato); this.stato(q, n); q.meta = P.partenza; q.dopo = 'pista'; q.dietro = k.id; q.aspetta = 2 + 7 * this.caso() }
      return
    }
    this.stato(k, n); k.meta = n === 'dorme' ? P.letti[k.i] : n === 'mangia' ? P.tavolo[k.i] : n === 'park' ? this.rampa(k) : P.fuoco[k.i]; k.dopo = null
    if (n === 'mangia' && !(this.tavola > this.t)) { this.tavola = this.t + 200; this.dice('atavola', { chi: k.id }); for (const q of this.L) if (q !== k && !q.fuori && !q.fermo && !q.meta && q.stato !== 'dorme' && q.stato !== 'mangia' && q.b.fame > 0.27 && this.caso() < 0.85) { q.fatti.push(q.stato); this.stato(q, n); q.meta = P.tavolo[q.i]; q.dopo = null; q.aspetta = 1 + 8 * this.caso() } }
  }
  stato(k, n) { if (k.stato === n) return; k.stato = n; k.tempo = 0; k.da = this.t; this.dice('stato', { chi: k.id, stato: n }) }
  rampa(k) { const R = this.P.rampe; k.rampa = R[(k.i + (this.caso() * R.length | 0)) % R.length]; k.giroPark = 0; return k.rampa.ingresso }

  // ───────── fare
  fa(k, dt) {
    if (k.aspetta > 0) { k.aspetta -= dt; this.frena(k, dt); return }
    if (k.stato === 'scia') return this.inPista(k, dt)
    if (k.nascosto) return this.risale(k, dt)
    if (k.cerca) return this.vaAPrendere(k, dt)
    if (!k.meta) { this.frena(k, dt); if (k.perso) return; if (k.gira !== undefined) this.volta(k, k.gira, dt); return }
    if (!this.va(k, k.meta, dt)) return
    k.gira = k.meta.giro; if (k.stato === 'park') { // giù dalla rampa, poi si torna su a piedi con gli sci in mano
      k.giroPark++; const R = k.rampa; k.meta = k.giroPark % 2 ? R.uscita : k.tempo > MINIMO.park && this.basta(k) ? null : R.ingresso; if (!k.meta) k.gira = R.ingresso.giro; return
    }
    k.meta = null
    if (k.dopo === 'pista' && this.via) { const Q = posto(this.via, 4, k.i % 2 ? 5 : -5); k.meta = { x: Q.x, z: Q.z, giro: Math.atan2(Q.tx, -Q.tz) }; k.dopo = 'scia' }
    else if (k.dopo === 'scia') { k.dopo = null; k.s = 4; k.l = k.i % 2 ? 5 : -5; this.stato(k, 'scia') }
    else if (k.stato === 'torna') { k.tornato = this.t; this.dice('tornato', { chi: k.id }); this.comincia(k, k.b.fame > 0.35 ? 'mangia' : 'siede') }
  }
  basta(k) { const V = this.voglie(k), p = V.park; return Math.max(V.dorme, V.mangia, V.siede, V.vaInPista) > p + 0.05 || k.b.stanco > 0.75 }

  /** In pista: si segue la linea con curve sue, non una sinusoide uguale per tutti. */
  inPista(k, dt) {
    const via = this.via, fine = via.lunga - 25; if (k.perso) { this.frena(k, dt); return }
    k.v += lim(k.chi.scia * (0.9 + 0.1 * Math.sin(k.s / 47 + k.i)) - k.v, -4.5 * dt, 1.8 * dt); if (k.s > fine - 30) k.v = Math.min(k.v, Math.max(1.2, Math.sqrt(2 * 2.4 * Math.max(0, fine - k.s)) + 0.6))
    k.s = Math.min(fine, k.s + k.v * dt); const amp = 3.5 + 2 * Math.sin(k.i * 2.3), onda = 30 + 5 * k.i, vuole = amp * Math.sin(k.s * 6.283 / onda + k.i) + 3 * Math.sin(k.s / 90 + k.i * 1.7), Q0 = { x: k.x, z: k.z }; k.l += lim((vuole - k.l) * 1.6, -0.55 * k.v, 0.55 * k.v) * dt
    let Q = posto(via, k.s, k.l); const lungo = dist(Q, Q0), piu = k.v * dt * 1.12; if (lungo > piu && piu > 0) Q = { x: Q0.x + (Q.x - Q0.x) * piu / lungo, z: Q0.z + (Q.z - Q0.z) * piu / lungo } /* all'esterno di una curva stretta la strada è più lunga: non si accelera di colpo */
    k.x = Q.x; k.z = Q.z; if (dist(k, Q0) > 0.01) this.volta(k, Math.atan2(k.x - Q0.x, -(k.z - Q0.z)), dt, 2.6)
    // Chi non sa orientarsi, se è stanco o col buio, a metà pista si siede e aspetta che venga qualcuno. Non lo ammette.
    if (!(k.prova > this.t)) { k.prova = this.t + 12; if (this.caso() < (1 - k.chi.orientamento) * (0.05 + 0.2 * k.b.stanco + 0.25 * (1 - this.aria.luce))) { k.perso = true; this.dice('perso', { chi: k.id }) } }
    if (k.s >= fine - 0.5) { k.giri--; k.attesa = 0; k.sale = true; this.stato(k, 'torna'); k.nascosto = false; k.risale = 0; k.meta = null; k.inFondo = true; k.nascosto = !this.vede(k.x, k.z) }
  }
  /** Risale con l'impianto: fuori dalla vista di chi gioca, col tempo vero. Ricompare in cima solo dove non lo si vede spuntare. */
  risale(k, dt) {
    k.v = 0; k.risale += dt; if (k.risale < this.via.lunga / 4) return
    const Q = posto(this.via, 2, 9 + k.i); if (this.vede(Q.x, Q.z)) return
    k.nascosto = false; k.inFondo = false; k.x = Q.x; k.z = Q.z; k.rotta = Math.atan2(Q.tx, -Q.tz); const V = this.voglie(k)
    if (k.giri > 0 && this.aria.luce > 0.4 && k.b.stanco < 0.8 && k.b.fame < 0.6) { k.s = 2; k.l = 9 + k.i; this.stato(k, 'scia') } else { this.stato(k, 'torna'); k.meta = this.P.arrivo }
  }

  // ───────── chi manca
  conta(dt) {
    const casa = this.L.filter((k) => !k.fuori && !k.fermo && k.stato !== 'dorme'), h = dt / VITA.ora, A = this.aria
    for (const m of this.L) {
      if (m.inFondo && !m.nascosto && !this.vede(m.x, m.z)) m.nascosto = true // in fondo aspettava che nessuno guardasse
      if (!m.fuori) { m.ansia = 0; m.chiesto = false; continue }
      if (m.nascosto || m.cerca) continue // sull'impianto torna da solo, e chi è andato a cercare si sa dov'è
      const fuori = (this.t - m.da) / VITA.ora, altri = this.L.some((q) => q !== m && q.fuori && !q.perso && dist(q, m) < 60) // con qualcuno accanto non preoccupa
      if (!m.perso && m.stato === 'torna' && m.meta) { m.ansia = Math.max(0, m.ansia - h); continue }
      m.assente = (m.assente ?? 0); m.ansia = lim(m.ansia + VITA.preoccupa * h * (altri && !m.perso ? 0.1 : 1) * (0.25 + 0.9 * (1 - A.luce) + 0.8 * A.bufera + (fuori > 1.6 ? 0.6 : 0) + (1 - m.chi.orientamento) * 0.4), 0, 1)
      if (!casa.length) continue
      if (m.ansia > 0.5 && !m.chiesto) { m.chiesto = true; const q = casa.reduce((a, k) => (k.chi.cura > a.chi.cura ? k : a)); this.dice('manca', { chi: q.id, di: m.id, altri: casa.map((k) => k.id) }) }
      if (m.ansia >= 0.8 && !this.L.some((k) => k.cerca === m.id)) { // va chi ha più cuore e meno sonno: brontola, ma va
        const q = casa.filter((k) => k.stato !== 'mangia' || k.tempo > 30).reduce((a, k) => { const v = k.chi.cura * k.chi.orientamento * (1 - 0.6 * k.b.sonno) * (1 - 0.4 * k.b.stanco); return v > a[0] ? [v, k] : a }, [0, null])[1]
        if (q) { q.cerca = m.id; q.meta = null; this.stato(q, 'vaInPista'); this.dice('vado', { chi: q.id, di: m.id }) }
      }
    }
  }
  vaAPrendere(k, dt) {
    const m = this.di(k.cerca); if (!m || !m.fuori || m.stato === 'torna' && m.meta || m.nascosto) { k.cerca = null; this.stato(k, 'torna'); k.meta = this.P.arrivo; return }
    if (!this.va(k, { x: m.x + 1.4, z: m.z + 0.6 }, dt, 1.6)) return
    if (m.fermo) return // è steso o litiga: lo aspetta lì accanto
    this.dice('trovato', { chi: k.id, di: m.id }); m.perso = false; m.s = 0; m.ansia = 0; for (const q of [k, m]) { this.stato(q, 'torna'); q.meta = this.P.arrivo } k.cerca = null; m.aspetta = 1.5
  }

  // ───────── muoversi: niente scatti, si gira come uno che pesa trentacinque chili in più
  volta(k, a, dt, svelto = 2.1) { const q = gira(a - k.rotta), w = lim(q * 3.2, -svelto, svelto); k.w = (k.w ?? 0) + lim(w - (k.w ?? 0), -7 * dt, 7 * dt); k.rotta = gira(k.rotta + k.w * dt); return Math.abs(q) }
  frena(k, dt) { k.v = Math.max(0, k.v - 2.2 * dt); if (k.v > 0.01) { k.x += Math.sin(k.rotta) * k.v * dt; k.z -= Math.cos(k.rotta) * k.v * dt } }
  /** Un passo verso un punto. In discesa scivola sugli sci, in piano e in salita cammina. Vero quando è arrivato. */
  va(k, M, dt, fretta = 1) {
    const dx = M.x - k.x, dz = M.z - k.z, l = Math.hypot(dx, dz); if (l < 0.35) { k.v = 0; if (l > 0.02) { k.x += dx * Math.min(1, dt * 4); k.z += dz * Math.min(1, dt * 4) } return true }
    const fuori = this.volta(k, Math.atan2(dx, -dz), dt), g = (this.quota(k.x, k.z) - this.quota(k.x + dx / l * 6, k.z + dz / l * 6)) / 6, lungo = k.stato !== 'siede' && l > 25, sci = lungo || k.stato === 'park' && k.giroPark % 2, base = sci ? lim(k.chi.passo * (l > 60 ? 2.1 : 1.5) * (1 - lim(-g * 0.8, 0, 0.25)) + 34 * Math.max(0, g), k.chi.passo, k.stato === 'park' ? 10 : k.chi.scia) : k.chi.passo
    const v = Math.min(Math.min(base * fretta, Math.max(base, k.chi.scia * 0.8)) * lim(1.25 - fuori * 0.8, 0.12, 1), Math.sqrt(2 * 1.6 * l) * 0.8 + 0.12); k.v += lim(v - k.v, -2.6 * dt, 1.5 * dt); k.x += Math.sin(k.rotta) * k.v * dt; k.z -= Math.cos(k.rotta) * k.v * dt; k.sci = !!sci; return false
  }

  /** L'orologio del gioco è saltato avanti (la notte, un altro giorno): i bisogni vanno avanti lo stesso, e chi era fuori è a casa. */
  salta(ore, { luce = 1 } = {}) { for (const k of this.L) { const b = k.b, notte = luce < 0.4 || ore > 5; Object.assign(k, { perso: false, nascosto: false, inFondo: false, cerca: null, dopo: null, meta: null, ansia: 0 }); b.sonno = lim(b.sonno + ore * (notte ? -0.12 : 0.06), 0.05, 1); b.fame = lim(b.fame + ore * 0.05, 0, 0.8); b.stanco = 0; b.noia = lim(b.noia + ore * 0.03, 0, 0.7); b.freddo = 0.1; const n = luce < 0.4 && b.sonno > 0.4 ? 'dorme' : 'siede', M = n === 'dorme' ? this.P.letti[k.i] : this.P.fuoco[k.i]; k.stato = n; k.tempo = 60 * this.caso(); k.x = M.x; k.z = M.z; k.rotta = M.giro; k.v = 0 } }

  // ───────── nel salvataggio: come stanno e dove, non il film
  esporta() { return { v: 1, L: this.L.map((k) => [k.id, ...['fame', 'sonno', 'noia', 'freddo', 'solo', 'stanco'].map((n) => +k.b[n].toFixed(2)), VILLAGGIO.has(k.stato) ? k.stato : 'siede']) } }
  leggi(q) { if (q?.v !== 1 || !Array.isArray(q.L)) return; for (const r of q.L) { const k = this.di(r?.[0]); if (!k) continue; ['fame', 'sonno', 'noia', 'freddo', 'solo', 'stanco'].forEach((n, i) => { if (Number.isFinite(r[i + 1])) k.b[n] = lim(r[i + 1], 0, 1) }); const s = r[7]; if (VILLAGGIO.has(s) && s !== 'park') { const M = s === 'dorme' ? this.P.letti[k.i] : s === 'mangia' ? this.P.tavolo[k.i] : this.P.fuoco[k.i]; k.stato = s; k.x = M.x; k.z = M.z; k.rotta = M.giro; k.meta = null } } }
}
