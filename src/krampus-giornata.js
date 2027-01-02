// La giornata dei Krampus. Nessun orario: ognuno ha fame, sonno, noia, freddo e voglia di compagnia, e fa quello che in quel momento gli pesa di più.
// Chi sta facendo una cosa tende a finirla; quello che fanno gli altri tira (se tre mangiano, mangi anche tu); se uno resta fuori troppo, gli altri se ne accorgono e uno va a prenderlo.
// Solo numeri: chi disegna legge x, z, rotta, v, stato. I gesti da fermi sono di intenzioni.js e di krampus-mosse.js, i posti di krampus-villaggio.js.
import { cedi } from './bambini-salvi.js'
import { posto, lungo } from './comparse.js'
import { POSTI, quotaPark, nelMondo, versoLocale } from './krampus-posti.js'

const lim = (x, a, b) => Math.min(b, Math.max(a, x)), gira = (a) => Math.atan2(Math.sin(a), Math.cos(a)), dist = (a, b) => { const x = a.x - b.x, z = a.z - b.z; return Math.sqrt(x * x + z * z) }

/** Chi sono. fame, sonno, noia, freddo: quanto in fretta crescono (1 = normale). sci, park, fuoco, chiacchiera: quanto gli piacciono. cura: quanto si preoccupa per gli altri. orientamento: se sa tornare da solo.
 *  lavoro, giro: quanto gli piace lavorare al suo posto (POSTI.lavori) e andare a trovare gli altri · curve: [metri di lato, metri per curva] in pista · gemello: scia a specchio con lui · saltini: in pista non sta mai per terra.
 *  passo: m/s a piedi · scia: m/s che gli piacciono in pista · reazione: che cosa fa a chi lo fissa (krampus.js). */
export const CHI = [
  { id: 'murl', nome: 'Murl', fame: 0.9, sonno: 1.1, noia: 0.6, freddo: 0.7, sci: 0.7, park: 0.2, fuoco: 1.35, chiacchiera: 0.6, cura: 1, orientamento: 1, passo: 1.15, scia: 9, reazione: 'spallata', statura: 1.05, voce: { tono: 0.74, ritmo: 0.86 } },
  { id: 'vroni', nome: 'Vroni', fame: 0.9, sonno: 0.8, noia: 1.25, freddo: 0.9, sci: 1.2, park: 1, fuoco: 0.8, chiacchiera: 1.1, cura: 0.9, orientamento: 1, passo: 1.4, scia: 13, reazione: 'ruba', statura: 0.97, voce: { tono: 1.08, ritmo: 1.12 }, donna: true },
  { id: 'zottel', nome: 'Zottel', fame: 1.7, sonno: 1.2, noia: 0.7, freddo: 0.5, sci: 0.8, park: 0.4, fuoco: 1.1, chiacchiera: 0.8, cura: 0.6, orientamento: 0.9, passo: 1.1, scia: 8, reazione: 'mena', statura: 1.08, voce: { tono: 0.8, ritmo: 0.92 } },
  { id: 'zack', nome: 'Zack', fame: 0.8, sonno: 0.8, noia: 1.6, freddo: 1, sci: 1.45, park: 2.1, fuoco: 0.6, chiacchiera: 1.2, cura: 0.3, orientamento: 0.9, passo: 1.4, scia: 14, reazione: 'park', statura: 1, voce: { tono: 1, ritmo: 1.16 } },
  { id: 'perchta', nome: 'Perchta', fame: 0.7, sonno: 0.9, noia: 0.5, freddo: 0.8, sci: 0.4, park: 0, fuoco: 1.4, chiacchiera: 1.3, cura: 1.5, orientamento: 1, passo: 1.1, scia: 7, reazione: 'predica', statura: 0.93, voce: { tono: 1.02, ritmo: 0.94 }, donna: true, cuoca: true },
  { id: 'ploff', nome: 'Ploff', fame: 1.1, sonno: 1, noia: 1, freddo: 0.8, sci: 1, park: 0.72, fuoco: 1, chiacchiera: 0.7, cura: 0.8, orientamento: 1, passo: 1.2, scia: 10, reazione: 'campane', statura: 1.02, voce: null, muto: true },
  { id: 'lumpi', nome: 'Lumpi', fame: 1.2, sonno: 1.1, noia: 1.3, freddo: 1.4, sci: 1.3, park: 0.8, fuoco: 1, chiacchiera: 1, cura: 0.7, orientamento: 0.35, passo: 1.3, scia: 9, reazione: 'finto', statura: 0.99, voce: { tono: 1.12, ritmo: 1.05 } },
  { id: 'gidi', nome: 'Gidi', fame: 1.1, sonno: 1, noia: 0.8, freddo: 0.6, sci: 0.7, park: 0.75, fuoco: 0.9, chiacchiera: 0.7, cura: 0.9, orientamento: 1, passo: 1.15, scia: 7, lavoro: 1.5, giro: 0.4, curve: [1, 26], reazione: 'asse', statura: 0.92, voce: { tono: 0.86, ritmo: 0.98 } },
  { id: 'urschl', nome: 'Urschl', fame: 0.8, sonno: 0.8, noia: 1.1, freddo: 0.7, sci: 1.15, park: 0.8, fuoco: 0.7, chiacchiera: 0.8, cura: 0.7, orientamento: 1, passo: 1.35, scia: 14, lavoro: 1.4, giro: 0.5, curve: [5, 44], reazione: 'svita', statura: 1.06, voce: { tono: 0.96, ritmo: 1.04 }, donna: true },
  { id: 'hias', nome: 'Hias', fame: 1, sonno: 1, noia: 1.3, freddo: 0.9, sci: 1.4, park: 0.85, fuoco: 0.8, chiacchiera: 0.95, cura: 0.6, orientamento: 1, passo: 1.35, scia: 11, giro: 0.9, curve: [3, 34], gemello: 'hois', reazione: 'scommessa', statura: 1, voce: { tono: 1.04, ritmo: 1.14 } },
  { id: 'hois', nome: 'Hois', fame: 1, sonno: 1, noia: 1.3, freddo: 0.9, sci: 1.4, park: 0.85, fuoco: 0.8, chiacchiera: 0.95, cura: 0.7, orientamento: 1, passo: 1.35, scia: 11, giro: 0.9, curve: [3, 34], gemello: 'hias', reazione: 'controscommessa', statura: 1, voce: { tono: 0.92, ritmo: 0.96 } },
  { id: 'burga', nome: 'Burga', fame: 1.1, sonno: 0.8, noia: 1, freddo: 0.7, sci: 0.9, park: 0.3, fuoco: 1.1, chiacchiera: 1.2, cura: 1.1, orientamento: 1, passo: 1.2, scia: 10, lavoro: 1.2, giro: 0.6, curve: [6, 54], reazione: 'ritmo', statura: 1.03, voce: { tono: 0.9, ritmo: 1.08 }, donna: true },
  { id: 'vigil', nome: 'Vigil', fame: 0.7, sonno: 1.2, noia: 0.7, freddo: 1, sci: 0.9, park: 0.15, fuoco: 1.35, chiacchiera: 1.5, cura: 0.6, orientamento: 0.92, passo: 0.95, scia: 8.5, lavoro: 0.7, giro: 0.8, curve: [5, 38], reazione: 'gara78', statura: 0.95, voce: { tono: 0.84, ritmo: 0.82 } },
  { id: 'nandl', nome: 'Nandl', fame: 0.9, sonno: 0.9, noia: 1.2, freddo: 1.1, sci: 1, park: 0.9, fuoco: 0.7, chiacchiera: 0.9, cura: 0.8, orientamento: 0.95, passo: 1.3, scia: 10, lavoro: 1.45, giro: 0.9, curve: [2.4, 17], saltini: true, reazione: 'dipinge', statura: 0.88, voce: { tono: 1.2, ritmo: 1.1 }, donna: true },
]

