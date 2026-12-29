// Le voci che girano. Chi ti ha visto fare qualcosa lo racconta, ma solo a chi gli sta davvero accanto, e ci mette il tempo che serve a dirlo.
// Passando di bocca in bocca la storia cambia: chi esagera la gonfia, chi è prudente la smorza, il colore della giacca si perde. Vale anche per il bene.
// Chi ti vuole bene non crede al male. Le scuse girano sulla stessa strada. Bambini e scuola non sentono, non raccontano e non sono mai l'argomento.
// Qui ci sono solo conti: chi sa che cosa. Che cosa si vede lo fa dicerie-segni.js; quello che uno ha vissuto di persona sta in memoria-incontri.js.
import { FATTI, chiE, deposito } from './memoria-incontri.js'
import { lim } from './percezione.js'
import { vivo } from './vivo.js'

/** Persone che sanno qualcosa e storie per testa; secondi fra un controllo e l'altro; metri a cui ci si parla, in piedi e a tavola, e fin dove si origlia al tavolo accanto; secondi per dirla (chi è socievole meno); passaggi al massimo; metri da te sotto cui stanno zitti. */
export const DICE = { attive: true, quante: 120, per: 3, ogni: 0.4, vicino: 2.1, tavola: 2.8, origlia: 4.5, dice: [4, 13], frase: 4.2, mani: 4, zitti: 2.4, tace: 0.2, conta: 0.3, soglia: 0.05, assente: 20, giro: 45, giri: 8, viaggi: 24 }
const SCALA = ['insistenza', 'blocco', 'spintone', 'urto', 'rissa'], lungo = (a, b) => (a.siede && b.siede ? DICE.tavola : DICE.vicino), caso = (n) => { const x = Math.sin(n * 91.7 + 47.3) * 43758.5453; return x - Math.floor(x) }, lerp = (a, b, k) => a + (b - a) * k
const conta = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 99991; return h }
const NOMI = Object.keys(FATTI), num = (v, a, b, se) => (Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : se)

/** Quanto resta in testa: chi è poco paziente tiene il rancore, chi è socievole tiene il bene. Secondi in cui si dimezza; una discesa sono circa 300. */
export const tiene = (v, t) => (v.segno < 0 ? 700 + 2900 * (1 - t.pazienza) : 1100 + 2600 * t.socievole) * (v.mani ? 0.75 : 1) * (0.6 + 0.6 * v.peso0)
export const vale = (v, ora) => v.peso * 2 ** (-Math.max(0, ora - v.t) / (v.dura || 1))
/** Come la racconta lui: una storia nuova, un passaggio più in là. t: i suoi tratti. */
export function cambia(v, t, chi) {
  const k = caso(conta(chi) + v.id * 7.3 + v.mani * 3.1), k2 = caso(conta(chi) * 1.7 + v.id), gonfia = lim(0.55 * t.socievole + 0.75 * (1 - t.prudenza) - 0.25, 0, 1); let fatto = v.fatto, passi = v.passi
  const i = SCALA.indexOf(v.fatto); if (v.segno < 0 && i >= 0) { const d = k < 0.2 + 0.6 * gonfia && passi < 2 && i < 4 ? 1 : k > 0.93 && passi > -1 && i > 0 ? -1 : 0; fatto = SCALA[i + d]; passi += d } else if (v.fatto === 'bere' && k < 0.4 * gonfia) { fatto = 'aiuto'; passi++ }
  return { ...v, fatto, passi, mio: false, no: null, peso: lim(v.peso * (0.68 + 0.72 * gonfia), 0, 1), mani: v.mani + 1, certo: v.certo * (0.74 + 0.16 * t.prudenza), abito: k2 < 0.3 ? '' : v.abito }
}

