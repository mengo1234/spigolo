// Che cosa ricorda di te ogni persona. È legata a chi è (gruppo, seme, tipo), non alla sua figura: resta quando cambia il dettaglio del corpo,
// quando il gruppo si spegne e si riaccende, quando esce e torna, e quando chiudi il gioco e lo riapri.
// Due livelli: il fastidio del momento, che scende in un paio di minuti, e il ricordo del fatto, che resta secondo quanto era grave e si attenua piano.
// A numero chiuso: si dimenticano prima i fatti lievi e vecchi. Un testimone sa solo quello che ha visto, e lo sa più debole di chi c'era dentro.
export const RICORDA = { quanti: 96, cala: 80, sbiadisce: 600, soglia: 0.05, torna: 240 } // persone; secondi in cui il fastidio scende a un terzo; quando il momento è passato; sotto quanto è dimenticato; metri di memoria del posto
/** peso 0 … 1 e secondi di gioco in cui il ricordo si dimezza. Quelli col meno fanno pace, quelli in `bene` sono cose belle. Una discesa dura circa cinque minuti. */
export const FATTI = {
  insistenza: { male: 0.3, dura: 2400 }, blocco: { male: 0.32, dura: 2700 }, spintone: { male: 0.5, dura: 5400 }, spavento: { male: 0.6, dura: 14400 }, urto: { male: 0.75, dura: 36000 }, rissa: { male: 0.95, dura: 90000 }, furto: { male: 1, dura: 108000 },
  scuse: { male: -0.3, dura: 0 }, spazio: { male: -0.07, dura: 0 }, aiuto: { male: -0.5, bene: 0.7, dura: 54000 }, bere: { male: -0.35, bene: 0.4, dura: 14400 },
  danni: { male: 0.4, dura: 7200 } // sempre in fondo: nel salvataggio conta l'ordine
}
const NOMI = Object.keys(FATTI), num = (v, a, b, se) => (Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : se)

const NOME = new WeakMap() // il nome si compone una volta sola: si chiede più volte per persona a ogni fotogramma
export function chiE(p) {
  const d = p.d, g = p.gruppo?.nome ?? '', t = d?.tipo ?? '', chi = d?.chi; let N = NOME.get(p); if (N && N.chi === chi && N.seme === p.seme && N.t === t && N.g === g) return N.nome
  NOME.set(p, N = { chi, seme: p.seme, t, g, nome: chi ? '@' + chi : `${g}/${p.seme}/${t}` }); return N.nome
}

let DEPOSITO = null // { io, salva, nomi }
/** Una volta sola, quando il salvataggio è stato letto. io: l'oggetto della partita; salva: chi lo scrive; nomi: { leggi(id), scrivi(id, n, perche) } per le persone con un nome (incontri.js), che hanno già la loro memoria. */
export function collega(io, salva = null, nomi = null) { DEPOSITO = { io, salva, nomi } }
/** Chi altro ha da salvare (dicerie.js). */
export const deposito = () => DEPOSITO
export const scollega = () => { DEPOSITO = null }