/** Quanto crescono i bisogni in un'ora del gioco, e quanto calano mentre si fa la cosa giusta. ora: secondi veri di un'ora del gioco (cielo.js). */
export const VITA = { ora: 375, fame: 0.11, sonno: 0.034, noia: 0.3, freddo: 0.13, solo: 0.2, stanco: 0.5, mangia: 2.4, dorme: 0.078, scalda: 1.7, resta: 0.22, preoccupa: 1.1 }
/** Quanto dura almeno una cosa, in secondi: poi si può cambiare idea. Chi la fa per poco sembra matto. */
const MINIMO = { dorme: 240, lavora: 90, giro: 40, siede: 35, mangia: 55, parla: 18, park: 60, scia: 0, vaInPista: 0, torna: 0 }
const VILLAGGIO = new Set(['dorme', 'siede', 'mangia', 'parla', 'park', 'lavora', 'giro']), SEDUTI = new Set(['dorme', 'siede', 'mangia', 'parla'])

/** I posti del villaggio (krampus-posti.js) girati come li vuole la giornata: là 0 guarda verso +z, qui, come per chi scia, verso −z. */
export function posti(V = POSTI) {
  // un posto può dire di chi è ({ di: 'zack' }): allora l'ordine dell'elenco non conta
  const suoi = (L) => (L.some((q) => q.di) ? [...CHI.map((c) => L.find((q) => q.di === c.id)).filter(Boolean), ...L.filter((q) => !q.di)] : L)
  const G = (q) => ({ ...q, giro: gira(Math.PI - q.giro) }), via = (L) => L.map(([x, z]) => ({ x, z })), T = V.tavolo
  // lavori: { id: posto o elenco di posti }. Chi non ce l'ha non lavora. visite: dove si passa quando si va in giro
  const lavori = Object.fromEntries(Object.entries(V.lavori ?? {}).map(([k, p]) => [k, [p].flat().map(G)])), accanto = (q) => ({ x: q.x + Math.cos(q.giro) * 1.5, z: q.z + Math.sin(q.giro) * 1.5, giro: gira(q.giro - Math.PI / 3) })
  return { lavori, visite: [...Object.values(V.porte).map((p) => G(p.fuori)), ...Object.values(lavori).map((L) => accanto(L[0])), ...V.spalti.map(G).map((q) => accanto(q)), ...(V.luoghi ?? []).map(G)], muri: [...(V.capanne ?? []).map((c) => ({ ...c, m: 0.5 })), { x: V.fuoco.x, z: V.fuoco.z, giro: 0, w: 1.9, d: 1.9, m: 0.35, o: 1.7 }, { ...T, m: 0.3, o: 1.1 }, ...[...(V.ingombri ?? []), ...(V.altre ?? []).filter((q) => !q.vuoto)].map((c) => ({ m: 0.4, w: 2 * (c.r ?? 0), d: 2 * (c.r ?? 0), ...c }))],
    letti: suoi(V.letti).map((l) => ({ ...G(l), sponda: G(l.sponda) })), porte: Object.fromEntries(Object.entries(V.porte).map(([k, p]) => [k, { dentro: { ...G(p.dentro), stretto: true, giusto: true }, fuori: { ...G(p.fuori), stretto: true, giusto: true } }])), fuoco: suoi(V.fuoco.sedute).map(G),
    // una sedia in meno: la cuoca serve, e sta in piedi a capotavola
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
  constructor({ chi, posti: P = posti(), quota = () => 0, pista = null, vede = () => false, caso = Math.random } = {}) {
    { const C = (chi ?? CHI).slice(0, P.letti.length), suo = (L) => { if (!L.some((q) => q.di)) return L; const S = C.map((c) => L.find((q) => q.di === c.id)); return S.every(Boolean) ? [...S, ...L.filter((q) => !S.includes(q))] : L }; P = { ...P, letti: suo(P.letti), fuoco: suo(P.fuoco) } } // chi c'è ha casa sua, anche se manca qualcuno prima di lui
    this.P = P; this.quota = quota; this.pista = pista; this.via = pista?.via; this.vede = vede; this.caso = caso; this.t = 0; this.eventi = []; this.L = (chi ?? CHI).slice(0, P.letti.length).map((c, i) => new Krampus(c, i, P, caso)); this.quanti = this.L.length // tanti quanti i letti: finché il villaggio è piccolo gli ultimi arrivati non ci sono
  }
  di(id) { return this.L.find((k) => k.id === id) }
  dice(tipo, q) { this.eventi.push({ tipo, t: this.t, ...q }); if (this.eventi.length > 60) this.eventi.shift() }

  /** tempo: { luce 0…1, freddo 0…1 (0 = mite), bufera 0…1 }. La luce non è un orario: col buio non si scia e viene sonno. */
  passo(dt, { luce = 1, freddo = 0.4, bufera = 0 } = {}) {
    this.t += dt; this.aria = { luce, freddo, bufera }
    if ((this.scaldato ??= 0) < this.spigoli.length) this.guardano(this.spigoli[this.scaldato++]) // la mappa si prepara uno spigolo per quadro
    for (const k of this.L) { this.sente(k, dt); if (k.fermo) continue; /* lo tiene krampus.js: sfida, rissa, stordito */ k.tempo += dt; this.fa(k, dt); if ((k.pensa -= dt) <= 0) { k.pensa = 1.5 + 2.5 * this.caso(); this.decide(k) } }
    this.conta(dt)
  }

  // ───────── i bisogni
  sente(k, dt) {
    const h = dt / VITA.ora * (k.perso ? 0.6 : 1), b = k.b, A = this.aria, st = k.stato, fermo = !!k.meta === false, su = (n, q) => { b[n] = lim(b[n] + q * h, 0, 1) }, fuoco = (st === 'siede' || st === 'parla' || st === 'mangia') && fermo && !k.perso
    su('fame', st === 'mangia' && fermo ? -VITA.mangia : VITA.fame * k.chi.fame * (st === 'dorme' ? 0.35 : st === 'scia' || st === 'park' ? 1.35 : 1))
    su('sonno', st === 'dorme' && fermo ? -VITA.dorme * (1.3 - 0.5 * (1 - A.luce)) * (b.sonno > 0.2 ? 1 : 0.45) : VITA.sonno * k.chi.sonno * (1 + 0.9 * (1 - A.luce)) * (1 + 0.5 * b.stanco))
    su('noia', st === 'scia' ? -1.5 : st === 'park' && fermo ? -1.1 : st === 'lavora' && fermo ? -0.55 : st === 'giro' ? -0.35 : st === 'dorme' ? -0.12 : st === 'parla' ? 0.05 : VITA.noia * k.chi.noia)
    su('freddo', fuoco || st === 'dorme' ? -VITA.scalda : VITA.freddo * k.chi.freddo * (0.3 + 1.3 * A.freddo + A.bufera) * (st === 'scia' || st === 'park' ? 0.7 : 1))
    su('solo', st === 'parla' ? -2.6 : this.L.some((q) => q !== k && dist(q, k) < 6) ? -0.5 : VITA.solo)
    su('stanco', st === 'scia' || st === 'park' ? VITA.stanco : st === 'dorme' ? -1.2 : fermo ? -0.7 : 0.1)
    if (k.fuori && b.fame > 0.82) { b.fame -= 0.35; this.dice('spuntino', { chi: k.id }) } // in tasca c'è sempre qualcosa, anche se non si sa di quando
    k.opera = lim((k.opera ?? 0) + h * (st === 'lavora' && fermo ? 0.6 : -0.22), 0, 1) // dopo un paio d'ore di lavoro ne ha abbastanza
    const peggio = Math.max(b.fame, b.sonno, b.freddo, 0.8 * b.noia); k.umore += (lim(1 - peggio * 1.15, 0, 1) - k.umore) * Math.min(1, dt / 40)
  }

  // ───────── che cosa pesa di più adesso
  voglie(k) {
    const b = k.b, c = k.chi, A = this.aria, sveglio = 1 - b.stanco * 0.8, giorno = lim((A.luce - 0.25) / 0.35, 0, 1) * (1 - lim((A.bufera - 0.45) * 3, 0, 1)), fa = (s) => { let n = 0; for (const q of this.L) if (q !== k && q.stato === s) n++; return n * 7 / this.quanti }, vicini = fa('siede') + fa('parla')
    // mai tutti nello stesso posto: quando in pista o al park sono già in tanti, la voglia cala
    const posto_ = (quota, ...S) => { let n = 0; for (const q of this.L) if (q !== k && S.includes(q.stato)) n++; return lim((quota * this.quanti + 1 - n) / 2, 0, 1) }
    return {
      dorme: 3.1 * b.sonno ** 4 * (1 - 0.8 * A.luce) + (1 - A.luce) * (0.05 * b.sonno + 0.015 * fa('dorme') * lim(b.sonno * 2 - 0.4, 0, 1)),
      mangia: 1.7 * b.fame ** 1.6 + (b.fame > 0.3 ? 0.07 * fa('mangia') : 0),
      siede: c.fuoco * (0.17 + 0.75 * b.freddo + 0.16 * (1 - A.luce) + 0.18 * b.stanco),
      parla: vicini ? c.chiacchiera * (0.13 + 0.6 * b.solo + 0.26 * b.noia) : 0,
      park: c.park * giorno * sveglio * (0.75 * b.noia + 0.05 * fa('park')) * (1 - 0.6 * b.fame) * posto_(0.3, 'park'),
      lavora: this.P.lavori[k.id] ? (c.lavoro ?? 0.5) * giorno * sveglio * (1 - (k.opera ?? 0)) * (0.32 + 0.3 * b.noia) * (1 - 0.6 * b.fame) * (1 - 0.6 * b.freddo) : 0,
      giro: (c.giro ?? 0.35) * giorno * (0.2 + 0.5 * b.noia + 0.25 * b.solo) * (1 - 0.6 * b.freddo) * posto_(0.12, 'giro'),
      vaInPista: c.gemello && !this.pronto(this.di(c.gemello)) ? 0 : c.sci * giorno * lim((A.luce - 0.7) / 0.2, 0, 1) /* fra scendere e risalire passa più di un'ora: si parte solo se resta luce */ * sveglio * (0.8 * b.noia + 0.06 * fa('vaInPista')) * (1 - b.fame) * (1 - 0.6 * b.freddo) * (1 - 0.7 * b.sonno) * posto_(0.45, 'vaInPista', 'scia', 'torna'),
    }
  }
  /** Il gemello può venire a sciare adesso? Uno senza l'altro non parte. */
  pronto(g) { return !g || !g.fuori && !g.fermo && (!g.meta || g.stato === 'giro') && g.stato !== 'dorme' && g.stato !== 'mangia' && g.b.fame < 0.7 }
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
      let con = 0; for (const q of this.L) if (q !== k && !q.fuori && !q.fermo && (!q.meta || q.stato === 'giro' && q.id === k.chi.gemello) && q.stato !== 'dorme' && q.stato !== 'mangia' && (k.chi.gemello === q.id || con < 2 && !q.chi.gemello && this.voglie(q).vaInPista > 0.2 && this.caso() < 0.6)) { con++ // si va in due o in tre; i gemelli mai uno senza l'altro
         q.giri = k.giri; q.fatti.push(q.stato); this.stato(q, n); this.manda(q, [P.partenza, ...P.scende.slice(1)], 'pista'); q.dietro = k.id; q.aspetta = 2 + 7 * this.caso() }
      return
    }
    this.stato(k, n); if (n === 'park') return this.rampa(k); if (n === 'dorme') { const l = P.letti[k.i], q = P.porte[l.capanna]; this.manda(k, k.capanna ? [l.sponda, l] : [q.fuori, q.dentro, l.sponda, l], 'letto') } else if (n === 'giro') { const V = P.visite.filter((q) => dist(q, k) > 4), L = []; for (let i = 0; i < 2 + (this.caso() * 2 | 0) && V.length; i++) L.push({ ...V.splice(this.caso() * V.length | 0, 1)[0], sosta: 5 + 9 * this.caso() }); this.manda(k, L, 'giro') }
    else if (n === 'lavora') { this.manda(k, [P.lavori[k.id][this.caso() * P.lavori[k.id].length | 0]], 'lavora') } else this.manda(k, [n === 'mangia' ? this.sedia(k) : P.fuoco[k.i]])
    if (n === 'mangia' && !(this.tavola > this.t)) { this.tavola = this.t + 200; this.dice('atavola', { chi: k.id }); for (const q of this.L) if (q !== k && !q.fuori && !q.fermo && !q.meta && q.stato !== 'dorme' && q.stato !== 'mangia' && q.b.fame > 0.27 && this.caso() < 0.85) { q.fatti.push(q.stato); this.stato(q, n); this.manda(q, [this.sedia(q)]); q.aspetta = 1 + 8 * this.caso() } }
  }
  stato(k, n) { if (n !== 'park') { k.salta_ = false; k.volo = null; k.alto = 0; k.posto_ = null } if (k.stato === n) return; k.stato = n; k.tempo = 0; k.da = this.t; this.dice('stato', { chi: k.id, stato: n }) }
  sedia(k) { const T = this.P.tavolo; if (k.chi.cuoca) return T.at(-1); let n = 0; for (const q of this.L) { if (q === k) break; if (!q.chi.cuoca) n++ } return T[n % (T.length - 1)] }
  /** Un giro di punti, uno dopo l'altro. Chi è in una capanna esce prima dalla porta. */
  manda(k, L, dopo = null) { if (k.capanna && dopo !== 'letto') { const l = this.P.letti[k.i], q = this.P.porte[k.capanna]; L = [l.sponda, q.dentro, q.fuori, ...L]; k.capanna = null }
    const T = this.P.tavolo, dietro = (q) => ({ x: q.x - Math.sin(q.giro) * 0.95, z: q.z + Math.cos(q.giro) * 0.95, stretto: true }) // da tavola ci si alza indietro, e ci si arriva da dietro: mai sopra i piatti
    L = L.flatMap((q) => (T.includes(q) && !q.piedi ? [dietro(q), q] : [q])); if (k.sta && T.includes(k.sta) && !k.sta.piedi) { const q = dietro(k.sta); L = [q, ...this.strade(q, L)] } else L = this.strade(k, L)
    k.strada = L.slice(1); k.meta = L[0]; k.dopo = dopo; k.sta = null }
  /** Non si passa attraverso muri, fuoco e tavola: dove la linea retta li taglia si gira attorno allo spigolo più comodo. */
  aggira(da, L) { const R = []; let p = da; for (const q of L) { R.push(...this.sentiero(p, q)); p = q } return R }
  /** Gli spigoli di tutto quello che non si attraversa, uno largo e uno raso per i vicoli stretti. Chi vede chi si calcola una volta sola, un po' per quadro. */
  get spigoli() {
    if (this.spigoli_) return this.spigoli_; const M = this.scatole = this.P.muri.map((m) => ({ x: m.x, z: m.z, c: Math.cos(m.giro ?? 0), s: Math.sin(m.giro ?? 0), w: m.w / 2, d: m.d / 2, m: m.m, r: Math.hypot(m.w / 2 + m.m, m.d / 2 + m.m) })), N = []
    this.P.muri.forEach((m, n) => { for (const o of [m.o ?? 0.7, 0.15]) for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const q = nelMondo(m, i * (m.w / 2 + m.m + o), j * (m.d / 2 + m.m + o)); if (!M.some((k, u) => u !== n && this.spazio(k, q) < k.m)) N.push({ x: q.x, z: q.z, stretto: true, ...(o < 0.2 ? { giusto: true } : {}), raso: o < 0.2, vede: null }) } })
    return this.spigoli_ = N
  }
  /** Quanto si è lontani da una scatola: sotto zero ci si è dentro. */
  spazio(m, q) { const [a, b] = this.locale(m, q); return Math.max(Math.abs(a) - m.w, Math.abs(b) - m.d) }
  /** La linea fra due punti è libera? strette: per chi parte o arriva a ridosso di un muro, il suo margine vero. */
  sgombra(p, q, strette) {
    const ex = q.x - p.x, ez = q.z - p.z, ll = ex * ex + ez * ez || 1
    for (let n = 0; n < this.scatole.length; n++) {
      const m = this.scatole[n], u = lim(((m.x - p.x) * ex + (m.z - p.z) * ez) / ll, 0, 1), hx = p.x + ex * u - m.x, hz = p.z + ez * u - m.z; if (hx * hx + hz * hz > m.r * m.r) continue
      const g = strette?.get(n) ?? m.m; if (g === null) continue; const [ax, az] = this.locale(m, p), [bx, bz] = this.locale(m, q), W = m.w + g, D = m.d + g; let t0 = 0, t1 = 1, via = false
      for (let k = 0; k < 2; k++) { const a = k ? az : ax, d = (k ? bz : bx) - a, h = k ? D : W; if (Math.abs(d) < 1e-6) { if (Math.abs(a) >= h) via = true; continue } const e = (-h - a) / d, f = (h - a) / d; t0 = Math.max(t0, Math.min(e, f)); t1 = Math.min(t1, Math.max(e, f)) } if (!via && t0 < t1) return false
    } return true
  }
  locale(m, q) { const x = q.x - m.x, z = q.z - m.z; return [x * m.c - z * m.s, x * m.s + z * m.c] }
  guardano(a) { if (a.vede) return a.vede; const N = this.spigoli; a.vede = []; for (let j = 0; j < N.length; j++) { const l = dist(a, N[j]); if (N[j] !== a && l < 45 && this.sgombra(a, N[j])) a.vede.push([j, l]) } return a.vede }
  /** La strada più corta fra due punti, di spigolo in spigolo. */
  sentiero(a, b) {
    const N = this.spigoli, strette = new Map(); this.scatole.forEach((m, n) => { const s = Math.min(this.spazio(m, a), this.spazio(m, b)); if (s < 0) strette.set(n, null) /* chi ci sta entrando o uscendo passa dalla porta */; else if (s < m.m) strette.set(n, Math.max(0, s - 0.03)) })
    if (this.sgombra(a, b, strette)) return [b]; const n = N.length, C = new Float64Array(n).fill(1e9), S = new Float64Array(n), H = new Float64Array(n), da = new Int16Array(n).fill(-1), fatto = new Uint8Array(n); let best = 1e9, fine = -1
    for (let j = 0; j < n; j++) { const l = dist(a, N[j]); S[j] = l < 60 ? l + (N[j].raso ? 0.6 : 0) : 1e9; H[j] = dist(N[j], b) } // dal punto di partenza si dà per buono, e si controlla solo se serve
    for (;;) {
      let i = -1, w = best; for (let j = 0; j < n; j++) if (!fatto[j]) { const v = Math.min(C[j], S[j]) + H[j]; if (v < w) { w = v; i = j } } if (i < 0) break
      if (S[i] <= C[i]) { if (!this.sgombra(a, N[i], strette)) { S[i] = 1e9; continue } C[i] = S[i]; da[i] = -1 } fatto[i] = 1
      if (this.sgombra(N[i], b, strette)) { best = w; fine = i; continue } for (const [j, l] of this.guardano(N[i])) { const c = C[i] + l + (N[j].raso ? 0.6 : 0); if (c < C[j]) { C[j] = c; da[j] = i } }
    }
    if (fine < 0) return [b]; const R = [b]; for (let i = fine; i >= 0; i = da[i]) R.unshift({ x: N[i].x, z: N[i].z, stretto: true, ...(N[i].giusto ? { giusto: true } : {}) }); return R
  }
  /** Un salto alla volta: chi trova la rampa occupata guarda dagli spalti. La Schiena e La Lingua si incrociano, quindi contano come una sola. */
  rampa(k) {
    const ora = (id) => this.L.some((q) => q !== k && q.stato === 'park' && q.rampa && !q.guarda_ && (q.rampa.id === id || (id === 'ovest' || id === 'sud') && (q.rampa.id === 'ovest' || q.rampa.id === 'sud'))), L = this.P.rampe.filter((r) => !ora(r.id) && (r.tipo === 'salto' || k.chi.park > 0.7))
    k.salta_ = false; if (!L.length) { k.guarda_ = true; k.rampa = null; k.guardaFino = this.t + 15 + 20 * this.caso(); const S = this.P.spalti, libero = S.filter((q) => !this.L.some((o) => o !== k && o.stato === 'park' && (o.posto_ === q))); if (!libero.length) return this.comincia(k, 'siede') /* spalti pieni: torna al fuoco */; k.posto_ = libero[k.i % libero.length]; return this.manda(k, [k.posto_], 'spalti') }
    k.guarda_ = false; k.posto_ = null; const diverse = L.filter((r) => r !== k.rampa), R = k.rampa = (diverse.length ? diverse : L)[this.caso() * (diverse.length || 1) | 0], g = R.ingresso.giro, l = k.i % 2 ? 6 : -6, di_lato = (q) => ({ x: q.x + Math.cos(g) * l, z: q.z + Math.sin(g) * l }), vicino = dist(k, R.uscita) < dist(k, R.ingresso)
    this.manda(k, [...(vicino ? [di_lato(R.uscita), di_lato(R.ingresso)] : []), R.ingresso], 'rampa') // si risale di fianco, mai lungo la linea di chi scende
  }

  // ───────── fare
  fa(k, dt) {
    if (k.aspetta > 0) { k.aspetta -= dt; this.frena(k, dt); if (k.stato === 'giro' && k.gira !== undefined) this.volta(k, k.gira, dt); return }
    if (k.stato === 'scia') return this.inPista(k, dt)
    if (k.nascosto) return this.risale(k, dt)
    if (k.cerca) return this.vaAPrendere(k, dt)
    if (!k.meta && k.stato === 'torna' && !k.inFondo) this.manda(k, [this.P.arrivo])
    if (!k.meta) { this.frena(k, dt); if (k.perso) return; const q = k.sta; if (q && k.v < 0.05) { const a = Math.min(1, dt * 4); k.x += (q.x - k.x) * a; k.z += (q.z - k.z) * a } // l'ultimo palmo, fino al posto esatto
      if (k.stato === 'park' && k.guarda_ && this.t > k.guardaFino) return this.rampa(k); if ((k.verso_ ?? k.gira) !== undefined) this.volta(k, k.verso_ ?? k.gira, dt, k.verso_ === undefined ? 2.1 : 1.5); return }
    if (k.salta_) return this.giuDalSalto(k, dt)
    if ((k.rivedi = (k.rivedi ?? 0) - dt) < 0) { k.rivedi = 0.7; if (!k.capanna && this.sviato(k)) { const [M, ...L] = this.attorno(k, k.meta, false); k.meta = M; k.strada.unshift(...L) } const G = !k.capanna && this.intorno?.giro(k, k.meta); if (G) { k.strada.unshift(...G.slice(1), k.meta); k.meta = G[0] } }
    if (!this.va(k, k.meta, dt, 1, k.strada.length > 0 && !k.meta.sosta)) return
    if (k.strada.length) { if (k.meta.sosta) { k.aspetta = k.meta.sosta; k.gira = k.meta.giro } k.meta = k.strada.shift(); return }
    const giro = k.meta.giro, dopo = k.dopo; k.gira = giro; k.sta = dopo === 'rampa' || dopo === 'pista' || dopo === 'scia' || k.stato === 'torna' ? null : k.meta; k.meta = null
    if (dopo === 'letto') k.capanna = this.P.letti[k.i].capanna
    else if (dopo === 'rampa') { k.meta = k.rampa.ingresso; k.salta_ = true; k.pronto_ = 0; k.su_ = 0; k.alto = 0 }
    else if (dopo === 'spalti') k.meta = null
    else if (dopo === 'lavora') this.dice('lavora', { chi: k.id })
    else if (dopo === 'giro') this.dice('visita', { chi: k.id })
    else if (dopo === 'pista' && this.pista) { const s = this.pista.entra + 14; k.dopo = 'scia'; k.meta = { ...posto(this.via, s, k.i % 2 ? 5 : -5) }; k.sPronta = s }
    else if (dopo === 'scia') { const g = k.chi.gemello && this.di(k.chi.gemello); if (g?.stato === 'vaInPista' && !g.fermo && !(g.dopo === 'scia' && g.meta && !g.strada?.length && dist(g, g.meta) < 1.5) && (k.atteso = (k.atteso ?? 0) + 0.5) < 240) { k.meta = { x: k.x, z: k.z, giro: k.rotta }; k.dopo = 'scia'; k.aspetta = 0.5; return } k.atteso = 0 // aspetta il gemello, contando da quando è arrivato, poi giù insieme
      k.dopo = null; k.s = k.sPronta; k.l = k.i % 2 ? 5 : -5; if (k.cerca) { this.cercaLungo(k); return } this.stato(k, 'scia') }
    else if (k.stato === 'torna') { this.dice('tornato', { chi: k.id }); this.comincia(k, k.b.fame > 0.35 ? 'mangia' : 'siede') }
  }
  /** Si gira, guarda il salto, parte. Dal ciglio vola davvero: la quota è quella della sua velocità, non un'animazione. alto: metri sopra la neve. */
  giuDalSalto(k, dt) {
    const R = k.rampa, U = R.uscita; if (k.pronto_ < 1) { k.v = 0; if (this.volta(k, R.ingresso.giro, dt) < 0.06) k.pronto_ += dt / (0.7 + 0.2 * (k.i % 7)); return }
    const tx = Math.sin(R.ingresso.giro), tz = -Math.cos(R.ingresso.giro), manca = (U.x - k.x) * tx + (U.z - k.z) * tz, terra = (x, z) => this.quota(x, z) + quotaPark(x, z), h0 = terra(k.x, k.z), g = (h0 - terra(k.x + tx * 0.6, k.z + tz * 0.6)) / 0.6
    if (!k.volo) k.v += lim((manca < 14 ? Math.sqrt(2 * 2.2 * Math.max(0, manca)) : (R.tipo === 'salto' ? 8.6 : 5.6) + 0.25 * (k.i % 7)) - k.v, -3.2 * dt, (2.2 + 3 * Math.max(0, g)) * dt)
    k.x += tx * k.v * dt; k.z += tz * k.v * dt; this.volta(k, R.ingresso.giro, dt); const h = terra(k.x, k.z), y0 = h0 + k.alto
    if (k.volo) { k.volo.vy -= 9.81 * dt; k.volo.t += dt; const y = y0 + k.volo.vy * dt; if (y <= h) { this.dice('atterra', { chi: k.id, aria: k.volo.t, rampa: R.id, v: k.v }); k.alto = 0; k.volo = null; k.su_ = 0 } else k.alto = y - h }
    else { const vy = (h - h0) / dt; if (R.tipo === 'salto' && vy < k.su_ - 1.2) { k.volo = { vy: k.su_, t: 0 }; k.alto = Math.max(0, h0 - h) } k.su_ = k.volo ? 0 : vy } // la neve finisce di colpo: da qui è in aria
    if (manca < 0.4 || k.v < 0.05 && manca < 3) { k.salta_ = false; k.volo = null; k.alto = 0; k.v = 0; k.meta = null; k.gira = undefined; k.giroPark = (k.giroPark ?? 0) + 1; this.dice('salto', { chi: k.id, rampa: R.id }); if (k.tempo > MINIMO.park && this.basta(k)) k.rampa = null; else this.rampa(k) }
  }
  basta(k) { const V = this.voglie(k), p = V.park; return Math.max(V.dorme, V.mangia, V.siede, V.vaInPista) > p + 0.05 || k.b.stanco > 0.75 }

  /** In pista: si segue la linea con curve sue, non una sinusoide uguale per tutti. */
  inPista(k, dt) {
    const via = this.via, fine = k.casa ? this.pista.esce : via.lunga - 25; if (k.perso) { this.frena(k, dt); if (k.traverso) { const T = posto(via, k.s); this.volta(k, Math.atan2(T.tx, -T.tz) + (k.i % 2 ? 1.3 : -1.3), dt, 1.1) } return }
    const v0 = k.v, g_ = this.accanto(k); k.v += lim((g_ ? g_.i < k.i ? lim(g_.v + 0.5 * (g_.s - k.s), 3, k.chi.scia + 3) : k.chi.scia * (0.9 + 0.1 * Math.sin(k.s / 47)) * lim(1 - (k.s - g_.s) / 25, 0.5, 1) : k.chi.scia * (0.9 + 0.1 * Math.sin(k.s / 47 + k.i))) - k.v, -4.5 * dt, 1.8 * dt); if (k.s > fine - 30 && !k.casa) k.v = Math.min(k.v, Math.max(1.2, Math.sqrt(2 * 2.4 * Math.max(0, fine - k.s)) + 0.6))
    const gara = k.gara; if (gara && k.s <= fine - 30) k.v = Math.max(0, v0 + lim(gara.v - v0, (gara.forte ? -7 : -4.5) * dt, 3.2 * dt)) /* krampus-gara.js */; else if (k.calma > this.t) k.v = Math.max(3, v0 - 3 * dt) // ci sono bambini: piano
    k.s = Math.min(fine, k.s + k.v * dt); const [amp, onda] = k.chi.curve ?? [3.5 + 2 * Math.sin(k.i * 2.3), 30 + 5 * k.i], G = this.accanto(k); let bimbo = false, vuole = amp * Math.sin(k.s * 6.283 / onda + k.i) + 3 * Math.sin(k.s / 90 + k.i * 1.7); if (G && Math.abs(G.s - k.s) < 14) vuole = k.i < G.i ? 4.6 + amp * Math.sin(k.s * 6.283 / onda) : -G.l /* a specchio */; else for (const q of this.L) if (q !== k && q.stato === 'scia' && !q.perso && Math.abs(q.s - k.s) < 6 && Math.abs(q.l - k.l) < 2.2) vuole += (k.l > q.l || k.l === q.l && k.i > q.i ? 2.6 : -2.6) // non si passano attraverso
    if (gara) vuole = gara.l; if (k.scansa) { const a = k.scansa, f = k.l >= a.l ? 1 : -1; if ((vuole - a.l) * f < a.largo) vuole = a.l + f * a.largo } // a chi gioca si gira al largo
    const scudo = k.scudo?.length ? k.scudo : null; if (scudo) { const T = posto(via, k.s); for (const b of scudo) { b.x += (b.vx ?? 0) * dt; b.z += (b.vz ?? 0) * dt; const dx = b.x - k.x, dz = b.z - k.z, a = dx * T.tx + dz * T.tz, l = k.l - dx * T.tz + dz * T.tx; if (a > 0 && a < 10 + 1.6 * k.v && Math.abs(k.l - l) < 3.4) k.calma = Math.max(k.calma ?? 0, this.t + .4) /* ne ha uno davanti: rallenta prima, non all'ultimo */; if (a < -2 || a > 8 + 1.3 * k.v || Math.abs(vuole - l) > 3.2 && (vuole - l) * (k.l - l) > 0 /* dalla stessa parte: non gli taglia la strada */) continue; let f = k.l >= l ? 1 : -1; if (Math.abs(l + f * 3.2) > 10) f = -f; vuole = l + f * 3.2; bimbo ||= !b.adulto } const a = k.scansa; if (a && !bimbo && Math.abs(vuole - a.l) < a.largo - .3) vuole = a.l + (k.l >= a.l ? 1 : -1) * a.largo /* per scansare un adulto non viene addosso a te: piuttosto frena (cedi) */ } // bambini, allievi e maestri: ci passa a più di tre metri
    const Q0 = { x: k.x, z: k.z }; k.l += lim((vuole - k.l) * 1.6, -0.55 * k.v, 0.55 * k.v) * dt
    let Q = posto(via, k.s, k.l); const fatta = dist(Q, Q0), piu = k.v * dt * 1.12; if (fatta > piu && piu > 0) { k.s -= k.v * dt * (1 - piu / fatta); Q = { x: Q0.x + (Q.x - Q0.x) * piu / fatta, z: Q0.z + (Q.z - Q0.z) * piu / fatta } } // all'esterno di una curva stretta la strada è più lunga: non si accelera di colpo, e il punto sulla pista aspetta
    if (scudo) { const m = { x: Q0.x, z: Q0.z, vx: (Q.x - Q0.x) / dt, vz: (Q.z - Q0.z) / dt, raggio: .7, frena: 6 }; if (cedi(m, scudo, dt)) { Q = { x: Q0.x + m.vx * dt, z: Q0.z + m.vz * dt }; const P = lungo(via, Q.x, Q.z, k.s); k.s = Math.min(fine, P.s); k.l = P.l; k.v = Math.min(k.v, Math.hypot(m.vx, m.vz)) } } // e se non c'è posto frena prima
    k.x = Q.x; k.z = Q.z; if (dist(k, Q0) > 0.01) this.volta(k, Math.atan2(k.x - Q0.x, -(k.z - Q0.z)), dt, 2.6); else if (gara?.volto) this.volta(k, Math.atan2(gara.volto.x - k.x, k.z - gara.volto.z), dt, 1.7) // fermo accanto a te: si gira verso di te
    if (k.chi.saltini || k.volo) { if (k.volo) { k.volo.vy -= 9.81 * dt; k.volo.t += dt; k.alto += k.volo.vy * dt; if (k.alto <= 0) { k.alto = 0; k.volo = null; k.dopo_ = k.s + 5 + 9 * this.caso() } } else if (k.s > (k.dopo_ ?? 0) && k.v > 5 && !gara && !(k.calma > this.t) && !k.scudo?.length /* coi bambini vicino niente saltelli */) k.volo = { vy: 1.3 + 0.8 * this.caso(), t: 0 } }
    // Chi non sa orientarsi, se è stanco o col buio, a metà pista si siede e aspetta che venga qualcuno. Non lo ammette.
    if (!k.preso && !gara && k.s < fine - 80 && !(k.prova > this.t)) { k.prova = this.t + 12; if (this.caso() < (1 - k.chi.orientamento) * (0.05 + 0.2 * k.b.stanco + 0.25 * (1 - this.aria.luce))) { k.perso = true; k.persoDa = this.t; this.dice('perso', { chi: k.id }) } }
    if (k.s >= fine - 0.5) { if (k.casa) { k.casa = false; this.stato(k, 'torna'); this.manda(k, [...this.P.entra.slice(1), this.P.arrivo]) /* si lascia la pista e si scende nella conca */ } else { k.giri--; this.stato(k, 'torna'); k.risale = 0; k.meta = null; k.inFondo = true; k.nascosto = !this.vede(k.x, k.z) } }
  }
  /** Il gemello, se scia lì accanto. */
  accanto(k) { const g = k.chi.gemello && this.di(k.chi.gemello); return g && g.stato === 'scia' && !g.perso && !g.fermo && !k.perso && !g.gara && !k.gara && g.casa === k.casa && Math.abs(g.s - k.s) < 120 ? g : null }
  /** Risale con l'impianto: fuori dalla vista di chi gioca, col tempo vero. Ricompare in cima solo dove non lo si vede spuntare. */
  risale(k, dt) {
    k.v = 0; k.risale += dt; if (k.risale < this.via.lunga / 4) return
    const g = k.chi.gemello && this.di(k.chi.gemello), con = g && g.stato === 'scia' && g.s < 60 && !g.perso; if (g && k.risale < this.via.lunga / 2 && (g.inFondo && g.risale < this.via.lunga / 4 || g.stato === 'scia' && !g.perso && !g.casa && !con)) return // in cima si aspettano
    const L_ = g && g.i < k.i ? -9 : 9 + k.i % 7, Q = posto(this.via, 2, L_); if (this.vede(Q.x, Q.z)) return
    k.nascosto = false; k.inFondo = false; k.x = Q.x; k.z = Q.z; k.rotta = Math.atan2(Q.tx, -Q.tz); k.s = 2; k.l = L_; k.dopo_ = 0
    k.casa = con ? g.casa : !(k.giri > 0 && this.aria.luce > 0.8 && k.b.stanco < 0.8 && k.b.fame < 0.6); this.stato(k, 'scia') // o un'altra discesa intera, o solo fin dove si gira per casa
  }

  // ───────── chi manca
  conta(dt) {
    const casa = this.L.filter((k) => !k.fuori && !k.fermo && !k.salta_ && k.stato !== 'dorme'), h = dt / VITA.ora, A = this.aria
    for (const m of this.L) {
      if (m.inFondo && !m.nascosto && !this.vede(m.x, m.z)) m.nascosto = true // in fondo aspettava che nessuno guardasse
      if (!m.fuori) { m.preso = false; m.ansia = 0; m.chiesto = false; continue }
      if (m.perso && !m.fermo && this.t - m.persoDa > 60) { const q = this.L.find((o) => o !== m && o.stato === 'scia' && !o.perso && !o.fermo && dist(o, m) < 14); if (q) { this.dice('trovato', { chi: q.id, di: m.id }); m.perso = false; m.preso = true; m.ansia = 0; m.giri = 0; m.casa = m.s < this.pista.esce - 5; m.aspetta = 1.5; q.aspetta = 2.5; continue } } // chi gli passa accanto non tira dritto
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
    const dx = M.x - k.x, dz = M.z - k.z, l = Math.hypot(dx, dz); if (passa && l < (M.giusto ? 0.45 : M.stretto ? 0.75 : 0.7 + 0.8 * k.v)) return true // un punto del giro: ci si passa accanto senza fermarsi
    if (l < 0.35) { k.v = 0; if (l > 0.02) { k.x += dx * Math.min(1, dt * 4); k.z += dz * Math.min(1, dt * 4) } return true }
    const fuori = this.volta(k, Math.atan2(dx, -dz) + this.scansa(k, dx / l, dz / l, l), dt), g = (this.quota(k.x, k.z) - this.quota(k.x + dx / l * 6, k.z + dz / l * 6)) / 6, lungo = k.stato !== 'siede' && l > 25, sci = lungo || k.stato === 'torna' && g > 0.03, base = sci ? lim(k.chi.passo * (l > 60 ? 2.1 : 1.5) * (1 - lim(-g * 0.8, 0, 0.25)) + 34 * Math.max(0, g), k.chi.passo, k.stato === 'park' ? 10 : k.chi.scia) : k.chi.passo
    const v = Math.min(Math.min(base * fretta, Math.max(base, k.chi.scia * 0.8)) * lim(1.25 - fuori * 0.8, 0.12, 1), fuori > 0.5 ? 0.4 + l * 0.7 : 99, passa ? 99 : Math.sqrt(2 * 1.6 * l) * 0.8 + 0.12) * this.cede(k, dt) * (sci ? 1 : k.fatica ?? 1); k.v += lim(v - k.v, -2.6 * dt, 1.5 * dt); const x = k.x + Math.sin(k.rotta) * k.v * dt, z = k.z - Math.cos(k.rotta) * k.v * dt; if (this.intorno) this.intorno.muovi(k, x, z); else { k.x = x; k.z = z } k.sci = !!sci; return false
  }

  /** Precedenza: chi viene dopo nell'elenco rallenta e lascia passare, ma mai per più di tre secondi. Così davanti a una porta stretta si entra uno alla volta. */
  cede(k, dt) {
    k.ceduto = Math.max(0, (k.ceduto ?? 0) - dt * 0.5); if (k.stato === 'scia' || k.cerca || k.v > 3 || k.ceduto > 3) { return 1 } const tx = Math.sin(k.rotta), tz = -Math.cos(k.rotta)
    for (const q of this.L) { if (q === k || q.i > k.i || !q.meta || q.nascosto || q.fermo) continue; const dx = q.x - k.x, dz = q.z - k.z, l = dx * dx + dz * dz; if (l > 1.5 || q.v < 0.15 || dx * tx + dz * tz < 0.1) continue; k.ceduto += dt * 1.5; return 0.12 } return 1
  }
  /** I cerchi di chi sta seduto attorno a un fuoco: centro, quanto è largo il giro da fuori, e i varchi fra una sedia e l'altra. */
  get anelli() {
    return this.anelli_ ??= this.P.muri.flatMap((m) => { const S = this.P.fuoco.filter((s) => dist(s, m) < 3.2); if (S.length < 3) return []; const A = S.map((s) => Math.atan2(s.x - m.x, s.z - m.z)).sort((a, b) => a - b); return [{ x: m.x, z: m.z, R: Math.max(...S.map((s) => dist(s, m))) + 1.2, r: Math.max(...S.map((s) => dist(s, m))), varchi: A.map((a, i) => a + ((i + 1 < A.length ? A[i + 1] : A[0] + 2 * Math.PI) - a) / 2) }] })
  }
  /** La strada verso un punto quando c'è gente seduta: si esce dal varco più vicino, si gira da fuori e si rientra solo se chi si cerca è dentro. */
  attorno(k, M, alzati = true) {
    const L = [], T = alzati && this.P.tavolo.find((s) => !s.piedi && dist(k, s) < 0.6); let p = k; if (T) L.push(p = { x: T.x - Math.sin(T.giro) * 0.95, z: T.z + Math.cos(T.giro) * 0.95, stretto: true })
    for (const c of [...this.anelli].sort((a, b) => dist(a, k) - dist(b, k))) {
      const su = (a, r) => ({ x: c.x + r * Math.sin(a), z: c.z + r * Math.cos(a), stretto: true, giusto: true }), ang = (q) => Math.atan2(q.x - c.x, q.z - c.z), dentro = (q) => dist(q, c) < c.r + 0.5, dx = M.x - p.x, dz = M.z - p.z, u = lim(((c.x - p.x) * dx + (c.z - p.z) * dz) / (dx * dx + dz * dz || 1), 0, 1)
      if (Math.hypot(p.x + dx * u - c.x, p.z + dz * u - c.z) > c.r + 0.75) continue
      let a = ang(p), b = ang(M); const varco = (q, verso) => c.varchi.reduce((m, v) => { const d = gira(v - q), n = Math.abs(d) - (d * verso > 0 ? 0.2 : 0); return n < m[0] ? [n, v] : m }, [9, 0])[1]
      if (dentro(p)) { a = varco(a, gira(b - a)); L.push(su(a, c.r)) } const v = dentro(M) ? b = varco(b, -gira(b - a)) : null
      for (let g = gira(b - a), n = Math.ceil(Math.abs(g) / 0.6), i = 0; i <= n; i++) { L.push(p = su(a + g * i / (n || 1), c.R)); const ex = M.x - p.x, ez = M.z - p.z, w = lim(((c.x - p.x) * ex + (c.z - p.z) * ez) / (ex * ex + ez * ez || 1), 0, 1); if (v === null && Math.hypot(p.x + ex * w - c.x, p.z + ez * w - c.z) > c.r + 0.78) break }
      if (v !== null) L.push(p = su(b, c.r))
    } return this.aggira(k, [...L, M])
  }
  /** Scansando gli altri si può finire fuori strada, e da lì la linea dritta passerebbe in mezzo a chi sta seduto al fuoco. */
  sviato(k) { const M = k.meta; return !M.giusto && dist(k, M) > 2.5 && this.anelli.some((c) => { if (dist(M, c) < c.r + 0.5) return false; const dx = M.x - k.x, dz = M.z - k.z, u = lim(((c.x - k.x) * dx + (c.z - k.z) * dz) / (dx * dx + dz * dz), 0, 1); return u > 0 && Math.hypot(k.x + dx * u - c.x, k.z + dz * u - c.z) < c.r + 0.2 }) }
  /** Un giro intero, un pezzo per volta. */
  strade(da, L) { return L.flatMap((q, i) => this.attorno(i ? L[i - 1] : da, q, false)) }
  /** Verso qualcuno che si muove: il giro si rifà ogni mezzo secondo. */
  verso(k, M, dt, fretta) {
    if (!k.via_ || (k.via_.t -= dt) < 0) { const L = this.attorno(k, M), G = this.intorno?.giro(k, L[0]); k.via_ = { t: 0.5, L: G ? [...G, ...L] : L } }
    const V = k.via_.L; if (V.length > 1) { if (this.va(k, V[0], dt, V[0].stretto ? Math.min(fretta, 1.15) : fretta, true)) V.shift(); return false } return this.va(k, M, dt, fretta)
  }
  /** Un punto è dentro quel muro? */
  dentro(m, q) { const [u, w] = versoLocale(m, q.x, q.z); return Math.abs(u) < m.w / 2 + 0.3 && Math.abs(w) < m.d / 2 + 0.3 }
  /** Qui si può stare in piedi: né dentro un muro né nel fuoco o sulla tavola. */
  libero(x, z, m_ = 0.35) { return !this.P.muri.some((m) => { const [u, w] = versoLocale(m, x, z); return Math.abs(u) < m.w / 2 + m_ && Math.abs(w) < m.d / 2 + m_ }) && (this.intorno?.posto(x, z) ?? true) }
  /** Chi ha un altro davanti gli passa di fianco, tutti dallo stesso lato: così due che si incrociano non si bloccano. */
  scansa(k, tx, tz, l) { if (l < 1.4 || k.cerca) return 0; const foga = k.lite?.token > 0 && k.lite.ruolo === 'addosso' /* chi ti insegue in una lite si fa largo fra i curiosi: girando attorno a tutti ti perdeva */; let a = 0; for (const q of this.tu ? [...this.L, this.tu] : this.L) { if (q === k || q.nascosto || q === this.tu && k.fase) continue; const dx = q.x - k.x, dz = q.z - k.z, u = dx * tx + dz * tz, w = dx * tz - dz * tx; if (u < 0.1 || u > 1.6 + 0.5 * k.v || u > l - 0.6 || Math.abs(w) > (foga ? 0.5 : 0.85) || foga && u > 1.1) continue; a = Math.max(a, foga ? 0.45 : 0.75 * (1 - Math.abs(w) / 0.85) + 0.2) }
    const g = Math.atan2(tx, -tz), libero = (s) => { const q = { x: k.x + 1.1 * Math.sin(g + s), z: k.z - 1.1 * Math.cos(g + s) }; return !this.P.muri.some((m) => { if (!s && m.id || Math.abs(m.x - q.x) + Math.abs(m.z - q.z) > m.w + m.d + 1) return false; const [u, w] = versoLocale(m, q.x, q.z); return Math.abs(u) < m.w / 2 + 0.25 && Math.abs(w) < m.d / 2 + 0.25 }) }; if (!a) { if (libero(0)) return 0; a = 0.8 } return libero(a) ? a : libero(-a) ? -a : 0 }

  /** L'orologio del gioco è saltato avanti (la notte, un altro giorno): i bisogni vanno avanti lo stesso, e chi era fuori è a casa. */
  salta(ore, { luce = 1 } = {}) { for (const k of this.L) { const b = k.b, notte = luce < 0.4 || ore > 5; Object.assign(k, { perso: false, nascosto: false, inFondo: false, cerca: null, dopo: null, meta: null, strada: [], casa: false, salta_: false, volo: null, alto: 0, ansia: 0 }); b.sonno = lim(b.sonno + ore * (notte ? -0.12 : 0.06), 0.05, 1); b.fame = lim(b.fame + ore * 0.05, 0, 0.8); b.stanco = 0; b.noia = lim(b.noia + ore * 0.03, 0, 0.7); b.freddo = 0.1; const n = luce < 0.4 && b.sonno > 0.4 ? 'dorme' : 'siede', M = n === 'dorme' ? this.P.letti[k.i] : this.P.fuoco[k.i]; k.stato = n; k.tempo = 60 * this.caso(); k.x = M.x; k.z = M.z; k.rotta = M.giro; k.capanna = n === 'dorme' ? M.capanna : null; k.v = 0 } }

  // ───────── nel salvataggio: come stanno e dove, non il film
  esporta() { return { v: 1, L: this.L.map((k) => [k.id, ...['fame', 'sonno', 'noia', 'freddo', 'solo', 'stanco'].map((n) => +k.b[n].toFixed(2)), SEDUTI.has(k.stato) ? k.stato : 'siede']) } }
  leggi(q) { if (q?.v !== 1 || !Array.isArray(q.L)) return; for (const r of q.L) { const k = this.di(r?.[0]); if (!k) continue; ['fame', 'sonno', 'noia', 'freddo', 'solo', 'stanco'].forEach((n, i) => { if (Number.isFinite(r[i + 1])) k.b[n] = lim(r[i + 1], 0, 1) }); const s = r[7]; if (SEDUTI.has(s)) { const M = s === 'dorme' ? this.P.letti[k.i] : s === 'mangia' ? this.sedia(k) : this.P.fuoco[k.i]; k.stato = s; k.capanna = s === 'dorme' ? M.capanna : null; k.x = M.x; k.z = M.z; k.rotta = M.giro; k.meta = null } } }
}