export class Dicerie {
  constructor(quante = DICE.quante) { this.quante = quante; this.L = new Map(); this.n = 1; this.prossimo = 0; this.incontri = new Map(); this.racconti = new Map(); this.viaggi = []; this.quadri = new Map(); this.scritto = -1e9; this.sporca = false; this.registro = []; this.stelle = 0; const io = deposito()?.io; if (io?.voci) this.leggi(io.voci) }
  get size() { return this.L.size }
  di(chi) { return this.L.get(chi) }
  /** Uno l'ha vissuto o visto. Torna il numero della storia: chi era lì con lui racconta la stessa. quanto: 1 se è toccato a lui. */
  nasce(chi, ora, fatto, t, { id = 0, quanto = 1, abito = '', x = 0, z = 0, mio = false } = {}) {
    const F = FATTI[fatto], bene = F?.bene ?? 0, forza = F ? Math.max(F.male, bene) : 0; if (!DICE.attive || forza < DICE.conta) return 0
    const segno = bene > 0 ? 1 : -1, L = this.L.get(chi) ?? []; if (!id) { const stessa = L.find((v) => v.mani === 0 && v.fatto === fatto && ora - v.t < 60); if (stessa) { stessa.t = ora; stessa.peso = Math.min(1, stessa.peso + 0.15 * forza); this.sporca = true; return stessa.id } id = this.n++ }
    this.mette(chi, { id, segno, fatto, peso: Math.min(1, forza * quanto), peso0: forza, mani: 0, passi: 0, certo: 1, abito, x: Math.round(x), z: Math.round(z), t: ora, dura: 0, pace: false, mio, da: '' }, t, ora); return id
  }
  mette(chi, v, t, ora) {
    const L = this.L.get(chi) ?? [], c = L.findIndex((o) => o.id === v.id); v.t = ora; v.dura = tiene(v, t)
    if (c >= 0) { const o = L[c]; if (o.mani <= v.mani) { o.certo = Math.min(1, o.certo + 0.1); if (v.pace && !o.pace) this.placa(o); return false } L.splice(c, 1) }
    L.push(v); if (L.length > DICE.per) { let k = 0; for (let i = 1; i < L.length; i++) if (vale(L[i], ora) < vale(L[k], ora)) k = i; L.splice(k, 1) }
    this.L.delete(chi); this.L.set(chi, L); if (this.L.size > this.quante) { let via = null, m = 9; for (const [k, q] of this.L) { if (k === chi) continue; const f = Math.max(...q.map((o) => vale(o, ora))); if (f < m) { m = f; via = k } } this.L.delete(via) }
    this.sporca = true; return true
  }
  placa(v) { v.pace = true; v.peso *= 0.35; this.sporca = true }
  /** Ti sei scusato, o hai rimediato: da adesso racconta anche quello, e la voce si sgonfia strada facendo. */
  pace(chi) { for (const v of this.L.get(chi) ?? []) if (v.segno < 0 && !v.pace) this.placa(v) }
  /** Che cosa pensa di te per sentito dire. Una sola storia per parte: la più forte. Scrive in `o`. */
  sente(chi, ora, o) {
    o.male = o.bene = 0; o.voce = null; const L = this.L.get(chi); if (!L) return o; let m = 0
    for (let i = L.length - 1; i >= 0; i--) { const v = L[i]; let q = vale(v, ora) * (0.55 + 0.45 * v.certo); if (q < DICE.soglia) { L.splice(i, 1); if (!L.length) this.L.delete(chi); continue } if (v.mio) continue /* l'ha vissuto lui: conta quello che ricorda, non quello che racconta */; if (v.segno < 0) o.male = Math.max(o.male, q); else o.bene = Math.max(o.bene, q); if (q > m) { m = q; o.voce = v } }
    return o
  }
  /** Che cosa avrebbe da dire a `b` che b non sa. */
  daDire(chi, b, ora) { let m = null, q = 0.12; for (const v of this.L.get(chi) ?? []) { if (v.mani >= DICE.mani || v.no?.includes(b)) continue; const o = this.L.get(b)?.find((k) => k.id === v.id); if (o && !(v.pace && !o.pace)) continue; const k = vale(v, ora) + (v.pace ? 0.12 : 0); if (k > q) { q = k; m = v } } return m }
  /** Detto fino in fondo. Torna 'sa', 'difende' (ti vuole bene: non ci crede), 'dubita' (ce l'ha con te: il bene non lo crede) o ''. */
  dice(a, b, v, ora, cuore = null) {
    if (a.t.eta === 'bambino' || b.t.eta === 'bambino') return ''; const o = this.L.get(b.chi)?.find((k) => k.id === v.id)
    if (o) { if (v.pace && !o.pace) { this.placa(o); this.nota(ora, a.chi, b.chi, o, 'pace'); return 'sa' } return '' }
    const q = cuore?.(b.chi, ora), no = () => { (v.no ??= []).push(b.chi); if (v.no.length > 6) v.no.shift() } // gliel'ha già detto: non insiste
    if (v.segno < 0 && q && q.bene > 0.3 && q.bene > q.male) { no(); v.peso *= 0.7; this.nota(ora, a.chi, b.chi, v, 'difende'); return 'difende' } if (v.segno > 0 && q && q.male > 0.35 && q.male > q.bene) { no(); this.nota(ora, a.chi, b.chi, v, 'dubita'); return 'dubita' }
    const n = cambia(v, a.t, a.chi); n.da = a.chi; this.mette(b.chi, n, b.t, ora); this.nota(ora, a.chi, b.chi, n, 'sa'); return 'sa'
  }
  nota(ora, da, a, v, come) { this.registro.push({ t: Math.round(ora), da, a, id: v.id, fatto: v.fatto, mani: v.mani, peso: Math.round(v.peso * 100) / 100, come }); if (this.registro.length > 60) this.registro.shift() }