export class Memoria {
  constructor(quanti = RICORDA.quanti) { this.quanti = quanti; this.L = new Map(); this.prima = 0; this.scritto = -1e9; this.sporca = false; if (DEPOSITO?.io.ricordi) this.leggi(DEPOSITO.io.ricordi) }
  get size() { return this.L.size }
  nuovo(ora) { return { incontri: 0, insistenze: 0, blocchi: 0, visti: 0, fastidio: 0, quando: ora, male: 0, bene: 0, t: ora, dura: 0, fatto: '', volte: 0, x: 0, z: 0, abito: '' } }
  /** Il ricordo di quella persona, o null. ora: secondi del mondo. */
  di(chi, ora) { const r = this.L.get(chi); if (!r) return null; if ((ora - r.quando > RICORDA.sbiadisce || ora < r.quando - 1) && Math.max(this.vale(r, r.male, ora), this.vale(r, r.bene, ora)) < RICORDA.soglia) { this.L.delete(chi); return null } return r }
  vale(r, v, ora) { return v ? v * 2 ** (-Math.max(0, ora - r.t) / (r.dura || 1)) : 0 }
  fastidio(chi, ora) { const r = this.di(chi, ora); return r ? r.fastidio * Math.exp(-Math.max(0, ora - r.quando) / RICORDA.cala) : 0 }
  /** Il ricordo lungo: quanto ce l'ha con te e quanto bene ti vuole, 0 … 1. */
  rancore(chi, ora) { const n = chi[0] === '@' && DEPOSITO?.nomi?.leggi(chi.slice(1)); if (n) return Math.max(0, -(n.b ?? 0)) / 3; const r = this.di(chi, ora); return r ? this.vale(r, r.male, ora) : 0 }
  affetto(chi, ora) { const n = chi[0] === '@' && DEPOSITO?.nomi?.leggi(chi.slice(1)); if (n) return Math.max(0, n.b ?? 0) / 3; const r = this.di(chi, ora); return r ? this.vale(r, r.bene, ora) : 0 }
  /** fatto: 'incontro', 'visto' (l'ha fatto a un altro), o uno di FATTI. quanto: 1 se è successo a lei, meno se l'ha visto o gliel'hanno detto. */
  segna(chi, ora, fatto, fastidio = 0, { quanto = 1, x = 0, z = 0, abito = '' } = {}) {
    const F = FATTI[fatto]; if (F && chi[0] === '@' && DEPOSITO?.nomi) { const n = Math.round(((F.bene ?? 0) - F.male) * quanto * 2); if (n) DEPOSITO.nomi.scrivi(chi.slice(1), n, fatto); return null }
    const prima = this.fastidio(chi, ora); let r = this.di(chi, ora); if (r) this.L.delete(chi); else r = this.nuovo(ora)
    if (fatto === 'incontro') r.incontri++; else if (fatto === 'insistenza') r.insistenze++; else if (fatto === 'blocco') r.blocchi++; else if (fatto === 'visto') r.visti++
    r.fastidio = Math.min(1, fatto === 'visto' ? Math.max(prima, Math.min(0.3, fastidio)) : Math.max(prima, fastidio)); r.quando = ora; this.L.set(chi, r)
    if (F) {
      const male = this.vale(r, r.male, ora), bene = this.vale(r, r.bene, ora); r.male = F.male > 0 ? Math.min(1, male + F.male * quanto * (1 - 0.6 * male)) : Math.max(0, male + F.male * quanto); r.bene = F.male > 0 ? bene * (1 - 0.5 * F.male * quanto) : Math.min(1, bene + (F.bene ?? 0) * quanto)
      if (F.dura) r.dura = Math.max(F.dura * (quanto < 1 ? 0.5 : 1), Math.max(male, bene) > 0.1 ? r.dura : 0); r.t = ora; if (F.male > 0 || F.bene) { r.fatto = fatto; r.volte++; r.x = x; r.z = z; if (abito) r.abito = abito } if (F.male < 0) r.fastidio *= 0.4; this.sporca = true
    }
    if (this.L.size > this.quanti) this.sfoltisci(ora); this.scrivi(ora); return r
  }
  /** Via il ricordo che vale meno: a parità di peso, il più vecchio. */
  sfoltisci(ora) { let via = null, v = Infinity; const ultimo = [...this.L.keys()].pop(); for (const [k, r] of this.L) { if (k === ultimo) continue; const q = Math.max(this.vale(r, r.male, ora), this.vale(r, r.bene, ora)); if (q < v) { v = q; via = k } } this.L.delete(via) }
  // ───────── nella partita
  /** Il tempo salvato è quello giocato: un ricordo non sbiadisce mentre il gioco è chiuso. */
  esporta(ora) { const L = []; for (const [k, r] of this.L) { const m = this.vale(r, r.male, ora), b = this.vale(r, r.bene, ora), q = (v) => Math.round(v * 100) / 100; if (Math.max(m, b) >= RICORDA.soglia) L.push([k, q(m), q(b), r.dura, NOMI.indexOf(r.fatto), Math.min(99, r.volte), Math.round(r.x), Math.round(r.z), r.abito]) } return { v: 1, L } }
  leggi(v) {
    if (v?.v !== 1 || !Array.isArray(v.L)) return; for (const q of v.L.slice(-this.quanti)) { if (!Array.isArray(q) || typeof q[0] !== 'string' || q[0].length > 60) continue; const r = this.nuovo(0); r.quando = -1e9; r.male = num(q[1], 0, 1, 0); r.bene = num(q[2], 0, 1, 0); r.dura = num(q[3], 0, 2e5, 2400); r.fatto = NOMI[q[4]] ?? ''; r.volte = num(q[5], 0, 99, 1); r.x = num(q[6], -1e5, 1e5, 0); r.z = num(q[7], -1e5, 1e5, 0); r.abito = typeof q[8] === 'string' ? q[8].slice(0, 24) : ''; if (r.male || r.bene) this.L.set(q[0], r) }
  }
  scrivi(ora) { if (!DEPOSITO || !this.sporca || ora - this.scritto < 8 && ora >= this.scritto) return; this.sporca = false; this.scritto = ora; DEPOSITO.io.ricordi = this.esporta(ora); DEPOSITO.salva?.() }
}

// ───────── Riconoscerti
/** Come sei adesso: lo dice chi veste il giocatore. abito: una parola che cambia se ti cambi. */
export const ASPETTO = { casco: true, maschera: true, abito: '' }
/** Quanto è sicura che sei tu, 0 … 1: da quanto ti vede bene, da vicino, il viso, i vestiti di allora. */
export function certezza(visto, dist, r, come = ASPETTO) {
  const vicino = Math.min(1, Math.max(0, (8 - dist) / 5.5)), viso = (come.casco ? 0 : 0.25) + (come.maschera ? 0 : 0.4), abito = !r.abito || !come.abito || r.abito === come.abito ? 0.5 : 0
  return visto * vicino * Math.min(1, 0.12 + viso + abito + (dist < 1.6 ? 0.12 : 0) + 0.12 * Math.min(1, r.volte / 3))
}