  // ───────── Chi si incontra davvero
  /** gente: [{ chi, t, x, y, z, vx, vz, libero, p, visto: ora }], sempre lo stesso oggetto per la stessa persona, tutti quelli in scena; tu: { x, z }; vede(a, b): niente muri in mezzo. Ogni 0,4 secondi. */
  incontra(gente, tu, ora, dt, vede = null, cuore = null) {
    for (const [k, r] of this.racconti) { const a = r.a, b = r.b, l = Math.hypot(a.x - b.x, a.z - b.z); if (l > lungo(a, b) + 0.7 || !a.libero || !b.libero || a.visto !== ora || b.visto !== ora) { this.racconti.delete(k); this.incontri.delete(k + '>' + b.chi); continue } if (Math.hypot(a.x - tu.x, a.z - tu.z) < DICE.zitti || Math.hypot(b.x - tu.x, b.z - tu.z) < DICE.zitti) { r.zitto = ora; continue } r.f += dt; if (r.f >= r.dura) { r.esito = this.dice(a, b, r.v, ora, cuore); if (a.siede && r.esito === 'sa') this.origliano(gente, a, b, r.v, ora, cuore); r.fine = ora; this.racconti.delete(k); this.incontri.delete(k + '>' + b.chi); vivo.manda('diceria', { da: a.p, a: b.p, v: r.v, esito: r.esito }) } }
    if (!this.L.size) return; const presi = new Set(); for (const r of this.racconti.values()) { presi.add(r.a.chi); presi.add(r.b.chi) }
    for (const a of gente) {
      if (!a.libero || !this.L.has(a.chi) || presi.has(a.chi) || a.t.socievole < DICE.tace && !this.L.get(a.chi).some((v) => v.mani === 0 && v.peso > 0.6)) continue
      for (const b of gente) {
        if (b === a || !b.libero || presi.has(b.chi) || Math.abs(a.x - b.x) > DICE.tavola || Math.abs(a.z - b.z) > DICE.tavola || Math.abs(a.y - b.y) > 1.2) continue; if (Math.hypot(a.x - b.x, a.z - b.z) > lungo(a, b) || Math.hypot((a.vx ?? 0) - (b.vx ?? 0), (a.vz ?? 0) - (b.vz ?? 0)) > 0.45) continue
        const v = this.daDire(a.chi, b.chi, ora); if (!v || vede && !vede(a, b)) continue; const k = a.chi + '>' + b.chi, c = this.incontri.get(k) ?? { t: 0, visto: ora }; if (ora - c.visto > 3) c.t = 0; c.t += Math.min(1, ora - c.visto || dt); c.visto = ora; this.incontri.set(k, c)
        if (c.t < lerp(DICE.dice[1], DICE.dice[0], a.t.socievole) * (0.7 + 0.6 * caso(conta(k)))) continue
        this.racconti.set(a.chi, { a, b, v, f: 0, dura: DICE.frase * (0.8 + 0.5 * a.t.socievole), zitto: -9 }); presi.add(a.chi); presi.add(b.chi); break
      }
    }
    if (this.incontri.size > 80) for (const [k, c] of this.incontri) if (ora - c.visto > 5) this.incontri.delete(k)
  }
  /** A tavola si parla forte: chi è al tavolo accanto, se è un curioso, ne coglie metà. */
  origliano(gente, a, b, v, ora, cuore) { for (const q of gente) if (q !== a && q !== b && q.libero && Math.abs(q.y - a.y) < 1.2 && Math.hypot(q.x - a.x, q.z - a.z) < DICE.origlia && caso(conta(q.chi) + v.id) < 0.75 * q.t.socievole && !this.L.get(q.chi)?.some((k) => k.id === v.id)) { const era = v.certo; v.certo *= 0.6; this.dice(a, q, v, ora, cuore); v.certo = era } }
  /** Un gruppo si spegne (te ne sei andato): ci si ricorda chi era fermo accanto a chi. */
  fotografa(nome, gente, ora) { this.quadri.set(nome, { ora, L: gente.map(({ chi, t, x, y, z, vx = 0, vz = 0, siede, libero }) => ({ chi, t, x, y, z, siede, libero: libero && Math.hypot(vx, vz) < 0.3 })) }); if (this.quadri.size > 12) this.quadri.delete(this.quadri.keys().next().value) }
  /** Sei tornato: chi era fermo insieme ha continuato a parlarsi, uno per volta. Chi stava da solo non ha saputo niente. */
  recupera(nome, ora, cuore = null) {
    const Q = this.quadri.get(nome); if (!Q) return 0; this.quadri.delete(nome); if (ora - Q.ora < DICE.assente) return 0; let n = 0; const giri = Math.min(DICE.giri, Math.floor((ora - Q.ora) / DICE.giro))
    for (let g = 0; g < giri; g++) { const quando = Q.ora + (g + 1) * DICE.giro, presi = new Set(); for (const a of Q.L) { if (!a.libero || presi.has(a.chi) || !this.L.has(a.chi) || a.t.socievole < DICE.tace) continue; for (const b of Q.L) { if (b === a || !b.libero || presi.has(b.chi) || Math.hypot(a.x - b.x, a.z - b.z) > lungo(a, b) || Math.abs(a.y - b.y) > 1.2) continue; const v = this.daDire(a.chi, b.chi, quando); if (!v) continue; presi.add(a.chi); presi.add(b.chi); if (this.dice(a, b, v, quando, cuore) === 'sa') n++; break } } } return n
  }
  // ───────── Chi va altrove se la porta dietro
  /** Uno che sa qualcosa parte (cabinovia, discesa) e fra `secondi` arriva a `dove`, il nome di un gruppo. */
  parte(chi, t, dove, secondi, ora) { const L = this.L.get(chi); if (!L?.length || this.viaggi.some((k) => k.chi === chi)) return false; this.viaggi.push({ chi, t, dove, arriva: ora + secondi }); if (this.viaggi.length > DICE.viaggi) this.viaggi.shift(); return true }
  /** È arrivato: la dice a chi incontra per primo. Gli altri la sapranno da lui. */
  arrivano(nome, gente, ora, cuore = null) { for (let i = this.viaggi.length - 1; i >= 0; i--) { const k = this.viaggi[i]; if (ora - k.arriva > 5400) { this.viaggi.splice(i, 1); continue } if (k.dove !== nome || ora < k.arriva) continue; this.viaggi.splice(i, 1); const L = gente.filter((q) => q.libero && q.chi !== k.chi && q.t.eta !== 'bambino'); if (!L.length) continue; const b = L[Math.floor(caso(conta(k.chi)) * L.length)], v = this.daDire(k.chi, b.chi, ora); if (v) this.dice(k, b, v, ora, cuore) } }

  // ───────── Nella partita: il tempo è quello giocato
  esporta(ora) { const r = (x) => Math.round(x * 100) / 100, L = []; for (const [k, q] of this.L) for (const v of q) { const p = vale(v, ora); if (p >= DICE.soglia) L.push([k, v.id, v.segno, NOMI.indexOf(v.fatto), r(p), v.peso0, v.mani, v.passi, r(v.certo), v.abito, v.x, v.z, Math.round(v.dura), (v.pace ? 1 : 0) + (v.mio ? 2 : 0)]) } return { v: 1, n: this.n, L, via: this.viaggi.map((k) => [k.chi, k.dove, Math.round(k.arriva - ora), r(k.t.socievole), r(k.t.prudenza), r(k.t.pazienza)]) } }
  leggi(d) {
    if (d?.v !== 1 || !Array.isArray(d.L)) return; for (const q of d.L.slice(-this.quante * DICE.per)) { if (!Array.isArray(q) || typeof q[0] !== 'string' || q[0].length > 60 || !NOMI[q[3]]) continue; const L = this.L.get(q[0]) ?? []; if (L.length >= DICE.per || this.L.size >= this.quante && !L.length) continue; L.push({ id: num(q[1], 1, 1e9, 1), segno: q[2] > 0 ? 1 : -1, fatto: NOMI[q[3]], peso: num(q[4], 0, 1, 0), peso0: num(q[5], 0, 1, 0.3), mani: num(q[6], 0, 9, 1), passi: num(q[7], -2, 3, 0), certo: num(q[8], 0, 1, 0.5), abito: typeof q[9] === 'string' ? q[9].slice(0, 24) : '', x: num(q[10], -1e5, 1e5, 0), z: num(q[11], -1e5, 1e5, 0), t: 0, dura: num(q[12], 60, 2e4, 900), pace: (q[13] & 1) === 1, mio: (q[13] & 2) === 2, da: '' }); this.L.set(q[0], L) }
    for (const q of Array.isArray(d.via) ? d.via.slice(-DICE.viaggi) : []) if (Array.isArray(q) && typeof q[0] === 'string' && typeof q[1] === 'string') this.viaggi.push({ chi: q[0].slice(0, 60), dove: q[1].slice(0, 40), arriva: num(q[2], -5400, 5400, 0), t: { eta: 'adulto', socievole: num(q[3], 0, 1, 0.5), prudenza: num(q[4], 0, 1, 0.5), pazienza: num(q[5], 0, 1, 0.5) } })
    this.n = Math.max(num(d.n, 1, 1e9, 1), ...[...this.L.values()].flat().map((v) => v.id + 1))
  }
  scrivi(ora) { const D = deposito(); if (!D || !this.sporca || ora - this.scritto < 8 && ora >= this.scritto) return; this.sporca = false; this.scritto = ora; D.io.voci = this.esporta(ora); D.salva?.() }
}
export { chiE }
